Team Task & Workspace Management App

A full-stack multi-tenant Team Task & Workspace Management Application built with NestJS, Prisma ORM, PostgreSQL, and Next.js (App Router). This application implements granular Role-Based Access Control (RBAC) so teams can create isolated workspaces, manage member permissions, and collaborate on tasks through an interactive Kanban workflow board.

Table of Contents

• Tech Stack
• System Architecture
• Database Schema
• Key Features & RBAC Matrix
• API Endpoints Overview
• Prerequisites
• Installation & Local Setup
• Environment Variables

Tech Stack


Backend (/backend)

• Framework: NestJS (Node.js, TypeScript)
• Database & ORM: PostgreSQL + Prisma ORM v6
• Authentication & Authorization: Passport JWT, Bcrypt, Custom JwtAuthGuard & WorkspaceRolesGuard
• Validation & Documentation: class-validator, class-transformer, Swagger / OpenAPI (@nestjs/swagger)

Frontend (/frontend)

• Framework: Next.js (App Router, TypeScript)
• Styling & UI Icons: Tailwind CSS, Lucide React

System Architecture

text
team-workspace/
├── backend/                        # NestJS REST API service
│   ├── prisma/
│   │   ├── migrations/             # PostgreSQL database migration history
│   │   └── schema.prisma           # Data models & relational constraints
│   └── src/
│       ├── auth/                   # User registration, login, and JWT strategy
│       │   ├── dto/                # RegisterDto, LoginDto
│       │   └── strategies/         # Passport JwtStrategy
│       ├── common/                 # Shared security decorators & guards
│       │   ├── decorators/         # @CurrentUser(), @WorkspaceRoles()
│       │   └── guards/             # JwtAuthGuard, WorkspaceRolesGuard
│       ├── prisma/                 # Global PrismaService & PrismaModule
│       ├── workspaces/             # Workspace CRUD & member role management
│       │   └── dto/                # Create/Update Workspace & Member DTOs
│       ├── tasks/                  # Workspace-scoped task CRUD & filtering
│       │   └── dto/                # CreateTaskDto, UpdateTaskDto, FilterTasksDto
│       ├── app.module.ts           # Root module configuration
│       └── main.ts                 # Swagger setup, CORS, global ValidationPipe
│
├── frontend/                       # Next.js web application
│   └── src/
│       ├── app/
│       │   ├── login/              # User login page
│       │   ├── register/           # User registration page
│       │   ├── workspaces/         # Workspace dashboard & creation modal
│       │   │   └── [id]/           # Dynamic Kanban board & member settings modal
│       │   └── page.tsx            # Root session redirect handler
│       ├── lib/
│       │   └── api.ts              # Fetch client wrapper & JWT storage helpers
│       └── types/
│           └── index.ts            # Shared TypeScript interfaces
│
└── README.md
Gunakan kode dengan hati-hati.

Database Schema

The PostgreSQL database is structured around four core entities managed via Prisma ORM:
1. User (users): Stores registered user credentials (email, name, passwordHash) and links to workspace memberships and tasks.
2. Workspace (workspaces): Represents an isolated team environment with a unique generated slug.
3. WorkspaceMember (workspace_members): Join table linking User and Workspace with a composite unique constraint ([userId, workspaceId]) and a scoped WorkspaceRole (OWNER, ADMIN, MEMBER).
4. Task (tasks): Belongs to a specific Workspace, tracks creatorId and optional assigneeId, and enforces enums for status (TODO, IN_PROGRESS, REVIEW, DONE) and priority (LOW, MEDIUM, HIGH).

Key Features & RBAC Matrix


Multi-Tenant Role-Based Access Control (RBAC)

Permissions are evaluated dynamically per workspace using WorkspaceRolesGuard:

Action	OWNER	ADMIN	MEMBER
View workspace details & members
	Yes	Yes	Yes
Update workspace name / description
	Yes	Yes	No
Delete workspace
	Yes	No	No
Invite new member by email
	Yes	Yes	No
Change member role (ADMIN / MEMBER)
	Yes	No	No
Remove member from workspace
	Yes	Yes	No
Create & view tasks
	Yes	Yes	Yes
Update task status, priority, or assignee
	Yes	Yes	Yes
Delete any task in workspace
	Yes	Yes	Only own tasks


Additional Capabilities

• Assignee Validation: Prevents assigning tasks to users who are not members of the target workspace.
• Query Filtering: Supports filtering workspace tasks by status, priority, and assigneeId.
• Interactive Swagger UI: Complete API testing interface with Bearer token authentication at /api/docs.

API Endpoints Overview


Auth (/api/auth)

• POST /api/auth/register — Register a new user account and receive a JWT access token.
• POST /api/auth/login — Authenticate an existing user and receive a JWT access token.
• GET /api/auth/me — Retrieve the currently authenticated user's profile.

Workspaces & Members (/api/workspaces)

• POST /api/workspaces — Create a new workspace (creator is automatically assigned OWNER).
• GET /api/workspaces — List all workspaces the authenticated user belongs to.
• GET /api/workspaces/:workspaceId — Get workspace details and member list.
• PATCH /api/workspaces/:workspaceId — Update workspace metadata (OWNER, ADMIN).
• DELETE /api/workspaces/:workspaceId — Delete a workspace (OWNER).
• POST /api/workspaces/:workspaceId/members — Add an existing user to the workspace (OWNER, ADMIN).
• PATCH /api/workspaces/:workspaceId/members/:memberId — Update a member's role (OWNER).
• DELETE /api/workspaces/:workspaceId/members/:memberId — Remove a member from the workspace (OWNER, ADMIN).

Tasks (/api/workspaces/:workspaceId/tasks)

• POST /api/workspaces/:workspaceId/tasks — Create a new task inside the workspace.
• GET /api/workspaces/:workspaceId/tasks — Retrieve all tasks in the workspace (supports ?status=, ?priority=, ?assigneeId=).
• GET /api/workspaces/:workspaceId/tasks/:taskId — Get details of a specific task.
• PATCH /api/workspaces/:workspaceId/tasks/:taskId — Update task fields, status, or assignee.
• DELETE /api/workspaces/:workspaceId/tasks/:taskId — Delete a task (OWNER, ADMIN, or task creator).

Prerequisites

• Node.js v18.x or higher
• npm v9.x or higher
• PostgreSQL v14.x or higher (running locally or via a cloud provider)

Installation & Local Setup


1. Clone the Repository

bash
git clone https://github.com
cd team-workspace
Gunakan kode dengan hati-hati.

2. Backend Setup (NestJS + Prisma)

bash
cd backend
npm install
Gunakan kode dengan hati-hati.
Create a .env file in backend/ (see Environment Variables), ensure an empty PostgreSQL database named team_workspace exists, then run migrations and start the server:
bash
npx prisma migrate dev
npm run start:dev
Gunakan kode dengan hati-hati.
• API Base URL: http://localhost:3001/api
• Swagger Documentation: http://localhost:3001/api/docs

3. Frontend Setup (Next.js)

Open a second terminal window from the root directory:
bash
cd frontend
npm install
Gunakan kode dengan hati-hati.
Create a .env.local file in frontend/ (see Environment Variables), then start the development server:
bash
npm run dev
Gunakan kode dengan hati-hati.
• Frontend Application: http://localhost:3000

Environment Variables


Backend (backend/.env)

env
```DATABASE_URL="postgresql://postgres:your_password@localhost:5432/team_workspace schema=public"```
```JWT_SECRET="replace_with_a_strong_random_secret_key"```
```JWT_EXPIRES_IN="1d"```
```PORT=3001```
```FRONTEND_URL="http://localhost:3000"```


Frontend (frontend/.env.local)

env
```NEXT_PUBLIC_API_URL=http://localhost:3001/api```
