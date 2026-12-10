# HabitFlow API Documentation

All API routes are mounted under `/api` by [`server/app.js`](../server/app.js) and exchange `application/json` payloads.

---

## Conventions & Authentication Header

- **Base URL (Local Development):** `http://localhost:5000/api` (Vite dev server also proxies `/api` from port `3000`)
- **Base URL (Configured Production Default):** `https://taskmanager-mxeg.onrender.com/api` (overridable via `VITE_API_URL`)
- **Authentication Header (Protected & Admin Routes):**

```http
Authorization: Bearer <jwt_token>
```

- **Common Error Format:** `{ "message": "<human-readable reason>" }`
- **Global Middleware Responses:**
  - `400`: Malformed JSON payload (`Invalid JSON request payload`), validation failure, or invalid MongoDB `ObjectId` on `:userId` routes.
  - `401`: Missing token (`No authentication token, access denied`), invalid/expired JWT (`Token is not valid`), or deleted account (`User not found`).
  - `403`: Non-admin calling `/api/admin/*` (`Access denied. Admin only.`), or restricted admin self-action.
  - `404`: Unmatched `/api/*` route (`API endpoint not found`) or missing entity.
  - `500`: Server error (details logged server-side; stack traces omitted).

---

## 1. Health Check

### `GET /api/health`
- **Purpose:** Verify API process readiness.
- **Auth / Role:** None / Public.
- **Response (`200 OK`):**

```json
{
  "status": "ok",
  "message": "Server is running"
}
```

---

## 2. Authentication & User Profile (`/api/auth`)

### `POST /api/auth/signup`
- **Purpose:** Register a new standard user (`role: 'user'`) and issue a 7-day JWT.
- **Auth / Role:** Public.
- **Validation (`express-validator`):**
  - `username`: trimmed string, `>= 3` characters
  - `email`: valid email format, normalized lowercase
  - `password`: string, `>= 6` characters
- **Request Body:**

```json
{
  "username": "Alex Morgan",
  "email": "alex@example.com",
  "password": "securepassword"
}
```

- **Success Response (`201 Created`):**

```json
{
  "token": "<jwt_token>",
  "user": {
    "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "username": "Alex Morgan",
    "email": "alex@example.com",
    "totalXP": 0,
    "level": 1,
    "role": "user",
    "badges": [],
    "createdAt": "2026-01-10T08:30:00.000Z"
  }
}
```

- **Error Responses:** `400` validation failure or duplicate email/username (`User already exists with this email or username`); `500` server error or missing `JWT_SECRET`.

---

### `POST /api/auth/login`
- **Purpose:** Authenticate an existing email/password user.
- **Auth / Role:** Public.
- **Validation (`express-validator`):** `email` valid email; `password` non-empty.
- **Request Body:**

```json
{
  "email": "alex@example.com",
  "password": "securepassword"
}
```

- **Success Response (`200 OK`):** `{ "token": "<jwt_token>", "user": { ... } }` (`role`, `totalXP`, `level`, `badges`, `profilePicture`, `createdAt`, never `password`).
- **Error Responses:** `400` validation error; `401 Invalid credentials`; `500` server error or missing `JWT_SECRET`.

---

### `POST /api/auth/google`
- **Purpose:** Verify a Google OAuth token server-side, look up or register the user, and return a HabitFlow JWT plus database-authoritative user metadata (including `role`).
- **Auth / Role:** Public (requires server `GOOGLE_CLIENT_ID`).
- **Request Body (either OAuth access token or ID token):**

```json
{
  "accessToken": "<google_oauth_access_token>"
}
```
*Or ID token:* `{ "idToken": "<google_id_token>" }` / `{ "token": "<google_id_token>" }`.
- **Validation & Security Rules:** Rejects unverified emails (`email_verified === false`), token audience/presenter mismatches (`aud` / `azp !== GOOGLE_CLIENT_ID`), or forged raw profile bodies lacking a verifiable Google token. Ignores any client-supplied `role`.
- **Success Response (`200 OK`):** `{ "token": "<jwt_token>", "user": { "_id", "username", "email", "totalXP", "level", "role", "badges", "profilePicture", "createdAt" } }`.
- **Error Responses:** `400` missing token; `401 Invalid or unverified Google credentials`; `403` email already bound to a different `googleId`; `500` missing `GOOGLE_CLIENT_ID` / `JWT_SECRET` or DB error.

---

### `GET /api/auth/me`
- **Purpose:** Fetch the currently authenticated user profile (password excluded) for session hydration.
- **Auth / Role:** Bearer JWT required (`auth` middleware).
- **Success Response (`200 OK`):**

```json
{
  "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
  "username": "Alex Morgan",
  "email": "alex@example.com",
  "role": "user",
  "totalXP": 120,
  "level": 2,
  "badges": [],
  "createdAt": "2026-01-10T08:30:00.000Z",
  "updatedAt": "2026-01-12T08:30:00.000Z"
}
```

- **Error Responses:** `401` invalid/missing token or deleted user; `404` user not found; `500` server error.

---

## 3. Habits (`/api/habits`)

All `/api/habits` endpoints require a valid Bearer JWT and scope queries strictly to `req.userId`.

### `GET /api/habits`
- **Purpose:** Return all habits belonging to the authenticated user, sorted newest first (`createdAt: -1`).
- **Success Response (`200 OK`):** Array of `Habit` objects.

### `GET /api/habits/:id`
- **Purpose:** Fetch one user-owned habit by ID.
- **Parameters:** `id` (MongoDB `ObjectId`).
- **Success Response (`200 OK`):** `Habit` JSON object.
- **Error Responses:** `404 Habit not found` (also returned when `id` is not a valid `ObjectId` or belongs to another user).

### `POST /api/habits`
- **Purpose:** Create a new habit; derives `xpPerCompletion` server-side from `difficultyLevel` (`easy: 5`, `medium: 10`, `hard: 20`).
- **Validation (`express-validator`):** `name`, `description`, `category`, `icon`, `color` must be non-empty. Optional: `goalType` (`'daily' | 'weekly'`, default `'daily'`), `difficultyLevel` (`'easy' | 'medium' | 'hard'`, default `'medium'`), `reminderTime` (`string | null`), `reminderEnabled` (`boolean`).
- **Request Body:**

```json
{
  "name": "Morning Mobility",
  "description": "15 minutes of joint mobility and stretching",
  "category": "Exercise",
  "icon": "dumbbell",
  "color": "linear-gradient(135deg,#047857,#10B981)",
  "goalType": "daily",
  "difficultyLevel": "hard",
  "reminderTime": "07:30",
  "reminderEnabled": true
}
```

- **Success Response (`201 Created`):** Created `Habit` object (`xpPerCompletion: 20`).
- **Error Responses:** `400` validation message; `500` server error.

### `DELETE /api/habits/:id`
- **Purpose:** Delete a habit, delete its `DailyLog` history, purge habit-scoped badges, recalculate remaining `totalXP` & `level`, and return `updatedUser`.
- **Success Response (`200 OK`):**

```json
{
  "message": "Habit and all related data deleted successfully",
  "updatedUser": {
    "totalXP": 40,
    "level": 1,
    "badges": []
  }
}
```

- **Error Responses:** `404 Habit not found`; `500` server error.

---

## 4. Daily Logs (`/api/habits/:id/logs`)

### `GET /api/habits/:id/logs`
- **Purpose:** List all logs for a user-owned habit, sorted by `date` descending.
- **Success Response (`200 OK`):** Array of `DailyLog` objects.
- **Error Responses:** `404 Habit not found`; `500` server error.

### `POST /api/habits/:id/logs`
- **Purpose:** Record a new daily check-in (normalized to server midnight), update habit streaks/totals, update user XP/level, and evaluate badge unlocks.
- **Request Body:**

```json
{
  "date": "2026-01-15",
  "completed": true,
  "note": "Completed full session before work"
}
```

- **Validation Rules:** `date` required and parseable (`400`); duplicate entry for same `{ habitId, date }` rejected with `400` (`Log already exists for this date`) or `409` on concurrent unique-index conflict (`E11000`).
- **Success Response (`201 Created`):** Created `DailyLog` object.
- **Error Responses:** `400` missing/invalid date or duplicate log; `404` invalid/missing habit; `409` concurrent duplicate date log; `500` server error.

### `PUT /api/habits/:id/logs/:logId`
- **Purpose:** Toggle `completed` status or update `note` on an existing log, adjusting `xpEarned`, `habit.totalCompletions`, `user.totalXP`, `user.level`, streaks, and badges.
- **Request Body:** `{ "completed": false, "note": "Travelling today" }`.
- **Success Response (`200 OK`):** Updated `DailyLog` object.
- **Error Responses:** `404` invalid `id`/`logId` or log/habit not found; `500` server error.

---

## 5. Achievements, Analytics & Exports (Client-Composed Over Existing Endpoints)

HabitFlow does **not** expose separate `/api/achievements`, `/api/analytics`, or `/api/export` server endpoints:
- **Achievements:** Returned inside `user.badges` (`/api/auth/me`, `/api/auth/login`, `/api/auth/google`) and updated on `/api/habits/:id/logs` mutations; merged client-side against `ALL_ACHIEVEMENTS` (`src/components/achievements/achievementData.ts`).
- **Habit Analytics:** Derived client-side on `/habit/:habitId` from `GET /api/habits/:id` and `GET /api/habits/:id/logs`.
- **PDF & CSV Exports:** Generated client-side in [`exportUtils.ts`](../src/utils/exportUtils.ts) using habit + log responses (or `GET /api/admin/users/:userId/activity` for admins).

---

## 6. Administration (`/api/admin`)

Every `/api/admin/*` route requires `authenticateToken` (valid JWT + live DB account) **and** `isAdmin` (`req.user.role === 'admin'`), returning `403` to non-admins.

### `GET /api/admin/users`
- **Purpose:** Retrieve all registered users (password excluded), sorted newest first.
- **Success Response (`200 OK`):** Array of `User` objects without `password`.

### `GET /api/admin/stats`
- **Purpose:** Retrieve platform-wide aggregates for the Admin Console KPI cards and category bar chart.
- **Success Response (`200 OK`):**

```json
{
  "totalUsers": 24,
  "totalHabits": 68,
  "totalLogs": 412,
  "completedLogs": 318,
  "completionRate": "77.2",
  "newUsers": 4,
  "activeUsers": 11,
  "habitsByCategory": [
    { "_id": "Exercise", "count": 19 },
    { "_id": "Reading", "count": 14 }
  ]
}
```

### `GET /api/admin/users/:userId/activity`
- **Purpose:** Retrieve user details (without `password`), all owned habits, recent 50 logs, full log history (`allLogs`) for admin export, and user-level completion statistics.
- **Error Responses:** `400 Invalid user ID`; `404 User not found`; `403` non-admin.

### `GET /api/admin/recent-activity`
- **Purpose:** Fetch the latest 20 `DailyLog` entries across the platform populated with `userId (username, email)` and `habitId (name, category)`.

### `PUT /api/admin/users/:userId`
- **Purpose:** Update explicit profile, progression, or role fields on a user account.
- **Allowed Request Body Fields:** `username` (string `>= 3`), `email` (valid email), `role` (`'user' | 'admin'`), `level` (number `>= 0`), `totalXP` (number `>= 0`). At least one valid field required.
- **Self-Protection Rule:** Returns **`403`** (`Administrators cannot demote their own account.`) if `userId === authenticatedAdminId` and `role !== 'admin'`.
- **Success Response (`200 OK`):** Updated user object without `password`.
- **Error Responses:** `400` invalid user ID, field validation failure, empty body, or duplicate username/email (`11000`); `403` non-admin or self-demotion; `404` user not found.

### `PUT /api/admin/users/:userId/role`
- **Purpose:** Dedicated role update endpoint (`role: 'user' | 'admin'`).
- **Self-Protection Rule:** Returns **`403`** if `userId === authenticatedAdminId` and `role !== 'admin'`.
- **Success Response (`200 OK`):** Updated user object without `password`.
- **Error Responses:** `400 Invalid user ID` or `Invalid role`; `403` self-demotion or non-admin; `404 User not found`.

### `DELETE /api/admin/users/:userId`
- **Purpose:** Permanently delete a target user and cascade-delete their `Habit` and `DailyLog` records.
- **Self-Protection Rule:** Returns **`403`** (`Administrators cannot delete their own account.`) when `userId === authenticatedAdminId`.
- **Success Response (`200 OK`):** `{ "message": "User and all related data deleted successfully" }`.
- **Error Responses:** `400 Invalid user ID`; `403` self-deletion or non-admin; `404 User not found`.

