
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
![Status](https://img.shields.io/badge/Status-In_Development-yellow)

---

## Table of Contents

- [Project Overview](#1-project-overview)
- [System Actors](#2-system-actors)
- [Development Status](#3-development-status)
- [Technology Stack](#4-technology-stack)
- [System Architecture](#5-system-architecture)
- [Repository Structure](#6-repository-structure)
- [Getting Started](#7-getting-started)
- [API Documentation](#8-api-documentation)
- [Database Design](#9-database-design)
- [Testing](#10-testing)
- [Development Roadmap](#11-development-roadmap)
- [Team and Responsibilities](#12-team-and-responsibilities)
- [Git Workflow](#13-git-workflow)
- [Project Documentation](#14-project-documentation)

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
- **Phase 2 — Extend:** Expand recruitment functionality, advanced filtering, profile management, moderation, and additional business rules.

> **Current Development Status**
>
> The core Home and Candidate backend APIs have been implemented. Home and Candidate frontend features are available for demonstration in Mock Mode. Real API integration, several Phase 2 backend features, and complete system testing remain in progress.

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

These responsibilities describe the intended system scope. Some workflows remain under development.

---

## 3. Development Status

### Phase 1 — Structure

| Module | Feature | Status |
| --- | --- | --- |
| Database | Core database schema | Implemented |
| Database | Sequelize models and associations | Implemented |
| Database | Initial SQL migration | Implemented |
| Database | Entity Relationship Diagram | Implemented |
| Database | Large-scale job seeding | Pending verification |
| Authentication | JWT middleware | Implemented |
| Authorization | Role-Based Access Control | Implemented |
| Authentication | Login and registration integration | Pending |
| Home Backend | Approved job listing | Implemented |
| Home Backend | Pagination | Implemented |
| Home Backend | Job detail API | Implemented |
| Home Backend | Company detail API | Implemented |
| Candidate Backend | Profile retrieval API | Implemented |
| Candidate Backend | Profile update API | Implemented |
| Candidate Backend | Request validation | Implemented |
| Candidate Backend | Protected routes | Implemented |
| Home Frontend | Home page | Available in Mock Mode |
| Home Frontend | Job listing and pagination | Available in Mock Mode |
| Home Frontend | Job detail page | Available in Mock Mode |
| Home Frontend | Company detail page | Available in Mock Mode |
| Candidate Frontend | Candidate dashboard | Available in Mock Mode |
| Candidate Frontend | Personal information management | Available in Mock Mode |
| Candidate Frontend | Education, skills, and experience | Available in Mock Mode |
| Candidate Frontend | Career preferences | Available in Mock Mode |
| Frontend | API clients and response adapters | Implemented |
| Frontend | Real API integration testing | Pending |
| Employer | Company and job management | In development |
| Consultant | Verification and moderation | In development |
| Administrator | Administrative workflows | In development |

### Phase 2 — Extend

| Feature | Frontend Status | Backend Status |
| --- | --- | --- |
| Keyword search | Mock Mode | Pending |
| Location filtering | Mock Mode | Pending |
| Salary filtering | Mock Mode | Pending |
| Job level filtering | Mock Mode | Pending |
| Skills filtering | Mock Mode | Pending |
| Work type filtering | Mock Mode | Pending |
| Industry filtering | Mock Mode | Pending |
| Education management | Mock Mode | Phase 1 profile update available |
| Experience management | Mock Mode | Phase 1 profile update available |
| Project portfolio | Mock Mode | Pending |
| GitHub and demo links | Mock Mode | Pending |
| Profile visibility | Mock Mode | Pending |
| Save and unsave jobs | Mock Mode | Pending |
| Saved jobs page | Mock Mode | Pending |
| Profile completeness | Frontend estimate | Contract pending |
| CV PDF upload | Pending | Pending |
| Avatar upload | Pending | Pending |
| Skill assessment | Planned / Scaffolded | Pending verification |
| Job matching | Planned / Scaffolded | Pending verification |
| Job applications | Planned / Scaffolded | Pending verification |
| Notifications | Planned / Scaffolded | Pending verification |
| Dispute management | In development | Pending verification |
| Automated moderation | In development | Pending verification |

### Status Definitions

- **Implemented:** Source code for the feature has been developed.
- **Mock Mode:** The frontend workflow operates using local demonstration data.
- **Pending:** Implementation or integration has not been completed.
- **Pending verification:** Completion has not been confirmed through testing.
- **Scaffolded:** The initial project structure exists, but the complete workflow is not available.

Implementation status does not necessarily indicate that a feature has passed end-to-end testing.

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
| SQL | Schema migrations and seed data |
| Sequelize ORM | Database models and relationships |
| MySQL Workbench | Database administration and development |

### Development Tools

- Visual Studio Code
- Git and GitHub
- Postman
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

HireBridge supports two frontend runtime modes.

| Mode | Description |
| --- | --- |
| Mock Mode | Uses local demonstration data without requiring the backend or MySQL. |
| Real API Mode | Communicates with the Express backend and MySQL database. |

Mock Mode is intended for development, UI testing, and demonstrations. It is not a production authentication or data persistence mechanism.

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
└── README.md
```

---

## 7. Getting Started

### 7.1. Prerequisites

Before running the project, install the following software:

- Node.js 22 LTS or a compatible supported version
- npm
- Git
- MySQL 8.x for Real API Mode
- MySQL Workbench (optional)
- Postman (optional)

MySQL 8.0.16 or later is recommended for enforced CHECK constraints.

### 7.2. Clone the Repository

```bash
git clone https://github.com/hiimmei/hirebridge-web.git

cd hirebridge-web
```

Use the appropriate feature branch if required changes have not yet been merged into `main`.

### 7.3. Run Frontend in Mock Mode

Mock Mode is recommended for frontend development and UI demonstrations.

Navigate to the frontend directory:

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

Open the application:

http://localhost:5173

The backend and MySQL are not required when running in Mock Mode.

### 7.4. Demo Accounts

The following accounts are available for frontend demonstrations in Mock Mode.

| Role | Email | Password |
| --- | --- | --- |
| Candidate | candidate@test.com | 123456 |
| Employer | employer@test.com | 123456 |
| Consultant | consultant@test.com | 123456 |
| Administrator | admin@test.com | 123456 |

These accounts are demonstration identities only and are not production database accounts.

Some role-specific pages remain under development.

Mock data is stored in browser localStorage. To reset the mock database, remove the `hb_mock_db_v1` localStorage key.

### 7.5. Database Setup

From the repository root, initialize the database schema (`hirebridge_db` and all 7 Phase 1 tables):

```bash
mysql -u root -p < database/schema.sql
```
Next, populate the sample dataset (seeded role accounts, 10 sample companies, and 1,000 realistic jobs):

```bash
mysql -u root -p hirebridge_db < database/seed-data.sql
```
Alternatively, open and execute database/schema.sql followed by database/seed-data.sql sequentially in MySQL Workbench, or run the idempotent Node.js seeders from backend/
Do not execute unreviewed schema scripts against production data.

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

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

Public job listing API:

http://localhost:5000/api/home/jobs

### 7.7. Run Frontend in Real API Mode

Ensure that MySQL and the backend server are running.

Update `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
```

Restart the frontend development server:

```bash
npm run dev
```

The frontend will communicate with the backend REST API instead of using mock data.

> Real API integration is currently in progress. Authentication, advanced filtering, portfolio management, saved jobs, and file uploads may require additional backend implementation.

Public job listings require approved job records in the database. An empty database may return an empty job list.

### 7.8. Development Services

| Service | URL |
| --- | --- |
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| REST API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |
| MySQL | localhost:3306 |

---

## 8. API Documentation

### Base URL

```text
http://localhost:5000/api
```

### Implemented Core Endpoints

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/health` | Public |
| GET | `/home/jobs` | Public |
| GET | `/home/jobs/:id` | Public |
| GET | `/home/companies/:id` | Public |
| GET | `/candidate/profile` | Candidate |
| PUT | `/candidate/profile` | Candidate |

### Pagination

Example request:

```http
GET /api/home/jobs?page=1&pageSize=10
```

The public job listing returns approved jobs with pagination metadata.

### Authentication

Protected endpoints require a valid JWT in the Authorization header:

```http
Authorization: Bearer <token>
```

### Success Response

```json
{
  "success": true,
  "message": "Request completed successfully",
  "data": {}
}
```

### Error Response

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

HireBridge uses MySQL as its relational database and Sequelize as its Object-Relational Mapping layer.

### Core Database Tables

| Table | Description |
| --- | --- |
| `users` | User accounts, credentials, roles, and account status |
| `candidate_profiles` | Candidate personal and professional information |
| `companies` | Employer company profiles and verification information |
| `jobs` | Job postings, salaries, requirements, and moderation status |
| `saved_jobs` | Candidate-to-job bookmarks |
| `disputes` | User disputes and resolution tracking |
| `deletion_queues` | Moderation and deletion tracking |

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

### User Roles

```text
CANDIDATE
EMPLOYER
CONSULTANT
ADMIN
```

### Job Status

```text
PENDING
APPROVED
REJECTED
CLOSED
HIDDEN_TIER1
```

### Company Verification Status

```text
PENDING
VERIFIED_BY_CONSULTANT
APPROVED
REJECTED
HIDDEN_TIER1
```

### Dispute Status

```text
OPEN
IN_PROGRESS
ESCALATED
RESOLVED
```

### Deletion Queue Status

```text
PENDING_REVIEW
RESTORED
HARD_DELETED
AUTO_HARD_DELETED
```

### Database Conventions

- Plural snake_case table names.
- Snake_case column names.
- Unsigned auto-increment primary keys.
- Foreign key constraints.
- Unique constraints where required.
- Created and updated timestamps.
- UTF-8 character encoding using utf8mb4.
- Mandatory minimum and maximum salary values.
- Salary validation ensuring `salary_min <= salary_max`.
- Indexes supporting common database queries.

For the complete database schema and relationships, refer to:

  - [Database Schema SQL](database/schema.sql)
  - [Sample Seed Data SQL](database/seed-data.sql)
  - [Visual ER Diagram](database/ER-diagram.png)
  - [Entity Relationship Diagram Specification](docs/ERD.md)
  - [Database Documentation](database/README.md)
---

## 10. Testing

### Frontend Production Build

From the repository root:

```bash
cd frontend

npm run build
```

The production build output is generated in:

```text
frontend/dist/
```

### Frontend Unit Tests

```bash
cd frontend

node --test tests/home-adapter.test.js
```

### Latest Confirmed Frontend Results

**Testing date: December 9, 2026**

| Test | Result |
| --- | --- |
| Frontend development server | Passed |
| Production build | Passed |
| API response normalization | Passed |
| Missing skills and company handling | Passed |
| Approved company verification mapping | Passed |
| Home page rendering | Passed |
| Job listing rendering | Passed |
| Candidate profile rendering | Passed |
| Home and Job Listing mock functional checklist | Completed |
| Complete Candidate functional testing | Pending |
| Saved Jobs functional testing | Pending |
| Responsive testing | Pending |
| Real API integration | Pending |

### Frontend Unit Test Summary

```text
Tests:   3
Passed:  3
Failed:  0
Skipped: 0
```

### Production Build Summary

```text
Vite:                5.4.21
Modules transformed: 1765
Build time:           1.19 seconds
Result:               Successful
```

### Backend Integration Tests

With the local backend server running:

```bash
cd backend

node --test tests/candidate-profile.test.js
```

Candidate integration tests cover authentication, authorization, profile retrieval, profile updates, validation, and protection against unauthorized field changes.

These tests require dedicated local test fixtures, matching JWT configuration, and the implemented Candidate routes.

Run integration tests against development or test databases only.

### Performance Requirements

The system targets:

- Efficient database queries.
- Paginated job listings.
- Support for at least 1,000 seeded job records.
- Target response time below 3 seconds for the relevant job listing workflow.
- Responsive user interfaces.

Large-dataset performance testing remains pending.

---

## 11. Development Roadmap

### Phase 1 — Structure

#### Database Foundation

- [x] Core database models
- [x] Database relationships
- [x] Initial SQL migration
- [x] Entity Relationship Diagram
- [x] Clean database migration verification
- [x] Large-scale job seeding verification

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

**Course:** Web Application Development

**Project:** HireBridge — Recruitment Management Platform

**Institution:** International University — Vietnam National University, Ho Chi Minh City

**Project Type:** Final Course Project

---

<div align="center">

### HireBridge

**Bridging Talent and Opportunity**

Built for students, fresh graduates, and the next generation of professionals.

Web Application Development — Final Project

</div>
