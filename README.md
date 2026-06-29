# WareMind AI - AI-Powered Warehouse Management Platform

WareMind AI is a production-ready, SaaS-enabled Warehouse Management System (WMS) built using a modern decoupled architecture. The platform features strict multi-tenant data isolation, JWT-based credentials with stateful Refresh Token Rotation (RTR), and Role-Based Access Control (RBAC).

---

## Technical Stack

*   **Frontend**: React (v19), TypeScript, Tailwind CSS (v4), Vite (v8), TanStack React Query (v5), React Router (v7), React Hook Form, Zod.
*   **Backend**: Python (3.11), FastAPI (Async), SQLAlchemy (2.0 Async), Alembic Migrations, PostgreSQL (v15), Redis (v7).
*   **Security & Auth**: Password hashing using Argon2id, JWT + Refresh Token Rotation, RBAC dependencies, Input Validation.
*   **Deployment**: Docker & Docker Compose orchestration.

---

## Directory Structure

```
waremind-ai/
├── docker-compose.yml       # Local infrastructure orchestra
├── .env.example             # Configuration variables blueprint
├── README.md                # System documentation
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI application entrypoint
│   │   ├── core/            # Security configurations and DB engine
│   │   ├── models/          # Database ORM entity structures
│   │   ├── schemas/         # Input/Output validation contracts (Pydantic)
│   │   ├── repositories/    # Database queries isolation (CRUD)
│   │   ├── services/        # Core business operations (auth logic)
│   │   ├── db/              # Seed scripts
│   │   └── api/             # Controllers, middlewares, and dependencies
│   ├── tests/               # Pytest integration tests
│   ├── Dockerfile           # Secure multi-stage python image
│   └── requirements.txt     # Python packages configuration
└── frontend/
    ├── src/                 # React component layouts, contexts and hooks
    ├── vite.config.ts       # Frontend builder and local api proxy
    ├── Dockerfile           # Node bundle build and Nginx runner
    └── package.json         # Node dependencies configuration
```

---

## Local Setup (Without Docker)

### 1. Backend Service Configuration
Ensure Python 3.11 is installed on your machine.

```bash
cd backend

# Create local virtual environment
python -m venv .venv

# Activate environment (Windows PowerShell)
.venv\Scripts\Activate.ps1
# Activate environment (Linux/Mac)
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### Seeding Database
If PostgreSQL is running locally, update the `DATABASE_URL` in `.env`.
To populate the database with demo tenants and users for various roles (Owner, Admin, Manager, Operator, Viewer):
```bash
# From the backend directory
python -m app.db.seed
```

#### Running Tests
We configure an in-memory async SQLite provider automatically for the test suite, meaning tests run cleanly offline:
```bash
# From the backend directory
python -m pytest
```

#### Starting the Development Server
```bash
# From the backend directory
uvicorn app.main:app --reload --port 8000
```

---

### 2. Frontend Application Configuration
Ensure Node.js (v20+) is installed.

```bash
cd frontend

# Install packages
npm install

# Start Vite dev server on port 3000
npm run dev
```

---

## Local Infrastructure (With Docker Compose)

To spin up all services—including isolated PostgreSQL and Redis caching servers:

1.  Copy the environment template:
    ```bash
    cp .env.example .env
    ```
2.  Launch Docker Compose:
    ```bash
    docker compose up --build
    ```
3.  Access the applications:
    *   **Frontend Web App**: `http://localhost:3000`
    *   **FastAPI Swagger UI**: `http://localhost:8000/docs`
    *   **PostgreSQL Engine**: `localhost:5432`

---

## API Endpoints Reference

All endpoints return unified Pydantic schemas and require authentication headers (except where specified).

| HTTP Method | Route | Description | RBAC Role Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Create a new tenant company and register owner. | Public |
| `POST` | `/api/v1/auth/login` | Authenticate email and password. Returns tokens. | Public |
| `POST` | `/api/v1/auth/refresh` | Rotate expired Access Token with Refresh Token. | Public |
| `POST` | `/api/v1/auth/logout` | Revoke active Refresh Token and close session. | Active User |
| `GET` | `/api/v1/users/me` | Fetch active user credentials and details. | Active User |
| `GET` | `/api/v1/users/` | Get list of all users under active tenant context. | Owner / Admin |
| `POST` | `/api/v1/users/` | Create/Invite new operator or viewer to WMS workspace. | Owner / Admin |

---

## Pre-seeded Credentials
After running the seed script, use these login pairs to test tenant-isolation and role restrictions:

*   **Tenant Owner**: `owner@waremind.io` / `ownerpassword123`
*   **Warehouse Operator**: `operator@waremind.io` / `operatorpassword123`
*   **Read-only Viewer**: `viewer@waremind.io` / `viewerpassword123`
