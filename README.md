# SkillSwap ⇄

**Trade skills, not money.**

SkillSwap is a full-stack web app where people exchange knowledge directly: you
teach something you are good at, and in return someone teaches you something you
want to learn. No payments, just mutual lessons.

The app matches people whose *offers* line up with each other's *wants*, lets them
propose and manage swaps, and builds trust through two-way reviews.

---

## Features

- **Accounts & JWT auth** — register, log in, persistent sessions.
- **Offer / want profiles** — list skills you can teach and skills you want to
  learn, each with a level (beginner → expert).
- **Smart matching** — every profile shows what you can learn from that person and
  what they could learn from you. Mutual matches are ranked first and can be
  isolated with one click.
- **Swap lifecycle** — propose a specific skill exchange, accept, decline, cancel,
  or mark it complete.
- **Reviews & reputation** — after a completed swap, both people can leave a
  1–5 star review with a comment. Ratings roll up into an average on profiles.
- **Search & filtering** — by name, headline, bio, or skill.
- **Demo data** — five seeded users with overlapping offers/wants so matching works
  out of the box.

## Tech stack

| Layer     | Technology                                             |
| --------- | ------------------------------------------------------ |
| Backend   | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2     |
| Database  | SQLite by default (any SQLAlchemy URL works)           |
| Auth      | JWT (PyJWT) + bcrypt password hashing                  |
| Frontend  | React 18, TypeScript, Vite, React Router               |
| Styling   | Hand-written CSS (dark theme, responsive)              |

---

## Quickstart

Two terminals: one for the API, one for the UI.

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1        # Windows PowerShell
# source .venv/bin/activate         # macOS / Linux
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

- API: <http://127.0.0.1:8000>
- Interactive docs (Swagger): <http://127.0.0.1:8000/docs>

On first start the database (`backend/skillswap.db`) is created and seeded
automatically. Delete that file to reset to the demo data.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite proxies `/api` requests to the backend on
port 8000, so no CORS setup is needed during development.

### Demo accounts

All demo users use the password **`password123`**.

| Email               | Name         | Teaches                | Wants to learn        |
| ------------------- | ------------ | ---------------------- | --------------------- |
| `aisha@example.com` | Aisha Rahman | React, TypeScript      | Guitar, Spanish       |
| `marco@example.com` | Marco Silva  | Guitar, Spanish        | React, Photography    |
| `priya@example.com` | Priya Nair   | UI Design, Figma       | Python, Public Speaking |
| `tom@example.com`   | Tom Becker   | Python, Cooking        | UI Design, Photography |
| `lena@example.com`  | Lena Fischer | Photography, Yoga      | Spanish, Cooking      |

Try logging in as **Aisha** and turning on *Only mutual matches* — Marco should
show up as a mutual match.

---

## How matching works

Every profile entry is a `UserSkill` with a `kind` of `offer` or `want`.

For the signed-in user **me** and another user **them**:

- `they_offer` = skills **they teach** that **I want to learn**
- `they_want` = skills **they want** that **I teach**
- A **mutual match** means both lists are non-empty.

Mutual matches get a score boost and appear first in browse results. The
`GET /api/users?mutual=true` endpoint returns only those.

## Swap lifecycle

```
pending ──accept──▶ accepted ──complete──▶ completed ──▶ reviews
   │                   │
   ├─decline──▶ declined
   └─cancel───▶ cancelled ◀──cancel──┘
```

Only the receiver can accept or decline a pending request. Either participant can
cancel a pending/accepted swap, and either can mark an accepted swap as completed.
Reviews are only accepted for completed swaps, once per participant.

---

## API overview

All routes are prefixed with `/api`. Authenticated routes need
`Authorization: Bearer <token>`.

| Method | Path                        | Description                                  |
| ------ | --------------------------- | -------------------------------------------- |
| GET    | `/health`                   | Health check                                 |
| POST   | `/auth/register`            | Create account, returns token + profile      |
| POST   | `/auth/login`               | Log in, returns token + profile              |
| GET    | `/auth/me`                  | Current user with skills                     |
| GET    | `/users`                    | Browse/search users (`q`, `skill`, `mutual`) |
| GET    | `/users/{id}`               | Public profile + match info                  |
| PATCH  | `/users/me`                 | Update profile fields                        |
| POST   | `/users/me/skills`          | Add/update an offer or want                  |
| DELETE | `/users/me/skills/{linkId}` | Remove a skill from your profile             |
| GET    | `/users/{id}/reviews`       | Reviews received by a user                   |
| GET    | `/skills`                   | Skill catalog with offer/want counts         |
| POST   | `/swaps`                    | Propose a swap                               |
| GET    | `/swaps`                    | List swaps (`box=all\|incoming\|outgoing`)   |
| PATCH  | `/swaps/{id}`               | Change status                                |
| POST   | `/swaps/{id}/reviews`       | Review a completed swap                      |

---

## Project structure

```
skillswap/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, startup/seed
│   │   ├── models.py        # User, Skill, UserSkill, SwapRequest, Review
│   │   ├── schemas.py       # Pydantic request/response models
│   │   ├── serializers.py   # Matching + response shaping
│   │   ├── security.py      # bcrypt + JWT helpers
│   │   ├── deps.py          # Auth dependency
│   │   ├── seed.py          # Demo users, skills, swaps, reviews
│   │   └── routers/         # auth, users, skills, swaps, reviews
│   ├── tests/test_api.py    # End-to-end API tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── pages/           # Login, Register, Browse, Profile, Me, Requests
│       ├── components/      # Navbar, cards, modals, avatars, tags
│       ├── auth.tsx         # Auth context
│       ├── api.ts           # Fetch wrapper + error handling
│       └── styles.css       # Dark, responsive UI
└── README.md
```

---

## Tests

```powershell
cd backend
pip install -r requirements-dev.txt
python -m pytest -q
```

The suite covers registration/login, duplicate emails, skill management, mutual
matching, the full swap lifecycle, permission checks, duplicate-request guards,
reviews, and rating aggregation. It runs against a temporary SQLite database.

## Configuration

Copy `backend/.env.example` to `backend/.env` and adjust as needed.

| Variable                     | Default                         | Purpose                            |
| ---------------------------- | ------------------------------- | ---------------------------------- |
| `DATABASE_URL`               | `sqlite:///./skillswap.db`      | SQLAlchemy connection string       |
| `SECRET_KEY`                 | `dev-secret-change-me`          | JWT signing key — change in prod   |
| `ACCESS_TOKEN_EXPIRE_MINUTES`| `10080` (7 days)                | Token lifetime                     |
| `CORS_ORIGINS`               | `http://localhost:5173,...`     | Allowed frontend origins           |
| `SEED_ON_START`              | `true`                          | Seed demo data if DB is empty      |

## Troubleshooting

- **`npm.ps1 cannot be loaded because running scripts is disabled`** — PowerShell
  execution policy. Either use `npm.cmd install` / `npm.cmd run dev`, or run
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.
- **`Cannot reach the API`** in the UI — make sure the backend is running on port
  8000 and start the frontend with `npm run dev` (it uses a Vite proxy).
- **SQLAlchemy DLL blocked on Windows** — newer SQLAlchemy wheels ship a compiled
  helper that some Application Control policies reject. `requirements.txt` pins
  `SQLAlchemy==2.0.36`, which works in those environments. Remove the pin on a
  machine without that restriction.

## Deploying to Vercel

The repo root contains a `vercel.json` that deploys both parts as services in a
single Vercel project:

- `backend` (FastAPI) is reachable publicly only under `/api/*`.
- `frontend` (Vite) serves the SPA and all other paths.
- No service bindings are required because the browser calls the API through the
  public `/api` rewrite. The Vite frontend is static and makes no server-side
  calls to the backend.

Set these environment variables in the Vercel project:

| Variable       | Required | Notes                                                        |
| -------------- | -------- | ------------------------------------------------------------ |
| `SECRET_KEY`   | Yes      | Long random JWT signing key (32+ characters).                |
| `DATABASE_URL` | No       | Postgres URL for durable data. Defaults to `/tmp` SQLite on Vercel, which is ephemeral per function instance. |
| `CORS_ORIGINS` | No       | Only needed if the frontend is served from a different origin. |

For durable production data, point `DATABASE_URL` at a hosted Postgres database
(for example Neon or Vercel Postgres) and add a matching driver such as
`psycopg[binary]` to `backend/requirements.txt`.

## License

MIT — do whatever you like with it.
