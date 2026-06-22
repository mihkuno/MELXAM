-- CREATE USER 'myuser'@'localhost' IDENTIFIED BY 'mypassword';
-- GRANT ALL PRIVILEGES ON myapp.* TO 'myuser'@'localhost';
-- FLUSH PRIVILEGES;

DROP DATABASE IF EXISTS taskflow;
CREATE DATABASE taskflow;
USE taskflow;

CREATE TABLE tenants (
    id CHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    contact_email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('super_admin','admin','staff') NOT NULL,
    avatar VARCHAR(255),

    FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE CASCADE
);

CREATE TABLE tasks (
    id CHAR(36) PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    assignee_id CHAR(36),

    title VARCHAR(255) NOT NULL,
    description TEXT,

    status ENUM(
        'todo',
        'in_progress',
        'done'
    ) DEFAULT 'todo',

    priority ENUM(
        'low',
        'medium',
        'high'
    ) DEFAULT 'medium',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tenant_id)
        REFERENCES tenants(id)
        ON DELETE CASCADE,

    FOREIGN KEY (assignee_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);

-- Insert default super admin
INSERT INTO users (id, name, email, role, tenant_id)
VALUES (UUID(), 'Super Admin', 'admin@taskflow.com', 'super_admin', NULL);