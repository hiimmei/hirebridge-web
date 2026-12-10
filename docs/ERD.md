# HireBridge – Entity Relationship Diagram (ERD)
![HireBridge Phase 1 ER Diagram](../database/ER-diagram.png)
## 1. Overview

- Project: HireBridge
- Phase: Phase 1 – Core Database Foundation
- DBMS: MySQL 8.x
- ORM: Sequelize 6
- Database: hirebridge_db
- Charset: utf8mb4
- Collation: utf8mb4_unicode_ci
- Status: Pending Review

The Phase 1 database consists of seven core tables:

1. users
2. candidate_profiles
3. companies
4. jobs
5. saved_jobs
6. disputes
7. deletion_queues

---

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o| COMPANIES : owns
    COMPANIES ||--o{ JOBS : publishes
    USERS ||--o{ SAVED_JOBS : saves
    JOBS ||--o{ SAVED_JOBS : "saved by"
    USERS ||--o{ DISPUTES : reports
    USERS |o--o{ DELETION_QUEUES : initiates

    USERS {
        int id PK
        varchar email UK
        varchar password
        varchar full_name
        enum role
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    CANDIDATE_PROFILES {
        int id PK
        int user_id FK, UK
        varchar phone
        varchar address
        text bio
        json skills
        json preferences
        json education
        json experience
        json projects
        varchar cv_url
        varchar avatar_url
        boolean is_public
        datetime created_at
        datetime updated_at
    }

    COMPANIES {
        int id PK
        int user_id FK, UK
        varchar name
        int industry_id
        varchar size
        varchar website
        varchar address
        text description
        varchar logo_url
        varchar tax_code
        text license_note
        enum verify_status
        text reject_reason
        datetime created_at
        datetime updated_at
    }

    JOBS {
        int id PK
        int company_id FK
        varchar title
        text description
        text requirements
        varchar location
        enum level
        enum work_type
        int industry_id
        int salary_min
        int salary_max
        json skills
        enum status
        text reject_reason
        date deadline
        datetime created_at
        datetime updated_at
    }

    SAVED_JOBS {
        int id PK
        int user_id FK
        int job_id FK
        datetime created_at
        datetime updated_at
    }

    DISPUTES {
        int id PK
        int user_id FK
        varchar subject
        text description
        enum status
        text resolution
        datetime resolved_at
        datetime created_at
        datetime updated_at
    }

    DELETION_QUEUES {
        int id PK
        int user_id FK
        enum target_type
        int target_id
        varchar previous_status
        text reason
        enum status
        datetime expires_at
        datetime processed_at
        datetime created_at
        datetime updated_at
    }
```

---

## 3. Data Dictionary

### 3.1. users

Stores authentication and account information.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key, auto increment |
| email | VARCHAR(255) | No | Unique email address |
| password | VARCHAR(255) | No | Hashed password |
| full_name | VARCHAR(255) | No | User's full name |
| role | ENUM | No | User role |
| is_active | BOOLEAN | No | Account activation status, default false |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- UNIQUE (email)

### 3.2. candidate_profiles

Stores candidate profile and career information.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| user_id | INT UNSIGNED | No | References users.id |
| phone | VARCHAR(20) | Yes | Phone number |
| address | VARCHAR(255) | Yes | Candidate address |
| bio | TEXT | Yes | Personal introduction |
| skills | JSON | Yes | Candidate skills |
| preferences | JSON | Yes | Career preferences |
| education | JSON | Yes | Education history |
| experience | JSON | Yes | Work experience |
| projects | JSON | Yes | Project portfolio |
| cv_url | VARCHAR(500) | Yes | CV file URL |
| avatar_url | VARCHAR(500) | Yes | Avatar URL |
| is_public | BOOLEAN | No | Profile visibility, default false |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- UNIQUE (user_id)
- FOREIGN KEY (user_id) REFERENCES users(id)

### 3.3. companies

Stores employer company information.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| user_id | INT UNSIGNED | No | Company owner |
| name | VARCHAR(255) | No | Company name |
| industry_id | INT UNSIGNED | Yes | Industry identifier |
| size | VARCHAR(100) | Yes | Company size |
| website | VARCHAR(500) | Yes | Company website |
| address | VARCHAR(500) | Yes | Company address |
| description | TEXT | Yes | Company description |
| logo_url | VARCHAR(500) | Yes | Company logo |
| tax_code | VARCHAR(50) | Yes | Tax identification code |
| license_note | TEXT | Yes | Business license information |
| verify_status | ENUM | No | Verification status, default PENDING |
| reject_reason | TEXT | Yes | Verification rejection reason |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- UNIQUE (user_id)
- FOREIGN KEY (user_id) REFERENCES users(id)

### 3.4. jobs

Stores recruitment posts published by companies.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| company_id | INT UNSIGNED | No | References companies.id |
| title | VARCHAR(255) | No | Job title |
| description | TEXT | No | Job description |
| requirements | TEXT | Yes | Job requirements |
| location | VARCHAR(255) | No | Work location |
| level | ENUM | No | Experience level |
| work_type | ENUM | No | Working arrangement |
| industry_id | INT UNSIGNED | Yes | Industry identifier |
| salary_min | INT UNSIGNED | No | Minimum salary |
| salary_max | INT UNSIGNED | No | Maximum salary |
| skills | JSON | Yes | Required skills |
| status | ENUM | No | Job status, default PENDING |
| reject_reason | TEXT | Yes | Moderation rejection reason |
| deadline | DATE | Yes | Application deadline |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- FOREIGN KEY (company_id) REFERENCES companies(id)
- CHECK (salary_min <= salary_max)

### 3.5. saved_jobs

Junction table for the many-to-many relationship
between users and jobs.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| user_id | INT UNSIGNED | No | References users.id |
| job_id | INT UNSIGNED | No | References jobs.id |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- FOREIGN KEY (user_id) REFERENCES users(id)
- FOREIGN KEY (job_id) REFERENCES jobs(id)
- UNIQUE (user_id, job_id)

### 3.6. disputes

Stores disputes submitted by users.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| user_id | INT UNSIGNED | No | Reporting user |
| subject | VARCHAR(255) | No | Dispute subject |
| description | TEXT | No | Dispute description |
| status | ENUM | No | Dispute status, default OPEN |
| resolution | TEXT | Yes | Resolution details |
| resolved_at | DATETIME | Yes | Resolution timestamp |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- FOREIGN KEY (user_id) REFERENCES users(id)

### 3.7. deletion_queues

Supports the two-tier deletion workflow.

| Column | Data Type | Nullable | Description |
|---|---|---|---|
| id | INT UNSIGNED | No | Primary key |
| user_id | INT UNSIGNED | Yes | Actor responsible for the action |
| target_type | ENUM | No | Target entity type |
| target_id | INT UNSIGNED | No | Target entity identifier |
| previous_status | VARCHAR(50) | Yes | Previous entity status |
| reason | TEXT | No | Moderation reason |
| status | ENUM | No | Queue status, default PENDING_REVIEW |
| expires_at | DATETIME | No | Expiration timestamp |
| processed_at | DATETIME | Yes | Processing timestamp |
| created_at | DATETIME | No | Creation timestamp |
| updated_at | DATETIME | No | Last update timestamp |

Constraints:

- PRIMARY KEY (id)
- FOREIGN KEY (user_id) REFERENCES users(id)

Notes:

- user_id is nullable to support automated system actions.
- target_type and target_id form a polymorphic reference.
- target_id is not a physical foreign key.
- Target existence must be validated by the service layer.
- The default review period is 14 days.
- Deletion and restoration are handled by backend services.

---

## 4. Frozen Contracts

### 4.1. User Role

- CANDIDATE
- EMPLOYER
- CONSULTANT
- ADMIN

### 4.2. Company Verification Status

Field: companies.verify_status

- PENDING
- VERIFIED_BY_CONSULTANT
- APPROVED
- REJECTED
- HIDDEN_TIER1

Default: PENDING

### 4.3. Job Status

Field: jobs.status

- PENDING
- APPROVED
- REJECTED
- CLOSED
- HIDDEN_TIER1

Default: PENDING

### 4.4. Dispute Status

- OPEN
- IN_PROGRESS
- ESCALATED
- RESOLVED

Default: OPEN

### 4.5. Deletion Queue Status

- PENDING_REVIEW
- RESTORED
- HARD_DELETED
- AUTO_HARD_DELETED

Default: PENDING_REVIEW

---

## 5. Additional Phase 1 ENUMs

The following values reflect the current model design
and require cross-team contract alignment.

### Job Level

- INTERN
- FRESHER
- JUNIOR

### Work Type

- ONSITE
- REMOTE
- HYBRID

### Deletion Target Type

- USER
- COMPANY
- JOB

---

## 6. Foreign Key Policies

| Child Table | Column | Parent Table | ON UPDATE | ON DELETE |
|---|---|---|---|---|
| candidate_profiles | user_id | users | CASCADE | CASCADE |
| companies | user_id | users | CASCADE | RESTRICT |
| jobs | company_id | companies | CASCADE | RESTRICT |
| saved_jobs | user_id | users | CASCADE | CASCADE |
| saved_jobs | job_id | jobs | CASCADE | CASCADE |
| disputes | user_id | users | CASCADE | RESTRICT |
| deletion_queues | user_id | users | CASCADE | SET NULL |

RESTRICT policies require explicit handling in the
hard-delete service before deleting referenced records.

---

## 7. Sequelize Associations

| Source Model | Target Model | Association | Alias |
|---|---|---|---|
| User | CandidateProfile | HasOne | candidateProfile |
| CandidateProfile | User | BelongsTo | user |
| User | Company | HasOne | company |
| Company | User | BelongsTo | owner |
| Company | Job | HasMany | jobs |
| Job | Company | BelongsTo | company |
| User | Job | BelongsToMany | savedJobs |
| Job | User | BelongsToMany | savedByUsers |
| SavedJob | User | BelongsTo | user |
| SavedJob | Job | BelongsTo | job |
| User | Dispute | HasMany | disputes |
| Dispute | User | BelongsTo | reporter |
| User | DeletionQueue | HasMany | deletionRecords |
| DeletionQueue | User | BelongsTo | actor |

Association definitions are maintained in:

backend/src/models/index.js

---

## 8. Index Strategy

### users

- UNIQUE (email)

### candidate_profiles

- UNIQUE (user_id)

### companies

- UNIQUE (user_id)
- INDEX (name)
- INDEX (verify_status)

### jobs

- INDEX (company_id)
- INDEX (status, created_at)
- INDEX (title)
- INDEX (location)
- INDEX (level)
- INDEX (salary_min, salary_max)
- INDEX (industry_id)

### saved_jobs

- UNIQUE (user_id, job_id)
- INDEX (job_id)

### disputes

- INDEX (user_id)
- INDEX (status)

### deletion_queues

- INDEX (user_id)
- INDEX (target_type, target_id)
- INDEX (status, expires_at)

The indexes support job listing, filtering, relationship
queries, moderation and expiration processing.

NFR-01 requires response time below 3 seconds with
at least 1,000 job records.

Performance verification is pending seed data
and API benchmarking.

---

## 9. Business Rules

### Authentication

- Email addresses must be unique.
- Passwords must be hashed before storage.
- Role-based authorization is enforced by the backend.
- Inactive accounts must be handled by authentication services.

### Public Job Listing

- Only jobs with APPROVED status are publicly listed.
- Default pagination size is 10 jobs.
- Minimum salary must not exceed maximum salary.

### Candidate Profile

- Each user can have at most one candidate profile.
- Candidate profile visibility is controlled by is_public.
- Candidate skills, education, experience, projects and
  preferences are stored as JSON in the current schema.

### Saved Jobs

- A user cannot save the same job more than once.
- Candidate-only access is enforced by the backend.

### Company

- Each owner can have at most one company in Phase 1.
- Company verification uses verify_status.

### Two-Tier Deletion

- Tier 1 hides the target and creates a deletion queue record.
- The queue record starts with PENDING_REVIEW.
- The review period is 14 days.
- Admin may restore or permanently delete the target.
- Expired pending records are eligible for automatic cleanup.
- Queue history is retained independently of the target.

---

## 10. Phase 2 Expansion

The following tables are planned for the full MVP:

- skills
- candidate_skills
- projects
- employer_members
- job_skills
- applications
- application_histories
- assessments
- questions
- assessment_results
- referrals
- notifications
- messages

Additional requirements:

- Application pipeline and rejection reasons.
- Response SLA tracking.
- Company responsiveness score.
- Skill matching and assessment.
- Referral and communication workflows.

Phase 2 changes must be implemented through new
versioned migrations.

---

## 11. Pending Review Items

Before final approval, the team must align:

- Candidate preferences JSON structure.
- Candidate and job skills JSON structures.
- Job level and work type ENUMs.
- Industry identifiers and future catalog relationships.
- User deactivation and restoration semantics.
- Hard-delete behavior for RESTRICT foreign keys.
- Previous status representation for USER targets.
- Duplicate pending deletion queue prevention.
- Phase 2 company verification fields.
- API contract and Swagger consistency.
- ORM and SQL constraint consistency.

The current schema must not be treated as fully
approved until reviewed by the Database Lead
and Backend Lead.

---

## 12. Migration and Validation

Initial migration:

database/migrations/001_init_phase1_tables.sql

Validation checklist:

- [ ] All seven tables created on a clean database.
- [ ] All seven Sequelize models match SQL columns.
- [ ] All fourteen Sequelize associations are valid.
- [ ] All seven foreign keys are present.
- [ ] Unique constraints are enforced.
- [ ] Salary range constraint is enforced.
- [ ] ENUM values match the frozen contracts.
- [ ] Database Lead review completed.
- [ ] Backend Lead review completed.

Seed data and performance testing:

- [ ] Default ADMIN account.
- [ ] At least 1,000 sample jobs.
- [ ] Idempotent seed execution.
- [ ] NFR-01 performance benchmark.

---

## 13. References

- database/README.md
- backend/README.md
- docs/API_CONTRACT.md
- docs/CONVENTIONS.md
- backend/docs/swagger.yaml
- backend/src/models/index.js