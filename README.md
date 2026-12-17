# Team Task & Workspace Management App

A full-stack multi-tenant **Team Task & Workspace Management Application** built with **NestJS**, **Prisma ORM**, **PostgreSQL**, and **Next.js (App Router)**. This application implements granular Role-Based Access Control (RBAC) so teams can create isolated workspaces, manage member permissions, and collaborate on tasks through an interactive Kanban workflow board.

---

## Tech Stack

### Backend (`/backend`)
- **Framework:** NestJS (Node.js, TypeScript)
- **Database & ORM:** PostgreSQL + Prisma ORM v6
- **Authentication & Authorization:** Passport JWT, Bcrypt, Custom `JwtAuthGuard` & `WorkspaceRolesGuard`
- **Validation & Documentation:** `class-validator`, `class-transformer`, Swagger / OpenAPI (`@nestjs/swagger`)

### Frontend (`/frontend`)
- **Framework:** Next.js (App Router, TypeScript)
- **Styling & UI Icons:** Tailwind CSS, Lucide React

---

## System Architecture

- `backend/` — NestJS REST API service (`prisma/`, `src/auth/`, `src/common/`, `src/workspaces/`, `src/tasks/`)
- `frontend/` — Next.js App Router client (`src/app/login/`, `src/app/register/`, `src/app/workspaces/[id]/`, `src/lib/api.ts`)

---

## Database Schema

1. **User (`users`)**: Stores registered user credentials (`email`, `name`, `passwordHash`) and links to workspace memberships and tasks.
2. **Workspace (`workspaces`)**: Represents an isolated team environment with a unique generated `slug`.
3. **WorkspaceMember (`workspace_members`)**: Join table linking `User` and `Workspace` with a composite unique constraint (`[userId, workspaceId]`) and a scoped `WorkspaceRole` (`OWNER`, `ADMIN`, `MEMBER`).
4. **Task (`tasks`)**: Belongs to a specific `Workspace`, tracks `creatorId` and optional `assigneeId`, and enforces enums for `status` (`TODO`, `IN_PROGRESS`, `REVIEW`, `DONE`) and `priority` (`LOW`, `MEDIUM`, `HIGH`).
---

## Key Features & RBAC Matrix

| Action | `OWNER` | `ADMIN` | `MEMBER` |
| :--- | :---: | :---: | :---: |
| View workspace details & members | Yes | Yes | Yes |
| Update workspace name / description | Yes | Yes | No |
| Delete workspace | Yes | No | No |
| Invite new member by email | Yes | Yes | No |
| Change member role (`ADMIN` / `MEMBER`) | Yes | No | No |
| Remove member from workspace | Yes | Yes | No |
| Create & view tasks | Yes | Yes | Yes |
| Update task status, priority, or assignee | Yes | Yes | Yes |
| Delete any task in workspace | Yes | Yes | Only own tasks |

---

## API Endpoints Overview

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user account and receive a JWT access token.
- `POST /api/auth/login` — Authenticate an existing user and receive a JWT access token.
- `GET /api/auth/me` — Retrieve the currently authenticated user's profile.

### Workspaces & Members (`/api/workspaces`)
- `POST /api/workspaces` — Create a new workspace (creator is automatically assigned `OWNER`).
- `GET /api/workspaces` — List all workspaces the authenticated user belongs to.
- `GET /api/workspaces/:workspaceId` — Get workspace details and member list.
- `PATCH /api/workspaces/:workspaceId` — Update workspace metadata (`OWNER`, `ADMIN`).
- `DELETE /api/workspaces/:workspaceId` — Delete a workspace (`OWNER`).
- `POST /api/workspaces/:workspaceId/members` — Add an existing user to the workspace (`OWNER`, `ADMIN`).
- `PATCH /api/workspaces/:workspaceId/members/:memberId` — Update a member's role (`OWNER`).
- `DELETE /api/workspaces/:workspaceId/members/:memberId` — Remove a member from the workspace (`OWNER`, `ADMIN`).

### Tasks (`/api/workspaces/:workspaceId/tasks`)
- `POST /api/workspaces/:workspaceId/tasks` — Create a new task inside the workspace.
- `GET /api/workspaces/:workspaceId/tasks` — Retrieve all tasks in the workspace (supports `?status=`, `?priority=`, `?assigneeId=`).
- `GET /api/workspaces/:workspaceId/tasks/:taskId` — Get details of a specific task.
- `PATCH /api/workspaces/:workspaceId/tasks/:taskId` — Update task fields, status, or assignee.
- `DELETE /api/workspaces/:workspaceId/tasks/:taskId` — Delete a task (`OWNER`, `ADMIN`, or task creator).

---

## Installation & Local Setup

### 1. Backend Setup (NestJS + Prisma)
1. Navigate to `backend/` and run `npm install`.
2. Create `backend/.env` with `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN="1d"`, `PORT=3001`, and `FRONTEND_URL="http://localhost:3000"`.
3. Create an empty PostgreSQL database named `team_workspace`, then run `npx prisma migrate dev` and `npm run start:dev`.
4. Swagger UI is available at `http://localhost:3001/api/docs`.

### 2. Frontend Setup (Next.js)
1. Navigate to `frontend/` and run `npm install`.
2. Create `frontend/.env.local` with `NEXT_PUBLIC_API_URL=http://localhost:3001/api`.
3. Run `npm run dev` and open `http://localhost:3000`.
