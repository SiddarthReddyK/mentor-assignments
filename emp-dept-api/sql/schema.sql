CREATE DATABASE IF NOT EXISTS company_db;
USE company_db;

CREATE TABLE dept (
    dept_id    CHAR(36) PRIMARY KEY,
    dept_name  VARCHAR(100) NOT NULL UNIQUE,
    location   VARCHAR(100) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
);

CREATE TABLE emp (
    emp_id     CHAR(36) PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    salary     DECIMAL(10,2) NOT NULL,
    dept_id    CHAR(36) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT chk_salary CHECK (salary > 0),
    CONSTRAINT fk_emp_dept FOREIGN KEY (dept_id) REFERENCES dept(dept_id)
);

CREATE TABLE users (
    user_id       CHAR(36) PRIMARY KEY,
    username      VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
);