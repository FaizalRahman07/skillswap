import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Vercel Functions have a read-only filesystem apart from /tmp.
# Fall back to /tmp so the demo API can boot without an external database.
# Set DATABASE_URL (for example a Postgres URL) to keep data across deployments.
_DEFAULT_SQLITE_PATH = "/tmp/skillswap.db" if os.getenv("VERCEL") else "./skillswap.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{_DEFAULT_SQLITE_PATH}")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args["check_same_thread"] = False

engine = create_engine(DATABASE_URL, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
