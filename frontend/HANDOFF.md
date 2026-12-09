# HireBridge frontend handoff

## Run
Copy this frontend folder into a feature branch after backing up local changes. Run `npm install`, `cp .env.example .env` (only if no .env exists), `npm run dev`. Default mock mode: candidate@test.com / any password >=6 characters. `npm run build` and `node --test tests/home-adapter.test.js`.

## Scope and limitations
- Existing React/Vite/Tailwind stack, layouts and teammate modules retained. Candidate pages are marked Đức in frontend README; coordinate ownership before merge.
- Real API mode (`VITE_USE_MOCK=false`, `VITE_API_URL=http://localhost:5000/api`): public home list/detail/company and candidate GET/PUT adapters. Login/register endpoints are placeholders in supplied backend; authenticated browser flow cannot be verified until Nhi implements login. Auth response mapping assumes {token,user}; confirm with Nhi. No token bypass added.
- Mock mode: job filters including min/max salary, profile editing, education/experience list CRUD, portfolio links, visibility, saved jobs, estimated completeness. Mock state persists locally and is not secure or server data. Profile completeness formula is proposed, not backend contract. CV/avatar inputs intentionally disabled in both modes because upload/storage middleware and endpoints are missing. Education/experience edits replace arrays via Phase 1 PUT, not independent Phase 2 endpoints.
- Real mode advanced filters disabled, saved jobs/portfolio/visibility disabled; need Phase 2 backend contracts and implementation. Company real page uses the latest 10 approved jobs returned by backend. Catalog endpoint absent; no fabricated real catalog.
- Existing employer/consultant mock workflows preserved, real endpoints unverified. Other TODO modules (admin, assessment, applications, notifications, skill gap, referrals, employer dashboard, forgot password) are not completed. Coordinate with owners.
- No backend or secret files included. Original upload contains backend/.env; do not commit or share it; rotate credentials if exposed.
- Validation: source parser and local import path check, 3 adapter unit tests. npm dependency installation unavailable in this environment, so production build and browser/end-to-end testing are NOT verified.

## Suggested atomic commits (stage only relevant files; test each)
1. `fix(frontend): align API base URL and mock defaults` — .env.example, src/api/client.js, src/mocks/utils.js
2. `feat(home): adapt public job and company API responses` — src/api/homeAdapter.js, src/api/jobApi.js, src/api/companyApi.js, src/api/catalogApi.js, src/features/jobs/pages/CompanyPage.jsx, src/features/jobs/pages/JobDetailPage.jsx (save-job imports require candidateApi, so stage that page in step 5 instead; company and job adapters can work independently)
3. `feat(home): add latest jobs and mock salary filters` — src/features/home/pages/HomePage.jsx, src/features/jobs/pages/JobListPage.jsx, src/features/jobs/components/JobFilters.jsx
4. `fix(auth): normalize session roles and isolate mock sessions` — src/auth/AuthContext.jsx, src/api/authApi.js, src/features/auth/pages/LoginPage.jsx
5. `feat(candidate): implement profile and saved-job demo workflows` — src/api/candidateApi.js, src/features/candidate/pages/*.jsx, src/features/jobs/pages/SavedJobsPage.jsx, src/features/jobs/pages/JobDetailPage.jsx
6. `fix(ui): improve responsive navigation and loading buttons` — src/layouts/*.jsx, src/components/ui/Button.jsx
7. `test(home): cover backend response adapters` — tests/home-adapter.test.js
8. `docs(frontend): document integration gaps` — HANDOFF.md
These are suggested groups, not executed Git commits. Preserve actual meaningful history; do not create empty commits.
