from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models, schemas


def ratings_for(
    db: Session, user_ids: list[int] | None = None
) -> dict[int, tuple[float, int]]:
    stmt = (
        select(
            models.Review.reviewee_id,
            func.avg(models.Review.rating),
            func.count(models.Review.id),
        )
        .group_by(models.Review.reviewee_id)
    )
    if user_ids is not None:
        if not user_ids:
            return {}
        stmt = stmt.where(models.Review.reviewee_id.in_(user_ids))
    rows = db.execute(stmt).all()
    return {row[0]: (round(float(row[1]), 1), int(row[2])) for row in rows}


def compute_match(me: models.User, other: models.User) -> schemas.MatchInfo | None:
    """What each side can offer the other, based on offer/want skill links."""
    if me.id == other.id:
        return None

    my_offers = {link.skill_id for link in me.skill_links if link.kind == "offer"}
    my_wants = {link.skill_id for link in me.skill_links if link.kind == "want"}

    they_offer = [
        link.skill
        for link in other.skill_links
        if link.kind == "offer" and link.skill_id in my_wants
    ]
    they_want = [
        link.skill
        for link in other.skill_links
        if link.kind == "want" and link.skill_id in my_offers
    ]

    if not they_offer and not they_want:
        return None

    they_offer.sort(key=lambda s: s.name.lower())
    they_want.sort(key=lambda s: s.name.lower())
    mutual = bool(they_offer and they_want)
    score = len(they_offer) + len(they_want) + (10 if mutual else 0)

    return schemas.MatchInfo(
        mutual=mutual,
        score=score,
        they_offer=[schemas.SkillOut.model_validate(s) for s in they_offer],
        they_want=[schemas.SkillOut.model_validate(s) for s in they_want],
    )


def build_user_public(
    db: Session,
    user: models.User,
    current: models.User | None = None,
    ratings: dict[int, tuple[float, int]] | None = None,
) -> schemas.UserPublic:
    if ratings is None:
        ratings = ratings_for(db, [user.id])
    avg_rating, review_count = ratings.get(user.id, (None, 0))

    links = sorted(user.skill_links, key=lambda l: l.skill.name.lower())
    offers = [
        schemas.UserSkillOut(
            id=link.id,
            kind=link.kind,
            level=link.level,
            skill=schemas.SkillOut.model_validate(link.skill),
        )
        for link in links
        if link.kind == "offer"
    ]
    wants = [
        schemas.UserSkillOut(
            id=link.id,
            kind=link.kind,
            level=link.level,
            skill=schemas.SkillOut.model_validate(link.skill),
        )
        for link in links
        if link.kind == "want"
    ]

    is_self = current is not None and current.id == user.id
    return schemas.UserPublic(
        id=user.id,
        name=user.name,
        email=user.email if is_self else None,
        headline=user.headline,
        bio=user.bio,
        location=user.location,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        offers=offers,
        wants=wants,
        avg_rating=avg_rating,
        review_count=review_count,
        match=compute_match(current, user) if current is not None else None,
    )


def review_out(review: models.Review) -> schemas.ReviewOut:
    return schemas.ReviewOut(
        id=review.id,
        rating=review.rating,
        comment=review.comment,
        created_at=review.created_at,
        reviewer=schemas.UserSummary.model_validate(review.reviewer),
        reviewee_id=review.reviewee_id,
    )


def swap_out(swap: models.SwapRequest) -> schemas.SwapOut:
    return schemas.SwapOut(
        id=swap.id,
        status=swap.status,
        message=swap.message,
        created_at=swap.created_at,
        updated_at=swap.updated_at,
        sender=schemas.UserSummary.model_validate(swap.sender),
        receiver=schemas.UserSummary.model_validate(swap.receiver),
        offered_skill=schemas.SkillOut.model_validate(swap.offered_skill),
        requested_skill=schemas.SkillOut.model_validate(swap.requested_skill),
        reviews=[review_out(r) for r in swap.reviews],
    )
