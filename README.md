
# HireBridge

> An agency-managed recruitment marketplace for students, fresh graduates, and junior professionals.

**Web Application Development — Final Project**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![Sequelize](https://img.shields.io/badge/Sequelize-6-52B0E7?logo=sequelize&logoColor=white)
![JWT](https://img.shields.io/badge/Authentication-JWT-black)
![Status](https://img.shields.io/badge/Status-Phase_1_Completed-brightgreen)

---

## Table of Contents

- [1. Project Overview](#1-project-overview)
- [2. System Actors](#2-system-actors)
- [3. Development Status](#3-development-status)
- [4. Technology Stack](#4-technology-stack)
- [5. System Architecture](#5-system-architecture)
- [6. Repository Structure](#6-repository-structure)
- [7. Getting Started](#7-getting-started)
- [8. API Documentation](#8-api-documentation)
- [9. Database Design](#9-database-design)
- [10. Testing](#10-testing)
- [11. Development Roadmap](#11-development-roadmap)
- [12. Team and Responsibilities](#12-team-and-responsibilities)
- [13. Git Workflow](#13-git-workflow)
- [14. Project Documentation](#14-project-documentation)

---

## 1. Project Overview

HireBridge is an agency-managed recruitment platform designed to connect students, fresh graduates, and junior professionals with potential employers.

Unlike traditional professional networking platforms, HireBridge focuses on recruitment outcomes rather than social engagement. The platform aims to provide a transparent, reliable, and structured recruitment experience through verified companies, moderated job postings, candidate profiles, and consultant support.

### Project Objectives

- Simplify the recruitment process for early-career candidates.
- Provide transparent salary information.
- Improve the reliability of job postings and employer information.
- Support candidates in building professional profiles.
- Connect candidates with suitable employment opportunities.
- Provide consultant-assisted recruitment and moderation.
- Maintain a secure and scalable web application architecture.

### Core Product Values

| Value | Description |
| --- | --- |
| Transparency | Job postings provide clear salary ranges and requirements. |
| Trust | Company verification and job moderation support platform reliability. |
| Career Development | Candidates can manage skills, education, experience, and portfolios. |
| Accountability | Employer responsiveness and recruitment activities are intended to be monitored. |
| Human Support | Consultants assist candidates and employers throughout the recruitment process. |

The project is developed in two major phases:

- **Phase 1 — Structure:** Establish the core application architecture, database foundation, authentication, and essential recruitment workflows.
- **Phase 2 — Extend:** Expand recruitment functionality, advanced filtering, profile management, file uploads, moderation, automated jobs, and additional business rules.

> **Current Development Status**
>
> **Phase 1 — Structure** is complete across the Database (7-table schema, ER diagram, 1,000-job seeder) and Backend modules (`auth`, `admin`, `home`, `candidate`, `employer`, `moderation`), with the end-to-end job approval flow verified via Postman (`Employer creates PENDING job -> Consultant approves -> Public Home displays job`). Frontend Phase 1 workflows are available in Mock Mode while full Real API integration and Phase 2 extensions are in progress.

---

## 2. System Actors

HireBridge uses Role-Based Access Control (RBAC) to manage access to system resources.

| Actor | Role | Responsibilities |
| --- | --- | --- |
| Guest | Public | Browse approved jobs and public company information. |
| Candidate | `CANDIDATE` | Manage profiles, skills, education, experience, career preferences, portfolios, and saved jobs. |
| Employer | `EMPLOYER` | Manage company profiles, verification documents, and job postings. |
| Consultant | `CONSULTANT` | Verify companies, moderate recruitment activities, support candidates, and resolve disputes. |
| Administrator | `ADMIN` | Manage accounts, final approvals, escalated disputes, and deletion queues. |
| System | Automated | Perform automated spam filtering and scheduled cleanup. |

The System actor represents automated background processes and is not an authenticated user role.

---

## 3. Development Status

### Phase 1 — Structure

| Module | Feature | Status |
| --- | --- | --- |
| Database | Core 7-table schema (`database/schema.sql`) | Verified |
| Database | Sequelize models and associations | Verified |
| Database | Entity Relationship Diagram (`database/ER-diagram.png`, `docs/ERD.md`) | Verified |
| Database | Large-scale job seeding (`database/seed-data.sql` & `npm run seed`) | Verified |
| Authentication | JWT middleware, register, login, and `/auth/me` | Implemented |
| Authorization | Role-Based Access Control (`authorizeRoles`) | Verified |
| Home Backend | Approved job listing, pagination, job & company detail APIs | Verified |
| Candidate Backend | Profile retrieval, update, validation, and protected routes | Verified |
| Employer Backend | Company profile (`GET/PUT`) & job posting (`POST/GET`) | Verified (E2E) |
| Moderation Backend | Pending queue (`GET`) & job moderation (`PATCH`) | Verified (E2E) |
| Admin Backend | Consultant provisioning, user listing, and status/role updates | Implemented |
| Home Frontend | Home page, job listing, pagination, job & company details | Available in Mock Mode |
| Candidate Frontend | Candidate dashboard, personal info, education, skills, preferences | Available in Mock Mode |
| Employer & Consultant Frontend | Company profile, job form, employer jobs, approval queue | Available in Mock Mode |
| Frontend | API clients and response adapters | Implemented |
| Frontend | Full Real API integration testing | In progress |

### Phase 2 — Extend

| Feature | Frontend Status | Backend Status |
| --- | --- | --- |
| Advanced search & multi-criteria filtering | Mock Mode | Pending |
| Company verification submission & 6-month renewal | Mock Mode | Pending |
| Edit & close job postings | Mock Mode | Pending |
| Consultant company verification & Tier-1 soft hide (`DeletionQueue`) | Mock Mode | Pending |
| Dispute management (`Dispute` workflow) | Scaffolded | Pending |
| Admin final company approval & Tier-2 deletion queue | Scaffolded | Pending |
| Automated moderation (`spamFilter.job.js`, `tier2Cleanup.job.js`) | N/A | Pending |
| File uploads (Company logo, Candidate CV PDF & avatar) | Pending | Pending |
| Project portfolio, profile visibility & saved jobs | Mock Mode | Pending |
| Skill assessment, job matching, applications & notifications | Scaffolded | Pending |

### Status Definitions

- **Verified:** Implemented and confirmed through database, unit, integration, or end-to-end API testing.
- **Implemented:** Source code for the feature has been developed.
- **Mock Mode:** The frontend workflow operates using local demonstration data (`localStorage`).
- **Pending / Scaffolded:** Placeholder structure exists; full implementation is scheduled for Phase 2.

---

## 4. Technology Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based user interface |
| Vite 5 | Development server and production build |
| Tailwind CSS 4 | Styling and responsive layouts |
| React Router 6 | Client-side routing |
| TanStack Query | Server state and data fetching |
| Axios | HTTP communication |
| React Hook Form | Form management |
| Zod | Schema-based validation |
| Lucide React | User interface icons |
| Context API | Authentication and shared application state |
| localStorage | Mock data persistence |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime |
| Express.js 4 | RESTful API framework |
| Sequelize 6 | Object-relational mapping |
| mysql2 | MySQL database connection |
| JSON Web Token | Token-based authentication |
| bcryptjs | Password hashing |
| dotenv | Environment configuration |
| nodemon | Development server automation |

### Database

| Technology | Purpose |
| --- | --- |
| MySQL 8.x | Relational database management |
| SQL | Schema definition (`schema.sql`) and sample data (`seed-data.sql`) |
| Sequelize ORM | Database models and relationships |
| MySQL Workbench | Database administration and ERD generation |

### Development Tools

- Visual Studio Code
- Git and GitHub
- Postman / Thunder Client
- Node.js Test Runner
- MySQL Workbench
- OpenAPI / Swagger specification

---

## 5. System Architecture

HireBridge follows a layered client-server architecture with a separate frontend, backend, and relational database.

```mermaid
flowchart TD
    User[User] --> FE[React Frontend]
    FE --> Mode{Runtime Mode}

    Mode -->|Mock Mode| Mock[Mock API]
    Mock --> Local[(Browser localStorage)]

    Mode -->|Real API Mode| API[Express REST API]

    API --> Routes[API Routes]
    Routes --> Access{Protected Route?}

    Access -->|Yes| Auth[JWT Authentication]
    Auth --> RBAC[Role-Based Access Control]
    RBAC --> Controller[Controllers]

    Access -->|No| Controller

    Controller --> Service[Business Logic Services]
    Service --> ORM[Sequelize ORM]
    ORM --> DB[(MySQL Database)]
```

### Frontend Architecture

The frontend follows a feature-based architecture, separating application modules, reusable components, API clients, layouts, authentication, and utilities.

### Backend Architecture

The backend follows a layered architecture:

```text
HTTP Request
    |
    v
Routes
    |
    v
Authentication / Authorization Middleware
    |
    v
Controllers
    |
    v
Services
    |
    v
Sequelize Models
    |
    v
MySQL Database
```

### Runtime Modes

| Mode | Description |
| --- | --- |
| Mock Mode | Uses local demonstration data without requiring the backend or MySQL. |
| Real API Mode | Communicates with the Express backend and MySQL database. |

---

## 6. Repository Structure

```text
hirebridge-web/
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── app/
│   │   ├── auth/
│   │   ├── components/
│   │   ├── features/
│   │   │   ├── home/
│   │   │   ├── jobs/
│   │   │   ├── candidate/
│   │   │   ├── employer/
│   │   │   ├── consultant/
│   │   │   ├── admin/
│   │   │   ├── applications/
│   │   │   ├── assessment/
│   │   │   └── notifications/
│   │   ├── layouts/
│   │   ├── mocks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   ├── HANDOFF.md
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── seeders/
│   │   ├── jobs/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── docs/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── README.md
│
├── database/
│   ├── schema.sql
│   ├── seed-data.sql
│   ├── ER-diagram.png
│   └── README.md
│
├── docs/
│   ├── ERD.md
│   ├── API_CONTRACT.md
│   └── CONVENTIONS.md
│
├── report/
├── slides/
├── .gitignore
├── LICENSE
└── README.md
```

---

## 7. Getting Started

### 7.1. Prerequisites

Before running the project, install the following software:

- Node.js 22 LTS (or Node.js 18+)
- npm
- Git
- MySQL 8.x (`>= 8.0.16` recommended for enforced `CHECK` constraints)
- MySQL Workbench (optional)
- Postman / Thunder Client (optional)

### 7.2. Clone the Repository

```bash
git clone https://github.com/hiimmei/hirebridge-web.git
cd hirebridge-web
```

### 7.3. Run Frontend in Mock Mode

Mock Mode is recommended for quick frontend UI demonstrations without MySQL or the backend running:

```bash
cd frontend
npm install
```

Create the environment file if it does not already exist:

```bash
cp .env.example .env
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=true
```

Start the frontend development server:

```bash
npm run dev
```

Open the application at `http://localhost:5173`.

### 7.4. Test Accounts

#### Real API Mode Accounts (Seeded in MySQL)

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@hirebridge.vn` | `HireBridge@2026` |
| Consultant | `consultant@hirebridge.vn` | `HireBridge@2026` |
| Employer | `employer@hirebridge.vn` | `HireBridge@2026` |
| Candidate | `candidate@hirebridge.vn` | `HireBridge@2026` |

#### Frontend Mock Mode Accounts (`VITE_USE_MOCK=true`)

| Role | Email | Password |
| --- | --- | --- |
| Candidate | `candidate@test.com` | `123456` |
| Employer | `employer@test.com` | `123456` |
| Consultant | `consultant@test.com` | `123456` |
| Administrator | `admin@test.com` | `123456` |

Mock data is stored in browser `localStorage`. To reset the mock database, remove the `hb_mock_db_v1` key.

### 7.5. Database Setup

From the repository root, initialize the database schema (`hirebridge_db` and all 7 Phase 1 tables):

```bash
mysql -u root -p < database/schema.sql
```

Next, populate the sample dataset (seeded role accounts, 10 sample companies, and 1,000 realistic jobs):

```bash
mysql -u root -p hirebridge_db < database/seed-data.sql
```

Alternatively, open and execute `database/schema.sql` followed by `database/seed-data.sql` sequentially in MySQL Workbench, or run the idempotent Node.js seeders from `backend/`:

```bash
cd backend
node src/seeders/admin.seeder.js
npm run seed
```

> Do not execute unreviewed schema scripts against production data.

### 7.6. Backend Setup

From the repository root:

```bash
cd backend
npm install
```

Create the environment file if it does not already exist:

```bash
cp .env.example .env
```

Configure `backend/.env`:

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=hirebridge_db
DB_USER=root
DB_PASSWORD=your_local_mysql_password

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173
```

Replace the database password and JWT secret with your local configuration.

Start the backend server:

```bash
npm run dev
```

- Backend URL: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`
- Public job listing API: `http://localhost:5000/api/home/jobs`

### 7.7. Run Frontend in Real API Mode

Ensure that MySQL and the backend server are running, then update `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
```

Restart the frontend development server (`npm run dev`).

### 7.8. Development Services

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:5000` |
| REST API | `http://localhost:5000/api` |
| Health Check | `http://localhost:5000/api/health` |
| MySQL | `localhost:3306` |

---

## 8. API Documentation

### Base URL

```text
http://localhost:5000/api
```

### Implemented Phase 1 Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server health check |
| `POST` | `/auth/register` | Public | Register `CANDIDATE` or `EMPLOYER` account |
| `POST` | `/auth/login` | Public | Login for all roles (returns JWT + user) |
| `GET` | `/auth/me` | Authenticated | Get current authenticated user profile |
| `GET` | `/home/jobs` | Public | Paginated list of `APPROVED` jobs |
| `GET` | `/home/jobs/:id` | Public | Public job detail with company info |
| `GET` | `/home/companies/:id` | Public | Public company detail |
| `GET` | `/candidate/profile` | `CANDIDATE` | Retrieve candidate profile |
| `PUT` | `/candidate/profile` | `CANDIDATE` | Create or update candidate profile |
| `GET` | `/employer/company` | `EMPLOYER` | Retrieve employer's own company profile |
| `PUT` | `/employer/company` | `EMPLOYER` | Create or update company profile (basic text) |
| `POST` | `/employer/jobs` | `EMPLOYER` | Create job posting (mandatory salary, default `PENDING`) |
| `GET` | `/employer/jobs` | `EMPLOYER` | List employer's own jobs (paginated, optional status filter) |
| `GET` | `/moderation/pending` | `CONSULTANT` | List pending companies and jobs for moderation |
| `PATCH` | `/moderation/jobs/:id/status` | `CONSULTANT` | Update job status (`APPROVED`, `REJECTED`, `HIDDEN_TIER1`) |
| `POST` | `/admin/consultants` | `ADMIN` | Provision a new `CONSULTANT` account |
| `GET` | `/admin/users` | `ADMIN` | Paginated user list with optional role filter |
| `PATCH` | `/admin/users/:id` | `ADMIN` | Lock/unlock user account or update role |

### Authentication & Response Envelope

Protected endpoints require a Bearer token in the `Authorization` header:

```http
Authorization: Bearer <token>
```

**Success Response (`200` / `201`):**

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

**Error Response (`400` / `401` / `403` / `404` / `409` / `500`):**

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

### HTTP Status Codes

| Status | Description |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request or validation error |
| 401 | Missing or invalid authentication |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

### API Conventions

- RESTful endpoint naming.
- JSON request and response bodies.
- Consistent success and error response envelopes.
- Snake_case database fields.
- Uppercase role and status enumerations.
- JWT authentication for protected resources.
- Role-based authorization.
- Server-side request validation.
- Frontend response adapters for UI data normalization.

Additional API contracts must be reviewed and agreed upon before implementation.

For more information, refer to:

- [API Contract](docs/API_CONTRACT.md)
- [Backend Documentation](backend/README.md)
- [OpenAPI Specification](backend/docs/swagger.yaml)

---

## 9. Database Design

HireBridge uses MySQL 8.x as its relational database and Sequelize 6 as its ORM layer.

### Core Database Tables

| Table | Description |
| --- | --- |
| `users` | User accounts, credentials, roles, and account status |
| `candidate_profiles` | Candidate personal and professional information |
| `companies` | Employer company profiles and verification status |
| `jobs` | Job postings, mandatory salary ranges, requirements, and moderation status |
| `saved_jobs` | Candidate-to-job bookmarks (many-to-many junction table) |
| `disputes` | User disputes and resolution tracking |
| `deletion_queues` | Two-tier soft deletion and 14-day review tracking |

### Database Relationships

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o| COMPANIES : owns
    COMPANIES ||--o{ JOBS : publishes
    USERS ||--o{ SAVED_JOBS : saves
    JOBS ||--o{ SAVED_JOBS : bookmarked
    USERS ||--o{ DISPUTES : submits
    USERS o|--o{ DELETION_QUEUES : initiates
```

### Frozen Enumerations

- **User Roles:** `CANDIDATE`, `EMPLOYER`, `CONSULTANT`, `ADMIN`
- **Job Status:** `PENDING`, `APPROVED`, `REJECTED`, `CLOSED`, `HIDDEN_TIER1`
- **Company Verification Status:** `PENDING`, `VERIFIED_BY_CONSULTANT`, `APPROVED`, `REJECTED`, `HIDDEN_TIER1`
- **Dispute Status:** `OPEN`, `IN_PROGRESS`, `ESCALATED`, `RESOLVED`
- **Deletion Queue Status:** `PENDING_REVIEW`, `RESTORED`, `HARD_DELETED`, `AUTO_HARD_DELETED`

For the complete database schema and visual ER diagram, refer to:

- [Database Schema SQL](database/schema.sql)
- [Sample Seed Data SQL](database/seed-data.sql)
- [Visual ER Diagram](database/ER-diagram.png)
- [Entity Relationship Diagram Specification](docs/ERD.md)
- [Database Documentation](database/README.md)

---

## 10. Testing

### Frontend Production Build & Unit Tests

```bash
cd frontend
npm run build
node --test tests/home-adapter.test.js
```

**Latest Confirmed Frontend Results (December 9, 2026):**
- Production build (`Vite 5.4.21`): **Passed** (`1765 modules transformed` in `1.19s`)
- Adapter unit tests (`home-adapter.test.js`): **3/3 Passed**

### Backend Integration Tests

With the local backend server running:

```bash
cd backend

node --test tests/candidate-profile.test.js
node --test tests/home-job-detail.test.js
```

End-to-end verification of `employer.*` and `moderation.*` has also been confirmed via Postman against MySQL (`hirebridge_db`):
- Employer updates company profile (`verify_status` protected against client spoofing) and posts a new job (`201 Created`, default `PENDING`).
- Consultant approves the pending job (`200 OK`, `APPROVED`).
- Public Home (`GET /api/home/jobs/:id`) immediately serves the newly approved job (`200 OK`).

### Database Verification

After executing `database/schema.sql` and `database/seed-data.sql` (or running the Node.js seeders), verify table creation, seeded record counts, constraints, and indexes in MySQL:

```sql
USE hirebridge_db;

-- 1. Verify all 7 Phase 1 tables exist
SHOW TABLES;

-- 2. Verify seeded sample data (accounts, 10 companies, 1,000 jobs)
SELECT role, COUNT(*) AS total_users FROM users GROUP BY role;
SELECT COUNT(*) AS total_companies FROM companies;
SELECT status, COUNT(*) AS total_jobs FROM jobs GROUP BY status;

-- 3. Verify indexes supporting job listing and filtering performance
SHOW INDEX FROM jobs;
```

**Expected Verification Results:**

- All 7 tables (`users`, `candidate_profiles`, `companies`, `jobs`, `saved_jobs`, `disputes`, `deletion_queues`) are created with `utf8mb4` encoding and enforced foreign keys.
- `jobs` contains at least 1,000 realistic records distributed across statuses (`APPROVED`, `PENDING`, `REJECTED`, `CLOSED`).
- **Constraint check:** Attempting to insert a job where `salary_min > salary_max` is rejected by MySQL `CHECK` constraints (`MySQL >= 8.0.16`) as well as backend service validation.
- **Seeder idempotency check:** Running `node src/seeders/admin.seeder.js` and `npm run seed` consecutively from `backend/` completes without duplicate-key errors or duplicated records.

### Performance Requirements

- Paginated job listings backed by composite MySQL indexes on `jobs`.
- Verified dataset of 1,000+ realistic seeded job records.
- Target response time below 3 seconds (`NFR-01`) for paginated public job listing queries.

---

## 11. Development Roadmap

### Phase 1 — Structure

#### Database Foundation
- [x] Core database models and relationships
- [x] Initial SQL schema (`database/schema.sql`)
- [x] Visual Entity Relationship Diagram (`database/ER-diagram.png` & `docs/ERD.md`)
- [x] Clean database schema verification
- [x] Large-scale job seeding verification (`database/seed-data.sql` & `npm run seed`)

#### Backend Foundation

- [x] Express application structure
- [x] Database connection configuration
- [x] JWT middleware
- [x] Role-Based Access Control middleware
- [x] Home REST APIs
- [x] Candidate Profile REST APIs
- [ ] Login and registration integration
- [ ] Complete Employer workflows
- [ ] Complete Consultant workflows
- [ ] Complete Administrator workflows

#### Frontend Foundation

- [x] React application structure
- [x] Application routing
- [x] Shared UI components
- [x] API clients and response adapters
- [x] Mock Mode
- [x] Home page
- [x] Job listing page
- [x] Job detail page
- [x] Company detail page
- [x] Candidate dashboard
- [x] Candidate profile forms
- [x] Production build
- [x] Frontend adapter unit tests
- [ ] Complete Real API integration
- [ ] Complete frontend functional testing

### Phase 2 — Extend

#### Home Module

- [x] Advanced search interface in Mock Mode
- [x] Location filtering interface
- [x] Salary filtering interface
- [x] Job level filtering interface
- [x] Skills filtering interface
- [x] Work type filtering interface
- [ ] Advanced search backend implementation
- [ ] Real filtering API integration

#### Candidate Module

- [x] Education management interface
- [x] Experience management interface
- [x] Project portfolio interface
- [x] GitHub and demo link management
- [x] Profile visibility interface
- [x] Saved jobs interface
- [x] Frontend profile completeness estimate
- [ ] Portfolio backend APIs
- [ ] Profile visibility API
- [ ] Saved jobs backend APIs
- [ ] Final profile completeness calculation
- [ ] CV PDF upload
- [ ] Avatar upload
- [ ] Complete frontend-backend integration

#### Final Integration

- [ ] Authentication integration
- [ ] End-to-end testing
- [ ] Responsive testing
- [ ] Performance testing
- [ ] Security review
- [ ] UI/UX improvements
- [ ] Final project report
- [ ] Final presentation

---

## 12. Team and Responsibilities

| Member | Lead Role | Main Responsibilities |
| --- | --- | --- |
| Nhi | Backend Lead | Backend infrastructure, authentication, authorization, middleware, shared utilities, and API architecture |
| Mai Hương | Frontend Lead | Frontend development, UI/UX, API integration, Home and Candidate backend modules, and coordinated database implementation |
| Minh Đức | Database Lead | Database architecture, schema governance, ORM review, data consistency, and assigned business modules |

### Collaboration Principles

- Each member is responsible for their assigned modules.
- Shared architecture and API contracts must be reviewed before modification.
- Cross-module changes must be coordinated with the relevant module owners.
- Database schema changes must be reviewed before merging.
- Frontend and backend data contracts must remain consistent.
- Pull requests should include implementation details, testing results, and outstanding dependencies.

Detailed module ownership is maintained in the corresponding module README files.

---

## 13. Git Workflow

The project follows a feature-branch development workflow.

### Create a Feature Branch

```bash
git switch main

git pull --ff-only origin main

git switch -c feat/module-name
```

### Branch Naming Convention

```text
feat/feature-name
fix/bug-description
test/test-description
docs/documentation-name
refactor/module-name
```

### Conventional Commits

| Prefix | Purpose |
| --- | --- |
| `feat` | Introduce a new feature |
| `fix` | Resolve a bug |
| `docs` | Update documentation |
| `test` | Add or update tests |
| `refactor` | Improve code structure |
| `chore` | Maintenance and configuration |
| `style` | Formatting and style changes |
| `perf` | Performance improvements |

Examples:

```text
feat(home): implement approved job listing API

feat(candidate): implement profile update service

feat(frontend): integrate job and company API clients

test(frontend): cover API response normalization

docs: update project README
```

### Pull Request Workflow

1. Create a feature branch.
2. Implement changes in focused, meaningful commits.
3. Run the relevant tests.
4. Push the feature branch.
5. Create a Pull Request targeting `main`.
6. Request review from relevant team members.
7. Address review feedback.
8. Merge after approval.

Draft Pull Requests should be used for incomplete implementations or pending integrations.

### Development Rules

- Do not commit directly to `main`.
- Do not force-push shared branches without coordination.
- Keep commits focused and meaningful.
- Review changes before merging.
- Preserve meaningful commit history.
- Document incomplete features and dependencies.
- Do not commit environment files or credentials.

### Files That Must Not Be Committed

```text
.env
node_modules/
dist/
Local test uploads
Editor-generated scratch files
Database credentials
JWT secrets
Authentication tokens
```

Environment variables prefixed with `VITE_` are exposed to the browser and must not contain secrets.

---

## 14. Project Documentation

| Document | Description |
| --- | --- |
| [Frontend README](frontend/README.md) | Frontend architecture and development guide |
| [Frontend Handoff](frontend/HANDOFF.md) | Integration instructions and pending dependencies |
| [Backend README](backend/README.md) | Backend architecture and implementation rules |
| [Database README](database/README.md) | Database conventions and migration guide |
| [Entity Relationship Diagram](docs/ERD.md) | Database schema and relationships |
| [API Contract](docs/API_CONTRACT.md) | REST API specifications |
| [Coding Conventions](docs/CONVENTIONS.md) | Project development standards |
| [OpenAPI Specification](backend/docs/swagger.yaml) | API documentation specification |

Module documentation may contain earlier draft contracts. Any discrepancies should be reviewed and resolved with the relevant module owners before integration.

---

## Current Project Status

HireBridge is currently under active development.

The core database foundation, Home backend APIs, Candidate backend APIs, and Home/Candidate frontend interfaces have been implemented.

Frontend Phase 1 and selected Phase 2 workflows are available for demonstration in Mock Mode. Production build and frontend adapter unit tests have passed.

The next development milestones are:

1. Complete Real API integration for Home and Candidate modules.
2. Complete the remaining Phase 2 backend APIs.
3. Integrate authentication, registration, and file uploads.
4. Complete Employer, Consultant, and Administrator workflows.
5. Perform end-to-end, security, responsive, and performance testing.
6. Prepare the final project report and presentation.

The application is not yet considered production-ready.

---

## Academic Information

**Course:** Web Application Development (`IT093IU`)  
**Project:** HireBridge — Recruitment Management Platform  
**Institution:** International University — Vietnam National University, Ho Chi Minh City  
**Project Type:** Final Course Project

---

<div align="center">

### HireBridge

**Bridging Talent and Opportunity**

Built for students, fresh graduates, and the next generation of professionals.

</div>