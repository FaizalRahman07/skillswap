from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user
from ..models import SwapRequest, UserSkill
from ..serializers import swap_out

router = APIRouter(prefix="/swaps", tags=["swaps"])

_SWAP_LOAD = (
    selectinload(SwapRequest.sender),
    selectinload(SwapRequest.receiver),
    selectinload(SwapRequest.offered_skill),
    selectinload(SwapRequest.requested_skill),
    selectinload(SwapRequest.reviews).selectinload(models.Review.reviewer),
)


def _load_swap(db: Session, swap_id: int) -> models.SwapRequest:
    swap = db.scalar(
        select(SwapRequest).options(*_SWAP_LOAD).where(SwapRequest.id == swap_id)
    )
    if swap is None:
        raise HTTPException(status_code=404, detail="Swap request not found")
    return swap


def _participant(swap: models.SwapRequest, user: models.User) -> bool:
    return user.id in {swap.sender_id, swap.receiver_id}


@router.post("", response_model=schemas.SwapOut, status_code=201)
def create_swap(
    data: schemas.SwapCreateIn,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    if data.receiver_id == current.id:
        raise HTTPException(status_code=400, detail="You cannot request a swap with yourself")

    receiver = db.get(models.User, data.receiver_id)
    if receiver is None:
        raise HTTPException(status_code=404, detail="That user does not exist")

    offered = db.get(models.Skill, data.offered_skill_id)
    requested = db.get(models.Skill, data.requested_skill_id)
    if offered is None or requested is None:
        raise HTTPException(status_code=404, detail="Skill not found")

    i_offer = db.scalar(
        select(UserSkill).where(
            UserSkill.user_id == current.id,
            UserSkill.skill_id == offered.id,
            UserSkill.kind == "offer",
        )
    )
    if i_offer is None:
        raise HTTPException(status_code=400, detail="You do not offer that skill")

    they_offer = db.scalar(
        select(UserSkill).where(
            UserSkill.user_id == receiver.id,
            UserSkill.skill_id == requested.id,
            UserSkill.kind == "offer",
        )
    )
    if they_offer is None:
        raise HTTPException(status_code=400, detail="That user does not offer the requested skill")

    duplicate = db.scalar(
        select(SwapRequest).where(
            SwapRequest.sender_id == current.id,
            SwapRequest.receiver_id == receiver.id,
            SwapRequest.offered_skill_id == offered.id,
            SwapRequest.requested_skill_id == requested.id,
            SwapRequest.status == "pending",
        )
    )
    if duplicate is not None:
        raise HTTPException(status_code=409, detail="You already have a pending request for this swap")

    swap = SwapRequest(
        sender_id=current.id,
        receiver_id=receiver.id,
        offered_skill_id=offered.id,
        requested_skill_id=requested.id,
        message=data.message.strip(),
        status="pending",
    )
    db.add(swap)
    db.commit()
    return swap_out(_load_swap(db, swap.id))


@router.get("", response_model=list[schemas.SwapOut])
def list_swaps(
    box: str = Query(default="all", pattern="^(all|incoming|outgoing)$"),
    status: schemas.SwapStatus | None = None,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    stmt = select(SwapRequest).options(*_SWAP_LOAD)
    if box == "incoming":
        stmt = stmt.where(SwapRequest.receiver_id == current.id)
    elif box == "outgoing":
        stmt = stmt.where(SwapRequest.sender_id == current.id)
    else:
        stmt = stmt.where(
            or_(
                SwapRequest.sender_id == current.id,
                SwapRequest.receiver_id == current.id,
            )
        )
    if status is not None:
        stmt = stmt.where(SwapRequest.status == status)

    swaps = db.scalars(stmt.order_by(SwapRequest.created_at.desc())).all()
    return [swap_out(swap) for swap in swaps]


@router.patch("/{swap_id}", response_model=schemas.SwapOut)
def update_swap_status(
    swap_id: int,
    data: schemas.SwapStatusIn,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    swap = _load_swap(db, swap_id)
    if not _participant(swap, current):
        raise HTTPException(status_code=403, detail="This swap does not involve you")

    new_status = data.status
    old_status = swap.status

    if new_status == "accepted":
        if current.id != swap.receiver_id:
            raise HTTPException(status_code=403, detail="Only the receiver can accept a request")
        if old_status != "pending":
            raise HTTPException(status_code=409, detail=f"Cannot accept a {old_status} request")
    elif new_status == "declined":
        if current.id != swap.receiver_id:
            raise HTTPException(status_code=403, detail="Only the receiver can decline a request")
        if old_status != "pending":
            raise HTTPException(status_code=409, detail=f"Cannot decline a {old_status} request")
    elif new_status == "cancelled":
        if old_status not in {"pending", "accepted"}:
            raise HTTPException(status_code=409, detail=f"Cannot cancel a {old_status} request")
    elif new_status == "completed":
        if old_status != "accepted":
            raise HTTPException(status_code=409, detail="Only an accepted swap can be completed")
    else:  # pragma: no cover - literal type already constrains this
        raise HTTPException(status_code=422, detail="Unsupported status")

    swap.status = new_status
    db.commit()
    return swap_out(_load_swap(db, swap.id))
