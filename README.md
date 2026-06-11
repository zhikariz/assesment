# Mini Task Manager

Full-stack task management app with Kanban board, drag & drop, and immutable audit logs.

## Running the App

### Option 1 — Docker (recommended)

**Prerequisites:** Docker + Docker Compose

```bash
cp .env.example .env        # fill in MYSQL_ROOT_PASSWORD
docker compose up --build   # starts mysql, backend, and frontend
```

Open `http://localhost:5173` in your browser.

Docker Compose spins up three services:

| Service    | Description                              | Port          |
| ---------- | ---------------------------------------- | ------------- |
| `mysql`    | MySQL 8.0 database                       | internal only |
| `backend`  | Express API — runs migrations on startup | 3000          |
| `frontend` | React SPA served via nginx               | 5173          |

To stop:

```bash
docker compose down
```

To stop and remove the database volume:

```bash
docker compose down -v
```

### Option 2 — Local development

**Prerequisites:** Node.js 18+, MySQL 8.0+

**Backend**

```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and DB credentials
npm run dev            # starts on http://localhost:3000
```

**Frontend**

```bash
cd frontend
npm install
# create frontend/.env with:
# VITE_API_URL=http://localhost:3000/api/v1
npm run dev            # starts on http://localhost:5173
```

## Environment Variables

Copy `.env.example` to `.env` at the project root and fill in:

```
MYSQL_ROOT_PASSWORD=   # your MySQL root password
MYSQL_DATABASE=task_manager
DATABASE_URL=mysql://root:<password>@mysql:3306/task_manager
PORT=3000
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:3000/api/v1
```

## Architecture

```
Browser (React Router v7 SPA, port 5173)
  ↓ Axios + TanStack React Query
Express REST API (port 3000)
  ↓ Prisma ORM
MySQL
```

**Backend** (`backend/src/`) follows module/repository/service pattern:

```
modules/
  tasks/
    task.controller.ts    ← parse request, send response
    task.service.ts       ← business logic, status validation
    task.repository.ts    ← Prisma queries only
    task.routes.ts        ← Express router
    task.types.ts         ← re-exports Task, TaskStatus from @prisma/client
  audit-logs/
    audit-log.service.ts    ← create log (called from TaskService)
    audit-log.repository.ts ← Prisma queries (no update/delete — immutable)
    audit-log.types.ts
db/
  prisma.ts               ← PrismaClient singleton
  migrate.ts              ← runs prisma migrate deploy
prisma/
  schema.prisma           ← data model (Task, AuditLog, TaskStatus enum)
  migrations/             ← auto-generated SQL migration files
```

`AuditLogService` is injected into `TaskService` via constructor — mockable in unit tests.

**Frontend** (`frontend/app/`) separates logic from UI:

- `hooks/` — all data fetching and mutations (React Query)
- `components/` — pure UI receiving props (shadcn/ui)
- `routes/home.tsx` — composes hooks + components

## API

Base URL: `http://localhost:3000/api/v1`

| Method | Endpoint                | Description                               |
| ------ | ----------------------- | ----------------------------------------- |
| GET    | `/tasks`                | List all tasks (includes audit log count) |
| POST   | `/tasks`                | Create task                               |
| PUT    | `/tasks/:id/status`     | Advance status one step                   |
| DELETE | `/tasks/:id`            | Delete task (only if no audit logs)       |
| GET    | `/tasks/:id/audit-logs` | Get audit logs for a task                 |

Status flow: `to_do → pending → in_progress → done` (one step at a time, no skipping, no reverting)

## Assumptions

1. No authentication — actor is selected from a hardcoded dropdown (helmi, john, jane, budi, siti, adi)
2. Tasks with audit logs cannot be deleted — preserves log immutability (`ON DELETE RESTRICT` in DB)
3. Status can only advance one step at a time
4. Delete button is hidden on the UI once a task has audit logs
5. One page is sufficient — audit logs are displayed in a modal

## Trade-offs

| Decision                         | Reason                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------ |
| MySQL over file/SQLite           | Stricter schema enforcement, closer to production reality                            |
| Prisma over raw SQL              | Type-safe queries, generated client from schema, cleaner repository code             |
| UUID over auto-increment         | Safe for distributed systems, predictable in unit tests                              |
| Immutability at repository layer | No `update`/`delete` methods on `AuditLogRepository` — cannot be called accidentally |
| `ON DELETE RESTRICT` FK          | Second layer of protection; DB rejects even if app layer is bypassed                 |
| React Query without Zustand      | React Query handles all server state; Zustand would duplicate it                     |
| SPA over SSR                     | Separate Express backend makes SSR redundant for an internal tool                    |
| @dnd-kit for drag & drop         | Modern, accessible, touch-friendly; react-beautiful-dnd is unmaintained              |

## If Given More Time

- Wrap status update + audit log creation in a Prisma transaction (`prisma.$transaction`) — currently two separate queries; crash between them leaves inconsistent state
- Add pagination for task list and audit logs
- Add input validation library (Zod) on both frontend and backend
- Add integration tests with supertest against a test database
- Add optimistic UI updates in React Query mutations

## Questions

**How is audit log immutability guaranteed?**

Two layers of protection:

1. `AuditLogRepository` has no `update` or `delete` methods — the only way to interact with logs is `create` and `findByTaskId`. Even if a developer tries to add deletion logic, there's no method to call.
2. `ON DELETE RESTRICT` foreign key constraint in MySQL prevents deleting a task that has associated audit logs. Even if someone bypassed the application layer and issued raw SQL, the DB constraint would reject it.

**What is the biggest risk at scale?**

The status update operation is not atomic — `task.repository.updateStatus()` and `audit-log.repository.create()` are two separate DB queries with no transaction wrapping. If the process crashes between the two, the task status updates but no audit log is created. This is the most significant correctness risk under concurrent or high-traffic usage.

**What would you refactor first if this became a large system?**

1. **Wrap status update in a Prisma transaction** (`prisma.$transaction`) — atomic guarantee between task update and audit log creation. This is the most critical correctness fix.
2. **Move instance creation out of `task.routes.ts`** — currently repositories, services, and controllers are instantiated directly in the routes file. A dependency injection container or dedicated bootstrap file would be cleaner.
3. **Add input validation with Zod** — validate request body shapes at the controller boundary before they reach the service layer.

## AI Usage

AI was used to generate the unit test boilerplate in `task.service.test.ts`.
