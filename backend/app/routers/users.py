from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user
from ..models import UserSkill
from ..serializers import build_user_public, ratings_for

router = APIRouter(prefix="/users", tags=["users"])

_USER_LOAD = selectinload(models.User.skill_links).selectinload(UserSkill.skill)


def _load_user(db: Session, user_id: int) -> models.User:
    user = db.scalar(
        select(models.User).options(_USER_LOAD).where(models.User.id == user_id)
    )
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("", response_model=list[schemas.UserPublic])
def list_users(
    q: str | None = Query(default=None, max_length=100),
    skill: str | None = Query(default=None, max_length=80),
    mutual: bool = False,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    stmt = (
        select(models.User)
        .options(_USER_LOAD)
        .where(models.User.id != current.id)
        .order_by(models.User.name)
    )
    if q:
        like = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                models.User.name.ilike(like),
                models.User.headline.ilike(like),
                models.User.bio.ilike(like),
            )
        )

    users = list(db.scalars(stmt).all())

    if skill:
        needle = skill.strip().lower()
        users = [
            user
            for user in users
            if any(needle in link.skill.name.lower() for link in user.skill_links)
        ]

    ratings = ratings_for(db, [user.id for user in users])
    result = [build_user_public(db, user, current, ratings) for user in users]

    if mutual:
        result = [user for user in result if user.match is not None and user.match.mutual]

    result.sort(
        key=lambda u: (-(u.match.score if u.match else 0), u.name.lower())
    )
    return result


@router.patch("/me", response_model=schemas.UserPublic)
def update_me(
    data: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    user = _load_user(db, current.id)
    changes = data.model_dump(exclude_unset=True)
    for field, value in changes.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    user = _load_user(db, user.id)
    return build_user_public(db, user, current=user)


@router.post("/me/skills", response_model=schemas.UserPublic)
def add_my_skill(
    data: schemas.SkillAddIn,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    name = data.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="Skill name cannot be empty")

    skill = db.scalar(
        select(models.Skill).where(func.lower(models.Skill.name) == name.lower())
    )
    if skill is None:
        skill = models.Skill(name=name, category=data.category.strip())
        db.add(skill)
        db.flush()
    elif data.category.strip():
        skill.category = data.category.strip()

    link = db.scalar(
        select(UserSkill).where(
            UserSkill.user_id == current.id,
            UserSkill.skill_id == skill.id,
            UserSkill.kind == data.kind,
        )
    )
    if link is None:
        db.add(
            UserSkill(
                user_id=current.id,
                skill_id=skill.id,
                kind=data.kind,
                level=data.level,
            )
        )
    else:
        link.level = data.level

    db.commit()
    user = _load_user(db, current.id)
    return build_user_public(db, user, current=user)


@router.delete("/me/skills/{link_id}", status_code=204)
def remove_my_skill(
    link_id: int,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    link = db.get(UserSkill, link_id)
    if link is None or link.user_id != current.id:
        raise HTTPException(status_code=404, detail="Skill not found on your profile")
    db.delete(link)
    db.commit()
    return Response(status_code=204)


@router.get("/{user_id}", response_model=schemas.UserPublic)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    user = _load_user(db, user_id)
    return build_user_public(db, user, current=current)
