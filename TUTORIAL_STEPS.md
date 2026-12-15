# RC Test Tutorial — Step Tracker

The goal is to practise the whole flow on a personal GitHub and AWS account before pitching it for Recruit Craft (studio-frontend + studio-backend).
The flow goes from code to PR, then automated tests that block a bad merge, then Jenkins, then ECS.

Legend: `[x]` done · `[~]` in progress · `[ ]` not started

## Part A: Build the app and tests locally
- [x] 1. Repo skeleton: `backend/` + `frontend/` on the studio stack
- [ ] 2. Mini app: signup/login, projects (create/rename/delete), publish, public page
- [ ] 3. Backend unit tests (Jest, DB mocked)
- [ ] 4. Backend integration tests (Supertest + in-memory MongoDB)
- [ ] 5. Frontend unit tests (Vitest + React Testing Library)
- [ ] 6. E2E tests (Playwright, real browser → full app)
- [ ] 7. Run everything locally; show results + coverage
- [ ] 8. Walkthrough of code + tests

## Part B: GitHub (CI and blocking bad PRs)
- [ ] 9. Create the GitHub repo on your personal account; first commit and push
- [ ] 10. GitHub Actions workflows: backend, frontend, e2e on every PR
- [ ] 11. Open a test PR and watch the checks run
- [ ] 12. Branch protection on `main`: the 3 checks are required
- [ ] 13. Demo: a buggy PR is blocked (red), then fixed (green) and merged

## Part C: AWS setup (personal account)
- [ ] 14. Root MFA, billing alarm (~$10), IAM admin user
- [ ] 15. AWS CLI configured locally
- [ ] 16. Dockerfiles for backend and frontend; build locally (Docker Desktop or Colima)
- [ ] 17. ECR repositories
- [ ] 18. MongoDB Atlas free cluster
- [ ] 19. App secrets in Secrets Manager

## Part D: Jenkins (CD)
- [ ] 20. EC2 instance with Jenkins and Docker
- [ ] 21. Jenkins first login, plugins, GitHub connection
- [ ] 22. IAM role for Jenkins (push to ECR, deploy to ECS)
- [ ] 23. Jenkinsfile: checkout → build → push to ECR → deploy to ECS
- [ ] 24. GitHub webhook: a merge to `main` triggers Jenkins

## Part E: ECS (where the app runs)
- [ ] 25. ECS cluster (Fargate)
- [ ] 26. Task definitions, with secrets from Secrets Manager
- [ ] 27. ALB: `/api` → backend, everything else → frontend
- [ ] 28. ECS services; first deploy live

## Part F: Full flow
- [ ] 29. End-to-end demo: branch → PR → tests → merge → Jenkins → ECS → live
- [ ] 30. Pitch notes for the manager (diagram, mapping to the studio repos, strategy)
- [ ] 31. Tear down the AWS resources
