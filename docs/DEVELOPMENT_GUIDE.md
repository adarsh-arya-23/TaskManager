# HabitFlow Development & Setup Guide

Step-by-step local setup verified against [`package.json`](../package.json), [`server/package.json`](../server/package.json), and [`vite.config.ts`](../vite.config.ts).

---

## 1. Prerequisites

- **Node.js `>= 18`** (verified locally on **v22.20.0**, which provides the built-in `node:test` runner)
- **npm** (bundled with Node.js)
- **Git**
- **MongoDB Atlas** free M0 cluster (or reachable MongoDB connection URI)
- *Optional:* **Google Cloud OAuth 2.0 Web Client ID** if testing "Continue with Google"

---

## 2. Clone & Install Dependencies

### Unix / macOS / Git Bash

```bash
git clone https://github.com/adarsh-arya-23/TaskManager.git
cd TaskManager
npm run install:all
```

### Windows PowerShell

```powershell
git clone https://github.com/adarsh-arya-23/TaskManager.git
cd TaskManager
npm run install:all
```

*(Optionally run `.\setup.ps1` on Windows to scaffold `server/.env` interactively from `server/.env.example`.)*

---

## 3. Configure Environment Variables

Never commit `.env` files to source control (they are ignored via `.gitignore`).

### Frontend Root `.env` (Optional for standard auth, required for Google OAuth UI)

Create `./.env`:

```env
# Required only to enable "Continue with Google" on /login
VITE_GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com

# Optional API URL override (defaults in dev to http://localhost:5000/api)
# VITE_API_URL=http://localhost:5000/api
```

### Backend `server/.env` (Required)

Copy template and fill real values:

```bash
# Unix / macOS
cp server/.env.example server/.env
```

```powershell
# Windows PowerShell
Copy-Item server\.env.example server\.env
```

| Variable | Required? | Purpose | Default / Example |
|---|---|---|---|
| `MONGODB_URI` | **Required** | MongoDB Atlas connection string (`server.js` exits if unset) | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/habittracker?retryWrites=true&w=majority` |
| `JWT_SECRET` | **Required** | HMAC signing key for session tokens (`server.js` exits if unset) | Random 32+ byte hex string |
| `PORT` | Optional | Express HTTP listen port | `5000` |
| `NODE_ENV` | Optional | Enables local dev CORS origins (`localhost:3000/5173/4173`) | `development` |
| `GOOGLE_CLIENT_ID` | Required for Google OAuth | Verified Google token audience (`aud` / `azp`) | Matches `VITE_GOOGLE_CLIENT_ID` |
| `FRONTEND_URL` | Optional | Primary browser origin added to CORS allowlist | `http://localhost:3000` |
| `ALLOWED_ORIGINS` | Optional | Comma-separated additional CORS origins | `http://localhost:3000,http://localhost:5173` |

*Note:* Older documentation and `.env.example` files also mention `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`, and root `FRONTEND_URL`; the active frontend bundle reads only `VITE_*` variables and current `/api/auth/google` verifies tokens using `GOOGLE_CLIENT_ID` without passport callback secrets.

---

## 4. MongoDB Atlas Setup Checklist

1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with read/write permissions on the `habittracker` database.
3. Under **Network Access**, whitelist your current public IP address (or use temporary `0.0.0.0/0` during local development).
4. Copy the Node.js `mongodb+srv://...` URI into `server/.env` as `MONGODB_URI`, include `/habittracker` after `.net/`, and URL-encode any reserved special characters in your database password:
   - `@` → `%40`
   - `#` → `%23`
   - `$` → `%24`
   - `%` → `%25`

### Optional: Google Cloud OAuth 2.0 Web Client Setup

1. Create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. Configure **APIs & Services → OAuth consent screen**:
   - Choose **External**, fill app name and support/contact email, and add scopes `userinfo.email` and `userinfo.profile`.
   - While testing locally, add your Google account(s) under **Test users** (move status to **Published** before opening production sign-in to all users).
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID** (**Web application**).
4. Under **Authorized JavaScript origins**, add `http://localhost:3000` (plus your production domain for Vercel).
   - *Note:* HabitFlow uses the client-side Google popup `accessToken` flow via `@react-oauth/google` verified server-side via `GOOGLE_CLIENT_ID`, so legacy server callback redirect URIs (`/api/auth/google/callback`) are not used.
5. Paste the generated Web Client ID into both `VITE_GOOGLE_CLIENT_ID` (root `.env`) and `GOOGLE_CLIENT_ID` (`server/.env`).

---

## 5. Run Local Development Servers

Open two terminals:

**Terminal 1 — Backend API (`nodemon` on port `5000`):**

```bash
npm run server
```

Wait until logs confirm:
- `✅ MongoDB Connected Successfully`
- `🚀 Server running on port 5000`

**Terminal 2 — Frontend Vite Dev Server (port `3000`):**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. By default in development, [`src/utils/api.ts`](../src/utils/api.ts) calls `http://localhost:5000/api` directly; [`vite.config.ts`](../vite.config.ts) also provides a `/api` proxy targeting `http://localhost:5000` if `VITE_API_URL=/api` is set.

---

## 6. Run Tests & Production Build

```bash
# Backend HTTP security & OAuth tests (Node >= 18 built-in runner)
npm --prefix server test

# Frontend TypeScript check (no emit)
npx tsc --noEmit

# Production TypeScript compile + Vite bundle into dist/
npm run build

# Locally preview compiled production dist/ assets
npm run preview
```

---

## 7. Granting Admin Access in Local Development

By default, both `/api/auth/signup` and `/api/auth/google` create accounts with `role: 'user'`. To test `/admin` locally, promote one dedicated test account in MongoDB Atlas Data Explorer (`users` collection) by setting `"role": "admin"`, then sign in again (or trigger an existing admin user promotion via `/admin`). Never perform destructive tests on production user accounts.

---

## 8. Common Setup Problems & Troubleshooting

| Symptom | Likely Cause | Resolution |
|---|---|---|
| Server exits with `Missing required environment variable(s)` | `server/.env` missing or empty `MONGODB_URI`/`JWT_SECRET` | Verify `server/.env` exists and defines both keys cleanly. |
| MongoDB `MongoServerSelectionError` / `ECONNREFUSED` | IP not whitelisted in Atlas or wrong credentials | Check Atlas **Network Access** IP whitelist and verify password encoding in `MONGODB_URI`. |
| CORS error from `http://localhost:3000` | `NODE_ENV=production` locally without `FRONTEND_URL` set | Set `NODE_ENV=development` or `FRONTEND_URL=http://localhost:3000` in `server/.env`. |
| Google button says *"not configured in this environment"* | Missing or placeholder `VITE_GOOGLE_CLIENT_ID` | Set real Web Client ID in root `.env` and restart `npm run dev`. |
| Google sign-in returns `500` or `401` | Server `GOOGLE_CLIENT_ID` missing or differs from frontend ID | Ensure `GOOGLE_CLIENT_ID` in `server/.env` matches `VITE_GOOGLE_CLIENT_ID` exactly and `http://localhost:3000` is in Google Cloud Authorized JavaScript origins. |
| `npx tsc --noEmit` stalls in constrained shells | `npx` shim lookup issue | Run `.\node_modules\.bin\tsc --noEmit` (PowerShell) or `./node_modules/.bin/tsc --noEmit` (Unix). |

