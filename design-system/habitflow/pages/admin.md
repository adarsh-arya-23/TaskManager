# Admin Dashboard Page Design Specification (`pages/admin.md`)

> **INHERITS:** [`MASTER.md`](../MASTER.md) and [`APP_DESIGN_SYSTEM.md`](../APP_DESIGN_SYSTEM.md).  
> **Route:** `/admin` (Protected, `user.role === 'admin'`)  
> **Source Files Covered:** `src/pages/AdminDashboard.tsx`, `src/utils/exportUtils.ts`, `src/components/ThemeToggle.tsx`  
> **Status:** Design Specification Only  
> **Updated:** 2026-12-10  

---

## 1. Visual Direction & Role

The Admin Dashboard is HabitFlow's **operations and platform oversight console**. It must prioritize **fast visual scanning, dense tabular readability, unambiguous status semantics, and frictionless user management** over decorative flashiness.

**Key Design Fixes from Audit:**
1. **Eliminate Neon Rainbow Clutter:** Replace the current blue/cyan, purple/pink, amber/red, and orange-red KPI gradients, rainbow category bars, and purple/blue action icons with HabitFlow's cohesive **Midnight / Deep Forest / Emerald / Teal-Jade / Charcoal** operations palette (preserving Crimson `#DC2626`/`#FCA5A5` strictly for destructive delete & error states, and restrained Warm Amber `#F59E0B`/`#B45309` for rank/XP highlights).
2. **Deduplicate Search Inputs:** Remove the redundant second search bar—keep **one** clear Search & Role Filter bar directly inside the User Management header (or topbar search scoped clearly), preventing two identical `searchTerm` inputs on the same screen.
3. **Fix Non-Functional UI & Native Dialogs:** Replace the dead `adm-notif` Bell button (or wire it to a clear System Status/Recent Activity popover), replace `window.confirm` / `window.alert` with accessible Delete Confirmation & Toast feedback, fix the missing `key` on pagination fragments (`line 570`), and remove emoji icons (`📋`, `✅`, `🗂️`, `🆕`) in Platform Summary.
4. **Raise Legibility Floor:** Replace `9px`–`10px` micro-labels (`0.5625rem` / `0.625rem`) with minimum `11px` (`0.6875rem`) `JetBrains Mono` / `Inter` typography.

---

## 2. Layout Hierarchy & Visual Composition

### Wide Operations Shell (`max-width: 1400px`)

1. **Sticky Operations Topbar (`height: 56px`, `--hf-bg-surface` blurred glass):**
   - **Left:** `Back to Dashboard` button (`/dashboard`, `ArrowLeft`), unified emerald/forest `Shield` Admin badge (replacing `#ef4444 → #f97316` red-orange icon), `Admin Console` title + `Platform Management` subtitle (`11px`).
   - **Right:** `Refresh` icon button (`RefreshCw`, `aria-label="Refresh platform data"`, `title="Refresh"`), optional functional `System Activity` status popover trigger (replacing dead Bell dot), Admin identity chip (`Crown` + `[username]`), and inline `ThemeToggle`.

2. **Page Header Row:**
   - `Playfair Display` `<h1>` (`Admin Dashboard`, `--hf-text-display`) + subtitle (`Platform insights & user management`) on left; `Last updated · HH:MM` timestamp (`JetBrains Mono` `12px`) on right.

3. **4-KPI Summary Strip (`4 cols` `>= 1280px`, `2×2` `375px–1024px`, `1-col` `320px`):**
   - **Total Users:** Emerald primary icon well (`Users`), `{stats.totalUsers}`, `+{stats.newUsers} this week` delta pill (`--hf-success-*`), active ratio progress bar.
   - **Active Habits:** Forest/Teal icon well (`Activity`), `{stats.totalHabits}`, `"across all users"` caption.
   - **Completion Rate:** Emerald icon well (`TrendingUp`), `{stats.completionRate}%`, `{completedLogs} / {totalLogs} logs` (`JetBrains Mono`), rate bar.
   - **Active Users (7d):** Teal-Jade icon well (`UserCheck`), `{stats.activeUsers}`, `"last 7 days"` caption, active percentage bar.

4. **Asymmetric 2-Column Management Workspace (`1fr` Left Main + `340px` Right Rail at `>= 1280px`, single-column below):**

   - **Left Column (`space-y: 24px`):**
     1. **User Management Card (Primary Focus):**
        - **Header:** `Users` icon + `User Management` (`Inter` `16px` `600`) + `{filteredUsers.length}` count badge on left; **single** Search input (`Search username or email…`, clear `X` button, `40px` height) on right.
        - **Desktop/Tablet Table (`>= 640px`):**
          - Sticky `--hf-bg-muted` header row (`User`, `Email` `>= md`, `Role`, `Level / XP` `>= sm`, `Joined` `>= lg`, `Actions`).
          - Compact `52px` rows with subtle `--hf-bg-tint` hover.
          - Cohesive emerald/forest user avatars (replacing purple/blue gradient circles).
          - **Role Pills:** `Admin` (Deep Forest/Emerald badge with `Crown` icon) vs `User` (Neutral Slate/Teal badge with `UserIcon` icon) — high contrast in both themes.
          - **Level / XP (`JetBrains Mono` `tabular-nums`):** `Lv.{level}` emerald pill + `{totalXP} XP`.
          - **Row Actions (`36px` crisp buttons):** `Edit` (`Edit2`, `--hf-accent`), `PDF` (`FileType`, `--hf-info-fg`), `CSV` (`Download`, `--hf-success-fg`), `Delete` (`Trash2`, `--hf-danger-fg`). Disables export controls gracefully while `isExporting !== null`.
        - **Mobile Card Stack (`< 640px` — `375px` & `320px`):**
          - Replaces cramped table rows with clean **Stacked User Cards** showing Avatar + Username + Role Pill + Email + `Lv.{level} · {totalXP} XP` + Joined date + full-width `44px`-tall `Edit | PDF | CSV | Delete` action bar—guaranteeing zero horizontal table overflow or crushed cells on phones!
        - **Pagination Bar:** `Showing X–Y of N users` (`JetBrains Mono`) + accessible `Previous`, numbered pages (with cleanly keyed ellipsis spans), and `Next` controls (`40px` minimum touch targets on mobile).

     2. **Habits by Category Card:**
        - Horizontal progress bar breakdown using a cohesive **botanical emerald-to-teal step scale** (`#10B981`, `#059669`, `#0D9488`, `#34D399`, `#047857`, `#14B8A6`) instead of rainbow pink/purple/red bars, with `JetBrains Mono` counts right-aligned.

   - **Right Rail (`340px` at `>= 1280px`, `2-col` or stacked below on `< 1280px`):**
     1. **Platform Summary Card:** 4 crisp metric rows (`Total Log Entries`, `Completed Logs`, `Habit Categories`, `Users This Week`) using `lucide-react` icons (`ClipboardList`, `CheckCircle2`, `FolderKanban`, `UserPlus` — zero emojis) and `JetBrains Mono` values.
     2. **System Health Card:** 5 status rows (`API Server`, `MongoDB`, `Server Load`, `Auth Service`, `Error Rate`) with cohesive botanical icons (`#10B981` / `#047857` / `#0D9488`) and semantic pills (`Online` `--hf-success-*`, `Healthy` `--hf-info-*`, `Error` `--hf-danger-*`).
     3. **Top Users by XP Leaderboard:** Top 5 users ranked `#1`–`#5` with `JetBrains Mono` XP figures and clean emerald progression bars (restrained `#F59E0B`/`#B45309` highlight reserved strictly for `#1` crown accent if desired).

---

## 3. Modals & Destructive Safeguards

- **Edit User Modal (`EditUserModal`):**
  - Centered `440px` elevated card on desktop; bottom sheet `< 640px`.
  - Clean labeled inputs (`Username`, `Email Address`, `Level` + `Total XP` `2-col` grid, `Role` `<select>`), `40px` height (`16px` font on mobile), `Escape` close + focus trap.
- **Delete User Confirmation Dialog (Replacing `window.confirm`):**
  - `420px` confirmation modal displaying the target username/email, warning that user habits and logs will be permanently deleted, with `Cancel` (focused by default for safety) and `Delete User` (`--hf-danger-bg` / `--hf-danger-fg`).

---

## 4. Responsive Behavior (`1440px` → `320px`)

| Breakpoint | Topbar | KPI Grid | Main Workspace & Table |
|------------|--------|----------|------------------------|
| **`1440px` / `1280px`** | Full topbar (`Back`, Title, Refresh, Profile chip, `ThemeToggle`) | `4 columns` | `1fr + 340px` split; full 6-column table |
| **`1024px`** | Compact topbar (short `Dashboard` label, icons, `ThemeToggle`) | `2×2` | Single-column main (`User Management` full width -> `Category Chart` + `Summary / Health / Top XP` in a `2-col` grid below) |
| **`768px`** | Sticky compact topbar | `2×2` | `User Management` table (`User`, `Role`, `Level/XP`, `Actions`; `Email` & `Joined` gracefully hidden via `md`/`lg` or expandable row) + stacked analytics cards |
| **`375px`** | `56px` compact topbar (`Back` icon, `Admin`, `Refresh`, `ThemeToggle`); profile name moves to page header | `2×2` with crisp `14px` padding | **Mobile User Cards** replace `<table>`; Category & Right-rail cards stack `1-col` |
| **`320px`** | `52px` topbar (`Back` icon, `Admin`, `Refresh`, `ThemeToggle`) | **`1-column` KPI stack** (preventing squeezed 2-col text clipping at `320px`) | **Mobile User Cards** (`2×2` or `4-icon` `44px` action bar); full-width stacked modals & drawers |

---

## 5. Loading, Empty & Error States

- **Loading (`pageLoading`):** Full structured skeleton matching topbar + 4 KPI skeletons + table row skeletons (`aria-busy="true"`), replacing the bare red-orange pulse icon.
- **Empty Filtered Users:** Centered inline table/card message with `SearchX` icon, `"No users match '[searchTerm]'"`, and `"Clear search"` button.
- **Empty Categories:** Subtle `"No habit categories recorded yet."` caption inside card.
- **API Errors:** Dismissible error Toast banner (`role="alert"`) on fetch/update/export/delete failure instead of `window.alert()`.

---

## 6. Light & Dark Theme Treatment

- **Dark Theme:** Deep midnight (`#0F172A`) → forest (`#052E16`) operational ground; `#1E293B` cards with `rgba(209, 250, 229, 0.10)` borders; crisp `#F8FAFC` headings; subtle `--hf-bg-tint` row hover.
- **Light Theme:** Crisp `#F0FDF4` / `#FFFFFF` layered console with forest-tinted shadows (`rgba(5, 46, 22, 0.08)`), `#FFFFFF` cards, `#F0FDF4` table headers and nested health rows, `#052E16` headings, `#1F2937` table text, and `#047857` action highlights—maintaining calm clarity under bright office lighting.

