# Student Management System

A web application that runs the day-to-day academics of a school: who the students and teachers are,
which classes and subjects exist, who teaches what, how exams are marked and approved, how results
reach students, how students move up to the next class, and how the school announces news.

It has three separate areas, one for each kind of user, and a strict approval workflow so that
no mark reaches a student before an administrator has checked it. Email notifications and daily
reminders run in the background.

- [Overview](#overview)
- [Features](#features)
- [How the main workflows work](#how-the-main-workflows-work)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Getting started](#getting-started)
- [Deploying](#deploying)
- [Configuration reference](#configuration-reference)
- [Roles and permissions](#roles-and-permissions)
- [API reference](#api-reference)
- [Frontend guide](#frontend-guide)
- [Security notes](#security-notes)
- [Background jobs, email and logging](#background-jobs-email-and-logging)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)

## Overview

| | |
| --- | --- |
| **Who it is for** | Schools that want to replace spreadsheets and paper with one system for classes, subjects, exams, marks, re-exams and promotions |
| **Users** | Administrators, teachers and students, each with their own screens |
| **Backend** | ASP.NET Core Web API (.NET 9) with PostgreSQL, Hangfire for background jobs |
| **Frontend** | React 19 + TypeScript single-page app |
| **Main idea** | Teachers enter marks, administrators review and publish them, students see only published results |
| **Also included** | Notices for students and teachers, email notifications (optional), dark mode, a Ctrl+K command palette |

## Features

### Administrator
- **Dashboard** with the numbers that need attention: registrations to approve, marks to review, re-exam applications to decide. The same counts appear in the bell in the top bar.
- **Users**: create accounts, activate or deactivate them, reset passwords, and approve or reject student registrations (choosing the student's class). The student is emailed the decision.
- **Students and Teachers**: search, filter, view and edit profiles, activate or deactivate.
- **Classes and Subjects**: create, edit, activate or deactivate.
- **Academic setup**: link subjects to classes, then assign teachers to a subject of a class.
- **Exams**: create exams for a class, edit them, activate or deactivate them, and publish the results once every mark is approved.
- **Marks review**: approve or reject submitted marks (a rejection needs a comment), and publish approved re-exam marks.
- **Re-exam applications**: approve or reject what students apply for.
- **Promotions**: promote a student to the next class. The server checks that the student has published, passing results for every subject.
- **Notices**: post announcements to everyone, to students only or to teachers only, for all classes or for one class, and delete them.

### Teacher
- **Dashboard** with their classes and subjects, and counts of rejected marks, draft marks and re-exams waiting for a mark (also shown in the bell in the top bar).
- **Class students**: the students of the classes they teach.
- **Enter marks**: pick an exam, a student and a subject, and save a mark as a draft.
- **My marks**: edit drafts, correct rejected marks (the admin's comment is shown), and submit marks for review.
- **Re-exams**: enter the new mark for re-exam applications the administrator approved.
- **Profile**: update their own details.
- **Notices**: the notices meant for teachers (for all classes, or for a class they teach).

### Student
- **Profile**: see and update their own details.
- **My subjects**: the subjects of their class.
- **Results**: published results grouped by exam, with marks below the pass mark (40%) shown in red.
- **Apply for re-exam** from a failed result, with a reason.
- **Exams**: the published exams of their class.
- **Re-exam applications** and **Promotions**: track their status.
- **Notices**: the notices meant for students (for all classes, or for their own class).

### Everyone
- **Dark mode**: light, dark or follow the device. The choice is remembered in the browser.
- **Command palette**: press `Ctrl+K` (`Cmd+K` on a Mac) to jump to any page.
- **Change password** from the account menu.
- A collapsible sidebar and a responsive layout.

## How the main workflows work

### Registration and approval

1. A student registers on the sign-up page and fills in their details (name, date of birth, gender, address, optional phone number, email, username and password). The account and a student profile are created **inactive**, and the student is **not in a class** yet.
2. An administrator opens **Users**, sees the registration marked "Awaiting approval", and approves it by choosing a class. The details the student entered are filled in already and can be corrected. This activates the account and the profile, and the student receives an email.
3. **Rejecting a registration deletes the account and the profile** and the student receives an email saying the registration was not approved. They can register again.

Teachers and administrators are created by an administrator under **Users**. A student created that way gets an active profile straight away, in the class the administrator picked (the class is optional).

### Marks

```mermaid
stateDiagram-v2
    [*] --> Draft: Teacher enters a mark
    Draft --> Draft: Teacher edits
    Draft --> Submitted: Teacher submits
    Submitted --> Approved: Admin approves
    Submitted --> Rejected: Admin rejects (comment required)
    Rejected --> Draft: Teacher edits the mark
    Approved --> [*]
```

- A teacher can only enter marks for a class and subject they are assigned to.
- Marks have up to 2 decimals and a maximum of 999.99. Marks obtained cannot exceed the maximum.
- Only **Draft** marks can be submitted. Editing a rejected mark returns it to Draft first.
- **Submitted** and **Approved** marks cannot be edited.

### Publishing results

An exam's results can be published only when **every mark of that exam is approved**. After that:

- Students can see the results.
- The exam can no longer be edited.
- A result below **40%** counts as failed.

### Re-exams

```mermaid
flowchart LR
    A[Student sees a failed published result] --> B[Student applies for a re-exam]
    B --> C{Admin decision}
    C -- Rejected --> X[Closed]
    C -- Approved --> D[Teacher enters the re-exam mark]
    D --> E[Teacher submits the mark]
    E --> F{Admin reviews the mark}
    F -- Rejected --> D
    F -- Approved --> G[Admin publishes the mark]
    G --> H[Student sees the new result]
```

There is at most one application per student, exam and subject.

### Notices

An administrator posts a notice with a title (up to 150 characters), a message (up to 2000 characters),
an **audience** (Everyone, Students or Teachers) and optionally one **class**. Everyone sees the
notices meant for them, newest first:

- **Students** see notices for Everyone or Students that are for all classes or for their own class.
- **Teachers** see notices for Everyone or Teachers that are for all classes or for a class they are assigned to.
- **Administrators** see all notices and can delete them.

Posting a notice does not send an email.

### Email notifications

| When | Who gets an email |
| --- | --- |
| An administrator approves or rejects a registration | The student |
| Every day, if registrations or re-exam applications have waited more than 2 days | Every active administrator |
| Every day, if marks have been rejected for more than 3 days without being corrected | The teacher who entered them |

Emails are sent in the background and are optional. Without an email provider configured, the
message is written to the API log instead (see [Background jobs, email and logging](#background-jobs-email-and-logging)).

### Academic setup order

1. Create **classes** and **subjects**.
2. **Link** subjects to classes (a class studies these subjects).
3. **Assign** teachers to a subject of a class. A subject must be linked to the class first.
4. Create **exams** for the class. Teachers can then enter marks.

A class can only be deactivated when it has no active students.

### Promotion

An administrator promotes a student from one class to another for an academic year. The server only
allows it when the student has a **published** result for **every subject** of the class and each
result is at least 40%. If not, the screen shows the server's explanation.

## Tech stack

| Part | Technology |
| --- | --- |
| API | ASP.NET Core (.NET 9), MediatR (commands and queries), FluentValidation, Entity Framework Core, Serilog, BCrypt for password hashing |
| Authentication | JWT access tokens and rotating refresh tokens |
| Database | PostgreSQL through Npgsql. Migrations are applied automatically at startup |
| Background jobs | Hangfire with PostgreSQL storage (same database). Runs the email and cleanup jobs |
| Email | [Brevo](https://www.brevo.com/) transactional email API. Optional: without it, emails are logged |
| Frontend | React 19, TypeScript (strict), Vite, Tailwind CSS v4, React Router, TanStack Query, Motion (animations), Lucide icons, Oxlint |
| API docs and tools | Swagger UI and the Hangfire dashboard (Development only) |
| Hosting | Dockerfile, Docker Compose, Render, Vercel, Neon (see [Deploying](#deploying)) |
| CI | GitHub Actions builds the API and the frontend on every push and pull request |

## Architecture

The backend follows a layered ("clean") structure. Dependencies point inwards.

```
Web  ->  Application  ->  Domain
 |            ^
 +-> Infrastructure (implements the Application interfaces)
```

- **Domain**: entities and enums. No dependencies.
- **Application**: one MediatR command or query per use case, with its handler, validator and DTOs. Talks to the database through `IApplicationDbContext`.
- **Infrastructure**: Entity Framework Core context, entity configurations, migrations, the database seeder, Hangfire background jobs and the email sender.
- **Web**: controllers (thin: they only send a request to MediatR), authentication, CORS, error handling, access logging, startup.

**Every API response has the same envelope:**

```json
{ "status": true, "message": "Success", "data": { } }
```

Failures have `"status": false` and a readable `message`. Paged lists put `{ items, page, pageSize, totalCount, totalPages }` inside `data`.

**Errors:**
- Validation problems and rule violations return a 400 with a message.
- Missing records return 404, missing permission returns 403, and an invalid or expired session returns 401.
- A unique-constraint violation (for example two requests creating the same record at once) returns 409.

## Project structure

```
Student Management System.sln
StudentManagement.Domain/          Entities, enums, role-name constants
StudentManagement.Application/     Use cases (Features/), DTOs, validators, interfaces
StudentManagement.Infrastructure/  EF Core context, configurations, migrations, seeder,
                                   Hangfire jobs (BackgroundJobs/), email senders (Services/)
StudentManagement.Web/             Controllers, Program.cs, middleware, appsettings, *.http test files
docs/                              Deployment guides
Dockerfile, docker-compose.yml, render.yaml, .github/workflows/ci.yml   Deployment and CI
frontend/
  src/lib/                         API client, token storage, hooks, types, formatting, validation
  src/ui/                          Buttons, forms, modal, drawer, data table, toasts, command palette, theme
  src/auth/                        Login state and route guards
  src/layout/                      App shell (sidebar, top bar, attention bell) and navigation
  src/components/                  Pieces shared by several screens
  src/pages/admin/                 Administrator screens
  src/pages/teacher/               Teacher screens
  src/pages/student/               Student screens
  src/pages/                       Login, register and the notices page (shared by all roles)
  src/pages/registry.tsx           Maps every route to its screen
```

## Data model

| Entity | Purpose |
| --- | --- |
| `Role` | Lookup table of the three roles (Admin, Teacher, Student). Every user points to one |
| `User` | A login account: username, email, password hash, role, active flag |
| `Student` | The profile of a Student user: names, number, date of birth, gender, address, class. The date of birth, gender and class can be empty |
| `Teacher` | The profile of a Teacher user: names, employee number, phone (unique), gender (optional) |
| `SchoolClass` | A class in an academic year. The name is unique within a year |
| `Subject` | A subject with a unique code |
| `ClassSubject` | Links a subject to a class |
| `TeacherAssignment` | Assigns a teacher to a subject of a class |
| `Exam` | An exam for a class, with dates, type and a published flag |
| `ExamMark` | One mark for a student, subject and exam: values, status, whether it is a re-exam mark, whether it is published |
| `MarkApproval` | The review history of a mark (decision and comment) |
| `ReExamApplication` | A student's request for a re-exam, with the reason and the decision |
| `StudentPromotion` | A move from one class to another for an academic year |
| `Notice` | An announcement: title, message, audience, optional class, who posted it and when |
| `RefreshToken` | Refresh tokens for login sessions (revoked when used or on logout) |
| `AccessLog` | A record of requests to the API |

Hangfire also creates its own tables (in a `hangfire` schema) in the same database.

Enums: `UserRole` (Admin, Student, Teacher), `NoticeAudience` (Everyone, Students, Teachers), `Gender` (Male, Female, Other), `MarkStatus` (Draft, Submitted, Approved, Rejected), `ReExamStatus` (Pending, Approved, Rejected, Completed), `PromotionStatus` (Pending, Approved, Rejected).

## Getting started

### Requirements

- [.NET 9 SDK](https://dotnet.microsoft.com/download) (see `global.json`)
- [Node.js](https://nodejs.org/) (a current LTS version) and npm
- [PostgreSQL](https://www.postgresql.org/), running locally or reachable from your machine

### 1. Run the API

1. Create an empty PostgreSQL database, for example `student_management`.

2. Store the secrets. The values in `appsettings.json` are empty on purpose, so the API refuses to start until these are set. Run these inside `StudentManagement.Web`:

   ```bash
   cd StudentManagement.Web

   dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=student_management;Username=postgres;Password=YOUR_DB_PASSWORD"
   dotnet user-secrets set "Jwt:Key" "a-long-random-string-of-at-least-32-characters"
   dotnet user-secrets set "Seed:AdminPassword" "Admin@12345"
   ```

3. Start the API:

   ```bash
   dotnet run --launch-profile http
   ```

   - API: <http://localhost:5280>
   - Swagger (Development only): <http://localhost:5280/swagger>
   - Health check: <http://localhost:5280/health>
   - Hangfire dashboard (Development only): <http://localhost:5280/hangfire>

On the first start the API creates the database tables (including the ones Hangfire needs) and the administrator account (username `admin` unless you set `Seed:AdminUsername`).

Email is optional while developing. Without `Email:ApiKey` the API logs each email instead of sending it, so you can read the text in the console. To send real emails, see [Configuration reference](#configuration-reference).

> **The administrator is created only once**, when no administrator exists. Changing `Seed:AdminPassword`
> later does **not** change an existing password. To start over, delete the administrator row in the
> `Users` table, set a new `Seed:AdminPassword`, and restart the API.

> **Port already in use?** An older copy of the API is probably still running. Find it with
> `lsof -nP -iTCP:5280 -sTCP:LISTEN` and stop it, or press Ctrl+C in the terminal that runs it.

### 2. Run the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5173/login>. The port is fixed, and the API only accepts requests from the origins listed in `Cors:AllowedOrigins`.

`frontend/.env` holds one setting, the API address (no trailing slash, no `/api`):

```
VITE_API_URL=http://localhost:5280
```

Restart `npm run dev` after changing it. If you run the API with the `https` profile, use `https://localhost:7268`.

> Run npm commands **inside `frontend` only**. A stray `node_modules` or `package.json` in a parent
> folder makes Vite load two copies of React ("Invalid hook call").

### 3. Set the school up

Log in as the administrator and work in this order:

1. **Classes** and **Subjects**: create them.
2. **Users**: add teachers (role Teacher). Students normally register themselves at `/register`.
3. **Academic setup**: link subjects to classes, then assign teachers.
4. **Users**: approve each student registration and choose their class.
5. **Exams**: create an exam for a class. The teacher can now enter marks.
6. **Notices** (optional): post a welcome message for students and teachers.

### Useful commands

```bash
# Backend
dotnet build                                # build everything
dotnet ef migrations add Name \
  --project StudentManagement.Infrastructure \
  --startup-project StudentManagement.Web   # add a migration (applied at next start)

# Frontend (inside frontend/)
npm run build      # type-check and build for production
npm run lint       # lint
npm run preview    # preview the production build
```

## Deploying

| I want to... | Read |
| --- | --- |
| Put the app online for free (Vercel + Render + Neon) | [`docs/HOSTING-GUIDE.md`](docs/HOSTING-GUIDE.md) |
| Run everything on one server with Docker Compose, or use other managed hosts | [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) |

Deployment files in this repository:

| File | Used for |
| --- | --- |
| `Dockerfile`, `.dockerignore` | Build and run the API in a container |
| `render.yaml` | One-click setup of the API on Render |
| `docker-compose.yml`, `.env.example` | Database + API + website on one server (copy `.env.example` to `.env` first) |
| `frontend/Dockerfile`, `frontend/Caddyfile` | Build the website and serve it with automatic HTTPS (used by Docker Compose) |
| `frontend/vercel.json`, `frontend/public/_redirects` | Make page refreshes work on Vercel, Netlify and Cloudflare Pages |
| `.github/workflows/ci.yml` | Builds the API and the website on every push, so build problems show up before a deployment |
| `neon.ts`, root `package.json` | Neon CLI settings (database branches expire after 7 days unless they are the default branch). Not needed to run the app |

## Configuration reference

### API (`StudentManagement.Web`)

| Setting | Meaning |
| --- | --- |
| `ConnectionStrings:DefaultConnection` | PostgreSQL connection string. **Required** |
| `Jwt:Key` | Signing key for tokens. **Required**, at least 32 characters |
| `Jwt:Issuer`, `Jwt:Audience` | Token issuer and audience (defaults are in `appsettings.json`) |
| `Jwt:AccessTokenExpirationMinutes` | Lifetime of an access token. Default 15 |
| `Jwt:RefreshTokenExpirationDays` | Lifetime of a refresh token. Default 7 |
| `Cors:AllowedOrigins` | Frontend addresses allowed to call the API. Default `http://localhost:5173` and `http://localhost:3000` |
| `Seed:AdminUsername` | First administrator's username. Default `admin` |
| `Seed:AdminEmail` | First administrator's email. Default `admin@school.com` |
| `Seed:AdminPassword` | First administrator's password. **Required** until an administrator exists |
| `Email:ApiKey` | [Brevo](https://www.brevo.com/) API key. Optional: when empty, emails are only written to the log |
| `Email:From` | Sender address for emails. Must be a sender you verified in Brevo. Required when `Email:ApiKey` is set |
| `Serilog:*` | Logging. Console and a daily rolling file `logs/log-.txt` (14 files kept) |

In development, set secrets with `dotnet user-secrets`. On a server, use environment variables with a double underscore instead of the colon:

```
ConnectionStrings__DefaultConnection=...
Jwt__Key=...
Seed__AdminPassword=...
Cors__AllowedOrigins__0=https://your-frontend-address
Email__ApiKey=...
Email__From=school@example.com
```

`docker-compose.yml` and `render.yaml` do not set the `Email__*` values. Add them to the `api` service (Compose) or the service's environment (Render) if you want real emails.

### Frontend

| Setting | Meaning |
| --- | --- |
| `VITE_API_URL` | Address of the API. **Required**: the app stops at startup without it |

## Roles and permissions

| Area | Admin | Teacher | Student |
| --- | :---: | :---: | :---: |
| Users, classes, subjects, academic setup, exams (create/edit), promotions | Yes | | |
| List students and teachers | Yes | | |
| Review marks, publish results, review re-exam applications | Yes | | |
| See exams | All | Active exams of their classes | Published exams of their class |
| Enter, edit and submit marks | | Yes (own classes and subjects) | |
| Enter re-exam marks | | Yes | |
| See own results, subjects, promotions | | | Yes |
| Apply for a re-exam | | | Yes |
| Post and delete notices | Yes | | |
| Read notices | All | Meant for teachers (and their classes) | Meant for students (and their class) |
| Edit own profile | | Yes | Yes |
| Change own password | Yes | Yes | Yes |

## API reference

All paths start with `/api`. Everything except `register`, `login` and `refresh-token` needs a valid access token. Paged lists accept `page` (from 1) and `pageSize` (default 20, maximum 100). Enums are sent as text, and dates are UTC ISO strings.

### Authentication (`/api/auth`)

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | A student registers with their details (the account stays inactive until approved) |
| POST | `/auth/login` | Log in, returns an access token and a refresh token |
| POST | `/auth/refresh-token` | Exchange a refresh token for new tokens |
| POST | `/auth/logout` | Revoke a refresh token |
| PUT | `/auth/change-password` | Change the logged-in user's password |

### Administrator

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/user` | List users (`role`, `isActive`, `search`, `pendingApproval`). Each user has `hasProfile` and `isPendingApproval` |
| GET, POST | `/user`, `/user/{id}` | Read or create a user |
| PUT | `/user/{id}/activate`, `/deactivate` | Activate or deactivate |
| PUT | `/user/{id}/reset-password` | Set a new password |
| PUT | `/user/{id}/approve` | Approve (needs a class) or reject a student registration. Rejecting deletes the account. Both send an email |
| GET | `/student`, `/student/{id}` | List (`schoolClassId`, `isActive`, `search`) or read a student |
| PUT | `/student/{id}`, `/student/{id}/activate`, `/deactivate` | Edit, activate, deactivate |
| GET | `/teacher`, `/teacher/{id}` | List (`isActive`, `search`) or read a teacher |
| PUT | `/teacher/{id}`, `/teacher/{id}/activate`, `/deactivate` | Edit, activate, deactivate |
| GET, POST, PUT | `/class`, `/class/{id}` | List (`isActive`, `search`), create, edit |
| PUT | `/class/{id}/activate`, `/deactivate` | Activate or deactivate (fails while the class has active students) |
| GET, POST, PUT | `/subject`, `/subject/{id}` | List (`isActive`, `search`), create, edit |
| PUT | `/subject/{id}/activate`, `/deactivate` | Activate or deactivate |
| GET, POST, DELETE | `/assignment/class-subject` | Link subjects to classes (`classId` filter) |
| GET, POST, DELETE | `/assignment/teacher` | Assign teachers (`teacherId`, `classId` filters) |
| POST, PUT | `/exam`, `/exam/{id}` | Create or edit an exam |
| PUT | `/exam/{id}/activate`, `/deactivate` | Activate or deactivate |
| PUT | `/admin/exams/{id}/publish` | Publish results (every mark must be approved) |
| GET | `/admin/marks` | List marks (`status`, `examId`, `studentId`, `subjectId`, `isReExam`) |
| PUT | `/admin/marks/{markId}/review` | Approve or reject a mark |
| GET | `/admin/re-exams` | List applications (`status`, `examId`, `studentId`, `subjectId`) |
| PUT | `/admin/re-exams/{applicationId}/review` | Approve or reject an application |
| PUT | `/admin/re-exams/{markId}/publish` | Publish an approved re-exam mark (the id is the **mark** id) |
| GET, POST | `/promotion` | List (`studentId`, `status`) or create a promotion |
| POST | `/notice` | Post a notice (`title`, `message`, `audience`, optional `schoolClassId`) |
| DELETE | `/notice/{id}` | Delete a notice |

### Teacher

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/teacher/me` | Own profile |
| PUT | `/teacher/{id}` | Update own profile |
| GET | `/teacher/classes` | Own classes (plain list) |
| GET | `/teacher/subjects` | Own subjects (plain list). Add `?classId=` for one class |
| GET | `/teacher/classes/{classId}/students` | Students of a class (`search`, paged) |
| GET | `/exam` | Active exams of own classes |
| POST | `/teacher/exams/{examId}/marks` | Enter a mark |
| GET | `/teacher/marks` | Own marks (`examId`, `status`, `isReExam`) |
| PUT | `/teacher/marks/{markId}` | Edit a draft or rejected mark |
| PUT | `/teacher/marks/{markId}/submit` | Submit a draft mark |
| GET | `/teacher/re-exams` | Approved re-exam applications waiting for a mark |
| POST | `/teacher/re-exams/{applicationId}/marks` | Enter the re-exam mark |

### Notices (all roles)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/notice` | Notices the logged-in user may see, newest first (paged). Admins see all of them |

Posting and deleting are listed under Administrator.

### Student

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/student/me` | Own profile |
| PUT | `/student/{id}` | Update own profile |
| GET | `/student/subjects` | Own subjects (plain list) |
| GET | `/student/results` | Published results (plain list) |
| GET | `/exam` | Published exams of own class |
| POST | `/student/re-exams` | Apply for a re-exam |
| GET | `/student/re-exams` | Own applications (`status`) |
| GET | `/student/promotions` | Own promotions |

The `.http` files in `StudentManagement.Web` contain ready-made example requests.

## Frontend guide

- **Routes** come from `src/layout/navigation.ts`. A route is shown with its screen when it is listed in `src/pages/registry.tsx`, and with a "coming next" placeholder otherwise.
- **Adding a screen**: create the page in `src/pages/<role>/`, then add one line to `registry.tsx`, for example `pages["/admin/classes"] = <ClassesPage />`.
- **Talking to the API**: use `api.get/post/put/del` from `src/lib/api.ts`. Paths have no `/api` prefix, and the unwrapped `data` is returned. Failures throw `ApiError`. Expired access tokens are refreshed automatically.
- **Reading data**: `usePaged` (paged lists), `useList` (plain lists) and `useItem` (one record) from `src/lib/hooks.ts`. Query keys are `[apiPath, params]`.
- **Saving data**: `useApiMutation` runs a save, shows a toast, and refreshes every cached list whose path starts with one of the paths you pass in `invalidate`.
- **Building blocks**: `src/ui` has buttons, form fields, modals, confirm dialogs, tables with paging, and toasts. Every list handles loading, error and empty states.
- **Shell**: `src/layout/AppShell.tsx` holds the sidebar, the top bar, the theme switch, the attention bell (`useAttention.ts`, the counts of things waiting for the user) and the `Ctrl+K` command palette (`src/ui/CommandPalette.tsx`).
- **Theme**: `src/ui/theme.tsx` switches a `dark` class on the page. Colours are CSS variables in `src/index.css`. The choice is saved in the browser as `sms-theme`.
- **Conventions**: TypeScript strict, `import type` for types, no enums, no extra UI or form libraries, 4-space indent, double quotes, one component per file.

## Security notes

- Passwords are stored as hashes. New passwords need at least 8 characters with an uppercase letter, a lowercase letter and a number.
- Access tokens are short-lived (15 minutes by default). Refresh tokens are single-use: each refresh revokes the old token and issues a new one, and logout revokes it.
- The API checks on every request that the user is still active, so deactivating an account stops it immediately, even with a valid token.
- Controllers are protected by role. The server checks ownership too: a teacher can only edit their own profile and marks, and a student only their own profile.
- CORS only allows the origins in `Cors:AllowedOrigins`.
- Secrets (database password, JWT key, admin password) are never kept in `appsettings.json`. Use user-secrets or environment variables.
- The Hangfire dashboard is only enabled in Development. Do not expose it in production without adding authorization.
- Use HTTPS in production. The frontend stores its tokens in the browser, so serve it over HTTPS only.

## Background jobs, email and logging

Background work runs with Hangfire, which stores its jobs in the same PostgreSQL database and runs
2 workers inside the API process. Schedules use UTC.

| Job | When | What it does |
| --- | --- | --- |
| Account decision email | When an administrator approves or rejects a registration | Emails the student |
| Admin digest | Daily at 03:15 | Emails every active administrator the number of registrations and re-exam applications waiting more than 2 days (nothing is sent when there are none) |
| Teacher digest | Daily at 03:15 | Emails each teacher the number of their rejected marks waiting more than 3 days |
| Refresh token cleanup | Every hour | Removes expired refresh tokens |
| Access log cleanup | Daily at 06:15 | Deletes access log rows older than 90 days |

- **Email**: with `Email:ApiKey` set, emails go out through Brevo. Without it, each email is written to the log at information level (recipient, subject and text). A failed send is retried by Hangfire.
- **Dashboard**: in Development, open <http://localhost:5280/hangfire> to see queued, running and failed jobs.
- **Access log**: requests to `/api` are recorded in the `AccessLogs` table.
- **Logs**: Serilog writes to the console and to `logs/log-<date>.txt` (14 days kept). Requests that fail with a server error are logged at error level. Read these first when you see "Something went wrong on the server".

## Troubleshooting

| What you see | What to check |
| --- | --- |
| Blank white page, console says `VITE_API_URL is not set` | Create `frontend/.env` (copy `.env.example`) and restart `npm run dev` |
| Blank page, console says `Invalid hook call` | Two copies of React are loaded. Run `npm install` only inside `frontend`, and remove any stray `node_modules` or `package.json` in a parent folder |
| `vite: command not found` | Run `npm install` inside `frontend` |
| `Failed to resolve import "./admin/UsersPage"` | The file name must match exactly, including capital letters |
| API stops at startup and mentions `Jwt:Key` or `Seed:AdminPassword` | Set the user-secrets from "Run the API" |
| `address already in use` on port 5280 | An older copy of the API is still running. Stop it, then start again |
| "Username or password incorrect" for the admin | The admin password is only set when the account is first created. See the note under "Run the API" |
| "Something went wrong on the server" | The API threw an error. Read the API console or `logs/log-*.txt` for the real reason |
| Requests fail with a CORS error | Add the frontend address to `Cors:AllowedOrigins` and restart the API |
| Students do not receive emails | Check that `Email:ApiKey` and `Email:From` are set and that the sender is verified in Brevo. Look for failed jobs in the Hangfire dashboard (Development) or in the API log |
| No emails and the log shows `Email to ...` lines | `Email:ApiKey` is empty, so emails are only logged. Set it to send real emails |
| Opening `http://localhost:5280` shows a browser error page | That is normal. The API has no page at its root. Use `/swagger` or the frontend at port 5173 |

## Known limitations

- Dropdowns on the admin and teacher screens load up to 100 classes, subjects, exams or teachers.
- Rejecting a student registration deletes the account for good. There is no record of the rejection.
- Emails are sent only for registration decisions and the two daily digests. There is no self-service password reset (an administrator resets passwords), and posting a notice does not send an email.
- The digests repeat every day while something is still waiting.
- There is no bulk import and no report export.
- There are no automated tests. The `.http` files in `StudentManagement.Web` are manual API checks, and CI only checks that the API and the frontend build.