# HabitFlow Architectural & Design Decisions

This document records the core technical decisions implemented in HabitFlow using Architecture Decision Record (ADR) framing. Entries explicitly distinguish **verified project implementation facts** from **retrospective architectural analysis** of alternatives and trade-offs.

---

## ADR-01: React 18 + TypeScript Frontend Application

- **Decision:** Build the frontend using React 18 with strict TypeScript (`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true` in [`tsconfig.json`](../tsconfig.json)).
- **Context:** The application coordinates complex stateful views (interactive habit calendars, 12-week heatmaps, 10-state reactive auth mascot, and admin tables) backed by REST payloads.
- **Alternatives:** Plain JavaScript React, Vue 3, or full-stack SSR frameworks (Next.js / Remix).
- **Reasoning:** Static interfaces in [`src/types/index.ts`](../src/types/index.ts) catch API schema mismatches cleanly at build time without runtime overhead.
- **Trade-offs:** Stronger refactor confidence and editor tooling at the cost of explicit interface maintenance when backend payloads evolve (`AdminUserRecord` extending `User`).
- **Current Status:** Implemented.

---

## ADR-02: Vite Bundler with Dev API Proxy

- **Decision:** Use Vite 5 (`@vitejs/plugin-react`) for builds (`npm run build`) and local dev serving on port `3000` with an `/api` proxy to `http://localhost:5000` in [`vite.config.ts`](../vite.config.ts).
- **Context:** Needed rapid local HMR and clean static asset output (`dist/`) compatible with static edge hosting.
- **Alternatives:** Create React App / Webpack or Parcel.
- **Reasoning:** Fast ESM startup and zero-config code-splitting integration for dynamic `import()` modules.
- **Trade-offs:** Note that [`src/utils/api.ts`](../src/utils/api.ts) explicitly sets `baseURL` directly to `http://localhost:5000/api` in dev (bypassing the `/api` Vite proxy unless `VITE_API_URL='/api'` is set).
- **Current Status:** Implemented.

---

## ADR-03: Separate Node.js + Express REST Backend

- **Decision:** Run an independent Node.js Express 4 ESM service (`server/`) communicating with the Vite SPA over JSON REST APIs.
- **Context:** Decoupling the UI from API persistence allows independent scaling and hosting (`Vercel` static SPA + `Render` Node service) and isolates database credentials from the browser bundle.
- **Alternatives:** Serverless API routes co-located on Vercel, Fastify, or GraphQL.
- **Reasoning:** Express provides straightforward routing, `express-validator` middleware composition, and `node-cron` support in one long-lived Node process.
- **Trade-offs:** Cross-origin browser requests require explicit CORS configuration and Render cold-start tolerance (`35000ms` Axios timeout in `api.ts`).
- **Current Status:** Implemented.

---

## ADR-04: MongoDB Atlas & Mongoose ODM

- **Decision:** Persist application state in MongoDB Atlas using three Mongoose 8 schemas (`User`, `Habit`, `DailyLog`) with embedded `badges` on `User`.
- **Context:** Habit tracking blends hierarchical user metadata/badges with flat time-series log entries.
- **Alternatives:** PostgreSQL with Prisma/TypeORM, or SQLite.
- **Reasoning:** Document storage fits embedded badge lists without extra join tables while Mongoose handles validation, timestamps, and unique constraints cleanly.
- **Trade-offs:** Multi-document mutations (e.g., logging a habit updating `DailyLog`, `Habit`, and `User`) are currently sequential rather than wrapped in ACID multi-document transactions.
- **Current Status:** Implemented.

---

## ADR-05: Unique Compound Index on Daily Logs

- **Decision:** Enforce a unique compound index `{ habitId: 1, date: 1 }` on `DailyLog` ([`server/models/DailyLog.js`](../server/models/DailyLog.js:35)) combined with application-level `400`/`409` handling.
- **Context:** Users clicking calendar cells rapidly or submitting concurrent requests must never earn duplicate streak or XP credit for the same day.
- **Alternatives:** Application-only `findOne` checks without DB constraints, or storing logs as an embedded array inside `Habit`.
- **Reasoning:** Database-level unique enforcement guarantees data integrity even under race conditions, while keeping `Habit` documents small.
- **Trade-offs:** Requires normalized date values before insert; currently uses server-local midnight normalization (`setHours(0,0,0,0)`).
- **Current Status:** Implemented.

---

## ADR-06: Stateless JWT Auth Paired with Live DB Middleware Check

- **Decision:** Issue 7-day signed Bearer JWTs (`{ userId }`) stored client-side in `localStorage`, verified with `jwt.verify` AND queried against MongoDB (`User.findById`) inside [`server/middleware/auth.js`](../server/middleware/auth.js).
- **Context:** Purely stateless JWTs cannot revoke access after an account is deleted or an admin is demoted until token expiry.
- **Alternatives:** Server-side cookie sessions in Redis, or stateless role claims embedded directly inside the JWT payload.
- **Reasoning:** Querying `role username email` from MongoDB per authenticated request keeps the architecture Redis-free while making role changes and account deletions take effect immediately.
- **Trade-offs:** Adds one primary-key lookup per protected request; storing JWTs in `localStorage` remains vulnerable if XSS were ever introduced (prefer `HttpOnly` cookies in higher-compliance environments).
- **Current Status:** Implemented.

---

## ADR-07: Bcrypt Password Hashing (Cost Factor 12)

- **Decision:** Hash passwords and synthetic Google OAuth fallback passwords with `bcryptjs` at cost factor `12`.
- **Context:** Protect stored credentials against brute-force attacks without adding native C++ compilation dependencies (`bcrypt` native addon) across Windows/Linux hosts.
- **Alternatives:** `argon2` or native `bcrypt`.
- **Reasoning:** Pure-JS `bcryptjs` installs reliably across Node platforms while cost 12 offers a strong CPU-work balance.
- **Trade-offs:** ~200–350 ms hashing latency per signup/Google creation (observed directly in security test timing).
- **Current Status:** Implemented.

---

## ADR-08: Server-Verified Google OAuth 2.0 via Token Validation

- **Decision:** Reject raw client-supplied email/Google ID fields in `/api/auth/google` and instead verify `{ accessToken }` (`OAuth2Client.getTokenInfo` + `userinfo` cross-check) or `{ idToken }` (`verifyIdToken`) with `audience === GOOGLE_CLIENT_ID`, returning DB `role` immediately.
- **Context:** Previously, `server.js` contained a placeholder route while `googleAuth.js` trusted client JSON fields and omitted `role`.
- **Alternatives:** Passport session redirect callbacks (`passport-google-oauth20`, present in `server/package.json` but unused by routes) or Firebase Auth.
- **Reasoning:** Server-side token exchange verification works seamlessly with the existing `@react-oauth/google` popup button without needing cookie session affinity on Render.
- **Trade-offs:** Requires matching `VITE_GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_ID` env variables and outbound HTTPS access from the backend to Google's token endpoints.
- **Current Status:** Implemented (`Unit/integration tested` with mocks; live OAuth manually verified pending).

---

## ADR-09: Backend-Enforced Admin Self-Protection & Factory Routing

- **Decision:** Enforce HTTP `403` self-demotion and self-deletion guards in [`server/routes/admin.js`](../server/routes/admin.js) using DB-resolved `req.user._id`, paired with injectable router factories (`createApp`, `createAdminRouter`) for dependency-free `node --test` integration tests.
- **Context:** UI dialogs cannot stop direct `curl`/`fetch` API calls; furthermore, the project needed automated backend security verification without installing heavier test frameworks or connecting tests to production Atlas data.
- **Alternatives:** Installing Jest/Vitest + Supertest + `mongodb-memory-server`, or relying solely on client UI confirmation dialogs.
- **Reasoning:** Factory injection + Node v22 `node:test` tests real Express HTTP routing and middleware with zero new dependencies.
- **Trade-offs:** Mocked Mongoose stores test controller/middleware behavior but do not validate real MongoDB query planner edge cases.
- **Current Status:** Implemented and tested (14/14 passing).

---

## ADR-10: Input Validation & Explicit Field Whitelisting

- **Decision:** Combine `express-validator` rules on signup/login/habit creation with explicit field parsing, email regex, non-negative bounds, and `mongoose.Types.ObjectId.isValid` guards on `:id`/`:userId` routes.
- **Context:** Spreading raw `req.body` into Mongoose `.findByIdAndUpdate` risks mass-assignment bugs and unhandled `CastError` HTTP 500 responses.
- **Alternatives:** Zod/Joi schemas across every route.
- **Reasoning:** Minimal targeted validation avoids adding another validation dependency while eliminating CastErrors and role tampering.
- **Trade-offs:** Admin `PUT /users/:userId` and habit routes maintain manual validation alongside `express-validator` routes rather than one uniform schema layer.
- **Current Status:** Implemented.

---

## ADR-11: Route-Level Code Splitting & Lazy Export Loading

- **Decision:** Apply `React.lazy` + `Suspense` to all 7 page routes in `App.tsx`, lazy-load `CreateHabitModal` in `Dashboard.tsx`, scope `GoogleOAuthProvider` inside `GoogleSignInButton.tsx`, and load `jsPDF` + `jspdf-autotable` + `PapaParse` dynamically in `exportUtils.ts`.
- **Context:** Baseline build produced a single `1,396.87 kB` initial JS bundle triggering Vite size warnings and forcing Landing `/` visitors to parse charting and PDF encoders.
- **Alternatives:** Rollup `manualChunks` vendor splitting alone without route/export lazy loading.
- **Reasoning:** Dynamic imports reduced initial JS by **84.8%** (`1,396.87 kB` → `212.09 kB`) and eliminated all Vite `>500 kB` warnings while keeping heavy export libraries zero-cost unless a user clicks PDF/CSV export.
- **Trade-offs:** First click on Export PDF or first navigation to `/habit/:id` incurs a brief async chunk fetch; mitigated by `RouteErrorBoundary` and button `exportingFormat` loading indicators.
- **Current Status:** Implemented and build-verified.

---

## ADR-12: Scoped `--hf-*` & `.lp-root` Token Architecture

- **Decision:** Define design tokens under additive semantic CSS variables (`--hf-*` in `app-design-system.css` and `.lp-root` in `landing.css`) alongside page-scoped stylesheets instead of modifying Tailwind's legacy `tailwind.config.js` red/orange tokens or `src/index.css`.
- **Context:** Preserves existing compatibility while unifying Landing, Auth, AppShell, Dashboard, Habit Detail, Achievements, and Admin around HabitFlow's emerald-forest visual identity (`Playfair Display`, `Inter`, `JetBrains Mono`).
- **Alternatives:** Rewriting `tailwind.config.js` globally or introducing CSS-in-JS.
- **Reasoning:** Plain CSS variables switch themes instantaneously via `data-theme` without runtime styling overhead and let Vite split per-page CSS chunks cleanly.
- **Trade-offs:** Legacy red/orange utility tokens in `tailwind.config.js` remain unused in source config and must not be relied upon in new features.
- **Current Status:** Implemented.

---

## ADR-13: Responsive AppShell & Mobile Accessibility Strategy

- **Decision:** Implement a three-tier shell in [`AppShell.tsx`](../src/components/layout/AppShell.tsx): persistent/collapsible sidebar (`>=1024px`), compact icon rail with overlay drawer (`768px–1023px`), and sticky top bar with slide-over modal drawer (`320px–767px`) using shared [`trapTabFocus`](../src/utils/focusTrap.ts).
- **Context:** Pre-redesign layouts clipped sidebar controls on smaller viewports and lacked modal/drawer focus traps.
- **Alternatives:** Bottom-tab bar on mobile or separate mobile-only routes.
- **Reasoning:** Unified drawer preserves all navigation links, profile XP bar, theme switch, and sign-out controls cleanly down to `320px` while keeping `main` full-width.
- **Trade-offs:** Requires keyboard listeners (`Escape` + `Tab`) on active drawers; live assistive-technology browser audit remains pending.
- **Current Status:** Implemented (`Build verified`; live browser QA pending).

---

## ADR-14: Dual-Theme Persistence via `ThemeContext`

- **Decision:** Store `'dark' | 'light'` preference in `localStorage` and mirror it onto `<html data-theme="...">` and the `.dark` class in [`ThemeContext.tsx`](../src/contexts/ThemeContext.tsx).
- **Context:** Unified tokens (`--hf-*`) use `:root[data-theme='light']` while Tailwind utilities and legacy components may read `.dark`.
- **Alternatives:** CSS `prefers-color-scheme` only without user override.
- **Reasoning:** Explicit root attribute switching prevents theme flash within React tree and aligns landing, auth, and workspace components to one shared toggle.
- **Trade-offs:** Defaults to `'dark'` on first visit rather than matching OS `prefers-color-scheme` automatically; inline React render runs slightly after initial HTML paint.
- **Current Status:** Implemented.

---

## ADR-15: Recharts + Custom SVG/CSS Visualizations

- **Decision:** Combine Recharts (`LineChart`, `ResponsiveContainer`) for the 30-day trend curve with lightweight custom CSS/SVG components for the interactive calendar, 12-week heatmap (`HabitActivityHeatmap`), admin category bars (`AdminCategoryChart`), and 3D medallions (`BadgeEmblem`).
- **Context:** Recharts handles responsive SVG axes/tooltips cleanly for time series, whereas custom calendar/heatmap grids avoid heavy charting library bloat on simpler grids.
- **Alternatives:** Chart.js, ECharts, or building custom SVG line charts from scratch.
- **Reasoning:** Preserved existing Recharts dependency cleanly inside the lazy `HabitDetail` chunk (`412.14 kB`) without loading it on Landing or Dashboard.
- **Trade-offs:** Recharts remains the heaviest per-route chunk when opening `/habit/:habitId`.
- **Current Status:** Implemented.

---

## ADR-16: Framer Motion 12 + Reduced-Motion Policy

- **Decision:** Standardize animations (hero choreography, staggered cards, 3D medallion flip, reactive 10-state **HabitFlow Companion**) on the existing Framer Motion 12 installation wrapped with `<MotionConfig reducedMotion="user">` and `useReducedMotion()`, removing unused `@dotlottie/player-component` CDN scripts.
- **Context:** Multiple animation stacks added maintenance cost and unnecessary external scripts.
- **Alternatives:** GSAP, CSS keyframes only, or third-party Lottie CDN players.
- **Reasoning:** Framer Motion integrates declarative SVG morphs (`HabitFlowMascot`) directly with React validation/focus state while honoring OS accessibility motion settings cleanly.
- **Trade-offs:** Adds motion runtime (~100 kB shared chunk with UI) across animated routes.
- **Current Status:** Implemented.

