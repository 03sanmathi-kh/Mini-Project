# PermitWorks.

**Live demo:** [https://permitworks.onrender.com](https://permitworks.onrender.com). It runs on a free plan, so the first visit after a quiet spell can take about a minute to load.

An online building-permit system that takes an application from submission through review, approval, payment and final inspection, with every step tracked and every user limited to what their role allows.

## Team

| Engine | Member | Responsibility |
|---|---|---|
| E1 | Akhil Teja | Authentication, security and self-registration |
| E2 | Annapurna Boratti | Permit workflow and notifications |
| E3 | Amruta Kutri | Database, transactions, documents and audit trail |
| E4 | Sanmathi Hegde | Assignment engine and officer workload |

## Features

- **Role-based access** for eight roles: Admin, Applicant, Department Officer, Permit Reviewer, Zoning Officer, Senior Department Officer, Finance Officer and Building Inspector.
- **Full permit workflow**: draft, submit, document check, technical and zoning review, final decision, fee payment, permit issue, inspection and closure, including correction and resubmission rounds.
- **Self-registration** with admin approval and a one-time activation secret.
- **Automatic officer assignment** based on role, permit type, zone and current workload, with manual override.
- **Document uploads** (PDF, PNG, JPEG) stored as immutable versions with SHA-256 checksums.
- **Audit trail and history** that cannot be edited or deleted through the API.
- **Notifications, help and support tickets, and workload reports.**
- **Security**: HttpOnly JWT cookie, CSRF protection, session idle and absolute timeouts, and account lockout.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.5, Spring Security, Spring Data JPA |
| Database | PostgreSQL 17 with Flyway migrations (H2 for automated tests) |
| Frontend | React 19, Vite 7, Axios |
| Hosting (optional) | Docker, Render (`render.yaml`) |

## Project structure

```text
.
├── backend/              Spring Boot API (source, Flyway migrations, tests)
├── frontend/             React + Vite user interface
├── scripts/              Run, smoke-test and data-staging helpers (see scripts/README.md)
├── reference_data/       Sanitized reference data summaries
├── docs/                 Project documentation (see docs/README.md)
│   ├── engines/          Technical guide for each engine (E1 to E4)
│   ├── testing/          Test results, defect and database verification reports
│   ├── review/           Review checklist, implementation report, traceability, team setup
│   ├── deliverables/     Final Sprint 2 handbook and presentation, Gate 3 registers
│   ├── evidence/         Test results and screenshots of the running app
│   └── technical-reference.md
├── compose.yml           Docker Compose setup (database, backend, frontend)
├── Dockerfile            Single-service image used for hosting
├── render.yaml           Render deployment blueprint
├── start-windows.bat     One-click Docker start on Windows (uses setup.ps1)
└── .env.example          Template for local configuration
```

## Run locally

### Prerequisites

- JDK 17 or newer and Maven 3.6.3 or newer
- Node.js 22.12 or newer
- PostgreSQL 17 with an empty database (default name `permitworks_db`)

### 1. Configure

Copy `.env.example` and fill in your own values. Set them as environment variables for the backend, for example in the IntelliJ run configuration for `edu.kle.permits.PermitApplication`:

| Variable | Purpose |
|---|---|
| `DB_URL` or `DB_HOST` / `DB_PORT` / `DB_NAME` | PostgreSQL location |
| `DB_USER`, `DB_PASSWORD` | Database login |
| `JWT_SECRET` | Random secret, at least 32 bytes |
| `ADMIN_LOCAL_PART`, `ADMIN_PASSWORD` | First Admin account, created only when the database is empty |
| `ALLOWED_ORIGIN` | Frontend address, `http://localhost:5173` by default |

Never commit a real `.env` file; it is ignored by Git.

### 2. Start the backend (port 8080)

```bash
cd backend
mvn spring-boot:run
```

Flyway creates and upgrades the database schema automatically on startup.

### 3. Start the frontend (port 5173)

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173> and sign in as `admin@permitworks.com` with your `ADMIN_PASSWORD`. Create the other role accounts from **User management**.

### Alternative: Docker

With Docker Desktop running, `start-windows.bat` creates a private `.env` with random passwords and starts the database, backend and frontend with `docker compose`.

## Run the tests

```bash
cd backend
mvn test          # 78 tests on an in-memory H2 database

cd ../frontend
npm run build     # production build check
```

## Documentation

All detailed documents are in [docs/](docs/README.md):

- [Technical reference](docs/technical-reference.md): architecture, roles, workflow states, API endpoints, troubleshooting
- [Engine guides](docs/engines/): one technical guide per team member
- [Test results](docs/testing/FINAL_TEST_RESULTS.md) and [validation record](docs/testing/VALIDATION.md)
- [Sprint 2 deliverables](docs/deliverables/): final handbook and review presentation
- [Team setup](docs/review/TEAM_SETUP.md)

## Limitations

This is an academic prototype. Payment is simulated, SMS and email are not sent, and password reset is handled manually by the Admin.
