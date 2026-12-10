# HabitFlow Testing & Verification Guide

HabitFlow combines an automated backend Node HTTP security/auth suite with TypeScript type-checking, Vite production bundle verification, and a structured manual browser acceptance checklist. **All figures below reflect commands actually executed after the latest code edits.**

---

## 1. Automated Verification Summary

| Check | Runner / Tool | Latest Executed Result | Scope & Limitations |
|---|---|---|---|
| **Backend Security & OAuth Suite** | Node v22 `node --test` ([`server/tests/security-and-oauth.test.js`](../server/tests/security-and-oauth.test.js)) | **14 / 14 passed** (0 failed, 0 skipped) | Tests real Express routing, CORS allowlist, `createAuthMiddleware`, `admin.js`, `auth.js`, and `googleAuth.js` over live HTTP (`http.createServer`) using **in-memory mocked Mongoose models and `OAuth2Client` stubs** (does not touch live MongoDB Atlas). |
| **Backend Syntax Validation** | `node --check` on all `server/*.js` | **Passed** (`Server JS syntax OK`) | Syntax/ESM parsing verification across entrypoints, middleware, models, and routes. |
| **TypeScript Strict Compilation** | `.\node_modules\.bin\tsc --noEmit` | **Passed** (exit code `0`) | Strict type-checking (`strict: true`, `noUnusedLocals`, `noUnusedParameters`) across `src/`. |
| **Production Build & Splitting** | `npm run build` (`tsc && vite build`) | **Passed** (3,358 modules, built in `18.74s`, `0` chunk warnings) | Initial JS `212.09 kB` (`71.90 kB` gzip), initial CSS `63.22 kB` (`13.13 kB` gzip). Verifies `dist/index.html` and `/favicon.svg`. |
| **Local Preview Serving** | Node `vite` `preview()` API probe | **Passed** (`/` `200`, `/login` `200`, `/dashboard` `200`, `/favicon.svg` `200`) | Verifies built static `dist/` HTTP serving and favicon delivery. |
| **ESLint Script** | Not configured | **Not run** | Root `package.json` defines no `lint` script and no `.eslintrc*` config file exists despite ESLint devDependencies. |
| **Frontend Component / E2E Tests** | None installed | **Not implemented** | Zero Vitest, Jest, React Testing Library, or Playwright E2E suites exist. |
| **Automated Headless Browser QA** | Unavailable in environment | **Pending manual QA** | Headless Chromium / Edge / Playwright binaries were absent in the execution environment. |

---

## 2. Running Automated Checks

```bash
# 1. Backend security, RBAC, Google OAuth & CORS HTTP suite
npm --prefix server test

# 2. Strict TypeScript type verification
./node_modules/.bin/tsc --noEmit    # or .\node_modules\.bin\tsc --noEmit in PowerShell

# 3. Full production compile and bundle
npm run build
```

---

## 3. What the Backend Suite Covers (`server/tests/security-and-oauth.test.js`)

1. Blocks admin self-demotion on `PUT /api/admin/users/:userId/role` (`403`).
2. Blocks admin self-demotion on `PUT /api/admin/users/:userId` even when spoofed requester fields are injected (`403`).
3. Blocks admin self-deletion on `DELETE /api/admin/users/:userId` (`403`).
4. Permits admins to edit non-demoting own fields while keeping `role: 'admin'` (`200`).
5. Permits admins to promote/demote other users (`200`).
6. Permits admins to delete other eligible users and returns `404` when target is absent.
7. Rejects non-admin access across admin routes (`403`).
8. Rejects missing, tampered, and deleted-user JWTs (`401`).
9. Returns `400 Invalid user ID` on malformed `ObjectId` parameters instead of throwing `500`.
10. Verifies Google access token via mocked `OAuth2Client` + `userinfo`, returning database `role` (`'admin'`) immediately and matching `/api/auth/me`.
11. Provisions new Google users with server-enforced `role: 'user'`, ignores client role spoofing, and resolves colliding usernames uniquely.
12. Rejects forged raw Google payloads (`400`) and wrong-audience tokens (`401`).
13. Verifies Google ID tokens via `verifyIdToken` (`200`) preserving DB `role`.
14. Enforces CORS allowlist headers for trusted origins while withholding allow-origin headers from untrusted origins.

---

## 4. Known Testing Gaps

- **No Live Database Test Harness:** Habit completion (`POST/PUT /api/habits/:id/logs`), `updateHabitStreak`, `checkAndAwardBadges`, and habit cascade deletions (`DELETE /api/habits/:id`) have not been exercised by automated integration tests against MongoDB yet.
- **No Frontend Unit or Visual Regression Tests:** UI interactions, Recharts rendering, Framer Motion mascot states, modal focus cycling, and responsive layouts remain verified by compilation and code inspection pending interactive browser QA.

---

## 5. Manual Acceptance Testing Matrix

Verify against local `npm run server` + `npm run dev` (or staging) across **Desktop (`1440px`, `1280px`, `1024px`)**, **Tablet (`768px`)**, and **Mobile (`430px`, `375px`, `320px`)** in both **Light** and **Dark** themes:

- [ ] **Landing (`/`):** Simplified nav (`HabitFlow`, theme toggle, `Log in`, `Get Started`) fits without wrapping or overflow down to `320px`.
- [ ] **Authentication (`/login`, `/signup`):** Wrong password displays inline alert without page reload; password toggle updates mascot `password`/`passwordVisible`; Google OAuth returns user directly to `/dashboard` (and shows `Admin Panel` for test admin without refresh).
- [ ] **Dashboard (`/dashboard`):** Empty state vs. populated habit grid, `CreateHabitModal` template & custom icon search/validation, lazy modal open without errors, delete confirmation updates XP cleanly.
- [ ] **Habit Detail (`/habit/:id`):** Calendar future-day guard, `DayLogModal` Completed/Missed transitions + reflection note persistence, duplicate log prevention, 12-week heatmap hover/focus readout, 30-day chart readability, and PDF/CSV/Clipboard exports.
- [ ] **Achievements (`/achievements`):** Status & tier filtering, medallion flip/pause controls, and `prefers-reduced-motion` static fallback.
- [ ] **Admin Console (`/admin`):** Non-admin redirect to `/dashboard`, user search & role filters, pagination, edit/role modals, disabled self-actions on `(You)` row, and `403` protection on direct API self-demotion/self-deletion tests using a disposable test admin.
- [ ] **Accessibility:** Keyboard `Tab`/`Shift+Tab` stays inside active modals and mobile `AppShell` drawer; `Escape` returns focus cleanly; skip links (`Skip to content` / `Skip to workspace content`) reach main landmarks cleanly.

