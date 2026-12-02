from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user
from ..security import create_access_token, hash_password, verify_password
from ..serializers import build_user_public
from ..models import UserSkill

router = APIRouter(prefix="/auth", tags=["auth"])


def _load_user(db: Session, user_id: int) -> models.User:
    user = db.scalar(
        select(models.User)
        .options(selectinload(models.User.skill_links).selectinload(UserSkill.skill))
        .where(models.User.id == user_id)
    )
    if user is None:  # pragma: no cover - token points to deleted user
        raise HTTPException(status_code=401, detail="User no longer exists")
    return user


@router.post("/register", response_model=schemas.TokenOut, status_code=201)
def register(data: schemas.RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    if db.scalar(select(models.User).where(models.User.email == email)):
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    user = models.User(
        name=data.name.strip(),
        email=email,
        password_hash=hash_password(data.password),
    )
    db.add(user)
    db.commit()

    user = _load_user(db, user.id)
    return schemas.TokenOut(
        access_token=create_access_token(user.id),
        user=build_user_public(db, user, current=user),
    )


@router.post("/login", response_model=schemas.TokenOut)
def login(data: schemas.LoginIn, db: Session = Depends(get_db)):
    email = data.email.lower().strip()
    user = db.scalar(select(models.User).where(models.User.email == email))
    if user is None or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )

    user = _load_user(db, user.id)
    return schemas.TokenOut(
        access_token=create_access_token(user.id),
        user=build_user_public(db, user, current=user),
    )


@router.get("/me", response_model=schemas.UserPublic)
def me(
    current: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = _load_user(db, current.id)
    return build_user_public(db, user, current=user)
