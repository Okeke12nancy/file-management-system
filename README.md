# File Manager

A full-stack file management app built with Express, React, PostgreSQL, and MinIO. Users can upload files, organize them into folders, and share them via temporary public links.

---

## Quick Start

Clone and run in under 5 minutes.

### Prerequisites

Make sure you have these installed:

- [Node.js](https://nodejs.org) v20.19 or higher
- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- Git

---

### 1. Clone the Repository

```bash
git clone <the-github-url>
cd file-management-system
```

### 2. Start Docker Services

From the project root (where `docker-compose.yml` lives):

```bash
docker compose up -d
```

This starts:

- **PostgreSQL** on port `5432`
- **MinIO** on ports `9000` (API) and `9001` (web console)

Verify they are running:

```bash
docker ps
```

You should see two containers: `file_app_postgres` and `file_app_minio`.

---

### 3. Set Up the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and confirm the values match your Docker setup. The defaults work out of the box:

```env
DATABASE_URL="postgresql://fileapp:fileapp_password@localhost:5432/fileapp?schema=public"
JWT_SECRET="replace-this-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT=4000
FRONTEND_URL="http://localhost:5173"

S3_ENDPOINT="http://localhost:9000"
S3_REGION="us-east-1"
S3_ACCESS_KEY_ID="minioadmin"
S3_SECRET_ACCESS_KEY="minioadmin"
S3_BUCKET="file-manager"
S3_FORCE_PATH_STYLE=true

MAX_FILE_SIZE_BYTES=10485760
UPLOAD_URL_EXPIRES_SECONDS=900
DOWNLOAD_URL_EXPIRES_SECONDS=300
SHARE_TOKEN_EXPIRES_MINUTES=60
```

Run the database migration and start the server:

```bash
npm run prisma:migrate
npm run dev
```

Backend runs at `http://localhost:4000`.

Test it:

```bash
curl http://localhost:4000/health
# Expected: { "ok": true }
```

---

### 4. Create the MinIO Bucket

Open `http://localhost:9001` in your browser.

Login with:

```
Username: minioadmin
Password: minioadmin
```

Click **Buckets → Create Bucket** and name it `file-manager`.

> The backend will also attempt to create the bucket automatically on startup if it does not exist.

---

### 5. Set Up the Frontend

```bash
cd ../frontend
npm install
cp .env.example .env
```

The `.env` file should contain:

```env
VITE_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

### Full Setup Summary

```bash
# Terminal 1 — Docker
docker compose up -d

# Terminal 2 — Backend
cd backend && npm install && cp .env.example .env
npm run prisma:migrate
npm run dev

# Terminal 3 — Frontend
cd frontend && npm install && cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

---

## Architecture Decisions

### Backend Structure

The backend follows a **Routes → Controllers → Services** pattern.

**Why this separation?**

- Routes handle HTTP — methods, paths
- Controllers are thin — they call a service and send the response
- Services contain all business logic — database queries, storage operations, ownership checks

### Data Model

**Folder hierarchy** uses a self-referencing relation via `parentId`. A folder with `parentId: null` is at the root level. A folder with a `parentId` is nested inside another folder. This is a standard adjacency list pattern — simple to query and easy to extend.

**Soft deletes** use a `deletedAt` timestamp field on both `File` and `Folder`. Setting `deletedAt` to a date marks the record as deleted without removing it from the database. Every listing query filters `deletedAt: null` so deleted items never appear. Folder deletion recursively collects all descendant folder IDs and soft-deletes all of them plus their files in two `updateMany` calls.

**File status** uses a `PENDING` / `READY` enum. A file is created as `PENDING` during upload initialisation and only becomes `READY` after the server verifies the object exists in MinIO using `HeadObject`. This prevents incomplete uploads from appearing in folder listings.

**Share tokens** store a hashed version of the token using SHA-256. The raw token goes in the share URL, the hash goes in the database. If the database is compromised, attackers cannot use the hashes directly as share links. Expiry is enforced at the database query level using `expiresAt: { gt: new Date() }` rather than in application code.

---

### Upload Flow

Files never pass through the Express server. The flow is:

1. Browser calls `POST /uploads/init` — server creates a `PENDING` file record and returns a presigned MinIO `PUT` URL
2. Browser uploads the file directly to MinIO using `XMLHttpRequest`
3. Browser calls `POST /uploads/:id/complete` — server calls `HeadObject` to verify the file exists in MinIO, then marks it `READY`

This keeps the server lightweight. For large files especially, routing bytes through Express would be slow and expensive.

---

### Auth

JWT authentication using `jsonwebtoken` and `bcryptjs`. Passwords are hashed with bcrypt at 12 rounds before storage. The JWT payload stores `sub` (user ID) and `email`. A shared `authMiddleware` function runs before every protected route and attaches `req.user` so controllers always have access to the authenticated user's ID.

Every database query that touches user data includes a `userId` condition alongside the resource ID. This means a user cannot access, modify, or delete another user's files or folders even if they know the ID.

---

### Error Handling

A custom `AppError` class carries an HTTP status code, a human-readable message, and a machine-readable error code (e.g. `FILE_NOT_FOUND`, `INVALID_CREDENTIALS`). A global error handler middleware formats all errors into a consistent response shape:

```json
{
  "error": {
    "code": "FILE_NOT_FOUND",
    "message": "File not found"
  }
}
```

Ownership failures return `404` rather than `403`. Returning `403` would confirm to an attacker that the resource exists. Returning `404` reveals nothing.

---

## Frontend Decisions

### Component Structure

Components are split by responsibility:

- **Pages** — full screens tied to a route. They own mutations and pass handlers down to components
- **Components** — reusable UI pieces that receive props and call callbacks. They do not fetch data themselves
- **Hooks** — data fetching logic extracted out of pages so pages stay readable
- **API client** — all fetch calls centralised in one file so token handling and error parsing happen in one place

### State Management

**React Query** manages all server state — folder contents, breadcrumb data, share page data. After every mutation (create, rename, delete, upload, share) the relevant query is invalidated using `queryClient.invalidateQueries()`. React Query then refetches automatically and the UI updates without a full page reload.

**React useState** handles local UI state — which item is being renamed, the upload queue, the toast message, the current view mode (grid or list), and whether the new folder form is open.

**React Context** (`AuthContext`) stores the JWT token and user info. On login or register the token is saved to `localStorage` and React state simultaneously so the user stays logged in after a page refresh.

### Upload With Progress

`XMLHttpRequest` is used for the direct-to-MinIO upload rather than `fetch`. The reason is that `fetch` does not expose upload progress events in a straightforward way. `XHR` fires `xhr.upload.onprogress` events that give a loaded/total byte count, which maps directly to a progress percentage for the per-file progress bar. Each file upload runs independently so a failure on one file does not stop the others.

## What I Would Do Differently With More Time

**Add refresh token support.**
Currently JWTs expire after 7 days and the user must log in again. A refresh token stored in an `httpOnly` cookie would let sessions renew silently.

**Improve share token security.**
The current implementation hashes tokens with SHA-256 which is fast. A better approach for high-security contexts would be to use a slower hash like bcrypt, or to use a cryptographically random token stored as a lookup key rather than hashed.

**Add proper request validation middleware.**
Input validation is currently done manually in controllers with basic checks. Using a Zod schema per route would make validation more consistent, easier to read, and would produce better error messages automatically.

**Write tests.**
No automated tests were written in the time available. I would add integration tests for the upload flow and ownership checks, and unit tests for the service layer functions.
