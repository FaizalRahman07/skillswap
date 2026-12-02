from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

SkillKind = Literal["offer", "want"]
SkillLevel = Literal["beginner", "intermediate", "advanced", "expert"]
SwapStatus = Literal["pending", "accepted", "declined", "cancelled", "completed"]


class SkillOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: str


class SkillCountOut(SkillOut):
    offers_count: int = 0
    wants_count: int = 0


class UserSkillOut(BaseModel):
    id: int
    kind: SkillKind
    level: SkillLevel
    skill: SkillOut


class UserSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    headline: str
    avatar_url: str


class MatchInfo(BaseModel):
    mutual: bool
    score: int
    they_offer: list[SkillOut]  # their offers that I want
    they_want: list[SkillOut]  # their wants that I offer


class UserPublic(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    headline: str
    bio: str
    location: str
    avatar_url: str
    created_at: datetime
    offers: list[UserSkillOut]
    wants: list[UserSkillOut]
    avg_rating: Optional[float] = None
    review_count: int = 0
    match: Optional[MatchInfo] = None


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


class UserUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    headline: Optional[str] = Field(default=None, max_length=200)
    bio: Optional[str] = Field(default=None, max_length=2000)
    location: Optional[str] = Field(default=None, max_length=120)
    avatar_url: Optional[str] = Field(default=None, max_length=500)


class SkillAddIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    category: str = Field(default="", max_length=80)
    kind: SkillKind
    level: SkillLevel = "intermediate"


class SwapCreateIn(BaseModel):
    receiver_id: int
    offered_skill_id: int
    requested_skill_id: int
    message: str = Field(default="", max_length=1000)


class SwapStatusIn(BaseModel):
    status: SwapStatus


class ReviewIn(BaseModel):
    rating: int = Field(ge=1, le=5)
    comment: str = Field(default="", max_length=1000)


class ReviewOut(BaseModel):
    id: int
    rating: int
    comment: str
    created_at: datetime
    reviewer: UserSummary
    reviewee_id: int


class SwapOut(BaseModel):
    id: int
    status: SwapStatus
    message: str
    created_at: datetime
    updated_at: datetime
    sender: UserSummary
    receiver: UserSummary
    offered_skill: SkillOut
    requested_skill: SkillOut
    reviews: list[ReviewOut]
