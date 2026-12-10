# HabitFlow Application Design System (`APP_DESIGN_SYSTEM.md`)

> **HIERARCHY & PURPOSE:** This document is the central visual, token, component, and responsive specification for all **authenticated HabitFlow application screens** and **shared interactive components** (`/dashboard`, `/habit/:habitId`, `/achievements`, `/admin`, `/login`, `/signup`, and shared modals/navigation).  
> It extends the brand foundations in [`MASTER.md`](./MASTER.md) and harmonizes visually with [`pages/landing.md`](./pages/landing.md) while adapting layout density, contrast, and interaction patterns for daily productivity workflows.
>
> **Page Overrides:** Consult `design-system/habitflow/pages/[page-name].md` (`dashboard.md`, `habit-detail.md`, `achievements.md`, `admin.md`, `auth.md`) for screen-specific layouts and overrides.

---

**Project:** HabitFlow  
**Scope:** Complete Application UI/UX & Shared Component Architecture  
**Stack:** React 18 · Vite · TypeScript · Tailwind CSS 3 · Framer Motion 12 (`^12.24.8`) · Lucide React (`^0.294.0`) · Recharts (`^2.10.3`)  
**Theme Engine:** `ThemeContext` (`data-theme="dark" | "light"` + `.dark` class on `<html>`; defaults to `dark` when no preference is stored)  
**Status:** Design Specification Only (No application source files modified)  
**Updated:** 2026-12-10  

---

## 1. Existing Application Audit Summary

A complete read-only inspection of `src/`, `index.html`, `tailwind.config.js`, `src/index.css` (5,275 lines), `src/styles/landing.css`, and `server/models/` revealed the following architectural and UX inconsistencies that this system resolves:

### Key Observed Inconsistencies

1. **Conflicting Token Islands & Polarity Inversions:**
   - `tailwind.config.js` still carries a legacy red/orange `primary` (`#ef4444`) and `accent` (`#f97316`) scale plus unused red `glow` keyframes, and lacks `darkMode: 'class'` despite `ThemeContext.tsx` toggling `.dark`.
   - `src/index.css` defines six isolated token namespaces (`--color-primary` `#16a34a`, `--auth-*`, `--db-*`, `--hd-*`, `--ach-*`, `--chm-*`, `--adm-*`) with mismatched theme polarity: `:root` defaults to **Dark** for global/`auth`/`ach`/`chm`/`adm` tokens, but defaults to **Light** for `--db-*` and `--hd-*` (`[data-theme='dark']` overrides).
   - Three competing brand greens exist across the app: `#10B981`/`#047857` (Landing), `#16A34A` (Global/Dashboard/Auth), and `#1F7A5A`/`#2EB67D` (Habit Detail).
2. **Typography & Unused Font Overhead:**
   - `index.html` loads six font families (`Inter`, `Outfit`, `Montserrat`, `Poppins`, `Playfair Display`, `JetBrains Mono`), while `src/index.css` hardcodes `Inter` across `body` and `h1..h6`.
   - Several app views use sub-11px text (`8px` in `Achievements.tsx`, `9px`–`10px` in `AdminDashboard.tsx`), hurting legibility.
3. **Off-Brand Colors, Hardcoded Hexes & Emoji Icons:**
   - `App.tsx` loading spinners use `border-purple-500`.
   - `MotivationalMessage.tsx` is orphaned (unused in `Dashboard.tsx`) and uses unstyled legacy `glass-card` + blue/purple/orange gradients.
   - `CreateHabitModal.tsx`, `HabitDetail.tsx`, `Achievements.tsx`, `AdminDashboard.tsx`, and `exportUtils.ts` mix hardcoded purple/pink/blue/gold gradients and emoji UI icons (`💪`, `📅`, `📊`, `🔥`, `⚡`, `📋`, `✅`, `🌱`, `🏆`) instead of cohesive `lucide-react` vectors.
   - `HabitDetail.tsx` hardcodes `💪` in the sidebar and topbar instead of resolving `habit.icon`.
4. **Duplicated Components & Raw Browser Dialogs:**
   - Stat summary cards, progress bars, modal backdrops, and spinners are reimplemented separately per page (`db-*`, `hd-*`, `ach-*`, `adm-*`, `chm-*`).
   - `AdminDashboard.tsx` binds two separate search inputs (`#adm-search` and `#adm-table-search`) to the same `searchTerm` state, renders a non-functional notification bell (`#adm-notif`), and contains a non-keyed `<>` fragment inside `.map()`.
   - `Dashboard.tsx` and `AdminDashboard.tsx` rely on native `window.confirm()` and `window.alert()` instead of themed confirmation modals and toast notifications.
5. **Critical Responsive & Accessibility Gaps:**
   - **Dashboard (`<= 1024px`):** `.db-sidebar` becomes `display: none`, removing the user profile, XP/level card, badges, Achievements link, Admin Panel link, and Sign Out button on tablet and mobile.
   - **Habit Detail (`<= 1024px`):** Both `.hd-sidebar` and `.hd-right-panel` become `display: none`, hiding Back navigation, Stat cards, Quick Export, Completion Ring, Details, and Insights; below `640px`, Difficulty/Goal/Reminder pills also vanish (`display: none`). `.hd-root` and `.ach-root` lock `height: 100vh; overflow: hidden`, risking clipped content on small/zoomed viewports.
   - **Achievements (`375px` / `320px`):** Topbar squeezes 3 mini stat cards, back button, title, and `ThemeToggle` into `52px`.
   - **ThemeToggle (`ThemeToggle.tsx`):** Translucent white styling (`bg-white/10`) and hardcoded `#374151`/`text-yellow-400` reduce contrast on light surfaces.
   - **Auth & Broken Links:** `Login.tsx` links to `/forgot-password` (not defined in `App.tsx`) and includes `"10,000+ active users"` (`Signup.tsx` includes `"Join thousands..."`), conflicting with the project's no-fabricated-stats rule.

---

## 2. Visual Philosophy: Editorial Workspace vs. Marketing Landing

| Dimension | Public Landing (`pages/landing.md`) | Authenticated Workspace (`APP_DESIGN_SYSTEM.md`) |
|-----------|-------------------------------------|--------------------------------------------------|
| **Primary Goal** | Cinematic storytelling & signup conversion | Fast daily habit check-ins, analytics & account control |
| **Typography** | Expressive large `Playfair Display` hero display | `Playfair Display` reserved strictly for page titles & empty-state headers; `Inter` for 90%+ of UI; `JetBrains Mono` for telemetry |
| **Surface Depth** | Dramatic radial halos, overlapping 3-plane showcase | Calm layered solid/subtle-tinted cards (`1px` crisp hairline borders, restrained `blur`, zero visual distraction) |
| **Color Discipline** | Pure Emerald / Forest / Mint / Midnight / Charcoal / White | Green-centered brand foundation + disciplined Teal-Jade (`Info`), Amber (`Warning`), and Crimson (`Danger`) functional semantics |
| **Information Density** | High editorial breathing room (`96px–128px` cadence) | Compact, scannable productivity rhythm (`16px–24px` card padding, crisp grids, persistent navigation) |

---

## 3. Unified Typography System (`--hf-font-*`)

Adopt the exact 3-font family pairing from `MASTER.md`, eliminating unused `Outfit`, `Montserrat`, and `Poppins` weights during implementation.

### Font Families & Usage Rules

| Role | Token | Font Stack | Permitted Scope | Forbidden Scope |
|------|-------|------------|-----------------|-----------------|
| **Editorial Display** | `--hf-font-display` | `'Playfair Display', Georgia, serif` | Page H1 titles (`Dashboard` greeting, `HabitDetail` name, `Achievements`, `Admin`, `Auth` headings), empty-state headlines | Table headers, card body text, form labels, buttons, nav items, dense KPI captions |
| **Interface Sans** | `--hf-font-sans` | `'Inter', system-ui, -apple-system, sans-serif` | Navigation, buttons, form labels, inputs, card titles, descriptions, modals, tooltips, alerts | Large decorative serif headlines |
| **Telemetry Mono** | `--hf-font-mono` | `'JetBrains Mono', ui-monospace, monospace` | Streak counters (`14d`), XP values (`+20 XP`), level ratios, calendar dates, timestamps, table numeric columns, eyebrows | Multi-sentence paragraphs, form labels, primary buttons |

### Application Type Scale (Minimum Floor: `11px` / `0.6875rem`)

Never use sub-11px (`8px–10px`) micro-text. All numeric `JetBrains Mono` elements must enforce `font-variant-numeric: tabular-nums`.

| Token | Size | Line Height | Weight | Tracking | Font | Usage |
|-------|------|-------------|--------|----------|------|-------|
| `--hf-text-display` | `clamp(1.5rem, 2.4vw, 2.125rem)` | `1.15` | `600` | `-0.02em` | Display | Page H1 title (with optional *italic* `500i` accent word) |
| `--hf-text-h2` | `clamp(1.125rem, 1.5vw, 1.375rem)` | `1.25` | `600` | `-0.015em` | Sans | Major section headings (`Habits`, `Activity Calendar`, `User Management`) |
| `--hf-text-h3` | `1rem` (`16px`) | `1.35` | `600` | `-0.01em` | Sans | Card titles, modal titles, panel headers |
| `--hf-text-body` | `0.875rem` (`14px`) | `1.55` | `400`–`500` | `0em` | Sans | Primary body copy, descriptions, table cells, inputs |
| `--hf-text-ui` | `0.8125rem` (`13px`) | `1.40` | `500`–`600` | `0em` | Sans | Buttons, nav links, compact controls, dropdown items |
| `--hf-text-caption` | `0.75rem` (`12px`) | `1.40` | `500` | `0.01em` | Sans | Helper text, card subtitles, secondary timestamps |
| `--hf-text-metric-lg` | `clamp(1.375rem, 1.8vw, 1.75rem)` | `1.10` | `600` | `-0.02em` | Mono | KPI numbers, streak totals, XP balances |
| `--hf-text-metric-sm` | `0.8125rem` (`13px`) | `1.25` | `600` | `-0.01em` | Mono | Inline streak pills, `+XP` tags, calendar day numbers, table stats |
| `--hf-text-eyebrow` | `0.6875rem` (`11px`) | `1.30` | `600` | `0.07em` | Mono | Uppercase section eyebrows, badge categories, field micro-labels |

---

## 4. Semantic Color Architecture & Contrast Verification

Consolidate all page-specific token prefixes under a single unified `--hf-*` semantic layer driven by `html` (`[data-theme='dark']` / `:root` default and `[data-theme='light']`).

### Green-on-Green Contrast Rules (Mandatory)

Calculated WCAG 2.1 contrast ratios prove which pairings are valid vs. forbidden:

- **Forbidden Pairings (DO NOT USE):**
  - `#10B981` text on `#FFFFFF` (`2.54:1` — **FAIL**) or `#F0FDF4` (`2.42:1` — **FAIL**).
  - `#FFFFFF` text on `#10B981` primary button (`2.54:1` — **FAIL**).
  - `#047857` text on `#0F172A` (`1.64:1` — **FAIL**) or `#052E16` (`1.37:1` — **FAIL**).
- **Required Pairings:**
  - **Dark Mode Primary CTA:** `#10B981` fill + `#052E16` Dark Forest text (`5.88:1` AA).
  - **Light Mode Primary CTA:** `#047857` fill + `#FFFFFF` White text (`5.48:1` AA).
  - **Dark Mode Green Accent Text:** `#34D399` (`7.61:1` AAA) or `#10B981` (`5.77:1` AA) on `#1E293B`; `#A7F3D0` (`11.62:1` AAA) on `#052E16`.
  - **Light Mode Green Accent Text:** `#047857` on `#FFFFFF` (`5.48:1` AA) or `#F0FDF4` (`5.24:1` AA); `#065F46` on `#D1FAE5` (`6.78:1` AA).

### Unified Semantic Token Table (Dark & Light)

| Category | Token | Dark Theme (`[data-theme='dark']`) | Light Theme (`[data-theme='light']`) | Verified Contrast / Purpose |
|----------|-------|------------------------------------|--------------------------------------|-----------------------------|
| **Canvas** | `--hf-bg-canvas` | `#0F172A` | `#F0FDF4` | Root workspace background |
| **Atmospheric Mesh** | `--hf-bg-gradient` | `radial-gradient(ellipse 60% 45% at 85% 0%, rgba(16, 185, 129, 0.12), transparent 65%), linear-gradient(150deg, #0F172A 0%, #052E16 55%, #0F172A 100%)` | `radial-gradient(ellipse 65% 50% at 88% 0%, rgba(16, 185, 129, 0.16), transparent 60%), linear-gradient(155deg, #FFFFFF 0%, #F0FDF4 52%, #DCFCE7 100%)` | Ambient layered backdrop (retains light-mode green depth) |
| **Sidebar Rail** | `--hf-bg-sidebar` | `linear-gradient(170deg, #052E16 0%, #0A3622 52%, #0F172A 100%)` | `linear-gradient(170deg, #052E16 0%, #064E3B 55%, #047857 100%)` | Deep forest editorial anchor rail (light mode uses rich forest anchor with crisp white ink, or `#FFFFFF`/`#D1FAE5` rail on secondary views) |
| **Primary Surface** | `--hf-bg-surface` | `#1E293B` (or `rgba(30, 41, 59, 0.88)`) | `#FFFFFF` (`rgba(255, 255, 255, 0.94)`) | Cards, panels, tables, calendar container |
| **Elevated Surface** | `--hf-bg-elevated` | `#263348` | `#FFFFFF` | Modals, dropdown menus, tooltips, popovers |
| **Subtle / Nested Surface** | `--hf-bg-muted` | `rgba(15, 23, 42, 0.65)` | `#F0FDF4` | Nested stat tiles, table headers, input fills, lockboxes |
| **Tint Surface** | `--hf-bg-tint` | `rgba(16, 185, 129, 0.12)` | `#D1FAE5` | Active tab/pill surface, hover highlights, spotlight strips |
| **Text Primary** | `--hf-text-primary` | `#F8FAFC` (`17.06:1` on canvas) | `#052E16` (`14.91:1` on white) | Page headings, card titles, KPI values |
| **Text Secondary** | `--hf-text-secondary` | `#E2E8F0` (`11.87:1` on `#1E293B`) | `#1F2937` (`14.68:1` on white) | Body copy, descriptions, table cells |
| **Text Muted** | `--hf-text-muted` | `#94A3B8` (`5.71:1` on `#1E293B`) | `#4B5563` (`7.56:1` on white) | Labels, subtitles, timestamps, placeholders (`#64748B` / `#6B7280`) |
| **Text Disabled** | `--hf-text-disabled` | `#64748B` | `#9CA3AF` | Disabled controls (`opacity: 0.55` container) |
| **Brand Accent** | `--hf-accent` | `#10B981` (text `#34D399`, `7.61:1`) | `#047857` (`5.48:1` on white) | Active indicators, progress rings, chart lines, links |
| **Primary Button** | `--hf-cta-bg` / `--hf-cta-text` | `#10B981` / `#052E16` (`5.88:1`) | `#047857` / `#FFFFFF` (`5.48:1`) | Primary CTAs (`hover`: `#34D399` dark / `#052E16` light) |
| **Secondary Button** | `--hf-btn-sec-bg` / `--hf-btn-sec-text` | `rgba(209, 250, 229, 0.08)` / `#F0FDF4` | `#FFFFFF` / `#052E16` | Secondary actions (`border: var(--hf-border-strong)`) |
| **Borders & Dividers** | `--hf-border-subtle` / `--hf-border-strong` | `rgba(209, 250, 229, 0.10)` / `rgba(16, 185, 129, 0.34)` | `rgba(4, 120, 87, 0.14)` / `rgba(4, 120, 87, 0.32)` | Crisp surface separation & hover/active borders |
| **Focus Ring** | `--hf-ring-focus` | `#10B981` | `#047857` | `2px solid` outline with `2px–3px` offset (`:focus-visible`) |
| **Success** | `--hf-success-bg` / `--hf-success-fg` | `rgba(16, 185, 129, 0.14)` / `#34D399` | `#DCFCE7` / `#047857` | Habit completed, online status, positive delta |
| **Warning** | `--hf-warning-bg` / `--hf-warning-fg` | `rgba(245, 158, 11, 0.14)` / `#FCD34D` (`10.15:1`) | `#FEF3C7` / `#B45309` (`4.84:1`) | Streak at risk, medium difficulty, insight caution |
| **Danger / Missed** | `--hf-danger-bg` / `--hf-danger-fg` | `rgba(239, 68, 68, 0.14)` / `#FCA5A5` (`7.71:1`) | `#FEF2F2` / `#DC2626` (`4.83:1`) | Destructive delete actions, missed days, form errors |
| **Info (Botanical Teal)** | `--hf-info-bg` / `--hf-info-fg` | `rgba(20, 184, 166, 0.14)` / `#5EEAD4` (`9.89:1`) | `#CCFBF1` / `#0F766E` (`5.25:1`) | Neutral system metrics, rare achievement tier, export hints |
| **Heatmap Stops (0–4)** | `--hf-heat-0..4` | `rgba(148, 163, 184, 0.14)` → `rgba(16, 185, 129, 0.28)` → `rgba(16, 185, 129, 0.55)` → `#10B981` → `#6EE7B7` | `rgba(4, 120, 87, 0.08)` → `#A7F3D0` → `#34D399` → `#10B981` → `#047857` | Calendar & 12-week heatmap intensity |
| **Chart Series Palette** | `--hf-chart-1..4` | `#10B981` (Primary), `#2DD4BF` (Teal), `#A7F3D0` (Mint), `#F59E0B` (Amber highlight) | `#047857` (Primary), `#0D9488` (Teal), `#10B981` (Emerald), `#D97706` (Amber highlight) | Recharts trend lines & category bars (eliminates rainbow pink/purple/blue) |

---

## 5. Geometry, Layout & Motion Tokens

### Spacing & Dimensions

- **Spacing Scale (`4px` base grid):** `4px` (`--hf-space-1`), `8px` (`--hf-space-2`), `12px` (`--hf-space-3`), `16px` (`--hf-space-4`), `20px` (`--hf-space-5`), `24px` (`--hf-space-6`), `32px` (`--hf-space-8`), `48px` (`--hf-space-12`).
- **Border Radius Scale:**
  - `--hf-radius-xs`: `4px` (heatmap cells, micro progress bars)
  - `--hf-radius-sm`: `8px` (icon buttons, inline badges, small tags, table pills)
  - `--hf-radius-md`: `12px` (standard buttons, inputs, selects, habit icon wells, dropdowns)
  - `--hf-radius-lg`: `16px` (cards, stat tiles, sidebar cards, section containers)
  - `--hf-radius-xl`: `20px`–`24px` (modals, auth split card, featured overview banners)
  - `--hf-radius-pill`: `9999px` (streak/XP capsules, filter chips, avatars)
- **Elevation & Surface Shadows:**
  - **Dark:** `--hf-shadow-sm` `0 2px 8px rgba(0, 0, 0, 0.32)`; `--hf-shadow-md` `0 10px 28px -6px rgba(0, 0, 0, 0.48), 0 0 0 1px rgba(209, 250, 229, 0.06)`; `--hf-shadow-xl` `0 28px 60px -14px rgba(0, 0, 0, 0.68), 0 0 40px -12px rgba(16, 185, 129, 0.14)`.
  - **Light (Forest-Tinted Depth):** `--hf-shadow-sm` `0 2px 8px rgba(5, 46, 22, 0.06)`; `--hf-shadow-md` `0 10px 28px -8px rgba(5, 46, 22, 0.10), 0 0 0 1px rgba(4, 120, 87, 0.08)`; `--hf-shadow-xl` `0 28px 56px -16px rgba(5, 46, 22, 0.16), 0 0 36px -10px rgba(16, 185, 129, 0.12)`.
- **Surface Treatments:** Solid-leaning frosted surfaces (`backdrop-filter: blur(12px)` only on sticky topbars, popovers, and modal overlays; cards remain opaque or `88%–94%` translucent to avoid muddy stacked glassmorphism).
- **Iconography (`lucide-react` exclusively):** `14px` (inline badge/pill), `16px` (buttons/inputs/nav), `18px`–`20px` (card headers/habit wells), `28px`–`32px` (empty states). **Zero emojis in UI chrome or badges.**
- **Layout Measurements:**
  - **Button Heights:** `34px` (`sm` table/header actions), `40px` (`md` standard workspace), `44px`–`48px` (`lg` / Auth CTAs & mobile touch targets).
  - **Input Heights:** `40px` (workspace search/modal inputs), `48px` (Auth inputs).
  - **Content Widths:** `1280px` (`Dashboard`, `Achievements`), `1360px` (`HabitDetail`), `1400px` (`Admin`), `1080px` (`Auth` card).
  - **Sidebar Width:** `268px` (`Dashboard`), `256px` (`HabitDetail` left rail), `288px` (`HabitDetail` right insights rail at `>= 1440px`).
  - **Modal Widths:** `440px` (Confirmation / Note / Edit User modals), `560px` (Create/Edit Habit modal).
- **Motion Boundaries (Framer Motion 12 Only):**
  - Standard micro-interaction: `160ms–200ms`, `cubic-bezier(0.22, 1, 0.36, 1)`.
  - Modal / drawer / panel reveal: `220ms–280ms`, `ease: [0.22, 1, 0.36, 1]`.
  - Wrap root app shells in `<MotionConfig reducedMotion="user">` and preserve `@media (prefers-reduced-motion: reduce)` CSS fallback. Animate `transform` and `opacity` only.

---

## 6. Shared Component Standards

Every shared component defines explicit visual and behavioral contracts across **Default, Hover, Active, Focus (`:focus-visible`), Disabled, Loading, and Error** states.

| Component | Structure & Geometry | States Specification |
|-----------|----------------------|----------------------|
| **Buttons** | Variants: `Primary` (`--hf-cta-bg`), `Secondary` (`--hf-btn-sec-bg` + border), `Ghost` (transparent), `Danger` (`--hf-danger-bg` + `--hf-danger-fg`), `Icon` (`36px–40px` square/circle). Radius `--hf-radius-md` (`12px`) or pill (`9999px` on Hero/Auth). | **Hover:** surface shift + `-1px` Y lift (never `scale(1.05)` layout shift). **Active:** `scale(0.98)`. **Focus:** `2px solid var(--hf-ring-focus)`, `2px` offset. **Disabled:** `opacity: 0.5`, `cursor: not-allowed`. **Loading:** inline `16px` Lucide `Loader2` (`animate-spin`) + `aria-busy="true"`, label preserved or `"Saving…"`. |
| **Inputs & Textareas** | `40px` workspace / `48px` auth height, `1px` border (`--hf-border-subtle`), `--hf-bg-muted` fill, `--hf-radius-md`, explicit `<label>` above (or clear floating label with non-overlapping padding), `14px` text (`16px` on mobile `< 640px` to prevent iOS zoom). | **Hover:** stronger border. **Focus:** `border-color: var(--hf-accent)` + `0 0 0 3px rgba(16, 185, 129, 0.18)`. **Disabled:** muted fill, `not-allowed`. **Error:** `--hf-danger-fg` border + inline `role="alert"` message with `AlertCircle` icon (`aria-invalid="true"`, `aria-describedby`). |
| **Selects & Dropdowns** | Styled native `<select>` or accessible listbox (`40px` height, chevron icon, `--hf-bg-elevated` menu, `--hf-shadow-md`). | **Hover/Focus:** identical focus ring as Inputs; keyboard ArrowUp/Down/Escape support for custom menus; active option highlighted with `--hf-bg-tint`. |
| **Search Fields** | Leading `Search` icon (`16px`), `padding-left: 38px`, trailing clear `X` button when non-empty (`44px` hit target on mobile). | **Focus:** emerald ring; **Escape** clears non-empty query; **Empty filter result** displays helpful inline reset button. |
| **Cards** | `--hf-bg-surface`, `1px solid var(--hf-border-subtle)`, `--hf-radius-lg` (`16px`), `padding: 20px–24px`, `--hf-shadow-sm`. | **Interactive Card Hover:** `border-color: var(--hf-border-strong)`, `--hf-shadow-md`, `translateY(-2px)`. **Focus:** `2px` ring on `role="button"` / link cards. |
| **Modals & Drawers** | Desktop: centered `--hf-bg-elevated` card (`--hf-radius-xl`), blurred backdrop (`rgba(5, 46, 22, 0.45)` light / `rgba(0, 0, 0, 0.65)` dark). Mobile (`< 640px`): slides up cleanly as a full-width bottom sheet (`border-radius: 20px 20px 0 0`, max-height `90svh`, internal scroll). | Always supports **Escape** close, backdrop close, initial focus into dialog, focus return to trigger, and `aria-modal="true"`. |
| **Tooltips** | `--hf-bg-elevated`, `1px` border, `12px` `Inter` / `JetBrains Mono` text, `--hf-radius-sm`, `padding: 6px 10px`, `z-index: 60`. | Appears on hover and keyboard `:focus-visible` (`200ms` delay), auto-flips within viewport edges, `role="tooltip"`. |
| **Tabs** | Segmented pill container (`--hf-bg-muted`, `padding: 4px`, `--hf-radius-md`), active tab uses `--hf-bg-surface` (or `--hf-cta-bg`) with crisp contrast. | Implements `role="tablist"`, `role="tab"`, `aria-selected`, and Left/Right arrow navigation. |
| **Badges & Status Pills** | Compact `24px–28px` height, `--hf-radius-pill`, `11px–12px` `JetBrains Mono` or `Inter` `600`, paired with `12px` Lucide icon. | Semantic fills only (`--hf-success-*`, `--hf-warning-*`, `--hf-danger-*`, `--hf-info-*`, `--hf-bg-tint`). Never use emojis. |
| **Navigation & Sidebars** | Unified **App Shell** pattern: Persistent left sidebar (`>= 1024px` where applicable) + **Mandatory Tablet/Mobile Drawer or Compact Header Nav (`< 1024px`)** so Profile, Achievements, Admin, Theme Toggle, and Sign Out are **always accessible**. | Active route highlighted via `--hf-bg-tint` + emerald/forest indicator bar; mobile drawer locks background scroll cleanly and restores focus. |
| **Tables** | `--hf-bg-surface` container, sticky `--hf-bg-muted` header row, `48px–52px` row height, `1px` subtle bottom dividers, `tabular-nums` alignment. | **Hover:** subtle `--hf-bg-tint` row highlight. **Mobile (`<= 640px`):** switches to stacked **Mobile Data Cards** (or horizontal scroll with clear gradient cue) so cells never crush. |
| **Progress Bars & Rings** | `6px–8px` rounded track (`--hf-border-subtle`), smooth emerald gradient fill; circular SVG rings with `stroke-linecap="round"`. | Animated `width` / `stroke-dashoffset` (`450ms–600ms`), bypassed under reduced motion; `role="progressbar"` with `aria-valuenow`. |
| **Notifications / Toasts** | Fixed top-right / bottom-right stack (`z-index: 70`), `--hf-bg-elevated`, semantic left accent border + Lucide status icon + close button. Replaces `window.alert()`. | Auto-dismisses (`4000ms`) for success/info; persists until dismissed for errors (`role="status"` / `role="alert"`). |
| **Empty States** | Centered inside `--hf-bg-muted` bordered frame, `48px` emerald icon well, `Playfair Display` heading, `<= 2` lines helper copy, primary action CTA. | Clear onboarding CTA or filter-reset action. |
| **Loading Skeletons** | Theme-aware skeleton blocks (`--hf-bg-muted` with subtle opacity pulse, matching card/table geometry) replacing raw `border-purple-500` spinners. | `aria-busy="true"`, static soft gray/green tint under `prefers-reduced-motion: reduce`. |
| **Confirmation Dialogs** | Accessible `420px` modal replacing `window.confirm()` for destructive deletes (habit deletion, user deletion). | Clearly names the target item, states irreversibility, puts `Cancel` (`Secondary`) beside `Delete` (`Danger`), and disables confirm during pending API request. |

---

## 7. Responsive Architecture Matrix (`1440px` to `320px`)

| Breakpoint | Width Target | Navigation Pattern | Grid & Content Behavior | Modals & Touch Targets |
|------------|--------------|--------------------|-------------------------|------------------------|
| **Desktop Wide** | `1440px` | Full sticky left sidebar (`256px–268px`) or wide header + optional right insights rail (`288px`) | `3-col` habit grids, `4-col` KPI rows, multi-column analytics & full table columns | Centered modals (`440px–560px`), `40px` standard control heights |
| **Laptop** | `1280px` | Full sticky left sidebar + main content; right rail integrates gracefully when space tightens (`< 1320px`) | `3-col` habit grids, `4-col` KPI rows, `1px` crisp spacing adjustments | Centered modals, full keyboard shortcuts |
| **Tablet Landscape** | `1024px` | Compact top bar + slide-over navigation drawer button (replacing missing desktop sidebar!) | `2-col` habit grids, `2-col` KPI rows, `2-col` calendar + heatmap | Centered modals (`max-w-[92vw]`), `>= 40px` controls |
| **Tablet Portrait** | `768px` | Compact top bar + accessible menu drawer + inline `ThemeToggle` & primary action | `2-col` habit cards, `2-col` KPI grid, stacked insights cards below main stage | Centered modals with comfortable `24px` gutter |
| **Mobile** | `375px` | Sticky `56px` header (`Brand / Back` + `ThemeToggle` + `Menu / Primary CTA` icon) + full-height slide-over nav drawer | `1-col` stacked cards (`16px` horizontal padding), heatmap horizontal scroll inside card, stacked admin user cards | **Bottom-sheet drawer modals** (`rounded-t-2xl`), **all touch targets `>= 44px × 44px`** |
| **Narrow Mobile** | `320px` | Streamlined `52px` header (`12px` horizontal padding, compact icon buttons with `44px` hit areas, drawer for secondary links) | `1-col` KPIs and cards (never forced `2-col` KPI squeezes at `320px`), `16px` input font size, `overflow-x: clip` preventing horizontal page scroll | Bottom-sheet modals (`100vw`, `16px` padding), vertically stacked modal action buttons |

---

## 8. Shared Implementation Constraints

1. **Preserve Existing Business Logic & APIs:** All redesign specifications work strictly within existing React state, `AuthContext` (`/auth/login`, `/auth/signup`, `/auth/me`, `/auth/google`), `ThemeContext`, `/habits`, `/admin/*` endpoints, and `exportUtils.ts` contracts.
2. **XP & Level Formula Alignment Note:** The codebase currently contains two different level-denominator behaviors (`server/models/User.js` uses `Math.floor(totalXP / 100) + 1`, `Dashboard.tsx` calculates `xpForLevel(lvl) = lvl * 100`, and `useXPSystem.ts` uses `XP_PER_LEVEL = 500`). UI specifications display `user.level` and `user.totalXP` faithfully and highlight this discrepancy as an implementation alignment item when backend/business logic updates are permitted.
3. **Broken `/forgot-password` Route Note:** `Login.tsx` currently renders a link to `/forgot-password` which is unhandled in `src/App.tsx`. Auth UI documentation notes this constraint explicitly without modifying routing during this phase.
4. **Shared Habit Icon Resolver Required:** During future implementation, extract the `iconMap` currently locked inside `Dashboard.tsx` and `CreateHabitModal.tsx` into a shared utility (`src/utils/habitIcons.ts`) so `HabitDetail.tsx` renders real Lucide icons instead of hardcoded `💪` emojis.
5. **No New Animation Dependencies:** Use `framer-motion` (`^12.24.8`) and `lucide-react` (`^0.294.0`) exclusively.

---

## 9. Unified Brand Logo & Shell Polish (Phase 8 Updates)

- **Shared Brand Component:** `src/components/brand/HabitFlowLogo.tsx` renders the **Convergent Keystone H** vector mark and `HabitFlow` Playfair Display editorial wordmark across the Landing capsule (`LandingNav`), Auth home pill (`AuthLayout`), and authenticated `AppShell` sidebar (`Workspace` tagline) and mobile topbar.
- **Asset Deliverables (`src/assets/brand/` + `public/favicon.svg`):** Dedicated SVG variants (`symbol`, `symbol-mono`, `logo-light`, `logo-dark`, `logo-mono`, `app-icon`, `favicon`) replacing legacy flame icons.
- **Mascot Separation:** **The HabitFlow Companion** (`src/components/mascot/HabitFlowMascot.tsx`) operates exclusively in the Login/Signup companion pane as a reactive onboarding buddy (10 real UI expression states) while `<HabitFlowLogo />` anchors navigation and browser tab identity.
- **Vertical Rhythm & Density Discipline:** Inner containers avoid duplicate stacked headings, redundant capability strips, and dead padding—ensuring first-viewport accessibility on `Dashboard`, `Auth`, and `Landing` across `1440px` through `320px`.

