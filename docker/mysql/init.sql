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

CREATE TABLE chat_messages (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    role ENUM('user', 'assistant', 'system') NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP(3),

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

-- Insert default super admin
INSERT INTO users (id, name, email, role, tenant_id)
VALUES (UUID(), 'Super Admin', 'admin@taskflow.com', 'super_admin', NULL);



-- =========================
-- FIXED SAMPLE UUIDs
-- =========================

-- TENANTS
INSERT INTO tenants (id, name, slug, contact_email)
VALUES
('11111111-1111-1111-1111-111111111111', 'Acme Corp', 'acme-corp', 'contact@acme.com'),
('22222222-2222-2222-2222-222222222222', 'Beta Solutions', 'beta-solutions', 'info@beta.com'),
('33333333-3333-3333-3333-333333333333', 'USTP IT Dept', 'ustp-it', 'it@ustp.edu.ph');

-- =========================
-- USERS
-- =========================

INSERT INTO users (id, tenant_id, name, email, role, avatar)
VALUES
-- Acme
('aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111',
 'Alice Johnson', 'alice@acme.com', 'admin', NULL),

('aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111',
 'Bob Smith', 'bob@acme.com', 'staff', NULL),

-- Beta
('bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '22222222-2222-2222-2222-222222222222',
 'Carol White', 'carol@beta.com', 'admin', NULL),

('bbbbbbb2-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '22222222-2222-2222-2222-222222222222',
 'David Lee', 'david@beta.com', 'staff', NULL),

-- USTP
('ccccccc1-cccc-cccc-cccc-ccccccccccc1', '33333333-3333-3333-3333-333333333333',
 'Eve Santos', 'eve@ustp.edu.ph', 'admin', NULL),

('ccccccc2-cccc-cccc-cccc-ccccccccccc2', '33333333-3333-3333-3333-333333333333',
 'Juan Dela Cruz', 'juan@ustp.edu.ph', 'staff', NULL);

-- =========================
-- TASKS
-- =========================

INSERT INTO tasks (id, tenant_id, assignee_id, title, description, status, priority)
VALUES
('t1111111-1111-1111-1111-111111111111',
 '11111111-1111-1111-1111-111111111111',
 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
 'Setup project repo',
 'Initialize GitHub repository with CI/CD',
 'done',
 'high'
),

('t2222222-2222-2222-2222-222222222222',
 '11111111-1111-1111-1111-111111111111',
 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
 'Build authentication system',
 'Implement login and JWT auth',
 'in_progress',
 'high'
),

('t3333333-3333-3333-3333-333333333333',
 '22222222-2222-2222-2222-222222222222',
 'bbbbbbb1-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
 'Design database schema',
 'Create ERD and normalize tables',
 'todo',
 'medium'
),

('t4444444-4444-4444-4444-444444444444',
 '33333333-3333-3333-3333-333333333333',
 'ccccccc2-cccc-cccc-cccc-ccccccccccc2',
 'Deploy student portal',
 'Deploy latest version to production server',
 'in_progress',
 'high'
);

-- =========================
-- CHAT MESSAGES
-- =========================

INSERT INTO chat_messages (id, user_id, role, content)
VALUES
('m1111111-1111-1111-1111-111111111111',
 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
 'user',
 'How do I reset my password?'
),

('m1111111-1111-1111-1111-111111111112',
 'aaaaaaa1-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
 'assistant',
 'Click "Forgot Password" on the login page.'
),

('m2222222-2222-2222-2222-222222222221',
 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
 'user',
 'What tasks are assigned to me?'
),

('m2222222-2222-2222-2222-222222222222',
 'aaaaaaa2-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
 'assistant',
 'You have 1 active task: Build authentication system.'
);