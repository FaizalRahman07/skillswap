"""Demo data so the app is useful the moment it boots."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models
from .security import hash_password

DEMO_PASSWORD = "password123"

SKILLS = [
    ("React", "Programming"),
    ("TypeScript", "Programming"),
    ("Python", "Programming"),
    ("UI Design", "Design"),
    ("Figma", "Design"),
    ("Photography", "Creative"),
    ("Guitar", "Music"),
    ("Spanish", "Languages"),
    ("Public Speaking", "Business"),
    ("Cooking", "Lifestyle"),
    ("Yoga", "Wellness"),
]

USERS = [
    {
        "name": "Aisha Rahman",
        "email": "aisha@example.com",
        "headline": "Frontend developer swapping code for chords",
        "location": "Kuala Lumpur, MY",
        "bio": "I build design systems by day and butcher barre chords by night. Looking for a patient guitar teacher — I can repay you in React.",
        "offers": [("React", "expert"), ("TypeScript", "advanced")],
        "wants": [("Guitar", "beginner"), ("Spanish", "beginner")],
    },
    {
        "name": "Marco Silva",
        "email": "marco@example.com",
        "headline": "Guitarist & Spanish tutor",
        "location": "Lisbon, PT",
        "bio": "Guitar teacher for eight years and native Spanish speaker. I want to build my own portfolio site without paying an agency.",
        "offers": [("Guitar", "expert"), ("Spanish", "expert")],
        "wants": [("React", "beginner"), ("Photography", "beginner")],
    },
    {
        "name": "Priya Nair",
        "email": "priya@example.com",
        "headline": "Product designer trading pixels for Python",
        "location": "Bengaluru, IN",
        "bio": "I design products and want to automate the boring parts of my workflow. Happy to trade a full design audit for Python lessons.",
        "offers": [("UI Design", "expert"), ("Figma", "expert")],
        "wants": [("Python", "beginner"), ("Public Speaking", "beginner")],
    },
    {
        "name": "Tom Becker",
        "email": "tom@example.com",
        "headline": "Backend developer & weekend chef",
        "location": "Berlin, DE",
        "bio": "Python and pasta. I can teach you either. Currently looking for someone to make my side project look less like 2012.",
        "offers": [("Python", "expert"), ("Cooking", "advanced")],
        "wants": [("UI Design", "beginner"), ("Photography", "intermediate")],
    },
    {
        "name": "Lena Fischer",
        "email": "lena@example.com",
        "headline": "Photographer & yoga teacher",
        "location": "Vienna, AT",
        "bio": "Portraits, landscapes, and downward dogs. I want to cook something other than pasta and learn enough Spanish for my next trip.",
        "offers": [("Photography", "expert"), ("Yoga", "advanced")],
        "wants": [("Spanish", "beginner"), ("Cooking", "beginner")],
    },
]

SWAPS = [
    {
        "sender": "aisha@example.com",
        "receiver": "marco@example.com",
        "offered": "React",
        "requested": "Guitar",
        "status": "pending",
        "message": "Hi Marco! I could help you build your portfolio in React in exchange for guitar lessons. I'm a total beginner.",
    },
    {
        "sender": "tom@example.com",
        "receiver": "priya@example.com",
        "offered": "Python",
        "requested": "UI Design",
        "status": "accepted",
        "message": "Let's trade: I'll teach you Python automation, you give my portfolio a design pass.",
    },
    {
        "sender": "lena@example.com",
        "receiver": "tom@example.com",
        "offered": "Photography",
        "requested": "Cooking",
        "status": "completed",
        "message": "I'll shoot your food, you teach me to actually make it.",
    },
]

# (swap index, reviewer email, rating, comment)
REVIEWS = [
    (2, "lena@example.com", 5, "Tom is a brilliant teacher — patient and very practical."),
    (2, "tom@example.com", 5, "Lena made the photo session easy and the results are fantastic."),
]


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(models.User)):
        return

    skills: dict[str, models.Skill] = {}
    for name, category in SKILLS:
        skill = models.Skill(name=name, category=category)
        db.add(skill)
        skills[name] = skill
    db.flush()

    password_hash = hash_password(DEMO_PASSWORD)
    users: dict[str, models.User] = {}
    for data in USERS:
        user = models.User(
            name=data["name"],
            email=data["email"],
            password_hash=password_hash,
            headline=data["headline"],
            location=data["location"],
            bio=data["bio"],
        )
        db.add(user)
        db.flush()
        users[user.email] = user

        for skill_name, level in data["offers"]:
            db.add(
                models.UserSkill(
                    user_id=user.id,
                    skill_id=skills[skill_name].id,
                    kind="offer",
                    level=level,
                )
            )
        for skill_name, level in data["wants"]:
            db.add(
                models.UserSkill(
                    user_id=user.id,
                    skill_id=skills[skill_name].id,
                    kind="want",
                    level=level,
                )
            )

    swaps: list[models.SwapRequest] = []
    for data in SWAPS:
        swap = models.SwapRequest(
            sender_id=users[data["sender"]].id,
            receiver_id=users[data["receiver"]].id,
            offered_skill_id=skills[data["offered"]].id,
            requested_skill_id=skills[data["requested"]].id,
            message=data["message"],
            status=data["status"],
        )
        db.add(swap)
        swaps.append(swap)
    db.flush()

    for swap_index, reviewer_email, rating, comment in REVIEWS:
        swap = swaps[swap_index]
        reviewer = users[reviewer_email]
        reviewee_id = (
            swap.receiver_id if reviewer.id == swap.sender_id else swap.sender_id
        )
        db.add(
            models.Review(
                swap_id=swap.id,
                reviewer_id=reviewer.id,
                reviewee_id=reviewee_id,
                rating=rating,
                comment=comment,
            )
        )

    db.commit()
