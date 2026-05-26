-- University Online Admission Management System
-- Database Schema & Seeds

CREATE DATABASE IF NOT EXISTS university_admission_db;
USE university_admission_db;

-- 1. Create 'users' table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'candidate') NOT NULL DEFAULT 'candidate',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Create 'applications' table
CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    program VARCHAR(100) NOT NULL,
    faculty VARCHAR(100) NOT NULL,
    academic_level VARCHAR(50) NOT NULL,
    statement TEXT NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Create 'intakes' table
CREATE TABLE IF NOT EXISTS intakes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    intake_name VARCHAR(100) NOT NULL,
    year YEAR NOT NULL,
    deadline DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ==========================================
-- SEED DATA
-- ==========================================

-- Default passwords:
-- admin@university.edu   -> admin123     (Bcrypt hash: $2a$10$t7B9L5rU2jT6N2e185cZueKk6.8nBw9yqN9a7QxZ1kU3M6aW9aB7e)
-- candidate@gmail.com    -> candidate123 (Bcrypt hash: $2a$10$7Z8q2UeNn1M1XGq1R/5HGe7v48mJtF6k/RmW3qX8Uq2D1J2B7yZ5S)

INSERT INTO users (id, full_name, email, password, role) VALUES
(1, 'Administrator', 'admin@university.edu', '$2a$10$t7B9L5rU2jT6N2e185cZueKk6.8nBw9yqN9a7QxZ1kU3M6aW9aB7e', 'admin'),
(2, 'John Doe', 'candidate@gmail.com', '$2a$10$7Z8q2UeNn1M1XGq1R/5HGe7v48mJtF6k/RmW3qX8Uq2D1J2B7yZ5S', 'candidate')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO intakes (id, intake_name, year, deadline) VALUES
(1, 'Fall Intake', 2026, '2026-08-31'),
(2, 'Spring Intake', 2027, '2027-01-15')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO applications (id, user_id, program, faculty, academic_level, statement, status) VALUES
(1, 2, 'Computer Science', 'Faculty of Engineering and Technology', 'Undergraduate', 'I am highly passionate about algorithms, systems design, and software engineering. I wish to pursue my studies at your prestigious university to build a strong foundation in computer science and contribute to global open-source projects.', 'Pending')
ON DUPLICATE KEY UPDATE id=id;
