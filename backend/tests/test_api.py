"""End-to-end API tests against a throwaway SQLite database."""

import os
import tempfile

_tmpdir = tempfile.mkdtemp(prefix="skillswap-test-")
os.environ["DATABASE_URL"] = (
    "sqlite:///" + os.path.join(_tmpdir, "test.db").replace("\\", "/")
)
os.environ["SEED_ON_START"] = "false"
os.environ["SECRET_KEY"] = "test-secret-key-that-is-long-enough-for-hs256"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402

PASSWORD = "password123"


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as test_client:
        yield test_client


def register(client: TestClient, name: str, email: str) -> dict:
    response = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": PASSWORD},
    )
    assert response.status_code == 201, response.text
    return response.json()


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_health(client: TestClient):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_full_swap_flow(client: TestClient):
    alice = register(client, "Alice", "alice@example.com")
    bob = register(client, "Bob", "bob@example.com")
    alice_token, bob_token = alice["access_token"], bob["access_token"]

    # Alice teaches React, wants Guitar. Bob is the mirror image.
    alice = client.post(
        "/api/users/me/skills",
        headers=auth(alice_token),
        json={"name": "React", "kind": "offer", "level": "expert"},
    ).json()
    alice = client.post(
        "/api/users/me/skills",
        headers=auth(alice_token),
        json={"name": "Guitar", "kind": "want", "level": "beginner"},
    ).json()
    bob = client.post(
        "/api/users/me/skills",
        headers=auth(bob_token),
        json={"name": "Guitar", "kind": "offer", "level": "expert"},
    ).json()
    bob = client.post(
        "/api/users/me/skills",
        headers=auth(bob_token),
        json={"name": "React", "kind": "want", "level": "beginner"},
    ).json()

    assert {link["skill"]["name"] for link in alice["offers"]} == {"React"}
    assert {link["skill"]["name"] for link in bob["offers"]} == {"Guitar"}

    # Mutual matching finds Bob for Alice.
    matches = client.get("/api/users?mutual=true", headers=auth(alice_token)).json()
    assert [user["name"] for user in matches] == ["Bob"]
    assert matches[0]["match"]["mutual"] is True
    assert [skill["name"] for skill in matches[0]["match"]["they_offer"]] == ["Guitar"]
    assert [skill["name"] for skill in matches[0]["match"]["they_want"]] == ["React"]

    react_id = alice["offers"][0]["skill"]["id"]
    guitar_id = bob["offers"][0]["skill"]["id"]

    # Alice cannot request a skill Bob does not offer.
    bad = client.post(
        "/api/swaps",
        headers=auth(alice_token),
        json={
            "receiver_id": bob["id"],
            "offered_skill_id": react_id,
            "requested_skill_id": react_id,
        },
    )
    assert bad.status_code == 400

    # Self swaps are rejected.
    selfish = client.post(
        "/api/swaps",
        headers=auth(alice_token),
        json={
            "receiver_id": alice["id"],
            "offered_skill_id": react_id,
            "requested_skill_id": react_id,
        },
    )
    assert selfish.status_code == 400

    swap = client.post(
        "/api/swaps",
        headers=auth(alice_token),
        json={
            "receiver_id": bob["id"],
            "offered_skill_id": react_id,
            "requested_skill_id": guitar_id,
            "message": "React for guitar?",
        },
    )
    assert swap.status_code == 201, swap.text
    swap = swap.json()
    assert swap["status"] == "pending"

    # Duplicate pending requests are rejected.
    duplicate = client.post(
        "/api/swaps",
        headers=auth(alice_token),
        json={
            "receiver_id": bob["id"],
            "offered_skill_id": react_id,
            "requested_skill_id": guitar_id,
        },
    )
    assert duplicate.status_code == 409

    # Only the receiver can accept.
    forbidden = client.patch(
        f"/api/swaps/{swap['id']}",
        headers=auth(alice_token),
        json={"status": "accepted"},
    )
    assert forbidden.status_code == 403

    accepted = client.patch(
        f"/api/swaps/{swap['id']}",
        headers=auth(bob_token),
        json={"status": "accepted"},
    )
    assert accepted.status_code == 200
    assert accepted.json()["status"] == "accepted"

    # Reviewing before completion is rejected.
    early = client.post(
        f"/api/swaps/{swap['id']}/reviews",
        headers=auth(bob_token),
        json={"rating": 5},
    )
    assert early.status_code == 409

    completed = client.patch(
        f"/api/swaps/{swap['id']}",
        headers=auth(alice_token),
        json={"status": "completed"},
    )
    assert completed.status_code == 200
    assert completed.json()["status"] == "completed"

    review = client.post(
        f"/api/swaps/{swap['id']}/reviews",
        headers=auth(bob_token),
        json={"rating": 5, "comment": "Great teacher"},
    )
    assert review.status_code == 201, review.text
    assert review.json()["reviewee_id"] == alice["id"]

    again = client.post(
        f"/api/swaps/{swap['id']}/reviews",
        headers=auth(bob_token),
        json={"rating": 4},
    )
    assert again.status_code == 409

    profile = client.get(f"/api/users/{alice['id']}", headers=auth(bob_token)).json()
    assert profile["avg_rating"] == 5.0
    assert profile["review_count"] == 1

    reviews = client.get(
        f"/api/users/{alice['id']}/reviews", headers=auth(bob_token)
    ).json()
    assert len(reviews) == 1
    assert reviews[0]["reviewer"]["name"] == "Bob"


def test_auth_required(client: TestClient):
    assert client.get("/api/users").status_code == 401
    assert (
        client.get("/api/auth/me", headers=auth("garbage-token")).status_code == 401
    )


def test_duplicate_email(client: TestClient):
    response = client.post(
        "/api/auth/register",
        json={"name": "Alice Again", "email": "alice@example.com", "password": PASSWORD},
    )
    assert response.status_code == 409


def test_wrong_password(client: TestClient):
    response = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "wrong-password"},
    )
    assert response.status_code == 401
