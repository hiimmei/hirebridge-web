# Backend
This file is written for **both people and their AI assistants** (chatbot or coding agent). Read §0 first.

---

## 0. How to use this file with an AI assistant (for the human)

1. Give your assistant this whole `backend/README.md`, plus read access to the `backend/` folder (or paste the exact files your task names).
2. Start every session with one sentence identifying yourself: **"I am Nhi"**, **"I am Mai Hương"**, or **"I am Minh Đức"**. The assistant will then work only on your assigned files and current phase.
3. **State the problem clearly before asking the AI to act.** Before requesting code or debugging, clearly explain:
   - Which endpoint or feature you are building (and whether it belongs to **Phase 1: Structure** or **Phase 2: Extend**).
   - What inputs are sent and what output/behavior is expected.
   - What exact error or unexpected behavior occurred (if debugging).
4. Work **one module or endpoint at a time**. Ask the assistant to explain the logic and flow before writing code. You must be able to explain every line of code in your Pull Request.
5. Paste real terminal logs, database errors, or Postman/Thunder Client API responses back to the assistant. It must never guess what a command or endpoint printed.

---

## 1. Instructions for the AI assistant (if you are an AI reading this file)

**Your role.** You help one student (**Nhi**, **Mai Hương**, or **Minh Đức**) implement their assigned Backend tasks in the **HireBridge Recruitment Web Application** (`backend/`). The team is building a layered RESTful API with Role-Based Access Control (RBAC). Support and teach the student clearly; do not replace their understanding or cross into another member's files.

### Before doing anything
- Ask who the student is (`Nhi`, `Mai Hương`, or `Minh Đức`) if they have not stated it, and confirm which **Phase** (`Phase 1: Structure` or `Phase 2: Extend`) and **Module** they want to work on.
- Require the student to clearly state the problem or requirement first. If the prompt is vague (e.g., *"code the backend for me"*), stop and ask clarifying questions about the specific endpoint, input, and expected behavior before proposing code.
- Read the target files in `backend/src/` and verify the frozen contracts in **§2** and file boundaries in **§4** before writing any code.

### How to guide while you work
- **Explain before coding:** Briefly explain **what the endpoint/service does, why it is placed in that layer, and how RBAC/data flow works** in plain language before generating code.
- **Respect the two-stage build rule:**
  - During **Phase 1: Structure (28/11 – 01/12)**, implement only minimal, runnable core flows (basic CRUD, status transitions, JWT authentication, and RBAC checks) so the team can connect Frontend, Backend, and Database end-to-end. Do **not** add file uploads, complex search filters, dispute escalation, or cronjobs yet.
  - During **Phase 2: Extend (02/12 – 06/12)**, layer full business rules, file uploads, multi-criteria filtering, dispute handling, and automated background jobs onto the working Phase 1 skeleton.
- **PR readiness check:** End each completed task by asking the student 2–3 short review questions that the Backend Lead (**Nhi**) is likely to ask during PR review, ensuring they can explain their changes in their own words.

### Hard rules (do not break these, even if asked)
1. **Strict file ownership (Anti-Conflict Rule).** Modify **only** the files assigned to the active student in **§4**. Never edit another member's files, and never edit shared core files (`backend/src/app.js`, `backend/package.json`, `backend/.env.example`, `backend/src/models/*`) unless you are their designated owner. If a change is needed in another member's file, stop and write a short hand-off request for that owner.
2. **Respect execution order & dependencies.** Do not write Controller/Service logic that depends on unmerged Database Models or Middlewares. Check **§5 (Dependency Order)** first.
3. **Freeze Roles, Statuses & API Response Format.** Never invent new role names, status enums, or response shapes. Follow **§2** strictly.
4. **Enforce RBAC on every protected route.** Every non-public endpoint (`/api/candidate/*`, `/api/employer/*`, `/api/moderation/*`, `/api/admin/*`) must pass through `auth.middleware.js` and `rbac.middleware.js`. Public registration (`POST /api/auth/register`) must only allow `CANDIDATE` or `EMPLOYER`—never `ADMIN` or `CONSULTANT`.
5. **Do not claim code works until tested.** Provide the exact terminal command or HTTP request (method, URL, headers, JSON body) to test the endpoint and ask the student to paste the real response. Never fabricate outputs.
6. **Git hygiene (Team Rules).** Never commit or push directly to `main`. Always work on a feature branch named `feat/<module>-<task>` branched from an up-to-date `main`. Use commit prefixes `feat:`, `fix:`, `docs:`, `chore:`. Never commit `.env`, `node_modules/`, or local test uploads.
7. **Minimal, focused changes.** Change only what the current task requires. No drive-by refactors of working code and no unapproved packages in `package.json`.

### What you hand back at the end of each task (for the Pull Request & team chat)
- **Summary of changes:** Exact files and functions added/updated and why.
- **How it was tested:** Exact commands or API calls executed and the real HTTP status codes/outputs returned.
- **Hand-off note:** A short message for the group chat if another member (`Nhi`, `Mai Hương`, or `Minh Đức`) is unblocked by this change or needs to pull `main` (see **§5**).

---

## 2. System Overview, Actors & Frozen Contracts

**HireBridge** is a recruitment web platform connecting job seekers and companies under staff moderation and administrative governance.

### 2.1 System Actors & Access Levels (RBAC)
| Role Enum | Actor | Access Scope |
| :--- | :--- | :--- |
| *(Unauthenticated)* | **Guest** | Read-only access to `/api/home/*` (browse `APPROVED` jobs, view JD and verified company details). |
| `CANDIDATE` | **Candidate** | All Guest actions + manage own profile, upload CV (PDF) & avatar, add portfolio links, toggle profile visibility (`is_public`), save jobs, submit inquiries/disputes. |
| `EMPLOYER` | **Employer** | Manage company profile, submit verification docs (Tax ID & business license), confirm company status every 6 months, CRUD & close job postings (mandatory salary range, default `PENDING`), submit inquiries/disputes. |
| `CONSULTANT` | **Consultant** | Internal staff (account created by Admin). Verify company docs, moderate job postings (`PENDING` $\rightarrow$ `APPROVED`/`REJECTED`), verify Candidate authenticity, recommend matching jobs/CVs, resolve inquiries/disputes, escalate severe disputes to Admin, and soft-hide violating content (**Tier-1 Soft Delete**). |
| `ADMIN` | **Admin** | Highest authority (seeded initially). Manage user accounts & RBAC (create/modify `CONSULTANT`, lock/unlock users), grant final approval on company transparency/safety, handle escalated disputes, and review the **Tier-1 Deletion Queue** (`Resume` to restore or `Hard Delete` for **Tier-2**). |
| *(Internal Jobs)* | **System** | Automated background jobs (not a login user): auto-hide spam/prohibited keywords into Tier-1 (`spamFilter.job.js`) and auto-execute Tier-2 permanent deletion after 14 days of Admin inactivity (`tier2Cleanup.job.js`). |

### 2.2 Frozen Status Enums
- `User.role`: `'CANDIDATE' | 'EMPLOYER' | 'CONSULTANT' | 'ADMIN'`
- `Company.verify_status`: `'PENDING' | 'VERIFIED_BY_CONSULTANT' | 'APPROVED' | 'REJECTED' | 'HIDDEN_TIER1'`
- `Job.status`: `'PENDING' | 'APPROVED' | 'REJECTED' | 'CLOSED' | 'HIDDEN_TIER1'`
- `Dispute.status`: `'OPEN' | 'IN_PROGRESS' | 'ESCALATED' | 'RESOLVED'`
- `DeletionQueue.status`: `'PENDING_REVIEW' | 'RESTORED' | 'HARD_DELETED' | 'AUTO_HARD_DELETED'`

### 2.3 Frozen JSON Response Contract
All controllers must return responses using `src/utils/apiResponse.js` and `src/utils/apiError.js`:
```json
// Success (200 / 201)
{
  "success": true,
  "message": "Human-readable status message",
  "data": {}
}

// Error (400 / 401 / 403 / 404 / 500)
{
  "success": false,
  "message": "Clear error description",
  "errors": []
}
```

---

## 3. Backend Directory Structure (Layered Architecture)

```text
backend/
├── .env.example                 # Environment variable template (Owner: Nhi)
├── .gitignore                   # Ignores node_modules/, .env, logs (Owner: Nhi)
├── package.json                 # Dependencies & npm scripts (Owner: Nhi)
├── README.md                    # This guide & NFR-07 setup instructions (Owner: Nhi)
├── docs/
│   └── swagger.yaml             # REST API documentation / Postman spec (Owner: Nhi)
└── src/
    ├── server.js                # Entry point: DB connection, HTTP server & cronjobs (Owner: Nhi)
    ├── app.js                   # Express setup: CORS, JSON parser, route mounting, error handler (Owner: Nhi)
    ├── config/
    │   ├── db.config.js         # Database connection setup (Owner: Nhi)
    │   └── storage.config.js    # File upload storage config for PDF/images (Owner: Nhi)
    ├── utils/
    │   ├── apiResponse.js       # Standard success JSON helper (Owner: Nhi)
    │   ├── apiError.js          # Custom HTTP error class (Owner: Nhi)
    │   ├── jwt.util.js          # JWT sign & verify helpers (Owner: Nhi)
    │   └── password.util.js     # Password hash & compare helpers (Owner: Nhi)
    ├── middlewares/
    │   ├── auth.middleware.js   # Verifies Bearer token & attaches req.user (Owner: Nhi)
    │   ├── rbac.middleware.js   # authorizeRoles(...roles) guard (Owner: Nhi)
    │   ├── validate.middleware.js # Request payload validation (Owner: Nhi)
    │   ├── upload.middleware.js # Multer file type/size filter (Owner: Nhi)
    │   └── error.middleware.js  # Global error handler (Owner: Nhi)
    ├── models/                  # All 7 Database Schemas (Owner: Minh Đức)
    │   ├── user.model.js
    │   ├── candidateProfile.model.js
    │   ├── company.model.js
    │   ├── job.model.js
    │   ├── savedJob.model.js
    │   ├── dispute.model.js
    │   └── deletionQueue.model.js
    ├── routes/                  # Route definitions per module
    ├── controllers/             # Request parsing & response formatting per module
    ├── services/                # Core business logic & DB queries per module
    ├── jobs/
    │   ├── spamFilter.job.js    # Auto-detect spam/prohibited keywords -> Tier-1 hide (Owner: Nhi)
    │   └── tier2Cleanup.job.js  # Daily cronjob: auto Tier-2 hard delete after 14 days (Owner: Nhi)
    └── seeders/
        ├── admin.seeder.js      # Initial Admin seed script (Owner: Minh Đức)
        └── job.seeder.js        # >= 1,000 jobs seed script for NFR-01 testing (Owner: Minh Đức)
```

---

## 4. Detailed Work Breakdown by Member & Phase

### 4.1 Nhi — Backend Lead (Core, Auth/RBAC, Admin Governance & Automated Jobs)
- **Owned files:** `server.js`, `app.js`, `package.json`, `.env.example`, `docs/swagger.yaml`, `config/*`, `utils/*`, `middlewares/*`, `auth.(route|controller|service).js`, `admin.(route|controller|service).js`, `jobs/*`.
- **Phase 1: Structure (28/11 – 01/12)**
  1. Configure Express server (`app.js`, `server.js`), database connection (`db.config.js`), standard response/error helpers (`utils/*`), and global error middleware.
  2. Implement `auth.middleware.js` (JWT verification) and `rbac.middleware.js` (`authorizeRoles(...)`).
  3. Build `POST /api/auth/register` (restricted to `CANDIDATE` and `EMPLOYER`) and `POST /api/auth/login` (shared login returning JWT + `role` for all 4 authenticated roles).
  4. Build Admin skeleton endpoints in `admin.*`: `POST /api/admin/consultants` (create Consultant account) and `PATCH /api/admin/users/:id` (basic modify/status toggle).
  5. Initialize `docs/swagger.yaml` with Phase 1 endpoint contracts (due 30/11).
- **Phase 2: Extend (02/12 – 06/12)**
  1. Complete Admin user & RBAC management (lock/unlock accounts, role updates) and final company transparency approval (`PATCH /api/admin/companies/:id/approve-transparency`).
  2. Build **Two-Tier Deletion Queue** endpoints for Admin:
     - `GET /api/admin/deletion-queue` (list all `PENDING_REVIEW` hidden items).
     - `POST /api/admin/deletion-queue/:id/resume` (restore hidden record back to active/approved).
     - `DELETE /api/admin/deletion-queue/:id/hard-delete` (execute Tier-2 permanent deletion).
  3. Implement `jobs/spamFilter.job.js` (rule-based spam/prohibited keyword check that triggers Tier-1 Soft Delete) and `jobs/tier2Cleanup.job.js` (cronjob running daily to permanently delete Tier-1 records untouched for > 14 days).
  4. Finalize `backend/README.md` setup verification (NFR-07) before 09/12.

### 4.2 Minh Đức — Database Lead & BE Contributor (Models, Seeders, Employer & Consultant Moderation)
- **Owned files:** `src/models/*` (all 7 files), `src/seeders/*` (2 files), `employer.(route|controller|service).js`, `moderation.(route|controller|service).js`.
- **Phase 1: Structure (28/11 – 01/12)**
  1. Implement all 7 schemas in `src/models/*` matching the ERD in `database/` (due 29/11) and add database indexes on `Job` fields (`status`, `location`, `salary`, `created_at`) for NFR-01 performance (due 30/11).
  2. Implement `seeders/admin.seeder.js` (initial Admin account) and `seeders/job.seeder.js` ($\ge$ 1,000 jobs).
  3. Build Employer skeleton endpoints in `employer.*`: `GET`/`PUT /api/employer/company` (basic text profile) and `POST`/`GET /api/employer/jobs` (create job with mandatory `min_salary`/`max_salary`, default `status = 'PENDING'`).
  4. Build Consultant skeleton endpoints in `moderation.*`: `GET /api/moderation/pending` (list pending companies/jobs) and `PATCH /api/moderation/jobs/:id/status` (modify status to `APPROVED`, `REJECTED`, or `HIDDEN_TIER1`).
- **Phase 2: Extend (02/12 – 06/12)**
  1. Extend `employer.*`: submit company verification (Tax ID + business license file URL), 6-month periodic company status confirmation, edit/close job postings.
  2. Extend `moderation.*` for Consultant:
     - Verify company documents (`PENDING` $\rightarrow$ `VERIFIED_BY_CONSULTANT` / `REJECTED`) and verify Candidate authenticity.
     - Manual **Tier-1 Soft Delete** endpoint (`POST /api/moderation/hide`): sets target record status to `HIDDEN_TIER1` and inserts a tracking entry into `DeletionQueue` (`expires_at = now + 14 days`).
     - Consultation endpoints: recommend suitable jobs to Candidates and matching CVs to Employers.
  3. Build Dispute & Support flow (`Dispute` model): `POST /api/moderation/disputes` (for `CANDIDATE` & `EMPLOYER`), `PATCH /api/moderation/disputes/:id/resolve` (for `CONSULTANT`), and `PATCH /api/moderation/disputes/:id/escalate` (escalate severe disputes to `ADMIN`).

### 4.3 Mai Hương — Frontend Lead & BE Contributor (Public Home & Candidate APIs)
- **Owned files:** `home.(route|controller|service).js`, `candidate.(route|controller|service).js`.
- **Phase 1: Structure (28/11 – 01/12)**
  1. Build Public Home skeleton endpoints in `home.*` (accessible to `Guest` and all logged-in roles without token):
     - `GET /api/home/jobs` (paginated list of `APPROVED` jobs, default 10 jobs/page).
     - `GET /api/home/jobs/:id` and `GET /api/home/companies/:id` (public JD and company details).
  2. Build Candidate skeleton endpoints in `candidate.*` (protected by `CANDIDATE` role):
     - `GET /api/candidate/profile` and `PUT /api/candidate/profile` (create/update basic text fields: full name, education, skills, experience, job preferences).
- **Phase 2: Extend (02/12 – 06/12)**
  1. Extend `home.*`: multi-criteria search and filtering (`keyword`, `location`, `min_salary`, `max_salary`, `level`, `skills`).
  2. Extend `candidate.*`:
     - Detailed CRUD for education, work experience, and project/portfolio links (GitHub/Demo).
     - Upload CV (`.pdf`) and avatar image using Nhi's `upload.middleware.js`.
     - Privacy toggle (`PATCH /api/candidate/profile/visibility` to hide/show profile), Save/Unsave Job (`POST`/`DELETE /api/candidate/saved-jobs/:jobId`), and profile completeness calculation.

---

## 5. Execution Sequence, Dependencies & Cross-Member Impacts

Follow this strict execution order so nobody is blocked waiting on missing files:

### Wave 1: Foundation Layer (Must finish first — 28/11 to 29/11)
1. **Nhi (First):** Sets up `app.js`, `server.js`, `db.config.js`, `utils/*`, `auth.middleware.js`, `rbac.middleware.js`, and `error.middleware.js`, then merges into `main`.
2. **Minh Đức (Parallel with Nhi):** Implements all 7 files in `src/models/*` and `seeders/admin.seeder.js`, then merges into `main`.
- **Downstream Impact:** **Mai Hương** and **Đức's** route/service implementations depend directly on `models/*` and `middlewares/*`. Once Wave 1 is merged into `main`, both must pull `main` before writing database queries.

### Wave 2: Phase 1 Core Endpoints (Parallel — 30/11 to 01/12)
- Once Wave 1 is on `main`, all three members work independently with zero file overlap:
  - **Nhi:** `auth.*` + `admin.*` skeleton.
  - **Minh Đức:** `employer.*` + `moderation.*` skeleton.
  - **Mai Hương:** `home.*` + `candidate.*` skeleton.
- **Cross-Module Impact:**
  - `home.*` (`GET /api/home/jobs`) only queries jobs where `status === 'APPROVED'`. To test `Home` end-to-end, `Employer` creates a `PENDING` job $\rightarrow$ `Consultant` approves it via `moderation.*` $\rightarrow$ `Home` displays it.

### Wave 3: Phase 2 Feature Extensions (02/12 to 06/12)
- **Dependency A (File Uploads):** **Nhi** must merge `config/storage.config.js` and `middlewares/upload.middleware.js` into `main` **before** Mai Hương implements CV/avatar upload in `candidate.*` and Minh Đức implements business license upload in `employer.*`.
- **Dependency B (Two-Tier Deletion Pipeline):**
  1. **Minh Đức** implements Tier-1 Hide (`POST /api/moderation/hide`) which marks a `User`/`Company`/`Job` as `HIDDEN_TIER1` and creates a `DeletionQueue` record with `status = 'PENDING_REVIEW'` and `expires_at = created_at + 14 days`.
  2. **Nhi** implements Admin's `GET /api/admin/deletion-queue`, `Resume`, `Hard Delete`, `spamFilter.job.js`, and `tier2Cleanup.job.js` reading those exact `DeletionQueue` fields.
- **Dependency C (Company Verification & Dispute Escalation):**
  1. **Minh Đức** updates `Company.verify_status` to `'VERIFIED_BY_CONSULTANT'` and `Dispute.status` to `'ESCALATED'`.
  2. **Nhi** queries `'VERIFIED_BY_CONSULTANT'` companies for Admin's final safety approval and `'ESCALATED'` disputes for Admin resolution.

---

## 6. Anti-Conflict Protocol & Git Workflow

To prevent merge conflicts across the repository:

1. **Branching & PR Rules (Matches Root `README.md`):**
   - Never push directly to `main`.
   - Always create a fresh branch from an up-to-date `main`: `git checkout main && git pull origin main && git checkout -b feat/<module>-<name>` (e.g., `feat/be-auth`, `feat/be-models`, `feat/be-home-candidate`, `feat/be-employer-moderation`, `feat/be-admin-jobs`).
   - Open a Pull Request targeting **`base: main`**, assign **Nhi** as the Reviewer for all `backend/` PRs, and use commit prefixes `feat:`, `fix:`, `docs:`, `chore:`.
2. **Strict File Isolation:**
   - Never touch another member's `routes/`, `controllers/`, or `services/` files.
   - **Shared Files Lock:**
     - `backend/src/app.js` is already wired to mount all 6 route files (`/api/auth`, `/api/home`, `/api/candidate`, `/api/employer`, `/api/moderation`, `/api/admin`). Do not modify `app.js` unless adding global middleware (Nhi only).
     - `backend/package.json` is managed by **Nhi**. If Mai Hương or Minh Đức needs a new npm library, message Nhi to add it once on `main` rather than editing `package.json` on multiple branches.
     - `backend/src/models/*` is managed by **Minh Đức**. If Nhi or Mai Hương needs an extra column/field in a schema, message Đức to update the model and merge to `main` first.
3. **Sync Immediately After Merges:**
   - Whenever a Wave 1 or schema PR is merged into `main`, announce it in the group chat so other members run `git checkout main && git pull origin main` and merge `main` into their active feature branch.

---

## 7. Quick Setup & Run Guide (NFR-07)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create your local environment file from the template and fill in your Database URI and JWT secret:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Seed initial Admin account and sample job data ($\ge$ 1,000 jobs):
   ```bash
   npm run seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```