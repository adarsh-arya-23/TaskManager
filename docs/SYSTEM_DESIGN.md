# HabitFlow System Design

This document traces every core operational workflow through the actual frontend and backend code, capturing exact validation rules, state mutations, calculations, error branches, and documented implementation quirks.

---

## 1. User Registration (`POST /api/auth/signup`)

```mermaid
sequenceDiagram
    actor User
    participant SignupUI as Signup.tsx
    participant AuthCtx as AuthContext
    participant API as POST /api/auth/signup
    participant DB as MongoDB User

    User->>SignupUI: Submit username, email, password
    SignupUI->>SignupUI: Client trim/length/email/match validation
    SignupUI->>AuthCtx: signup(username, email, password)
    AuthCtx->>API: JSON { username, email, password }
    API->>API: express-validator checks
    API->>DB: User.findOne({ $or: [{ email }, { username }] })
    alt Existing user found
        API-->>SignupUI: 400 User already exists
    else Unique account
        API->>API: bcrypt.hash(password, 12)
        API->>DB: Save User (role='user', totalXP=0, level=1)
        API-->>AuthCtx: 201 { token, user }
        AuthCtx->>AuthCtx: Persist token & redirect /dashboard
    end
```

- **Trigger:** Submitting `Signup.tsx` or calling `POST /api/auth/signup`.
- **Client Validation:** `username.trim().length >= 3`, regex email format, `password.length >= 6`, `password === confirmPassword`.
- **Server Validation (`server/routes/auth.js`):** `express-validator` validates trimmed `username` (min 3), trimmed `email` (`isEmail`), and `password` (min 6); normalizes `email` lowercase.
- **Processing & Database Operations:**
  1. Verifies `process.env.JWT_SECRET` exists (`500` if missing).
  2. Checks uniqueness via `User.findOne({ $or: [{ email }, { username }] })` (`400` if taken).
  3. Hashes password with `bcrypt.hash(password, 12)`.
  4. Saves `User` (defaults: `role: 'user'`, `totalXP: 0`, `level: 1`, `badges: []`).
  5. Signs 7-day JWT `{ userId: user._id }`.
- **Edge Cases:** MongoDB duplicate race (`code === 11000`) returns `400` (`User already exists with this email or username`). Role cannot be set by the client on signup.

---

## 2. User Login & Google OAuth (`POST /api/auth/login` & `/api/auth/google`)

```mermaid
sequenceDiagram
    actor User
    participant LoginUI as Login.tsx / GoogleSignInButton
    participant AuthCtx as AuthContext
    participant Server as /api/auth/*
    participant Google as Google OAuth APIs
    participant DB as MongoDB User

    alt Standard Email + Password
        User->>LoginUI: Submit email & password
        LoginUI->>AuthCtx: login(email, password)
        AuthCtx->>Server: POST /api/auth/login
        Server->>DB: User.findOne({ email: lowercase })
        Server->>Server: bcrypt.compare(password, user.password)
        Server-->>AuthCtx: 200 { token, user (incl. role) }
        AuthCtx->>AuthCtx: Store token + setUser(user)
    else Google OAuth 2.0
        User->>LoginUI: Click "Continue with Google"
        LoginUI->>Google: useGoogleLogin() popup
        Google-->>LoginUI: access_token
        LoginUI->>Server: POST /api/auth/google { accessToken }
        Server->>Google: getTokenInfo(accessToken) + GET /userinfo
        Google-->>Server: Verified sub, email, email_verified, name, picture
        Server->>DB: Find by googleId/email or create unique User
        Server-->>LoginUI: 200 { token, user (incl. DB role) }
        LoginUI->>AuthCtx: establishSession(token, user)
    end
```

### Key Behaviors & Edge Cases

- Failed credential login returns `401 Invalid credentials`. Because `api.ts` skips its 401 redirect loop for `/auth/login`, `/auth/signup`, and `/auth/google`, `Login.tsx` preserves form state and displays the inline `role="alert"` error banner (distinguishing offline `!err.response` failures from server 4xx errors).
- On Google login:
  - Missing `GOOGLE_CLIENT_ID` returns `500`.
  - Missing token returns `400`; unverified email or mismatched audience (`aud`/`azp !== GOOGLE_CLIENT_ID`) returns `401`.
  - Email already linked to a different `googleId` returns `403`.
  - New Google accounts auto-resolve username collisions with random hex/timestamp suffixes and store a bcrypt hash of 32 cryptographic random bytes.

---

## 3. JWT Authentication & Authorization

```mermaid
flowchart TD
    Req["Protected Request"] --> Header{"Authorization: Bearer token?"}
    Header -- No --> E401A["401 No authentication token"]
    Header -- Yes --> Verify["jwt.verify(token, JWT_SECRET)"]
    Verify -- Invalid/Expired --> E401B["401 Token is not valid"]
    Verify -- Valid --> OID{"Valid ObjectId decoded.userId?"}
    OID -- No --> E401B
    OID -- Yes --> DB["User.findById(userId).select('role username email')"]
    DB -- Null --> E401C["401 User not found"]
    DB -- Found --> Attach["Attach req.userId & req.user"]
    Attach --> RouteType{"Admin Route?"}
    RouteType -- No --> Handler["Execute Route"]
    RouteType -- Yes --> RoleCheck{"req.user.role === 'admin'?"}
    RoleCheck -- No --> E403["403 Access denied. Admin only."]
    RoleCheck -- Yes --> Handler
```

Both `auth` and `authenticateToken` in [`server/middleware/auth.js`](../server/middleware/auth.js) share this lookup so account deletion or role demotion takes effect on the very next API request.

---

## 4. Habit Creation (`POST /api/habits`)

- **Trigger:** Clicking **Create Habit** in [`CreateHabitModal.tsx`](../src/components/CreateHabitModal.tsx).
- **Inputs:** `name`, `description`, `category`, `icon`, `color`, `goalType` (`'daily' | 'weekly'`), `difficultyLevel` (`'easy' | 'medium' | 'hard'`), `reminderEnabled`, `reminderTime`.
- **Business Rule (Server):** Server derives XP strictly from `difficultyLevel`:
  - `easy` → `5` XP
  - `medium` → `10` XP (default)
  - `hard` → `20` XP
- **Validation:** `CreateHabitModal` prevents backdrop/Escape closure while submitting, guards double clicks, validates non-empty trimmed strings and custom icon selection, and server validates non-empty `name`, `description`, `category`, `icon`, and `color`.

---

## 5. Daily Habit Completion & 6. Duplicate Completion Prevention

```mermaid
sequenceDiagram
    actor User
    participant Modal as DayLogModal
    participant Page as HabitDetail.tsx
    participant API as Express /api/habits/:id/logs
    participant Mongo as MongoDB DailyLogs / Habits / Users

    User->>Modal: Click Completed or Missed (+ optional note)
    Modal->>Page: onSave(completed) [guarded by savingLog]
    alt Existing log found in state
        Page->>API: PUT /api/habits/:id/logs/:logId { completed, note }
        API->>Mongo: Find log & verify habit ownership
        API->>Mongo: Update log.completed, log.note, log.xpEarned
        API->>Mongo: Adjust habit.totalCompletions & user.totalXP delta
    else No log exists for date
        Page->>API: POST /api/habits/:id/logs { date, completed, note }
        API->>Mongo: Normalize date to local midnight (00:00:00.000)
        API->>Mongo: Pre-check DailyLog.findOne({ habitId, date })
        alt Already exists
            API-->>Page: 400 Log already exists for this date
        else New date entry
            API->>Mongo: Insert DailyLog (unique index { habitId: 1, date: 1 })
            Note over API,Mongo: Concurrent duplicate insert raises E11000 -> mapped to 409
            opt completed === true
                API->>Mongo: Increment habit.totalCompletions & user.totalXP
            end
        end
    end
    API->>Mongo: updateHabitStreak(habit) + checkAndAwardBadges(userId, habit)
    API-->>Page: 200 / 201 DailyLog
    Page->>API: GET habit & GET logs (refresh UI)
```

- **Validation & Edge Cases:**
  - `HabitCalendar` and `HabitActivityHeatmap` block future dates (`isFuture(day)`).
  - Backend validates `ObjectId` format (`404`) and `new Date(date)` validity (`400`), preventing malformed inputs.
  - Because no database transaction wraps the multi-collection updates, sequential mutations are non-atomic (see [Database Design](DATABASE_DESIGN.md)).

---

## 7. Streak Calculation

Streak recalculation runs on the backend (`updateHabitStreak` in `server/routes/habits.js`) after every log creation/update:

```mermaid
flowchart TD
    Start["Fetch all DailyLog docs for habit sorted date DESC"] --> Init["currentStreak = 0, today = midnight"]
    Init --> Loop1{"i < logs.length?"}
    Loop1 -- Yes --> Compare{"logs[i].date == today - i days AND logs[i].completed == true?"}
    Compare -- Yes --> Inc["currentStreak += 1; i++"] --> Loop1
    Compare -- No --> Break["Stop current streak count"]
    Loop1 -- No --> Break
    Break --> ScanLongest["Iterate logs sorted date DESC; track max consecutive completed run"]
    ScanLongest --> Persist["habit.longestStreak = Math.max(habit.longestStreak, longestStreak)"]
    Persist --> Save["await habit.save()"]
```

- **Important Edge Cases:**
  - `currentStreak` requires an entry on **today** (`today - 0 days`). If today has not yet been logged, `currentStreak` resets to `0` on the next recalculation even if yesterday was completed.
  - `longestStreak` scans logs sorted newest-first using consecutive array elements rather than calendar-day deltas, so missing dates between two completed logs in sparse history can be counted as consecutive unless a `completed: false` record sits between them. Meanwhile, client helper `useStreakCalculator` computes `longestStreak` using strict `differenceInCalendarDays(..., ...) === 1` when logs are loaded.

---

## 8. XP Calculation & Level Progression

```mermaid
flowchart TD
    Action["Habit Action"] -->|Completed DailyLog| AddXP["user.totalXP += habit.xpPerCompletion"]
    Action -->|Toggled Missed| SubXP["user.totalXP = Math.max(0, totalXP - xpPerCompletion)"]
    Action -->|Habit Deleted| Recompute["Sum log.xpEarned across remaining user habits"]
    AddXP --> Calc["User.calculateLevel()"]
    SubXP --> Calc
    Recompute --> Calc
    Calc --> ZeroCheck{"totalXP === 0?"}
    ZeroCheck -- Yes --> Lv0["level = 0"]
    ZeroCheck -- No --> LvN["level = Math.floor(totalXP / 100) + 1"]
```

Three level formulas currently exist in the codebase and are preserved intentionally for backward compatibility:

| Location | Formula | Behavior |
|---|---|---|
| **Backend (`server/models/User.js:60–64`) — Authoritative DB value** | `level = totalXP === 0 ? 0 : Math.floor(totalXP / 100) + 1` | Persisted to `User.level` on log mutations and habit deletion (`0 XP -> Lv 0`, `1–99 -> Lv 1`, `100–199 -> Lv 2`). |
| **Dashboard & AppShell Progress Bars (`DashboardStats.tsx`, `AppShell.tsx`)** | `xpForCurrentLevelBase = (level - 1) * 100; xpNeeded = level * 100; ((totalXP - base) / xpNeeded) * 100` | Visual progress bar percentage displayed on Dashboard and sidebar. |
| **Hook Utility (`src/hooks/useXPSystem.ts:3`)** | `XP_PER_LEVEL = 500` (`totalXP % 500`) | Used for XP milestone projection helper (`daysToNextLevel`, `projectedXpIn30Days`) alongside `userLevel` from backend. |

---

## 9. Achievement & Badge Awarding

```mermaid
flowchart TD
    Check["checkAndAwardBadges(userId, habit)"] --> Streak7{"currentStreak >= 7 & unowned?"}
    Streak7 -- Yes --> B7["Queue '7-Day Warrior' (7-day-streak)"]
    Streak7 -- No --> Streak30
    B7 --> Streak30{"currentStreak >= 30 & unowned?"}
    Streak30 -- Yes --> B30["Queue 'Monthly Master' (30-day-streak)"]
    Streak30 -- No --> Comeback
    B30 --> Comeback{"3+ missed in last 10 logs & currentStreak >= 3 & unowned?"}
    Comeback -- Yes --> BC["Queue 'Comeback Hero' (comeback-hero)"]
    Comeback -- No --> Week
    BC --> Week{"totalCompletions >= 7 & unowned?"}
    Week -- Yes --> BW["Queue 'Perfect Week' (perfect-week)"]
    Week -- No --> SaveCheck
    BW --> SaveCheck{"newBadges.length > 0?"}
    SaveCheck -- Yes --> Persist["user.badges.push(...newBadges); await user.save()"] --> End["Done"]
    SaveCheck -- No --> End
```

`checkAndAwardBadges(userId, habit)` in `server/routes/habits.js:332–410` evaluates four streak/completion triggers after a log save and pushes unowned badge objects onto `user.badges` (no duplicate `id` pushed twice for a user):

| Badge ID | Name | Server Condition (`habits.js`) | UI Catalog Definition (`achievementData.ts`) |
|---|---|---|---|
| `7-day-streak` | 7-Day Warrior | `habit.currentStreak >= 7` | Rare · +100 XP |
| `30-day-streak` | Monthly Master | `habit.currentStreak >= 30` | Epic · +300 XP |
| `comeback-hero` | Comeback Hero | `3+` consecutive `completed: false` logs inside the latest 10 logs AND `habit.currentStreak >= 3` | Rare · +75 XP |
| `perfect-week` | Perfect Week | `habit.totalCompletions >= 7` | Common · +50 XP |

- **Known Gap:** `src/components/achievements/achievementData.ts` defines 12 UI badges total (`first-step`, `habit-builder`, `100-day-streak`, `habit-master`, `xp-grinder`, `perfectionist`, `early-bird`, `night-owl` plus the 4 above). Only the 4 badges above have server-side awarding triggers implemented; the remaining 8 display cleanly in the gallery as locked goals.

---

## 10. Dashboard Data Retrieval & Habit Cascade Deletion

- **Load:** `Dashboard.tsx` calls `GET /api/habits` on mount, renders KPI cards directly from the `habits` array + `AuthContext.user`, and displays an error alert with retry on failure.
- **Cascade Deletion (`DELETE /api/habits/:id`):**
  1. Verifies `{ _id: habitId, userId: req.userId }`.
  2. Deletes the `Habit` and all `DailyLog` documents matching `habitId`.
  3. Recalculates `user.totalXP` from scratch by summing `xpEarned` across all logs belonging to the user's *remaining* habits (removing orphaned logs if 0 habits remain), strips badges whose `badge.habitId` matches the deleted habit, recomputes `user.calculateLevel()`, and returns `updatedUser`.

---

## 11. Analytics Generation

Analytics in **Habit Detail** (`/habit/:habitId`) and **Admin Console** (`/admin`) combine database aggregates and client hooks:
- `HabitDetail.tsx`: Fetches `GET /api/habits/:id` and `GET /api/habits/:id/logs`. Computes `completionRate`, `xpEarned` (`xpPerCompletion * totalCompletions`), and maps the last 30 logs (`logs.slice(-30)`) into Recharts `HabitTrendChart`, a 12-week Sunday–Saturday matrix (`HabitActivityHeatmap`), a monthly calendar (`HabitCalendar`), and conditional insights (`HabitInsightsPanel`). `useHabitStats` compares 7-day rolling windows where used.
- `AdminDashboard.tsx`: Fetches `GET /api/admin/stats` (counts + 7-day user metrics + `Habit.aggregate` category grouping), `GET /api/admin/users`, and `GET /api/admin/recent-activity` in parallel, then computes client-side text search, role counts, client pagination (`8` per page), and top-5 XP leaderboard sorting.

---

## 12. Data Export (`src/utils/exportUtils.ts`)

- **Habit Detail PDF / CSV:** Dynamically imports `jsPDF` + `jspdf-autotable` (or `PapaParse`) on button click, disables buttons via `exportingFormat` during execution, generates formatted PDF report (`HabitOverview`, statistics, up to 30 recent logs) or CSV blob, triggers download, revokes object URL after `1000ms`, and surfaces errors via toast.
- **Admin User Audit Export:** Fetches `GET /api/admin/users/:userId/activity` first to retrieve full user `habits` and `allLogs`, then awaits `generateFullUserPDFReport` or `generateFullUserCSVExport`.
- **Share Report:** Builds plain-text summary (`generateShareableReport`) and copies via `navigator.clipboard.writeText` with hidden `<textarea>` + `document.execCommand('copy')` fallback.

---

## 13. Admin Authorization, Role Changes & Self-Protection Guards

```mermaid
flowchart TD
    Req["Admin Action (/api/admin/users/:userId...)"] --> Auth["authenticateToken + isAdmin"]
    Auth --> ValidID{"Valid ObjectId(userId)?"}
    ValidID -- No --> E400["400 Invalid user ID"]
    ValidID -- Yes --> CheckSelf{"userId === req.user._id.toString()?"}
    CheckSelf -- Yes & DELETE --> E403Del["403 Administrators cannot delete their own account"]
    CheckSelf -- Yes & role != 'admin' --> E403Dem["403 Administrators cannot demote their own account"]
    CheckSelf -- Other user or non-demoting self edit --> Validate["Validate fields / role enum ('user' | 'admin')"]
    Validate --> Mutate["MongoDB Update / Cascade Delete"]
    Mutate -- Null --> E404["404 User not found"]
    Mutate -- Found --> OK["200 JSON Response (password omitted)"]
```
