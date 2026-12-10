# Authentication Pages Design Specification (`pages/auth.md`)

> **INHERITS:** [`MASTER.md`](../MASTER.md), [`pages/landing.md`](./landing.md), and [`APP_DESIGN_SYSTEM.md`](../APP_DESIGN_SYSTEM.md).  
> **Routes:** `/login` and `/signup` (Wrapped in `PublicRoute`)  
> **Source Files Covered:** `src/pages/Login.tsx`, `src/pages/Signup.tsx`, `src/components/AuthLayout.tsx`, `src/components/AuthFormInput.tsx`, `src/components/GoogleSignInButton.tsx`, `src/components/ParticleBackground.tsx`  
> **Status:** Design Specification Only  
> **Updated:** 2026-12-10  

---

## 1. Visual Direction & Role

Login and Signup serve as the **direct threshold between HabitFlow's public Landing Page and the authenticated Dashboard**. A visitor clicking **Create Account** or **Sign In** from `/` must feel zero aesthetic whiplash: the authentication screens share the landing page's **cinematic editorial typography (`Playfair Display` + `Inter` + `JetBrains Mono`), green-centered atmospheric lighting, and organic rounded geometry**, while keeping every existing form control, validation rule, and Google OAuth handler untouched.

**Key Alignment & Integrity Fixes from Audit:**
1. **Unify Brand Identity:** Replace the mismatched `Zap` (Login) and `Star` (Signup) icons with HabitFlow's unified geometric flame emblem used on the landing page, and include a crisp back-to-home link (`← HabitFlow`) for visitors who want to return to `/`.
2. **Remove Fabricated Social Proof:** Remove `"10,000+ active users"` (`Login.tsx` line 10) and `"Join thousands building life-changing habits..."` (`Signup.tsx` line 92), replacing them with honest capability highlights (`Daily & weekly habit cadence`, `Unbroken streak protection`, `XP, levels & achievement badges`).
3. **Elevate Typography & Green Tokens:** Upgrade `<h1>` headings (`Welcome Back`, `Create Account`) to `Playfair Display` (`32px`, selective *italic* emerald/forest emphasis on `Back` / `Account`) and align greens from `#16a34a` to unified `--hf-accent` (`#10B981` dark / `#047857` light).
4. **Fix Mobile Branding & Floating Toggle Collisions:** Replace `hidden md:flex` total branding loss with a compact Forest-Green Brand Banner inside the card header on `< 768px`, and dock `ThemeToggle` cleanly into the top bar / card corner so it never overlaps the form card on short viewports (`max-height: 700px`) or `320px` screens.
5. **Broken `/forgot-password` Route Constraint:** `Login.tsx` (`line 162`) currently renders a `<Link to="/forgot-password">` route that does **not** exist in `src/App.tsx`. Flagged explicitly under Implementation Constraints below so future implementation either adds a password-reset view/notice or removes the dead link without altering existing auth behavior silently.

---

## 2. Layout Hierarchy & Visual Composition

### Atmospheric Shell (`AuthLayout.tsx`)

- **Canvas Backdrop:** Full-viewport atmospheric gradient (`--hf-bg-gradient`) layered with subtle architectural grid hairlines (matching `landing.md`) + `ParticleBackground` (existing green Canvas 2D particle system, keeping its built-in `prefers-reduced-motion` static fallback!).
- **Top Utility Bar (Replacing Floating Fixed-Corner Overlap):**
  - Positioned cleanly above the auth card (`max-width: 1040px`):
    - Left: `<HabitFlowLogo />` home pill returning to `/` (`ArrowLeft` + **Convergent Keystone H** + `HabitFlow` wordmark).
    - Right: Inline themed `ThemeToggle` (`44px` touch target on mobile, high contrast in both light & dark modes).

### Split Editorial Auth Card (`max-width: 1040px`, `--hf-radius-2xl` `24px`)

1. **Left — Companion Stage (`5/12` width on `>= 768px`, compact `60px` header banner on `< 768px`):**
   - Deep Forest atmospheric gradient (`linear-gradient(155deg, #052E16 0%, #064E3B 54%, #047857 100%)`) with subtle concentric SVG curves echoing the Landing Hero.
   - Features **The HabitFlow Companion** (`src/components/mascot/HabitFlowMascot.tsx`) — an organic emerald pebble + botanical sprout character bound to real form states (`welcome`, `idle`, `looking`, `typing`, `password` eye-cover, `passwordVisible` peek, `loading`, `success`, `celebrating`, `error`) + single quiet whisper caption (`aria-hidden="true"` to keep screen readers uninterrupted).
   - **Mobile (`< 768px`):** Ultra-compact horizontal companion header (`padding: 12px 16px`) ensuring the first `<input>` sits immediately above the fold without pushing signup/login forms down.
   - **No competing secondary headlines or feature-pill walls:** The form panel holds the sole editorial `<h1>` (`Welcome back.` / `Create account.`) cleanly.

2. **Right — Form Panel (`7/12` width on `>= 768px`, `100%` on `< 768px`):**
   - Elevated `--hf-bg-surface` (`#1E293B` dark / `#FFFFFF` light) with generous internal padding (`36px 48px` desktop, `28px 24px` tablet, `24px 20px` mobile), centered inner form column (`max-width: 380px`).
   - **Heading:**
     - `<h1>` in `Playfair Display` `30px–34px` `600`: `Welcome ` *`Back`* (`/login`) or `Create ` *`Account`* (`/signup`).
     - Subcopy in `Inter` `14px` `--hf-text-muted`.
   - **Global Error Alert (when `error` / `globalError` present):**
     - `role="alert"`, `--hf-danger-bg`, `1px solid` danger border, `AlertCircle` icon, crisp contrast text (`--hf-danger-fg`).
   - **Login Form (`/login`):**
     - `GoogleSignInButton` (`Continue with Google`, crisp theme-aware border `--hf-border-subtle`, `--hf-bg-muted` hover, preserving existing `@react-oauth/google` flow).
     - Subtle divider (`OR WITH EMAIL` in `JetBrains Mono` `11px` uppercase).
     - `AuthFormInput` fields (`Email address`, `Password`) — `48px` height (`16px` text on mobile), leading Lucide icon, `:focus-visible` emerald ring.
     - `Forgot password?` link (subject to route constraint note below).
     - Full-width Primary Submit CTA (`Sign In` + `ArrowRight`, `48px` height, `--hf-cta-bg` / `--hf-cta-text`, inline spinner + `aria-busy` on submit).
     - Footer switch link (`Don't have an account? Create account` -> `/signup`).
   - **Signup Form (`/signup`):**
     - 4 `AuthFormInput` fields (`Full name`, `Email address`, `Password`, `Confirm password`) with existing client-side `validate()` inline errors (`role="alert"`, `aria-invalid`, `aria-describedby`).
     - Full-width Primary Submit CTA (`Create Account` + `ArrowRight`, `48px` height).
     - Footer switch link (`Already have an account? Sign in` -> `/login`).

---

## 3. Interaction States, Accessibility & Motion

- **Form Validation & Errors:** Preserve `noValidate` on `<form>` paired with accessible inline field errors (`AuthFormInput`) and global `role="alert"` banners. Never rely solely on border color to indicate errors—pair border shift with icon + descriptive text.
- **Loading State:** Primary button disables cleanly (`disabled={loading}`, `aria-busy={loading}`), displays crisp `Loader2` spin icon + `"Signing in…"` / `"Creating account…"` screen-reader clarity.
- **Keyboard & Focus:** Logical Tab flow (`Back to Home` → `ThemeToggle` → `Google Sign-In` → `Inputs` → `Submit` → `Switch Auth Mode`); `2px solid var(--hf-ring-focus)` visible outline on every interactive control.
- **Motion (Framer Motion 12):** Preserve `AuthLayout`'s `<AnimatePresence mode="wait">` card entrance (`220ms`, `ease: [0.22, 1, 0.36, 1]`), using `useReducedMotion()` hook cleanly alongside CSS `@media (prefers-reduced-motion: reduce)` and `ParticleBackground`'s static dot mode.

---

## 4. Responsive Behavior (`1440px` → `320px`)

| Breakpoint | Shell & Card Composition | Input & Touch Ergonomics |
|------------|--------------------------|--------------------------|
| **`1440px` / `1280px`** | Centered `1040px` split card (`5/12` Deep Forest Brand Panel + `7/12` Form Panel) with Top Utility Bar cleanly above | `48px` inputs & buttons, comfortable vertical centering |
| **`1024px`** | `940px` split card (`5/12` + `7/12`), `36px` form padding | Full visibility without scroll clipping (`align-items: flex-start` fallback on short viewports) |
| **`768px`** | Split card adapts cleanly (`5/12` compact `28px` padding or smooth vertical stack if height constrained) | `48px` touch targets, `360px` form column centered |
| **`375px`** | Full-width card (`margin: 0 16px`), **compact Deep Forest Brand Header** across top of card (`border-radius: 20px 20px 0 0`) above Form Panel | `16px` input font size (prevents mobile browser auto-zoom), `48px` buttons, `44px` toggle & links |
| **`320px`** | Edge-to-edge sleek card (`margin: 0 10px`, `padding: 20px 16px`), compact top utility bar (`← HabitFlow` + `ThemeToggle`) | Single-column inputs, zero clipped placeholders, zero horizontal overflow |

---

## 5. Light & Dark Theme Treatment

- **Dark Theme:** Midnight-to-forest canvas (`#0F172A → #052E16`) with emerald canvas particles (`#4ADE80` at low opacity), `#1E293B` right form panel, `#0F172A` input fields with `#334155` borders focusing to `#10B981`, `#10B981` primary CTA with `#052E16` ink, `#34D399` links.
- **Light Theme:** Warm White → Soft Green (`#FFFFFF → #F0FDF4 → #DCFCE7`) canvas with subtle green particles (`#16A34A` at low opacity), `#FFFFFF` form panel with forest-tinted shadow (`0 28px 56px -16px rgba(5, 46, 22, 0.16)`), `#052E16 → #047857` rich Deep Forest Brand Panel creating crisp editorial contrast, `#F0FDF4` subtle inputs focusing to `#047857`, and `#047857` primary CTA with `#FFFFFF` ink.

---

## 6. Implementation Constraints & Preservation Notes

1. **Preserve Auth Logic:** `useAuth().login`, `useAuth().signup`, `GoogleSignInButton` (`@react-oauth/google`), JWT `localStorage` handling, and `PublicRoute` redirects to `/dashboard` remain untouched.
2. **`/forgot-password` Route Constraint:** `Login.tsx` currently includes `<Link to="/forgot-password">`. Because `/forgot-password` is not defined in `src/App.tsx`, future implementation must either add a `/forgot-password` flow/route or address the link explicitly with stakeholder approval rather than leaving a 404/fallback dead link.

