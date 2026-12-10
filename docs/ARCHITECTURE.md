# HabitFlow Architecture

HabitFlow is structured as a decoupled client–server web application: a route-split **React 18 + TypeScript** Single-Page Application (SPA) paired with an **Express 4 (Node.js ESM)** REST API backed by **MongoDB Atlas** via **Mongoose 8**.

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    subgraph ClientTier["Client Tier (Browser)"]
        SPA["React 18 SPA (Vite + TypeScript)"]
        LS["localStorage (token, theme)"]
        SPA <--> LS
    end

    subgraph ExternalAuth["External Identity Provider"]
        Google["Google OAuth 2.0 (TokenInfo + UserInfo / ID Token)"]
    end

    subgraph APITier["Application Tier (Node.js + Express)"]
        Cors["CORS Allowlist & JSON Parser"]
        AuthMW["Auth Middleware (JWT Verify + DB User/Role Lookup)"]
        Routes["Route Modules (/auth, /habits, /admin)"]
        ErrMW["404 & Global Error Boundary"]
        Cors --> Routes
        Routes --> AuthMW
        Routes --> ErrMW
    end

    subgraph DataTier["Persistence Tier"]
        Mongo["MongoDB Atlas (users, habits, dailylogs)"]
    end

    SPA -->|"HTTPS JSON + Authorization: Bearer JWT"| Cors
    SPA <-->|"OAuth Access Token (Login)"| Google
    Routes -->|"Server Token Verification"| Google
    Routes -->|"Mongoose ODM Queries"| Mongo
    AuthMW -->|"User.findById()"| Mongo
```

---

## 2. Frontend Architecture

The frontend (`src/`) follows a feature-grouped layered architecture anchored around route-level code splitting (`React.lazy` + `Suspense`), centralized authentication/theme providers, and scoped `--hf-*` design tokens.

```mermaid
flowchart TD
    Main["main.tsx (StrictMode + CSS Layers)"] --> App["App.tsx (ThemeProvider -> AuthProvider -> Router)"]
    App --> Guards["RouteErrorBoundary + Suspense Fallback"]
    Guards --> PublicRoutes["PublicRoute (/ , /login, /signup)"]
    Guards --> ProtectedRoutes["ProtectedRoute (/dashboard, /habit/:id, /achievements)"]
    Guards --> AdminRoute["ProtectedRoute requireAdmin (/admin)"]

    ProtectedRoutes --> Shell["AppShell (Sidebar, Tablet Rail, Mobile Drawer, Skip Link)"]
    AdminRoute --> Shell
    Shell --> Pages["Lazy Page Modules"]
    PublicRoutes --> Pages

    Pages --> Hooks["Domain Hooks (useHabitStats, useStreakCalculator, useXPSystem)"]
    Pages --> Features["Feature Components (dashboard, habit-detail, achievements, admin, mascot, landing)"]
    Features --> UI["Shared Primitives (components/ui/* + focusTrap.ts)"]
    Pages --> ApiClient["utils/api.ts (Axios + Bearer Interceptor + AUTH_EXPIRED_EVENT)"]
    Pages --> Exports["utils/exportUtils.ts (Dynamic jsPDF / PapaParse + Clipboard)"]
```

### Frontend Layer Responsibilities

- **Routing & Guards (`src/App.tsx`):**
  - Lazily loads all 7 page modules (`Landing`, `Login`, `Signup`, `Dashboard`, `HabitDetail`, `Achievements`, `AdminDashboard`) behind `RouteLoadingFallback` and `RouteErrorBoundary`.
  - `PublicRoute` redirects authenticated sessions to `/dashboard`; `ProtectedRoute` redirects unauthenticated visitors to `/login` and non-admins away from `/admin` when `requireAdmin` is set; `*` routes redirect cleanly instead of showing blank views.
- **State Contexts (`src/contexts/`):**
  - `AuthContext` holds `user` and `loading`, restores sessions from `localStorage.getItem('token')` via `GET /api/auth/me`, exposes `login`, `signup`, `establishSession` (used by Google OAuth), `logout`, and `updateUser`, and listens to `AUTH_EXPIRED_EVENT` triggered by 401 responses.
  - `ThemeContext` defaults to `'dark'`, persists `'theme'` in `localStorage`, and sets both `data-theme` and `.dark` on `document.documentElement`.
- **Styling & Design System Layers (`src/styles/`):**
  - `index.css` holds Tailwind directives and legacy rules; `app-design-system.css` defines unified `--hf-*` semantic tokens; `app-shell.css` handles responsive shell chrome; page modules import isolated stylesheets (`landing.css`, `auth.css`, `dashboard.css`, `habit-detail.css`, `achievements.css`, `admin.css`), which Vite splits alongside each lazy route.
- **On-Demand Heavy Modules:**
  - `CreateHabitModal` (~86 Lucide icons) is lazy-loaded inside `Dashboard.tsx`.
  - `GoogleOAuthProvider` is scoped inside `GoogleSignInButton.tsx` (loaded only on `/login`).
  - `jsPDF`, `jspdf-autotable`, and `PapaParse` are loaded dynamically inside `exportUtils.ts` only when a user invokes PDF or CSV export.

---

## 3. Backend Architecture

The backend (`server/`) is organized cleanly around an injectable Express factory ([`server/app.js`](../server/app.js)) booted by [`server/server.js`](../server/server.js).

```mermaid
flowchart LR
    Req["Incoming HTTP Request"] --> CORS["CORS Allowlist Check"]
    CORS --> JSON["express.json()"]
    JSON --> Mount["Route Dispatch"]
    Mount --> AuthR["/api/auth/* (auth.js & googleAuth.js)"]
    Mount --> HabitsR["/api/habits/* (habits.js)"]
    Mount --> AdminR["/api/admin/* (admin.js)"]
    Mount --> Health["GET /api/health"]

    HabitsR --> MW1["auth Middleware (JWT + DB User Check)"]
    AuthR -->|/me| MW1
    AdminR --> MW2["authenticateToken + isAdmin (role === 'admin')"]

    MW1 --> Validators["express-validator / ObjectId Guards"]
    MW2 --> Validators
    Validators --> Models["Mongoose Models (User, Habit, DailyLog)"]
    Models --> Resp["JSON Response"]
    Resp -.->|Error / Parse Fail / 404| ErrHandler["404 & Sanitized Error Middleware"]
```

### Server Initialization & Scheduled Jobs (`server/server.js`)

- `validateEnvironment()` fails startup immediately (`process.exit(1)`) if `MONGODB_URI` or `JWT_SECRET` is absent, and logs a warning if `GOOGLE_CLIENT_ID` is unset.
- `connectDB()` initializes Mongoose against `MONGODB_URI`.
- `node-cron` registers a midnight schedule (`0 0 * * *`) currently containing a console checkpoint (`Running daily streak check...`; actual streak updates occur dynamically on log creation/update inside `habits.js`).
- `unhandledRejection` logs errors and exits cleanly (`process.exit(1)`).

---

## 4. Database Architecture

HabitFlow persists three top-level MongoDB collections managed by Mongoose schemas in `server/models/`:

- **`User`** (`users`): Authentication identity (`username`, `email`, `password` or `googleId`), `role` (`'user'` / `'admin'`), progression (`totalXP`, `level`), and embedded `badges` subdocuments.
- **`Habit`** (`habits`): Habit configuration (`name`, `description`, `category`, `icon`, `color`, `goalType`, `difficultyLevel`, `xpPerCompletion`, optional reminder fields) and denormalized streak/total counters (`currentStreak`, `longestStreak`, `totalCompletions`) linked to `userId`.
- **`DailyLog`** (`dailylogs`): Individual daily check-ins (`habitId`, `userId`, normalized midnight `date`, `completed`, `note`, `xpEarned`) protected by a unique compound index `{ habitId: 1, date: 1 }`.

See [Database Design](DATABASE_DESIGN.md) for the complete ER diagram, index rules, and consistency analysis.

---

## 5. Authentication & API Communication Architecture

- **Client Transport (`src/utils/api.ts`):** Uses a shared Axios instance configured with a `35000ms` timeout and base URL resolved from `import.meta.env.VITE_API_URL`, falling back to `https://taskmanager-mxeg.onrender.com/api` in Vite production builds or `http://localhost:5000/api` in development.
- **Request Auth:** Automatically reads `localStorage.getItem('token')` and attaches `Authorization: Bearer <token>`.
- **401 Handling:** If a protected API request returns HTTP `401` (and the request URL is not `/auth/login`, `/auth/signup`, or `/auth/google`), `api.ts` removes the stale token and dispatches `AUTH_EXPIRED_EVENT` so `AuthContext` clears state and triggers SPA navigation back to `/login` without erasing login/signup error alerts.
- **Google OAuth (`server/routes/googleAuth.js`):** Accepts `{ accessToken }` or `{ token }` / `{ idToken }` from the client, validates against Google (`OAuth2Client.getTokenInfo` + `/oauth2/v3/userinfo` or `verifyIdToken` with `GOOGLE_CLIENT_ID`), resolves or creates a MongoDB `User`, and returns a standard 7-day HabitFlow JWT alongside the verified user record (including `role`).

---

## 6. Error-Handling Architecture

| Layer | Strategy |
|---|---|
| **React Rendering / Lazy Chunks** | `RouteErrorBoundary` in `src/App.tsx` catches chunk-load failures and unhandled component throws, rendering a themed reload fallback. |
| **Page / Async Operations** | `Dashboard`, `HabitDetail`, `AdminDashboard`, `CreateHabitModal`, `Login`, and `Signup` maintain explicit `loading`/`saving`/`exporting` guards and distinguish network failures from API errors using toast/inline `role="alert"` banners. |
| **Image Fallbacks** | `AdminUserTable` attaches `onError` to external profile avatars to fall back to `getUserInitials()`. |
| **Express Validation & Routing** | Invalid `ObjectId` parameters return HTTP `400` or `404` instead of throwing Mongoose `CastError` 500s; duplicate daily logs map MongoDB error `11000` to `409`; invalid JSON bodies map to `400`; uncaught route errors log server-side and return generic `{ message }` responses without stack traces. |

---

## 7. Deployment Architecture

```mermaid
flowchart LR
    UserBrowser["End User Browser"] -->|HTTPS GET Static Assets / SPA Routes| Vercel["Vercel Hosting (vercel.json -> index.html)"]
    UserBrowser -->|HTTPS /api/* + Bearer JWT| Render["Render Node Web Service (server/server.js)"]
    UserBrowser <-->|OAuth Consent / Token| Google["Google OAuth 2.0"]
    Render -->|HTTPS Token Verification| Google
    Render -->|TLS MongoDB Wire Protocol| Atlas["MongoDB Atlas Cluster"]
```

- **Verified checked-in deployment artifacts:**
  - [`vercel.json`](../vercel.json): Rewrites all paths (`/(.*)`) to `/index.html` to support client-side React Router deep links.
  - [`vite.config.ts`](../vite.config.ts): Proxies `/api` to `http://localhost:5000` only during local `vite` dev server execution.
  - [`src/utils/api.ts`](../src/utils/api.ts): Targets `https://taskmanager-mxeg.onrender.com/api` in production unless overridden via `VITE_API_URL`.
  - [`server/app.js`](../server/app.js): Restricts browser origins via `ALLOWED_ORIGINS`, `FRONTEND_URL`, and `https://task-manager-kappa-coral.vercel.app`.

---

## 8. External Integrations

- **Google OAuth 2.0 (`@react-oauth/google` + `google-auth-library`):** Optional social authentication requiring matching Web Client IDs (`VITE_GOOGLE_CLIENT_ID` on frontend, `GOOGLE_CLIENT_ID` on backend).
- **Google Fonts (`index.html`):** Loads `Inter`, `Playfair Display`, and `JetBrains Mono` stylesheets at runtime.

