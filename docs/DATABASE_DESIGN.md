# HabitFlow Database Design

HabitFlow uses **MongoDB Atlas** accessed through **Mongoose 8** (`server/models/`). Three top-level collections store application data: `users`, `habits`, and `dailylogs`, with achievement badges embedded inside `User` documents.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ HABIT : "owns (userId)"
    USER ||--o{ DAILY_LOG : "records (userId)"
    HABIT ||--o{ DAILY_LOG : "tracks (habitId)"
    USER ||--o{ BADGE_EMBEDDED : "embeds (badges[])"
    HABIT |o--o{ BADGE_EMBEDDED : "referenced optionally (habitId)"

    USER {
        ObjectId _id PK
        String username UK
        String email UK
        String password
        String googleId UK
        String profilePicture
        String role
        Number totalXP
        Number level
        Date createdAt
        Date updatedAt
    }

    BADGE_EMBEDDED {
        String id
        String name
        String description
        String icon
        ObjectId habitId FK
        Date earnedAt
    }

    HABIT {
        ObjectId _id PK
        ObjectId userId FK
        String name
        String description
        String category
        String icon
        String color
        Number currentStreak
        Number longestStreak
        Number totalCompletions
        Number xpPerCompletion
        String goalType
        String difficultyLevel
        String reminderTime
        Boolean reminderEnabled
        Date createdAt
        Date updatedAt
    }

    DAILY_LOG {
        ObjectId _id PK
        ObjectId habitId FK
        ObjectId userId FK
        Date date
        Boolean completed
        String note
        Number xpEarned
        Date createdAt
        Date updatedAt
    }
```

---

## 2. Collection Specifications

### A. `User` Collection (`server/models/User.js`)

Configured with `{ timestamps: true }` (`createdAt`, `updatedAt`) and instance method `calculateLevel()`.

| Field | Type | Required | Default | Validation / Constraints | Notes |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Auto | Generated | Primary key | Referenced by `Habit` & `DailyLog`. |
| `username` | `String` | Yes | — | `unique: true`, `trim: true`, `minlength: 3` | Unique display/account handle. |
| `email` | `String` | Yes | — | `unique: true`, `lowercase: true`, `trim: true` | Auth lookup key for standard and Google OAuth. |
| `password` | `String` | Yes | — | `minlength: 6` | Stores bcrypt hash (cost 12); Google users store hashed 32-byte random string. Excluded via `.select('-password')` on reads. |
| `totalXP` | `Number` | No | `0` | Non-negative convention in routes | Incremented/decremented by habit log routes and recalculated on habit delete. |
| `level` | `Number` | No | `1` | Recomputed via `calculateLevel()` | Note: `calculateLevel()` sets `0` when `totalXP === 0`, otherwise `Math.floor(totalXP / 100) + 1`. |
| `googleId` | `String` | No | `undefined` | `sparse: true`, `unique: true` | Verified Google `sub` identifier; `sparse` permits standard email accounts without `googleId`. |
| `profilePicture` | `String` | No | `undefined` | — | Optional avatar URL populated on Google sign-in. |
| `role` | `String` | No | `'user'` | `enum: ['user', 'admin']` | Controls Admin Console & `/api/admin/*` privileges. |
| `badges` | `[Subdocument]` | No | `[]` | `{ id, name, description, icon, habitId, earnedAt }` | `earnedAt` defaults to `Date.now`; `habitId` links badge to earning habit for delete cleanup. |

---

### B. `Habit` Collection (`server/models/Habit.js`)

Configured with `{ timestamps: true }`.

| Field | Type | Required | Default | Validation / Constraints | Notes |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Auto | Generated | Primary key | Referenced by `DailyLog.habitId` & `User.badges[].habitId`. |
| `userId` | `ObjectId` | Yes | — | `ref: 'User'` | Owning user enforced on all `/api/habits/*` queries. |
| `name` | `String` | Yes | — | `trim: true` | Habit display title. |
| `description` | `String` | Yes | — | Non-empty validated in route | Habit summary / motivation text. |
| `category` | `String` | Yes | — | Non-empty string | Template category or `'Custom'`. |
| `icon` | `String` | Yes | — | Non-empty string | Lucide icon slug resolved via `getHabitIcon()`. |
| `color` | `String` | Yes | — | Non-empty string | Selected CSS gradient identifier. |
| `currentStreak` | `Number` | No | `0` | Recalculated server-side | Updated after log creation/update. |
| `longestStreak` | `Number` | No | `0` | Monotonic max on updates | Updated after log creation/update. |
| `totalCompletions` | `Number` | No | `0` | Adjusted on log changes | Total completed logs count for the habit. |
| `xpPerCompletion` | `Number` | No | `10` | Computed from difficulty | `easy: 5`, `medium: 10`, `hard: 20`. |
| `goalType` | `String` | No | `'daily'` | `enum: ['daily', 'weekly']` | Cadence metadata. |
| `difficultyLevel` | `String` | No | `'medium'` | `enum: ['easy', 'medium', 'hard']` | Determines `xpPerCompletion`. |
| `reminderTime` | `String` | No | `null` | `HH:MM` string when enabled | Informational metadata stored cleanly (no push/email sender implemented). |
| `reminderEnabled` | `Boolean` | No | `false` | Boolean | Controls reminder UI badge visibility. |

---

### C. `DailyLog` Collection (`server/models/DailyLog.js`)

Configured with `{ timestamps: true }`.

| Field | Type | Required | Default | Validation / Constraints | Notes |
|---|---|---|---|---|---|
| `_id` | `ObjectId` | Auto | Generated | Primary key | Used on `PUT /api/habits/:id/logs/:logId`. |
| `habitId` | `ObjectId` | Yes | — | `ref: 'Habit'` | Parent habit reference. |
| `userId` | `ObjectId` | Yes | — | `ref: 'User'` | Denormalized owner reference enabling fast user-level deletes and admin stats. |
| `date` | `Date` | Yes | — | Normalized to server local midnight (`setHours(0,0,0,0)`) | Represents calendar log date. |
| `completed` | `Boolean` | No | `false` | Boolean | `true` = Completed, `false` = Missed. |
| `note` | `String` | No | `''` | Optional free-text string | Reflection note rendered in modal, calendar tooltip, and exports. |
| `xpEarned` | `Number` | No | `0` | `completed ? habit.xpPerCompletion : 0` | Snapshot of XP earned on completion; summed during cascade deletion XP recomputation. |

---

## 3. Index Strategy & Constraints

| Collection | Index Definition | Properties | Purpose & Queries Optimized |
|---|---|---|---|
| `users` | `{ username: 1 }` | Unique | Prevents duplicate usernames; supports signup duplicate checks (`$or: [{ email }, { username }]`). |
| `users` | `{ email: 1 }` | Unique | Fast login, signup, and Google OAuth account lookup without duplicate emails. |
| `users` | `{ googleId: 1 }` | Sparse + Unique | Maps verified Google `sub` claims uniquely while allowing non-Google accounts without a `googleId` field. |
| `dailylogs` | `{ habitId: 1, date: 1 }` | Compound Unique | **Database-level integrity guard:** prevents duplicate check-in logs for the same habit on the same normalized calendar date, even under concurrent submissions (duplicate insert triggers `11000` mapped to HTTP `409`). Optimizes per-habit log sorting/lookup. |

*Observed Limitation:* `habits.userId` and `dailylogs.userId` do not define explicit schema-level single-field indexes in `Habit.js` / `DailyLog.js`; at higher data volume, adding `{ userId: 1, createdAt: -1 }` on `habits` and `{ userId: 1, date: -1 }` on `dailylogs` would prevent collection scans during dashboard and admin activity queries.

---

## 4. Data Lifecycle

1. **Creation:** Users register via standard signup (`role: 'user'`) or verified Google sign-in; habits belong strictly to `req.userId`; daily logs attach both `habitId` and `userId` with midnight-normalized `date`.
2. **Updates:** Editing a log toggles `completed`/`note`/`xpEarned` and adjusts habit counters + user XP + user level + streaks + earned badges. Admin updates modify user fields with field validation and self-demotion safeguards.
3. **Reads:** Passwords are excluded via `.select('-password')` across `/auth/me`, `/admin/users`, and `/admin/users/:userId/activity`.
4. **Cascade Deletion:**
   - **Habit Deletion (`DELETE /api/habits/:id`):** Removes the habit and its `DailyLog` entries, filters out `user.badges` entries linked to `habitId`, recalculates `user.totalXP` from remaining logs' `xpEarned`, and saves `user.calculateLevel()`.
   - **Admin User Deletion (`DELETE /api/admin/users/:userId`):** Deletes the target user record first (returning `404` if missing and `403` if self), then deletes all matching `Habit` and `DailyLog` records for that `userId`.

---

## 5. Consistency Guarantees & Limitations

- **Atomic vs. Sequential Writes:** HabitFlow **does not** wrap multi-document mutations in MongoDB ACID multi-document transactions (`mongoose.startSession()`). Log creation/updates (`DailyLog` -> `Habit` -> `User`), habit cascade deletion, and admin user deletion perform sequential asynchronous Mongoose writes.
- **Mitigation by Design:**
  - `DailyLog` prevents duplicate date logs atomically via its unique compound index `{ habitId: 1, date: 1 }`.
  - Habit deletion recomputes `totalXP` from remaining `DailyLog.xpEarned` records rather than blindly subtracting, making XP recovery self-healing across deletions.
- **Timezone Normalization Consideration:** `server/routes/habits.js` normalizes `new Date(date)` using the Node host's local `.setHours(0, 0, 0, 0)`. In multi-timezone deployments where client date (`YYYY-MM-DD`) differs from UTC server local midnight, client–server date boundaries should be standardized carefully in any future enhancement.

