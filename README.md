<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/branding/habitflow-logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/branding/habitflow-logo-light.svg" />
  <img alt="HabitFlow" src="docs/assets/branding/habitflow-logo-light.svg" width="240" />
</picture>

<p><strong>Daily Habit Architecture — track routines, protect streaks, earn XP, and inspect long-horizon consistency.</strong></p>

<p>
  <a href="docs/README.md">Documentation Hub</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="docs/API_DOCUMENTATION.md">API Reference</a> ·
  <a href="docs/DEVELOPMENT_GUIDE.md">Local Setup</a> ·
  <a href="https://task-manager-kappa-coral.vercel.app">Live App (Vercel)</a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-18.2-052E16?style=flat-square&logo=react&logoColor=10B981" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.2-052E16?style=flat-square&logo=typescript&logoColor=10B981" alt="TypeScript 5.2" />
  <img src="https://img.shields.io/badge/Express-4.18-052E16?style=flat-square&logo=express&logoColor=10B981" alt="Express 4.18" />
  <img src="https://img.shields.io/badge/MongoDB-Mongoose%208-052E16?style=flat-square&logo=mongodb&logoColor=10B981" alt="MongoDB Mongoose 8" />
</p>

</div>

---

## Overview

**HabitFlow** is a full-stack habit tracking and daily productivity SaaS workspace built around measurable consistency rather than cluttered checklists. Users define daily or weekly routines, record day-level completions and notes, protect consecutive-day streaks, accumulate XP and levels, unlock milestone badges, inspect 12-week activity heatmaps and 30-day trends, and export reports to PDF or CSV.

### Problem & Philosophy

Most casual to-do apps reset at midnight without preserving behavioral context, while overly complex productivity suites add friction before the first check-in. HabitFlow pairs an editorial, calm UI (`Playfair Display`, `Inter`, `JetBrains Mono`, emerald-forest tokens across balanced dark and light themes) with fast daily logging, one-record-per-day MongoDB constraints, and clear progress telemetry designed for daily returners, developers tracking deliberate practice, and administrators managing multi-user workspaces.

---

## Live Application

**Explore HabitFlow:** [https://task-manager-kappa-coral.vercel.app/](https://task-manager-kappa-coral.vercel.app/)

Experience the application, explore its interface, and try its habit-tracking workflow.

---

## Visual Walkthrough

The repository tracks source code, SVG identity assets ([`docs/assets/branding/`](docs/assets/branding/)), and formal design specifications ([`design-system/habitflow/`](design-system/habitflow/MASTER.md)). Live raster screenshots are pending manual capture in a desktop/mobile browser because headless Chromium binaries were not available in the build environment.

- Follow the step-by-step capture matrix and viewport specs in [`docs/assets/screenshots/README.md`](docs/assets/screenshots/README.md) (`1440x900` dark/light & `375x812` mobile).
- Implemented screens ready for capture:
  1. **Public Landing (`/`)** — Floating capsule navbar, editorial hero, and interactive 3-plane *Habit Rhythm Stage*.
  2. **Authentication (`/login`, `/signup`)** — Split composition pairing form controls with the 10-state reactive **HabitFlow Companion** mascot plus Google OAuth 2.0 sign-in.
  3. **Dashboard (`/dashboard`)** — Responsive shell (`AppShell`), time-aware greeting, 4 KPI summary cards, habit collection grid, and lazy-loaded `CreateHabitModal` (8 quick templates + 80+ searchable Lucide icons).
  4. **Habit Detail (`/habit/:habitId`)** — Monthly activity calendar, `DayLogModal` note editor, 12-week Sunday–Saturday heatmap, Recharts 30-day trend curve, insights rail, and PDF/CSV/clipboard exports.
  5. **Achievements (`/achievements`)** — 3D collectible botanical-mineral medallions (`BadgeEmblem`) with status/tier filters and front/reverse inspection modal.
  6. **Admin Console (`/admin`)** — Role-guarded platform telemetry, user search/pagination directory, category breakdown bar chart, user editing/role management, self-protection safeguards, and per-user PDF/CSV exports.

---

## Implemented Features

| Area | Implemented Capabilities |
|---|---|
| **Habit Management** | Create daily/weekly habits (`easy` = 5 XP, `medium` = 10 XP, `hard` = 20 XP), pick 8 templates or 80+ searchable Lucide icons & 12 accent gradients, optional reminder flag/time, and cascade-safe deletion (recalculates user XP, level, and habit-linked badges). |
| **Daily Logging & Streaks** | Create or toggle `Completed`/`Missed` logs with optional reflection notes per calendar date; unique `{ habitId, date }` constraint prevents duplicate daily logs; automatic current and longest streak recalculation. |
| **Gamification & Badges** | Server-side XP accumulation and leveling (`User.calculateLevel()`), 4 server-awarded badges (`7-day-streak`, `30-day-streak`, `comeback-hero`, `perfect-week`), and a 12-badge frontend showcase catalog across 4 rarity tiers (`common`, `rare`, `epic`, `legendary`). |
| **Progress Analytics** | Client-computed KPIs (`useHabitStats`, `useStreakCalculator`, `useXPSystem`), interactive month calendar, 12-week heatmap with inline readout, 30-day Recharts line trend, and actionable status insights. |
| **Exports & Sharing** | On-demand dynamic-imported PDF progress reports (`jsPDF` + `autoTable`), CSV exports (`PapaParse`), and formatted clipboard summaries with `execCommand` fallback. |
| **Auth & Security** | Email/password signup and login (`bcryptjs` cost 12, 7-day JWT), verified Google OAuth 2.0 (`google-auth-library` `getTokenInfo` / `verifyIdToken`), database-backed token verification, reactive 10-state auth mascot, and theme persistence (`dark`/`light`). |
| **Administration** | Server-verified `isAdmin` middleware, platform usage metrics, recent activity feed, searchable/paginated user management, account edits, role toggles, cascades on deletion, and HTTP `403` guards preventing admin self-demotion and self-deletion. |

---

## Technology Stack

| Layer | Technologies | Responsibility in HabitFlow |
|---|---|---|
| **Frontend** | React 18, TypeScript 5.2, Vite 5, React Router 6 | Route-split SPA (`React.lazy` + `Suspense`), typed models, error boundaries, and protected/admin route guards. |
| **UI & Styling** | Scoped CSS (`--hf-*` / `.lp-root`), Tailwind CSS 3.3, Framer Motion 12, Lucide Icons | Semantic dark/light design tokens, reusable UI primitives, reduced-motion transitions, and consistent iconography. |
| **Data Visualization** | Recharts 2.10, custom Calendar & Heatmap grids | 30-day habit trend curve (`LineChart`), monthly status grid, and 12-week intensity matrix. |
| **Exports** | jsPDF 3, jsPDF AutoTable 5, PapaParse 5.5 | Lazy-loaded PDF report synthesis and RFC-compliant CSV export for habits and admin user audits. |
| **Backend** | Node.js (ESM), Express 4.18, CORS, `node-cron` | REST API under `/api`, explicit origin allowlist, malformed-JSON handling, and scheduled daily cron hook. |
| **Database** | MongoDB Atlas, Mongoose 8 | Schema validation, unique/sparse indexes (`User`, `Habit`, `DailyLog`), and aggregation queries. |
| **Authentication** | `jsonwebtoken` 9, `bcryptjs` 2.4, `google-auth-library` 10.5, `@react-oauth/google` | Stateless 7-day Bearer JWTs checked against MongoDB on each request plus server-verified Google OAuth 2.0. |
| **Validation** | `express-validator` 7, custom route validators | Input trimming, email/password format rules, `ObjectId` format guards, and role enum enforcement. |
| **Deployment** | Vercel (`vercel.json`), Render (Node web service), MongoDB Atlas | Static Vite SPA hosting with catch-all rewrites paired with separate Express API and managed Atlas cluster. |
| **Testing & Checks** | Node built-in `node:test`, TypeScript `tsc`, Vite `build` | Backend HTTP integration/security test suite (`server/tests/`) plus strict compile and bundle checks. |

---

## Quick Start

> For full step-by-step instructions (MongoDB Atlas whitelist, Google OAuth setup, PowerShell/Unix commands, and troubleshooting), see the [Development Guide](docs/DEVELOPMENT_GUIDE.md).

### Prerequisites

- **Node.js** `>= 18` (verified locally on `v22.20.0`) and **npm**
- A **MongoDB Atlas** cluster (or reachable MongoDB connection URI)
- Optional: **Google Cloud OAuth 2.0 Web Client ID** for Google Sign-In

### Install Dependencies

```bash
npm run install:all
```

### Configure Environment Variables

Create `.env` in the repository root and `server/.env` from [`server/.env.example`](server/.env.example) (never commit real `.env` files):

- **Root `.env` (optional frontend overrides):** `VITE_GOOGLE_CLIENT_ID`, optional `VITE_API_URL`
- **`server/.env` (required backend):** `MONGODB_URI`, `JWT_SECRET`, `PORT` (`5000`), `NODE_ENV` (`development`), plus optional `GOOGLE_CLIENT_ID`, `FRONTEND_URL`, `ALLOWED_ORIGINS`

### Run Locally

```bash
# Terminal 1 — Express API (default port 5000)
npm run server

# Terminal 2 — Vite dev server (port 3000 with /api proxy)
npm run dev
```

Run backend security tests and frontend production checks:

```bash
npm --prefix server test
npm run build
```

---

## Architecture Preview

HabitFlow separates presentation, API orchestration, and persistence across three runtime tiers:

```mermaid
flowchart LR
    Browser["Browser (React 18 SPA)"] -->|HTTPS JSON + Bearer JWT| API["Express API Server (/api)"]
    Browser -->|OAuth Token| Google["Google OAuth 2.0"]
    API -->|Verify Token / UserInfo| Google
    API -->|Mongoose 8 Queries| Atlas["MongoDB Atlas (Users, Habits, DailyLogs)"]
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full frontend layering, backend middleware lifecycle, error boundaries, and deployment topology diagrams.

---

## Project Structure

```text
TaskManager/
├── index.html                  # Document shell, Google Fonts (Inter, Playfair Display, JetBrains Mono), favicon
├── vercel.json                 # SPA catch-all rewrite to /index.html
├── vite.config.ts              # Vite build config & dev /api -> localhost:5000 proxy
├── public/                     # Static favicon & animation assets
├── design-system/habitflow/    # Canonical UI/UX design specifications (MASTER, APP_DESIGN_SYSTEM, pages/*)
├── docs/                       # Engineering architecture, API, DB, ADRs, security, setup, deployment & testing
├── src/
│   ├── assets/brand/           # Official Convergent Keystone H SVG symbols & wordmarks
│   ├── components/             # Domain UI grouped by feature (admin, achievements, brand, dashboard, habit-detail, landing, layout, mascot, ui)
│   ├── contexts/               # AuthContext (JWT + OAuth session) & ThemeContext (dark/light data-theme)
│   ├── hooks/                  # Client stats, streak fallback, and XP projection hooks
│   ├── pages/                  # Route-split page modules (Landing, Login, Signup, Dashboard, HabitDetail, Achievements, AdminDashboard)
│   ├── styles/                 # Unified --hf-* token system & page-scoped stylesheets
│   ├── types/                  # Shared TypeScript interfaces (User, Habit, DailyLog, Badge, AuthResponse)
│   └── utils/                  # Axios client (api.ts), dynamic exports (exportUtils.ts), icon maps, focus trap
└── server/
    ├── app.js                  # Testable Express factory, CORS allowlist, route mounting & error handlers
    ├── server.js               # Startup env validation, MongoDB connection, daily cron job, HTTP listener
    ├── middleware/             # JWT signature verification & live DB role/account middleware
    ├── models/                 # Mongoose schemas (User, Habit, DailyLog)
    ├── routes/                 # /api/auth (standard + Google), /api/habits, /api/admin
    └── tests/                  # Node built-in HTTP security & Google OAuth test suite
```

---

## Documentation Navigation

| Document | Focus |
|---|---|
| [docs/README.md](docs/README.md) | Documentation hub, reading paths, and legacy doc map |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System, frontend, backend lifecycle, error handling, and deployment architecture |
| [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md) | End-to-end runtime workflows, sequence diagrams, streak/XP math, and edge cases |
| [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) | Mongoose schemas, ER model, indexes, cascade deletes, and consistency tradeoffs |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Complete REST endpoint specification, validation rules, and payloads |
| [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md) | Architectural Decision Records (ADRs) with alternatives and trade-offs |
| [docs/AUTHENTICATION_AND_SECURITY.md](docs/AUTHENTICATION_AND_SECURITY.md) | Password hashing, JWT lifecycle, Google OAuth verification, admin guards, and known gaps |
| [docs/DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md) | Environment setup (PowerShell & Unix), Atlas, Google OAuth, and troubleshooting |
| [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Vercel + Render + Atlas production checklist and verification |
| [docs/TESTING.md](docs/TESTING.md) | Backend `node:test` coverage, TypeScript/Vite build verification, and manual QA matrix |
| [docs/portfolio/PORTFOLIO_CASE_STUDY.md](docs/portfolio/PORTFOLIO_CASE_STUDY.md) | Archived historical UX & product design case study |
| [design-system/habitflow/MASTER.md](design-system/habitflow/MASTER.md) | Visual identity, brand marks, typography, and theme token specifications |

---

## Security, Testing & Deployment Summary

- **Security:** Passwords are salted/hashed with `bcryptjs` (12 rounds); JWTs expire in 7 days and are validated against MongoDB on protected requests; Google OAuth tokens are server-verified via `google-auth-library`; admin routes enforce `role === 'admin'` plus HTTP `403` guards blocking self-demotion and self-deletion. Remaining risks (such as absence of API rate limiting, `localStorage` token storage, and unimplemented password reset) are documented transparently in [Authentication & Security](docs/AUTHENTICATION_AND_SECURITY.md).
- **Testing:** `npm --prefix server test` runs 14 integration tests in `node:test` against real Express routing with mocked DB/OAuth adapters (all 14 passing). `.\node_modules\.bin\tsc --noEmit` and `npm run build` pass with zero errors. Interactive browser QA and frontend component tests remain pending; see [Testing](docs/TESTING.md).
- **Deployment:** Frontend static bundle deploys to Vercel (`vercel.json` SPA rewrites) targeting a Render Node/Express backend and MongoDB Atlas database (`docs/DEPLOYMENT_GUIDE.md`).

---

## Contributing

1. Inspect [Architecture](docs/ARCHITECTURE.md), [Development Guide](docs/DEVELOPMENT_GUIDE.md), and the relevant page spec under [`design-system/habitflow/`](design-system/habitflow/MASTER.md) before modifying components or routes.
2. Run backend security tests (`npm --prefix server test`) and frontend build checks (`npm run build`) before opening a pull request.
3. Never commit `.env` files, real connection strings, JWT secrets, or personal data. Place new documentation strictly inside [`docs/`](docs/README.md) rather than adding root `.md` files.

## License

HabitFlow is open-source software licensed under the [MIT License](LICENSE).

You are free to use, modify, and distribute this software in accordance with the terms of the license.

*Third-party dependencies, Google Fonts (`Inter`, `Playfair Display`, `JetBrains Mono`), Lucide icons, bundled skill packages under `.agents/`, and legacy static animation files remain subject to their respective licenses.*

## Author

Maintained by **Adarsh Arya** ([`@adarsh-arya-23`](https://github.com/adarsh-arya-23)) in [`adarsh-arya-23/TaskManager`](https://github.com/adarsh-arya-23/TaskManager).
