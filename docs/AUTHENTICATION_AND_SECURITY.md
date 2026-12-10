# HabitFlow Authentication & Security

This document details HabitFlow's implemented security controls, authentication lifecycle, known security limitations, and operational checklist. **Do not consider any section a formal security certification.**

---

## 1. Authentication Flows

### Email / Password Authentication (`server/routes/auth.js`)
- **Password Hashing:** Signups hash plaintext passwords via `bcryptjs` with **12 salt rounds** (`await bcrypt.hash(password, 12)`). Logins verify via timing-safe `bcrypt.compare`.
- **Token Issuance:** On valid signup (`201`) or login (`200`), the backend signs a JWT containing `{ userId: user._id }` with `process.env.JWT_SECRET` and `{ expiresIn: '7d' }`.
- **Fail-Fast Configuration:** [`server/server.js`](../server/server.js) exits immediately on boot if `JWT_SECRET` or `MONGODB_URI` is missing (`no fallback secret`).

### Google OAuth 2.0 Verification (`server/routes/googleAuth.js`)
- **Client Initiation:** [`GoogleSignInButton.tsx`](../src/components/GoogleSignInButton.tsx) only renders `GoogleOAuthProvider` on `/login`, exchanges OAuth consent for a short-lived Google `access_token`, and submits `{ accessToken }` to `POST /api/auth/google`.
- **Server Verification:**
  1. Rejects requests lacking `accessToken`, `idToken`, or `token` with `400` (client-supplied `email` or `googleId` in `req.body` is ignored).
  2. When validating `accessToken`, verifies audience/presenter via `OAuth2Client.getTokenInfo(accessToken)` (`aud` or `azp === process.env.GOOGLE_CLIENT_ID`) and cross-checks subject and verified email (`email_verified !== false`) against `https://www.googleapis.com/oauth2/v3/userinfo`.
  3. When validating `idToken` / `token`, calls `OAuth2Client.verifyIdToken({ idToken, audience: process.env.GOOGLE_CLIENT_ID })`.
- **Account Linking & Provisioning:** Matches existing users by `googleId` or lowercase `email` (blocking mismatched `googleId` claims with `403`). New Google users receive a hashed 32-byte `crypto.randomBytes` password and default `role: 'user'`. The DB `role` is returned immediately in the login response.

---

## 2. Middleware & Authorization Model (`server/middleware/auth.js` & Routes)

- **Bearer Token Extraction:** Case-insensitive header parsing (`^Bearer\s+(.+)$`), returning `401` if absent.
- **Database Role Verification:** Both `auth` and `authenticateToken` run `createAuthMiddleware`, which validates `JWT_SECRET`, verifies JWT signature and `ObjectId` format, and queries `User.findById(decoded.userId).select('role username email')`. Deleted user tokens fail with `401` immediately on the next API request.
- **Ownership Scoping:** All `/api/habits/*` endpoints filter records strictly by `{ _id: req.params.id, userId: req.userId }`.
- **Admin Enforcement & Self-Protection (`server/routes/admin.js`):**
  - `isAdmin` requires `req.user?.role === 'admin'` (`403` otherwise).
  - Both `PUT /api/admin/users/:userId` and `PUT /api/admin/users/:userId/role` block admins from changing their own role to `'user'` (**HTTP `403`**) using trusted DB-loaded `(req.user._id ?? req.userId)`.
  - `DELETE /api/admin/users/:userId` blocks admins from deleting their own account (**HTTP `403`**).
  - Client controls also disable self-demotion and self-deletion actions in `AdminUserTable` and `AdminEditUserModal` (`router` enforces `ProtectedRoute requireAdmin`), treated strictly as UX helpers backed by server controls.

---

## 3. Input Validation, CORS, Error Handling & Sensitive Data

- **Input Validation:**
  - `express-validator` validates email/username/password on signup/login and required habit fields on creation.
  - Admin routes validate `ObjectId` syntax (`400`), email syntax, numeric `level`/`totalXP >= 0`, role enum `['user', 'admin']`, and use an explicit update field whitelist (preventing mass assignment).
- **CORS Allowlist (`server/app.js`):** Rejects untrusted browser origins (`callback(null, false)`), allowing only `FRONTEND_URL`, comma-separated `ALLOWED_ORIGINS`, `https://task-manager-kappa-coral.vercel.app`, localhost dev origins when `NODE_ENV !== 'production'`, and non-Origin requests (health probes / curl).
- **Sensitive Data Hygiene:** Password hashes are omitted via `.select('-password')` across `/auth/me`, `/admin/users`, and `/admin/users/:userId/activity`. Stack traces are never serialized in JSON error responses. `.env*` files are excluded in `.gitignore`.
- **Export Authorization & Client Hygiene:** User audit exports (`GET /api/admin/users/:userId/activity`) are protected by `authenticateToken` + `isAdmin`. Client CSV/PDF exports run browser-side without persisting temporary server files, and `exportUtils.ts` revokes generated blob object URLs after download.

---

## 4. Known Security Limitations & Gaps

1. **JWT Storage in `localStorage`:** Frontend persists tokens in `localStorage` (`AuthContext.tsx`, `api.ts`). Any XSS vulnerability would expose the Bearer token; migrating to `HttpOnly; Secure; SameSite` cookies requires coordinated CSRF & backend cookie middleware changes (not implemented).
2. **No API Rate Limiting / Brute-Force Lockout:** Express mounts no `express-rate-limit` middleware on `/api/auth/login`, `/api/auth/signup`, or `/api/auth/google`.
3. **No HTTP Security Headers Middleware:** `helmet` is not installed (`X-Content-Type-Options`, HSTS, CSP headers depend solely on hosting defaults).
4. **No Password Reset Flow:** Login shows an informational dialog stating self-service email password reset is not configured.
5. **Client CSV Formula Injection Not Escaped:** `exportUtils.ts` passes raw user notes/habit names directly into `Papa.unparse()`; spreadsheet formulas starting with `=`, `+`, `-`, or `@` are not neutralized on export.
6. **Unused OAuth Dependencies:** `server/package.json` still lists `passport` and `passport-google-oauth20` in `dependencies` although routes do not mount them.
7. **Historical `.env.example` Rotation:** Prior commits in Git history included a sample database connection URI in `server/.env.example` (now replaced by placeholders); ensure the underlying Atlas credential has been rotated.

---

## 5. Pre-Production Security Checklist

- [ ] Confirm strong 32+ byte random `JWT_SECRET` in Render environment variables.
- [ ] Rotate any database password ever referenced in historical commits/examples.
- [ ] Restrict MongoDB Atlas Network Access rather than leaving permanent unrestricted access where avoidable.
- [ ] Verify `FRONTEND_URL` and `ALLOWED_ORIGINS` match exact production Vercel domain(s).
- [ ] Confirm test accounts and admin roles are seeded cleanly without sharing production admin credentials.
- [ ] Consider adding `express-rate-limit` on `/api/auth/*` and `helmet` before high-traffic public launch.

