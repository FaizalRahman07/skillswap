from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db
from ..deps import get_current_user

router = APIRouter(prefix="/skills", tags=["skills"])


@router.get("", response_model=list[schemas.SkillCountOut])
def list_skills(
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    skills = db.scalars(select(models.Skill).order_by(models.Skill.name)).all()

    def counts(kind: str) -> dict[int, int]:
        rows = db.execute(
            select(models.UserSkill.skill_id, func.count(models.UserSkill.id))
            .where(models.UserSkill.kind == kind)
            .group_by(models.UserSkill.skill_id)
        ).all()
        return {row[0]: int(row[1]) for row in rows}

    offers = counts("offer")
    wants = counts("want")

    return [
        schemas.SkillCountOut(
            id=skill.id,
            name=skill.name,
            category=skill.category,
            offers_count=offers.get(skill.id, 0),
            wants_count=wants.get(skill.id, 0),
        )
        for skill in skills
    ]
