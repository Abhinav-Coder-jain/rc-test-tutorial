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

## Run the tests
```bash
cd backend
npm test                                   # unit + integration, pass/fail only
npm run test:unit                          # fast, no database (src/**/__tests__)
npm run test:integration                   # real HTTP + throwaway MongoDB (test/integration)
npm run test:coverage                      # all tests + coverage table; FAILS if any number < 80%
npm run test:watch                         # re-runs affected tests on every save
npx jest slugify                           # only test files whose path matches "slugify"
npx jest -t "6th project"                  # only tests whose name matches
open coverage/index.html                   # clickable report: red = lines no test ran

cd ../frontend
npm test                                   # Vitest, once
npm run test:watch                         # re-runs on save (press h for options)
npm run test:coverage                      # + coverage table; FAILS if any number < 80%
npx vitest run ProjectCard                 # only files matching "ProjectCard"

cd ../e2e                                  # needs `npm install` in backend/ and frontend/ first
npm install && npm run install-browsers    # once: Playwright + Chromium (~100 MB)
npm run e2e                                # starts MongoDB :27018, backend :4100, frontend :3100, runs all
npm run e2e:headed                         # same, but you watch the browser
npm run e2e:ui                             # visual runner: step through every action
npm run e2e:report                         # HTML report of the last run (screenshots/videos of failures)
```

## How a request flows
```
Browser ──/api/*──▶ Next.js (rewrite) ──▶ Express backend ──▶ MongoDB
```
On AWS, the load balancer sends `/api/*` straight to the backend. Everything else goes to the frontend.
