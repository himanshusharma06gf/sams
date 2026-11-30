-- ============================================================================
-- MULTI-SCHOOL ADMISSION MANAGEMENT SYSTEM (SAMS)
-- Normalized MySQL Database Schema & Initial Seed Data
-- Database: school_admission_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS school_admission_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE school_admission_db;

-- ----------------------------------------------------------------------------
-- 1. Table: users
-- Account credentials, email, role-based authorization
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS application_audit;
DROP TABLE IF EXISTS documents;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS school_classes;
DROP TABLE IF EXISTS schools;
DROP TABLE IF EXISTS parents;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_STUDENT', -- 'ROLE_STUDENT' or 'ROLE_SUPER_ADMIN'
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Table: students
-- Unified student profile information (entered once)
-- ----------------------------------------------------------------------------
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(15) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(60) NOT NULL,
    state VARCHAR(60) NOT NULL DEFAULT 'Gujarat',
    pin_code VARCHAR(10) NOT NULL,
    previous_school VARCHAR(150),
    previous_class VARCHAR(50),
    previous_percentage VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_students_user (user_id),
    INDEX idx_students_city (city)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Table: parents
-- Guardian and parent contact details
-- ----------------------------------------------------------------------------
CREATE TABLE parents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    father_name VARCHAR(100) NOT NULL,
    father_occupation VARCHAR(100),
    mother_name VARCHAR(100) NOT NULL,
    mother_occupation VARCHAR(100),
    guardian_name VARCHAR(100),
    contact_number VARCHAR(20) NOT NULL,
    email VARCHAR(120) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_parents_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_parents_student (student_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Table: schools
-- Participating partner institutions across cities
-- ----------------------------------------------------------------------------
CREATE TABLE schools (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    slug VARCHAR(160) NOT NULL UNIQUE,
    city VARCHAR(60) NOT NULL,
    address TEXT NOT NULL,
    contact_phone VARCHAR(30) NOT NULL,
    contact_email VARCHAR(120) NOT NULL,
    description TEXT,
    admission_info TEXT,
    image_url VARCHAR(500),
    rating DECIMAL(2, 1) DEFAULT 4.5,
    established_year INT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_schools_city (city),
    INDEX idx_schools_active (is_active)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Table: school_classes
-- Classes / Grades offered by each school with available intake capacity
-- ----------------------------------------------------------------------------
CREATE TABLE school_classes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    school_id BIGINT NOT NULL,
    class_name VARCHAR(60) NOT NULL,
    available_seats INT DEFAULT 60,
    CONSTRAINT fk_school_classes_school FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE CASCADE,
    INDEX idx_school_classes_school (school_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Table: applications
-- Individual admission submissions to selected schools
-- ----------------------------------------------------------------------------
CREATE TABLE applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_no VARCHAR(40) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    school_id BIGINT NOT NULL,
    class_applying_for VARCHAR(60) NOT NULL,
    academic_session VARCHAR(20) NOT NULL DEFAULT '2026-2027',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'
    admin_remarks TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_apps_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_apps_school FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE RESTRICT,
    -- Prevent duplicate application for the same student to the same school in the same academic session:
    CONSTRAINT uq_student_school_session UNIQUE (student_id, school_id, academic_session),
    INDEX idx_apps_app_no (application_no),
    INDEX idx_apps_status (status),
    INDEX idx_apps_student (student_id),
    INDEX idx_apps_school (school_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Table: documents
-- Verification files attached to an application
-- ----------------------------------------------------------------------------
CREATE TABLE documents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    document_type VARCHAR(50) NOT NULL, -- 'BIRTH_CERTIFICATE', 'PREVIOUS_MARKSHEET', 'ADDRESS_PROOF'
    original_file_name VARCHAR(255) NOT NULL,
    stored_file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    content_type VARCHAR(100),
    file_size BIGINT,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_docs_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    INDEX idx_docs_application (application_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. Table: application_audit
-- Historical audit trail of status changes and administrative remarks
-- ----------------------------------------------------------------------------
CREATE TABLE application_audit (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    changed_by_user VARCHAR(100) NOT NULL,
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    remarks TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_application FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
    INDEX idx_audit_application (application_id)
) ENGINE=InnoDB;


-- ============================================================================
-- INITIAL SEED DATA
-- ============================================================================

-- Default Users:
-- 1. Super Admin: superadmin@sams.gov.in / Admin@12345
-- 2. Demo Parent: parent@example.com / Password@123
-- (Passwords hashed with BCrypt, strength 10)
INSERT INTO users (id, email, password_hash, full_name, phone, role, is_active) VALUES
(1, 'superadmin@sams.gov.in', '$2a$10$wU05T2gVf712r5cO4bWd.e0H57Gk3xPqQ3GgYI9x47k4M30W5uJee', 'Central Super Admin', '+91 79 2630 1100', 'ROLE_SUPER_ADMIN', TRUE),
(2, 'parent@example.com', '$2a$10$p0bT2f0kK3Z9j90x2/r5se9y5s3m1gTfJkF10nE64gL2v85H6rSry', 'Rajesh Patel', '+91 98251 23456', 'ROLE_STUDENT', TRUE);

-- Demo Student & Parent Profile
INSERT INTO students (id, user_id, full_name, date_of_birth, gender, address, city, state, pin_code, previous_school, previous_class, previous_percentage) VALUES
(1, 2, 'Aarav Patel', '2012-08-15', 'Male', '14, Shivalik Residency, Near Gotri Lake', 'Vadodara', 'Gujarat', '390021', 'St. Kabir Model School', 'Class 5', '91.5%');

INSERT INTO parents (id, student_id, father_name, father_occupation, mother_name, mother_occupation, guardian_name, contact_number, email) VALUES
(1, 1, 'Rajesh Patel', 'Software Architect', 'Neeta Patel', 'Professor', 'Rajesh Patel', '+91 98251 23456', 'parent@example.com');

-- 4 Sample Partner Schools
INSERT INTO schools (id, name, slug, city, address, contact_phone, contact_email, description, admission_info, image_url, rating, established_year, is_active) VALUES
(1, 'Bright Future Academy', 'bright-future-academy', 'Vadodara', 'Vasna-Bhayli Road, Bhayli, Vadodara, Gujarat 391410', '+91 98250 11223', 'admissions@brightfuture.edu.in', 'A premier CBSE institution fostering academic excellence, holistic personality development, modern robotics labs, and athletic sports infrastructure.', 'Admissions open for Academic Session 2026-2027. Early bird applications reviewed within 7 days.', 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80', 4.8, 2008, TRUE),
(2, 'Green Valley School', 'green-valley-school', 'Vadodara', 'Alkapuri Main Avenue, Vadodara, Gujarat 390007', '+91 98790 44556', 'info@greenvalleyschool.org', 'Ranked among top ICSE schools in Vadodara, offering an eco-friendly campus, language immersion, performing arts theatre, and digital smart classrooms.', 'Limited seats available for Class 1 and Class 9. Merit-based scholarships awarded.', 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=80', 4.6, 2012, TRUE),
(3, 'Oxford Public School', 'oxford-public-school', 'Ahmedabad', 'Near SG Highway, Bodakdev, Ahmedabad, Gujarat 380054', '+91 79 2685 9900', 'contact@oxfordahmedabad.edu.in', 'State-of-the-art international curriculum, Cambridge and CBSE certified with Olympics-size swimming pool and STEM research incubator.', 'Rolling admissions open for 2026-2027. Personal interaction scheduled post application.', 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=800&q=80', 4.9, 2004, TRUE),
(4, 'Sunrise International School', 'sunrise-international-school', 'Ahmedabad', 'Science City Road, Sola, Ahmedabad, Gujarat 380060', '+91 79 4001 7722', 'admissions@sunriseschool.org', 'Fostering global innovators through IB & CBSE pedagogy, foreign language electives, artificial intelligence clubs, and outdoor adventure camps.', 'Entrance assessment dates published every Saturday. Siblings discount applicable.', 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80', 4.7, 2015, TRUE);

-- Classes Offered for Each School
INSERT INTO school_classes (school_id, class_name, available_seats) VALUES
(1, 'Nursery', 40), (1, 'Kindergarten', 45), (1, 'Class 1 to 5', 80), (1, 'Class 6 to 10', 90), (1, 'Class 11-12 (Science/Commerce)', 60),
(2, 'Class 1 to 5', 70), (2, 'Class 6 to 10', 85), (2, 'Class 11-12 (Arts/Commerce)', 50),
(3, 'Nursery', 50), (3, 'Kindergarten', 50), (3, 'Class 1 to 5', 90), (3, 'Class 6 to 10', 100), (3, 'Class 11-12 (All Streams)', 75),
(4, 'Class 1 to 5', 65), (4, 'Class 6 to 10', 80), (4, 'Class 11-12 (Science/Commerce)', 60);

-- Sample Initial Applications
INSERT INTO applications (id, application_no, student_id, school_id, class_applying_for, academic_session, status, admin_remarks, submitted_at, updated_at) VALUES
(1, 'APP-2026-BRIGHT-00101', 1, 1, 'Class 6 to 10', '2026-2027', 'APPROVED', 'Academic records verified. Seat allotted under Science Section B. Welcome kit dispatched.', '2026-11-20 10:30:00', '2026-11-23 14:15:00'),
(2, 'APP-2026-OXFORD-00102', 1, 3, 'Class 6 to 10', '2026-2027', 'UNDER_REVIEW', 'Documents under primary verification. Parent interaction scheduled for next Monday.', '2026-11-21 11:45:00', '2026-11-24 09:00:00');

-- Documents for Sample Application 1
INSERT INTO documents (application_id, document_type, original_file_name, stored_file_name, file_path, content_type, file_size) VALUES
(1, 'BIRTH_CERTIFICATE', 'birth_cert_aarav.pdf', 'doc_1_birth.pdf', 'uploads/doc_1_birth.pdf', 'application/pdf', 1258291),
(1, 'PREVIOUS_MARKSHEET', 'class5_marksheet.pdf', 'doc_1_marksheet.pdf', 'uploads/doc_1_marksheet.pdf', 'application/pdf', 2516582);

-- Audit Trail Log
INSERT INTO application_audit (application_id, changed_by_user, old_status, new_status, remarks) VALUES
(1, 'superadmin@sams.gov.in', 'PENDING', 'UNDER_REVIEW', 'Initial document check started.'),
(1, 'superadmin@sams.gov.in', 'UNDER_REVIEW', 'APPROVED', 'Academic records verified. Seat allotted under Science Section B.');
