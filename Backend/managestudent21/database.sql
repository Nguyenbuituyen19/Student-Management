CREATE DATABASE IF NOT EXISTS managestudent21
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE managestudent21;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS student_grade;
DROP TABLE IF EXISTS account;
DROP TABLE IF EXISTS subject;
DROP TABLE IF EXISTS student;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE student (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_code VARCHAR(50) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    gender VARCHAR(50) NOT NULL,
    date_of_birth DATE NOT NULL,
    class_name VARCHAR(100) NOT NULL,
    gpa DECIMAL(4,2) NOT NULL,
    academic_rank VARCHAR(50),
    avatar VARCHAR(255),
    phone_number VARCHAR(30),
    contact_email VARCHAR(255),
    address VARCHAR(500),
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_code (student_code),
    KEY idx_student_full_name (full_name),
    KEY idx_student_class_name (class_name),
    KEY idx_student_academic_rank (academic_rank)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subject (
    id BIGINT NOT NULL AUTO_INCREMENT,
    subject_code VARCHAR(50) NOT NULL,
    subject_name VARCHAR(255) NOT NULL,
    credits INT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_subject_code (subject_code),
    KEY idx_subject_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE account (
    id BIGINT NOT NULL AUTO_INCREMENT,
    role VARCHAR(255),
    name VARCHAR(255),
    email VARCHAR(255),
    user_name VARCHAR(255),
    password VARCHAR(255),
    avatar VARCHAR(255),
    student_id BIGINT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_account_email (email),
    UNIQUE KEY uk_account_student (student_id),
    KEY idx_account_name (name),
    KEY idx_account_role (role),
    CONSTRAINT fk_account_student FOREIGN KEY (student_id) REFERENCES student(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE student_grade (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_id BIGINT NOT NULL,
    subject_id BIGINT NOT NULL,
    score DECIMAL(4,2) NOT NULL,
    semester VARCHAR(50) NOT NULL,
    academic_year VARCHAR(50) NOT NULL,
    note VARCHAR(500),
    PRIMARY KEY (id),
    UNIQUE KEY uk_student_subject_term (student_id, subject_id, semester, academic_year),
    KEY idx_grade_student (student_id),
    KEY idx_grade_subject (subject_id),
    CONSTRAINT fk_grade_student FOREIGN KEY (student_id) REFERENCES student(id) ON DELETE CASCADE,
    CONSTRAINT fk_grade_subject FOREIGN KEY (subject_id) REFERENCES subject(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO student (student_code, full_name, gender, date_of_birth, class_name, gpa, academic_rank, avatar, phone_number, contact_email, address)
VALUES
    ('SV001', 'Nguyen Van A', 'Nam', '2003-02-15', 'CNTT1', 8.55, 'Giỏi', '', '0901000001', 'student.a@example.com', 'Ha Noi'),
    ('SV002', 'Tran Thi B', 'Nữ', '2003-08-20', 'KTPM1', 7.20, 'Khá', '', '0901000002', 'student.b@example.com', 'Da Nang'),
    ('SV003', 'Le Van C', 'Nam', '2002-12-05', 'CNTT1', 5.80, 'Trung bình', '', '0901000003', 'student.c@example.com', 'Ho Chi Minh'),
    ('SV004', 'Pham Thi D', 'Nữ', '2004-04-11', 'QTKD1', 4.60, 'Yếu', '', '0901000004', 'student.d@example.com', 'Can Tho');

INSERT INTO subject (subject_code, subject_name, credits, active)
VALUES
    ('CS101', 'Nhập môn lập trình', 3, TRUE),
    ('DB101', 'Cơ sở dữ liệu', 3, TRUE),
    ('WEB101', 'Lập trình Web', 3, TRUE),
    ('ENG101', 'Tiếng Anh chuyên ngành', 2, TRUE);

INSERT INTO student_grade (student_id, subject_id, score, semester, academic_year, note)
VALUES
    ((SELECT id FROM student WHERE student_code = 'SV001'), (SELECT id FROM subject WHERE subject_code = 'CS101'), 8.60, 'HK1', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV001'), (SELECT id FROM subject WHERE subject_code = 'DB101'), 8.40, 'HK1', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV001'), (SELECT id FROM subject WHERE subject_code = 'WEB101'), 8.80, 'HK2', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV002'), (SELECT id FROM subject WHERE subject_code = 'CS101'), 7.20, 'HK1', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV002'), (SELECT id FROM subject WHERE subject_code = 'DB101'), 7.10, 'HK1', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV003'), (SELECT id FROM subject WHERE subject_code = 'CS101'), 5.80, 'HK1', '2025-2026', ''),
    ((SELECT id FROM student WHERE student_code = 'SV004'), (SELECT id FROM subject WHERE subject_code = 'CS101'), 4.60, 'HK1', '2025-2026', '');

INSERT INTO account (role, name, email, user_name, password, avatar, student_id)
VALUES
    (
        'SUPER_ADMIN',
        'Super Admin',
        'admin@example.com',
        'superadmin',
        '$2a$10$d39iTCNpY3q7OH8oGSWkHuqRQXkTbvLimqaL4.w0TQLOZ/yd3s/Qu',
        '',
        NULL
    ),
    (
        'INFO_ADMIN',
        'Info Admin',
        'infoadmin@example.com',
        'infoadmin',
        '$2a$10$d39iTCNpY3q7OH8oGSWkHuqRQXkTbvLimqaL4.w0TQLOZ/yd3s/Qu',
        '',
        NULL
    ),
    (
        'GRADE_ADMIN',
        'Grade Admin',
        'gradeadmin@example.com',
        'gradeadmin',
        '$2a$10$d39iTCNpY3q7OH8oGSWkHuqRQXkTbvLimqaL4.w0TQLOZ/yd3s/Qu',
        '',
        NULL
    ),
    (
        'USER',
        'Nguyen Van A',
        'user@example.com',
        'nguyenvana',
        '$2a$10$d39iTCNpY3q7OH8oGSWkHuqRQXkTbvLimqaL4.w0TQLOZ/yd3s/Qu',
        '',
        (SELECT id FROM student WHERE student_code = 'SV001')
    );
