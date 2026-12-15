# RC Test Tutorial

This is a mini version of Recruit Craft (studio). It uses the same stack, so we can practise the whole flow:
**unit, integration and E2E tests → GitHub Actions blocks bad PRs → Jenkins → ECS.**

Progress tracker: [TUTORIAL_STEPS.md](TUTORIAL_STEPS.md)

## Stack (mirrors studio)
| | Studio repo | Here |
|---|---|---|
| Backend | studio-backend | `backend/`: Express 4, TypeScript, Mongoose 8, Zod |
| Frontend | studio-frontend | `frontend/`: Next.js 15 (App Router), React 18, Redux Toolkit, axios, Tailwind |
| Database | MongoDB | MongoDB (local: in-memory server, AWS: Atlas) |

## Run locally (3 terminals, Node 24)
```bash
# 1. Database (first run downloads MongoDB, ~100 MB)
cd backend && npm install && npm run db:local

# 2. Backend on http://localhost:4000
cd backend && cp .env.example .env && npm run dev

# 3. Frontend on http://localhost:3000
cd frontend && npm install && cp .env.example .env.local && npm run dev
```
Open http://localhost:3000. The page should show **Backend: ok**.

## How a request flows
```
Browser ──/api/*──▶ Next.js (rewrite) ──▶ Express backend ──▶ MongoDB
```
On AWS, the load balancer sends `/api/*` straight to the backend. Everything else goes to the frontend.
