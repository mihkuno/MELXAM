# TaskFlow — Multi-Tenant Task Management System

A full-stack, multi-tenant task management application with role-based access control (RBAC) and an integrated AI chat assistant. Built with **SvelteKit**, **MySQL**, and **Ollama**, containerized via **Docker Compose**.

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| [SvelteKit 5](https://svelte.dev) | Full-stack web framework (SSR + client routing) |
| [Svelte 5](https://svelte.dev) | Reactive UI with runes (`$state`, `$derived`, `$effect`) |
| [TailwindCSS 4](https://tailwindcss.com) | Utility-first CSS styling |
| [shadcn-svelte](https://www.shadcn-svelte.com) | Accessible UI component library |
| [Lucide Svelte](https://lucide.dev) | Icon set |
| [TypeScript](https://www.typescriptlang.org) | Static typing |

### Backend
| Technology | Purpose |
|---|---|
| SvelteKit Server Routes | API endpoints and SSR load functions |
| [mysql2](https://github.com/sidorares/node-mysql2) | MySQL driver with Promise support |
| Raw SQL queries | Database interactions (no ORM) |
| [uuid](https://www.npmjs.com/package/uuid) | UUID generation for primary keys |

### Database
| Technology | Purpose |
|---|---|
| [MySQL 8.4](https://dev.mysql.com/doc/relnotes/mysql/8.4/en/) | Relational database |

### AI
| Technology | Purpose |
|---|---|
| [Ollama](https://ollama.com) | Local LLM inference server |
| `smollm:135m` (default) | Lightweight language model |

### Infrastructure
| Technology | Purpose |
|---|---|
| [Docker](https://www.docker.com) | Container runtime |
| [Docker Compose](https://docs.docker.com/compose/) | Multi-container orchestration |
| Node.js 22 Alpine | Runtime image |
| pnpm | Package manager |

---

## Project Structure

```
project-root/
├── src/
│   ├── hooks.server.ts          # Request middleware (auth + session)
│   ├── app.d.ts                 # TypeScript type declarations
│   ├── lib/
│   │   ├── server/
│   │   │   └── db.ts            # MySQL connection pool
│   │   ├── components/          # Reusable Svelte components
│   │   └── stores/              # Svelte state stores
│   └── routes/
│       ├── login/               # Login page (UI only)
│       ├── api/
│       │   └── chat/            # POST /api/chat — AI chat endpoint
│       └── (app)/               # Protected app layout group
│           ├── tasks/           # Task CRUD
│           ├── users/           # User CRUD
│           ├── tenants/         # Tenant CRUD
│           └── chat/            # AI Chat UI
├── docker/
│   └── mysql/
│       └── init.sql             # DB schema + seed data
├── docs/
│   └── internship-exam.pdf      # Original exam specification
├── screenshots/                 # Application evidence (see below)
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## Project Setup Instructions

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose installed
- `sudo` access (required to run Docker on this system)

### Quick Start (Docker)

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd intern

# 2. Copy environment file
cp .env.example .env

# 3. Remove old containers and volumes (clean start)
sudo docker rmi intern_app 2>/dev/null || true
sudo DOCKER_BUILDKIT=0 docker-compose down -v

# 4. Build and start all services
sudo DOCKER_BUILDKIT=0 docker-compose up --build

# 5. In a separate terminal, start the app (db/ollama take time to init)
sudo DOCKER_BUILDKIT=0 docker-compose up -d app
```

> **Note:** `DOCKER_BUILDKIT=0` is required because the system runs `docker-compose==1.29.2`, which has a bug with BuildKit-built images (`ContainerConfig` KeyError). This flag forces the legacy builder.

> **Note:** MySQL takes ~15–30 seconds on first boot to run `init.sql`. The `app` service will retry DB connections automatically.

The app will be available at **http://localhost:3000**

### Local Development (without Docker)

```bash
# Prerequisites: Node.js 22+, pnpm, MySQL 8.x, Ollama

# 1. Install dependencies
pnpm install

# 2. Set up MySQL using the init script
mysql -u root -p < docker/mysql/init.sql

# 3. Start Ollama and pull the model
ollama serve &
ollama pull smollm:135m

# 4. Configure .env (see Environment Variables section)

# 5. Start the dev server
pnpm dev
```

---

## Environment Variable Setup

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### `.env` Reference

```env
# ── MySQL ────────────────────────────────────────────────────────
MYSQL_ROOT_PASSWORD=rootpassword    # Root password for MySQL container
DB_HOST=localhost                   # Use "db" when running via Docker Compose
DB_PORT=3306
DB_USER=myuser
DB_PASSWORD=mypassword
DB_NAME=taskflow

# ── Ollama ───────────────────────────────────────────────────────
OLLAMA_URL=http://localhost:11434   # Use "http://ollama:11434" in Docker
OLLAMA_MODEL=smollm:135m           # LLM model to use for chat

# ── App ──────────────────────────────────────────────────────────
APP_PORT=3000                       # Host port for the web app
```

> **Docker Compose automatically injects** `DB_HOST=db` and `OLLAMA_URL=http://ollama:11434` for container networking — no manual change needed.

---

## Database Setup (MySQL)

### Automatic (Docker)

The `init.sql` file is mounted into the MySQL container and runs automatically on first boot via `docker-entrypoint-initdb.d/`.

### Manual Setup

```bash
mysql -u root -p < docker/mysql/init.sql
```

### Schema Overview

```sql
-- Tables created by init.sql:

tenants          -- Companies/organizations
  id CHAR(36)    -- UUID primary key
  name, slug, contact_email, created_at

users            -- All users across tenants
  id CHAR(36)
  tenant_id      -- FK → tenants (NULL for super_admin)
  name, email
  role           -- ENUM: 'super_admin' | 'admin' | 'staff'
  avatar

tasks            -- Work items
  id CHAR(36)
  tenant_id      -- FK → tenants
  assignee_id    -- FK → users (nullable)
  title, description
  status         -- ENUM: 'todo' | 'in_progress' | 'done'
  priority       -- ENUM: 'low' | 'medium' | 'high'
  created_at

chat_messages    -- AI conversation history per user
  id CHAR(36)
  user_id        -- FK → users
  role           -- ENUM: 'user' | 'assistant' | 'system'
  content TEXT
  created_at TIMESTAMP(3)
```

### Seed Data

`init.sql` also seeds:
- **3 Tenants:** Acme Corp, Beta Solutions, USTP IT Dept
- **6 Users** across those tenants (admin + staff per tenant)
- **4 Tasks** across tenants
- **Sample chat messages**
- **1 Super Admin:** `admin@taskflow.com`

---

## Configuration

### Docker Compose Services

| Service | Image | Port | Notes |
|---|---|---|---|
| `db` | `mysql:8.4` | `3306` | Healthcheck via `mysqladmin ping` |
| `ollama` | `ollama/ollama:latest` | `11434` | Auto-pulls model on first boot |
| `app` | `intern_app` (built) | `3000` | SvelteKit Node adapter |

### Known Docker Compose Quirk

The system uses `docker-compose==1.29.2` (Python-based, legacy). This version has a bug where it crashes with `KeyError: 'ContainerConfig'` when recreating containers built with Docker BuildKit. Always use:

```bash
sudo DOCKER_BUILDKIT=0 docker-compose up --build
```

---

## Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│           SvelteKit (Client-Side)                │
│  • Reactive UI with Svelte 5 runes               │
│  • fetch() for API calls to /api/*               │
└───────────────┬─────────────────────────────────┘
                │ HTTP
┌───────────────▼─────────────────────────────────┐
│           SvelteKit Server (Node.js)             │
│                                                  │
│  hooks.server.ts                                 │
│    └─ Cookie-based session (currentUserId)       │
│    └─ Auto-provisions Super Admin on first run   │
│                                                  │
│  +page.server.ts (load functions)                │
│    └─ RBAC checks                               │
│    └─ Scoped DB queries per role                 │
│                                                  │
│  +server.ts (API endpoints)                      │
│    └─ POST /api/chat → Ollama → DB               │
└──────┬─────────────────────┬────────────────────┘
       │ mysql2              │ fetch()
┌──────▼──────┐      ┌───────▼──────────┐
│  MySQL 8.4  │      │  Ollama Server   │
│  (Docker)   │      │  (Docker)        │
│             │      │  smollm:135m     │
│  taskflow   │      │  /api/chat       │
│  database   │      └──────────────────┘
└─────────────┘
```

### Request Lifecycle

1. **Browser** requests a page (e.g., `/tasks`)
2. **`hooks.server.ts`** reads the `currentUserId` cookie → fetches user from DB → attaches to `event.locals.user`
3. **`+page.server.ts` load function** checks role, runs scoped DB query, returns data
4. **SvelteKit** renders the page server-side, sends HTML to browser
5. **Svelte hydrates** the page on the client for interactivity

### RBAC Matrix (Implemented)

| Feature | Super Admin | Admin | Staff |
|---|:---:|:---:|:---:|
| View All Tenants | ✅ | ❌ | ❌ |
| Manage Tenants (CRUD) | ✅ | ❌ | ❌ |
| View Users (Own Tenant) | ✅ | ✅ | ❌ |
| Manage Users (Own Tenant) | ✅ | ✅ | ❌ |
| Create Tasks (Own Tenant) | ✅ | ✅ | ❌ |
| Update Tasks (Own Tenant) | ✅ | ✅ | Assigned only |
| Delete Tasks (Own Tenant) | ✅ | ✅ | ❌ |
| View All Tasks (Own Tenant) | ✅ | ✅ | ❌ |
| View Assigned Tasks | ✅ | ✅ | ✅ |
| Access Other Tenant Data | ✅ | ❌ | ❌ |
| AI Chat | ✅ | ✅ | ✅ |
| Sidebar: Admin section | ✅ | ✅ | Hidden |
| Sidebar: Tenants link | ✅ | Hidden | Hidden |

---

## Assumptions and Notes

1. **Authentication is simulated.** The login page UI exists but does not perform real credential validation. The server middleware (`hooks.server.ts`) reads a `currentUserId` cookie and auto-assigns the first user from the database if no valid session exists. To switch users, use the **NavUser component** in the sidebar footer (select a user from the dropdown).

2. **No passwords.** The `users` table has no `password` column. This is intentional for the prototype — a real implementation would require Keycloak or password hashing.

3. **Ollama must be running** for the `/chat` feature to return AI-generated responses. If Ollama is unavailable, the assistant returns a fallback message: `"I'm sorry, I couldn't connect to my AI backend."` Chat history is still saved to the DB.

4. **First-boot MySQL delay.** On a fresh Docker start, MySQL needs ~15–30 seconds to initialize and run `init.sql`. The `app` service may log DB errors momentarily before MySQL is ready — this is expected and resolves automatically.

5. **Multi-tenancy isolation** is enforced at the server level. Admin users are hard-scoped to their `tenant_id` in all DB queries. Super Admin has no such constraint.

6. **`TIMESTAMP(3)` is required** in the `chat_messages` table for MySQL 8.4 strict mode compatibility. Using `TIMESTAMP DEFAULT CURRENT_TIMESTAMP(3)` (mismatched precision) causes a schema error.

7. **Docker image rebuild required** when source code changes. Run `sudo DOCKER_BUILDKIT=0 docker-compose up --build` to apply changes.

---

## What Is Not Implemented (vs. Exam Specification)

The original exam specified a different tech stack and several features not present in this implementation. The table below shows the gap:

### Tech Stack Differences

| Requirement | Specified | Implemented |
|---|---|---|
| Frontend Framework | React (Vite) | **SvelteKit 5** |
| UI Library | ShadCN (React) | shadcn-svelte |
| HTTP Client | Axios + TanStack Query | SvelteKit `fetch` (built-in SSR) |
| Client Validation | Zod | ❌ Not implemented |
| Backend Framework | Express.js | SvelteKit Server Routes |
| ORM | Sequelize | Raw `mysql2` queries |
| Server Validation | Joi | ❌ Not implemented |
| Authentication | Keycloak + JWT + SSO | Cookie-based user switching (simulated) |
| Database | PostgreSQL | **MySQL 8.4** |
| AI Provider | External API (via backend) | **Ollama** (local LLM) |

### Feature Gaps

| Feature | Status | Notes |
|---|---|---|
| Real login / password auth | ❌ Not implemented | Login UI exists but is non-functional |
| Keycloak / SSO integration | ❌ Not implemented | Replaced with cookie-based session |
| JWT-based protected routes | ❌ Not implemented | Session via `currentUserId` cookie |
| Logout functionality | ❌ Not implemented | Clearing cookie not implemented |
| Search on any module | ❌ Not implemented | No search bar on tasks/users/tenants |
| Filter on any module | ❌ Not implemented | |
| Sort on any module | ❌ Not implemented | |
| Pagination | ❌ Not implemented | All records loaded at once |
| Task due dates | ❌ Not implemented | No `due_date` column in tasks |
| Task description field | ✅ In DB schema | Not exposed in the creation form UI |
| Frontend form validation | ❌ Not implemented | Basic HTML5 `required` only |
| Backend input validation | ❌ Not implemented | No Joi/Zod schema validation |
| Standardized API responses | ❌ Partial | SvelteKit returns JSON but no envelope |
| Avatar uploads | ❌ Not implemented | Avatar column exists in DB, not used |
| Keycloak configuration | ❌ N/A | Not in this implementation |

### What IS Fully Implemented

| Feature | Status |
|---|---|
| Multi-tenant architecture with data isolation | ✅ |
| RBAC enforcement (server-side) on all routes | ✅ |
| Role-based sidebar navigation (UI hiding) | ✅ |
| Tenant CRUD (Super Admin) | ✅ |
| User CRUD (Super Admin + Admin) | ✅ |
| Task CRUD with role scoping | ✅ |
| Task assignment to users | ✅ |
| Staff task view (assigned tasks only) | ✅ |
| AI Chat with Ollama (persistent history) | ✅ |
| Docker Compose full deployment | ✅ |
| MySQL schema initialization via init.sql | ✅ |
| Seed data for testing all roles | ✅ |

---

## Screenshots

### Tasks & Dashboard
![Tasks](./screenshots/tasks.png)

### Tenant Management (Super Admin)
![Tenant Management](./screenshots/tenants.png)

### User Management
![User Management](./screenshots/users.png)

### AI Chat
![AI Chat](./screenshots/chat.png)

---

## Evaluation Structure

```
project-root/
├── screenshots/
│   ├── chat.png
│   ├── tasks.png
│   ├── tenants.png
│   └── users.png
├── src/                         # SvelteKit source (frontend + backend)
├── docker/
│   └── mysql/
│       └── init.sql             # Schema + seed data
├── docs/
│   └── internship-exam.pdf
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## Quick Reference: Test Users

After running with seed data, the following users are available for role testing:

| Email | Role | Tenant |
|---|---|---|
| `admin@taskflow.com` | Super Admin | (none) |
| `alice@acme.com` | Admin | Acme Corp |
| `bob@acme.com` | Staff | Acme Corp |
| `carol@beta.com` | Admin | Beta Solutions |
| `david@beta.com` | Staff | Beta Solutions |
| `eve@ustp.edu.ph` | Admin | USTP IT Dept |
| `juan@ustp.edu.ph` | Staff | USTP IT Dept |

Switch between users using the **NavUser** dropdown at the bottom of the sidebar.
