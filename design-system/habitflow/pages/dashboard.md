# Dashboard Page Design Specification (`pages/dashboard.md`)

> **INHERITS:** [`MASTER.md`](../MASTER.md) and [`APP_DESIGN_SYSTEM.md`](../APP_DESIGN_SYSTEM.md).  
> **Route:** `/dashboard` (Protected)  
> **Source Files Covered:** `src/pages/Dashboard.tsx`, `src/components/CreateHabitModal.tsx`, `src/components/ThemeToggle.tsx`  
> **Status:** Design Specification Only  
> **Updated:** 2026-12-10  

---

## 1. Visual Direction & Role

The Dashboard is HabitFlow's **daily command workspace**—an intentional, calm, high-clarity productivity cockpit. It pairs an understated editorial greeting (`Playfair Display`) with tightly structured, scannable habit cards, real-time streak & XP telemetry (`JetBrains Mono`), and rapid habit creation.

Unlike the public landing page, the Dashboard prioritizes **daily repeatability and zero-friction scanning** over large promotional whitespace.

---

## 2. Layout Hierarchy & Visual Composition

### Desktop Shell (`1280px` – `1440px`): Persistent Sidebar + Editorial Main Canvas

1. **Left Profile & Navigation Rail (`268px` fixed width, sticky `height: 100vh`):**
   - Deep forest anchor (`--hf-bg-sidebar`) providing calm visual grounding against the bright/soft-green Light canvas or midnight Dark canvas.
   - **Profile Identity Header:** User monogram emblem (`48px` rounded-2xl emerald-forest badge), username (`Inter` `16px` `600`), subtle `Level [N] · Habit Builder` subtitle (`JetBrains Mono` `12px`).
   - **Telemetry Duo:** Side-by-side compact glass tiles (`Total Streak` with Lucide `Flame`, `Completions` with Lucide `Target`).
   - **XP & Level Card:** `Level [N]` header + `[totalXP] XP` pill (`JetBrains Mono`), `6px` emerald progress track (`role="progressbar"`), and clear progress caption (`useXPSystem` / `user` level progression).
   - **Recent Badges Preview:** Up to 3 recent badges rendered with Lucide vector icons (replacing emoji strings), plus `View all →` button to `/achievements`.
   - **Bottom Workspace Navigation:** Anchored footer actions for `Admin Panel` (shown only when `user.role === 'admin'`), `Achievements` (`/achievements`), and `Sign out` (replacing muted danger tint with crisp readable `--hf-danger-fg` hover).

2. **Main Productivity Canvas (`flex: 1`, `max-width: 1280px`, tight `24px 36px 44px` desktop spacing):**
   - **Greeting Header (`.hf-dash-hero`):**
     - Left: Date badge (`Today · EEEE, MMM d`), editorial greeting `Good {morning|afternoon|evening}, username.` (`Playfair Display`, italic emerald accent), and concise 1-line guidance (`Select any routine card to log check-ins and track trends.` — avoiding duplicating KPI numbers).
     - Right: Primary `New Habit` pill button (`--hf-cta-bg` / `--hf-cta-text`, `Plus` icon).
   - **Summary Strip (`DashboardStats` — 4 Metrics across 1 row on `>= 1024px`, compact `14px 16px` tiles):**
     - `Active Streaks` (featured tile with active habit count) · `Total Completions` · `Level & XP` (with `ProgressBar`) · `Earned Badges`
   - **Habits Collection (`HabitCard` & `AddHabitCard`):**
     - Responsive grid (`3 cols` `>= 1280px` -> `2 cols` `>= 768px` -> `1 col` mobile), compact `16px 18px` cards, crisp subtle corner `ArrowUpRight` hover cue (eliminating repetitive `"Open & track"` text across every card).
   - **Achievements Spotlight (`AchievementSpotlight`):**
     - Secondary Botanical-Mineral shelf (`padding: 14px` tiles) shown cleanly when `user.badges.length > 0`, linking to `/achievements`.

---

## 3. Component Usage & Habit Card Redesign

### Habit Card Anatomy (`role="button"` navigating to `/habit/:habitId`)

- **Top Row:**
  - Left: `42px × 42px` rounded-xl icon well (`--hf-radius-md`) rendering the habit's Lucide icon (`iconMap[habit.icon]`). Uses habit's chosen botanical gradient or cohesive emerald-tinted frame so cards never clash aggressively with the page canvas.
  - Right: `Streak Pill` (`Flame` `13px` + `{currentStreak}d` in `JetBrains Mono`, shown cleanly when `currentStreak > 0`, or subtle `0d` muted indicator) + **Delete Habit Icon Button** (`Trash2` `15px`, `min-width: 36px; min-height: 36px` with `44px` touch target on mobile; visible at `opacity: 0.65` on touch devices instead of `opacity-0 group-hover:opacity-100` so mobile users can discover and tap Delete!).
- **Body:**
  - Habit Name (`Inter` `16px` `600`, `--hf-text-primary`, 1-line clamp or clean wrap).
  - Description (`Inter` `13px`, `--hf-text-muted`, 2-line clamp `-webkit-line-clamp: 2`).
- **Meta Pills Row (New Information Clarity):**
  - Compact `JetBrains Mono` `11px` metadata tags displaying `goalType` (`Daily` / `Weekly`) and `difficultyLevel` (`Easy · +5 XP` / `Medium · +10 XP` / `Hard · +20 XP`) directly from the `Habit` model.
- **Footer Telemetry:**
  - `1px` subtle top divider (`--hf-border-subtle`) with two aligned columns: `Best streak` (`{longestStreak}d`) and `Completions` (`{totalCompletions}`) in `JetBrains Mono`.

### Create Habit Modal (`src/components/CreateHabitModal.tsx`)

- **Container:** Centered `560px` modal on desktop (`>= 640px`), morphing cleanly into a **bottom-sheet drawer** on mobile (`< 640px`, `max-height: 92svh`, sticky header & footer).
- **Mode Switcher (`role="tablist"`):** `Quick Templates` (Lucide `Zap`) and `Custom Habit` (Lucide `Sparkles`) — removing raw emoji icons.
- **Botanical Color & Template System:** Replace legacy rainbow/pink/purple template gradients with 8 curated HabitFlow-harmonious options (Emerald, Forest, Deep Sage, Teal-Jade, Midnight Slate, Charcoal, Warm Amber, Soft Mint-Teal) while preserving backwards-compatible gradient string storage for existing `Habit.color` entries.
- **Inputs & Selectors:**
  - `Habit Name` and `Description` use clear stacked labels or non-colliding floating labels (`16px` input font size on mobile).
  - `Goal Type` pills (`Daily` with `Calendar`, `Weekly` with `BarChart2` — zero emojis).
  - `Difficulty` pills (`Easy +5 XP`, `Medium +10 XP`, `Hard +20 XP` with emerald → amber visual bars).
  - `Set Daily Reminder` accessible checkbox + time input.
- **Keyboard & Dialog Safety:** Close on `Escape`, trap Tab focus inside dialog, restore focus to `New Habit` trigger on close.

---

## 4. Interactions, States & Feedback

- **Delete Confirmation:** Clicking the trash icon triggers a themed **Confirmation Dialog** (`Delete "[habit.name]"? All daily logs and XP earned from this habit will be permanently removed.`) instead of `window.confirm()`.
- **Error Notifications:** API failures surface via an accessible Toast banner (`role="alert"`) instead of `window.alert()`.
- **Loading State:** Display **3–6 skeleton habit cards** + **4 skeleton stat tiles** matching the exact grid geometry (`aria-busy="true"`), replacing the bare single centered spinner.
- **Empty State (0 habits):** Centered editorial empty frame inside the Habits grid area: `48px` emerald icon well (`Target`), `Playfair Display` heading (`Start your first daily rhythm.`), concise 1-sentence prompt, and prominent `Create First Habit` CTA.
- **Badges Empty State:** When `user.badges.length === 0`, omit the spotlight section cleanly (preserving existing conditional logic) and surface progress naturally via the sidebar XP card.

---

## 5. Responsive Behavior (`1440px` → `320px`)

Fixes the critical gap where `.db-sidebar` currently vanishes (`display: none`) below `1024px`:

| Breakpoint | Shell & Navigation | Grid & Card Behavior | Modal & Touch Rules |
|------------|-------------------|----------------------|---------------------|
| **`1440px` / `1280px`** | Sticky `268px` left sidebar + `1120px` main canvas | `4-col` summary strip; `3-col` habit grid | Centered `560px` Create Habit modal |
| **`1024px` (Tablet Landscape)** | Compact top bar (`Menu` drawer trigger + `Brand` + `ThemeToggle` + `New Habit`) **OR** collapsible `240px` drawer exposing Profile, XP bar, Badges, Achievements, Admin & Sign Out | `4-col` summary strip (or `2×2`); `2-col` habit grid | Centered modal (`max-w-[540px]`) |
| **`768px` (Tablet Portrait)** | Sticky compact top bar (`Menu` button opens full Profile + Nav slide-over drawer) + inline **Compact Level/XP Summary Pill** in header | `2×2` summary strip; `2-col` habit grid; `3-col` recent badges wrap | Centered modal (`max-w-[92vw]`) |
| **`375px` (Mobile)** | Sticky `56px` header (`Menu` button opening Profile/Nav drawer, compact `Brand`, `ThemeToggle`, `+` / `New Habit` button) + compact **Profile & Level Strip** right below top greeting | `2×2` summary strip; `1-col` stacked habit cards; horizontal scrollable or 2-col badge pills | **Bottom-sheet drawer** for Create Habit & Delete Confirm; Delete icon visible without hover; `>= 44px` touch targets |
| **`320px` (Narrow Mobile)** | Compact `52px` header (`Menu`, `ThemeToggle`, icon+text `+ Habit`) | **`1-col` stacked summary cards** (or ultra-compact `2×2` with `14px` mono values and `10px` padding—no clipped text); `1-col` habit cards | Full-width bottom sheet (`padding: 16px`), stacked modal footer buttons (`Cancel` below `Create Habit`) |

---

## 6. Light & Dark Theme Treatment

- **Dark Theme:** Midnight (`#0F172A`) canvas with soft upper-right emerald glow; `#1E293B` habit cards with `rgba(209, 250, 229, 0.10)` borders hovering to `#10B981` subtle glow; `#052E16` → `#0F172A` forest sidebar; `#10B981` CTA buttons with `#052E16` text.
- **Light Theme:** Warm White → Soft Green (`#F0FDF4`) layered canvas with soft Mint (`#D1FAE5`) top-right atmospheric bloom; `#FFFFFF` habit cards with forest-tinted shadows (`rgba(5, 46, 22, 0.08)`) and crisp `rgba(4, 120, 87, 0.14)` borders; Deep Forest (`#052E16` → `#047857`) sidebar anchor; `#047857` CTA buttons with `#FFFFFF` text; `#052E16` primary ink and `#1F2937` secondary text.

