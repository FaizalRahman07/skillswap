from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user
from ..serializers import review_out

router = APIRouter(tags=["reviews"])


@router.get("/users/{user_id}/reviews", response_model=list[schemas.ReviewOut])
def list_user_reviews(
    user_id: int,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    if db.get(models.User, user_id) is None:
        raise HTTPException(status_code=404, detail="User not found")

    reviews = db.scalars(
        select(models.Review)
        .options(selectinload(models.Review.reviewer))
        .where(models.Review.reviewee_id == user_id)
        .order_by(models.Review.created_at.desc())
    ).all()
    return [review_out(review) for review in reviews]


@router.post(
    "/swaps/{swap_id}/reviews", response_model=schemas.ReviewOut, status_code=201
)
def create_review(
    swap_id: int,
    data: schemas.ReviewIn,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    swap = db.get(models.SwapRequest, swap_id)
    if swap is None:
        raise HTTPException(status_code=404, detail="Swap request not found")

    if current.id not in {swap.sender_id, swap.receiver_id}:
        raise HTTPException(status_code=403, detail="This swap does not involve you")
    if swap.status != "completed":
        raise HTTPException(status_code=409, detail="You can only review completed swaps")

    existing = db.scalar(
        select(models.Review).where(
            models.Review.swap_id == swap.id,
            models.Review.reviewer_id == current.id,
        )
    )
    if existing is not None:
        raise HTTPException(status_code=409, detail="You already reviewed this swap")

    reviewee_id = (
        swap.receiver_id if current.id == swap.sender_id else swap.sender_id
    )
    review = models.Review(
        swap_id=swap.id,
        reviewer_id=current.id,
        reviewee_id=reviewee_id,
        rating=data.rating,
        comment=data.comment.strip(),
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review_out(review)
