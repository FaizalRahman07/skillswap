import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__, models  # noqa: F401  (models register with Base)
from .database import Base, SessionLocal, engine
from .routers import auth, reviews, skills, swaps, users
from .seed import seed_if_empty


def _truthy(value: str | None) -> bool:
    return (value or "").strip().lower() in {"1", "true", "yes", "on"}


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    if _truthy(os.getenv("SEED_ON_START", "true")):
        with SessionLocal() as db:
            seed_if_empty(db)
    yield


app = FastAPI(
    title="SkillSwap API",
    description="Trade skills with people instead of money.",
    version=__version__,
    lifespan=lifespan,
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (auth.router, users.router, skills.router, swaps.router, reviews.router):
    app.include_router(router, prefix="/api")


@app.get("/api/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok", "version": __version__}
