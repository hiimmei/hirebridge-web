-- HireBridge Database
-- Phase 1: Initial Database Schema

CREATE DATABASE IF NOT EXISTS hirebridge_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE hirebridge_db;

-- =========================================
-- 1. USERS
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    email VARCHAR(255) NOT NULL,

    password VARCHAR(255) NOT NULL,

    full_name VARCHAR(255) NOT NULL,

    role ENUM(
        'CANDIDATE',
        'EMPLOYER',
        'CONSULTANT',
        'ADMIN'
    ) NOT NULL,

    is_active TINYINT(1) NOT NULL DEFAULT 0,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT uq_users_email UNIQUE (email)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 2. CANDIDATE PROFILES
-- =========================================

CREATE TABLE IF NOT EXISTS candidate_profiles (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    user_id INT UNSIGNED NOT NULL,

    phone VARCHAR(20) NULL,

    address VARCHAR(255) NULL,

    bio TEXT NULL,

    skills JSON NULL,

    preferences JSON NULL,

    education JSON NULL,

    experience JSON NULL,

    projects JSON NULL,

    cv_url VARCHAR(500) NULL,

    avatar_url VARCHAR(500) NULL,

    is_public TINYINT(1) NOT NULL DEFAULT 0,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT uq_candidate_profiles_user_id
        UNIQUE (user_id),

    CONSTRAINT fk_candidate_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 3. COMPANIES
-- =========================================

CREATE TABLE IF NOT EXISTS companies (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    user_id INT UNSIGNED NOT NULL,

    name VARCHAR(255) NOT NULL,

    industry_id INT UNSIGNED NULL,

    size VARCHAR(100) NULL,

    website VARCHAR(500) NULL,

    address VARCHAR(500) NULL,

    description TEXT NULL,

    logo_url VARCHAR(500) NULL,

    tax_code VARCHAR(50) NULL,

    license_note TEXT NULL,

    verify_status ENUM(
        'PENDING',
        'VERIFIED_BY_CONSULTANT',
        'APPROVED',
        'REJECTED',
        'HIDDEN_TIER1'
    ) NOT NULL DEFAULT 'PENDING',

    reject_reason TEXT NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT uq_companies_user_id
        UNIQUE (user_id),

    CONSTRAINT fk_companies_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_companies_name (name),

    INDEX idx_companies_verify_status
        (verify_status)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 4. JOBS
-- =========================================

CREATE TABLE IF NOT EXISTS jobs (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    company_id INT UNSIGNED NOT NULL,

    title VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    requirements TEXT NULL,

    location VARCHAR(255) NOT NULL,

    level ENUM(
        'INTERN',
        'FRESHER',
        'JUNIOR'
    ) NOT NULL,

    work_type ENUM(
        'ONSITE',
        'REMOTE',
        'HYBRID'
    ) NOT NULL,

    industry_id INT UNSIGNED NULL,

    salary_min INT UNSIGNED NOT NULL,

    salary_max INT UNSIGNED NOT NULL,

    skills JSON NULL,

    status ENUM(
        'PENDING',
        'APPROVED',
        'REJECTED',
        'CLOSED',
        'HIDDEN_TIER1'
    ) NOT NULL DEFAULT 'PENDING',

    reject_reason TEXT NULL,

    deadline DATE NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT fk_jobs_company
        FOREIGN KEY (company_id)
        REFERENCES companies(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_jobs_salary_range
        CHECK (salary_min <= salary_max),

    INDEX idx_jobs_company_id (company_id),

    INDEX idx_jobs_status_created_at
        (status, created_at),

    INDEX idx_jobs_title (title),

    INDEX idx_jobs_location (location),

    INDEX idx_jobs_level (level),

    INDEX idx_jobs_salary
        (salary_min, salary_max),

    INDEX idx_jobs_industry_id (industry_id)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 5. SAVED JOBS
-- =========================================

CREATE TABLE IF NOT EXISTS saved_jobs (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    user_id INT UNSIGNED NOT NULL,

    job_id INT UNSIGNED NOT NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT uq_saved_jobs_user_id_job_id
        UNIQUE (user_id, job_id),

    CONSTRAINT fk_saved_jobs_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_saved_jobs_jobs
        FOREIGN KEY (job_id)
        REFERENCES jobs(id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    INDEX idx_saved_jobs_job_id (job_id)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 6. DISPUTES
-- =========================================

CREATE TABLE IF NOT EXISTS disputes (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    user_id INT UNSIGNED NOT NULL,

    subject VARCHAR(255) NOT NULL,

    description TEXT NOT NULL,

    status ENUM(
        'OPEN',
        'IN_PROGRESS',
        'ESCALATED',
        'RESOLVED'
    ) NOT NULL DEFAULT 'OPEN',

    resolution TEXT NULL,

    resolved_at DATETIME NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT fk_disputes_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_disputes_user_id (user_id),

    INDEX idx_disputes_status (status)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

  -- =========================================
-- 7. DELETION QUEUES
-- =========================================

CREATE TABLE IF NOT EXISTS deletion_queues (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,

    user_id INT UNSIGNED NULL,

    target_type ENUM(
        'USER',
        'COMPANY',
        'JOB'
    ) NOT NULL,

    target_id INT UNSIGNED NOT NULL,

    previous_status VARCHAR(50) NULL,

    reason TEXT NOT NULL,

    status ENUM(
        'PENDING_REVIEW',
        'RESTORED',
        'HARD_DELETED',
        'AUTO_HARD_DELETED'
    ) NOT NULL DEFAULT 'PENDING_REVIEW',

    expires_at DATETIME NOT NULL
        DEFAULT (CURRENT_TIMESTAMP + INTERVAL 14 DAY),

    processed_at DATETIME NULL,

    created_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at DATETIME NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT fk_deletion_queues_users
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    INDEX idx_deletion_queues_user_id
        (user_id),

    INDEX idx_deletion_queues_target
        (target_type, target_id),

    INDEX idx_deletion_queues_status_expires
        (status, expires_at)

) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;