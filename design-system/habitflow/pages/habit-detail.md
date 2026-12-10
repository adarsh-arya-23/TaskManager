# Habit Detail Page Design Specification (`pages/habit-detail.md`)

> **INHERITS:** [`MASTER.md`](../MASTER.md) and [`APP_DESIGN_SYSTEM.md`](../APP_DESIGN_SYSTEM.md).  
> **Route:** `/habit/:habitId` (Protected)  
> **Source Files Covered:** `src/pages/HabitDetail.tsx`, `src/hooks/useHabitStats.ts`, `src/hooks/useStreakCalculator.ts`, `src/hooks/useXPSystem.ts`, `src/utils/exportUtils.ts`  
> **Status:** Design Specification Only  
> **Updated:** 2026-12-10  

---

## 1. Visual Direction & Role

The Habit Detail page is a **focused analytical monograph for a single habit**. Unlike the multi-habit overview on Dashboard, this view gives breathing room to daily calendar check-ins, personal notes, the 12-week activity heatmap, 30-day trend curve, and export actions.

**Critical Structural Fix:** Remove the current `height: 100vh; overflow: hidden` lock on `.hd-root`, which clips or double-scrolls panels on smaller screens and browser zoom levels. Use natural document/canvas flow with sticky side rails on wide viewports.

---

## 2. Layout Hierarchy & Visual Composition

### Wide Desktop (`1440px`): 3-Column Focused Workspace

1. **Left Habit Rail (`256px` sticky column):**
   - **Habit Identity Card:** Renders the habit's actual icon via the shared Lucide icon resolver (fixing the current hardcoded `💪` emoji bug!) inside a `44px` rounded-xl emerald/habit-colored emblem + `habit.name` + `habit.category`.
   - **4 Core Stat Tiles:** Stacked compact telemetry cards (`Completion Rate %`, `Current Streak`, `Best Streak`, `Total Completions`) rendered in `JetBrains Mono` (`tabular-nums`) using green, amber-streak, teal-jade, and slate accents.
   - **Quick Export Module:** `PDF Report`, `CSV History`, and `Share Report` action buttons styled cohesively in emerald/teal/crimson semantic icon colors (`#10B981` / `#047857` / `#0D9488`, updating PDF report headers from legacy purple `(138, 85, 247)` to HabitFlow forest green during implementation). Includes inline toast/status confirmation without emojis.
   - **Back Navigation:** Prominent `Back to Dashboard` button (`/dashboard`, `ArrowLeft` icon).

2. **Center Primary Analytics Stage (`minmax(0, 1fr)`, `gap: 20px`):**
   - **Editorial Topbar:**
     - Left: Habit emblem + `Playfair Display` `<h1>` (`--hf-text-display`) + description subtitle.
     - Right: **Always-visible** metadata badges (`Difficulty` `Easy/Medium/Hard`, `Goal Type` `Daily/Weekly` with `Calendar`/`BarChart2` icons, and `Reminder` time with `Bell` icon—fixing the bug where all pills vanished below `640px`) + `ThemeToggle`.
   - **Primary Analytics Grid (`1.05fr / 1fr` on `>= 1024px`, stacked `1-col` below):**
     - **Left Pane — Interactive Activity Calendar:**
       - Month navigator (`ChevronLeft` / `ChevronRight` with `40px` hit targets + `MMM yyyy` in `JetBrains Mono`).
       - `7-column` grid (`Su`–`Sa`) where every past/today day cell (`min-height: 44px` desktop, `38px` mobile) is clearly clickable to toggle status or add a daily note.
       - Distinct visual states: **Completed** (solid emerald/forest fill + crisp contrast check/text), **Missed** (soft crimson-tinted border & dot), **Today** (2px luminous emerald ring), **Future** (muted disabled state), and **Note Dot** (crisp `5px` top-right dot in emerald/mint).
       - Interactive legend (`Completed`, `Missed`, `Today`, `Note`).
     - **Right Pane — Activity Heatmap + 30-Day Trend Stack:**
       - **12-Week Activity Heatmap:** `Su–Sa × 12 weeks` matrix (`--hf-radius-xs` `4px` cells, `--hf-heat-0..4` + semantic missed state), wrapped in an inner `overflow-x-auto` container with subtle edge fade hint on narrow screens so cells never shrink below `12px × 12px`.
       - **30-Day Trend Line:** Recharts `ResponsiveContainer` (`min-height: 180px`, generous breathing room) with line stroke `--hf-accent` (`#10B981` dark / `#047857` light), crisp `CartesianGrid` (`--hf-border-subtle`), themed tooltip (`--hf-bg-elevated`), and clean Y-axis ticks (`Done` / `Missed`).

3. **Right Insights & Metadata Rail (`288px` sticky column at `>= 1440px`, smoothly integrated below at `<= 1280px`):**
   - **Overview Matrix (`2×3` mini telemetry grid):** `Rate`, `Streak`, `Best`, `Total`, `Missed`, `XP/day` in `JetBrains Mono` (`tabular-nums`), eliminating off-brand `#8b5cf6` purple and `#0ea5e9` bright blue.
   - **Completion SVG Progress Ring:** `72px` circular progress indicator (`--hf-accent` fill over `--hf-border-subtle` track) with `Done / Missed / Total` breakdown.
   - **Habit Metadata List:** Clean key-value rows (`Goal`, `Difficulty`, `XP earned`, `Started`, `Reminder`).
   - **Contextual Insights Card:** Conditional guidance rules rendered with `lucide-react` icons (`Flame`, `TrendingUp`, `Bell`, `Zap`, `Target`, `ClipboardList` — replacing `🔥`, `📈`, `💡`, `⚡`, `🎯`, `📋` emojis!) and semantic left-border tints (`--hf-success-*`, `--hf-warning-*`, `--hf-danger-*`).

---

## 3. Day Log & Note Modal Specification

Triggered by clicking any non-future calendar or heatmap day cell:
- **Desktop (`>= 640px`):** Centered `440px` elevated modal (`--hf-bg-elevated`, `--hf-radius-xl`).
- **Mobile (`< 640px`):** Full-width slide-up bottom sheet (`border-radius: 20px 20px 0 0`).
- **Controls:**
  - Formatted date header (`Playfair Display` `20px`) + helper text.
  - Binary status toggle buttons (`Completed` with emerald active state vs. `Missed` with crimson active state, `48px` height).
  - Optional `Note` `<textarea>` (`rows={3}`, `16px` font on mobile) + explicit `Cancel` and `Save` / direct action states (keyboard `Escape` closes and restores focus to the clicked calendar cell).

---

## 4. Responsive Adaptation (`1440px` → `320px`)

Fixes the current loss of sidebar, right panel, and header pills below `1024px`:

| Breakpoint | Layout Transformation | Hidden Elements Policy |
|------------|----------------------|------------------------|
| **`1440px`** | 3-column layout (`256px` Left Rail + `1fr` Main Analytics + `288px` Right Insights Rail) | All features visible simultaneously |
| **`1280px`** | 2-column primary (`248px` Left Rail + `1fr` Main Analytics), with Right Insights Rail becoming a **3-card horizontal row** directly beneath the Calendar/Heatmap stage | Nothing hidden; zero cramped right-column squeeze |
| **`1024px` (Tablet Landscape)** | Persistent **Compact Top Navigation Bar** (`Back to Dashboard` + Habit Title + Export Dropdown/Buttons + `ThemeToggle`) + **4-stat horizontal bar** + 2-column `Calendar | Heatmap + Trend` + 3-card Insights row below | **All Export actions, Stats, Ring, Details & Insights remain accessible** |
| **`768px` (Tablet Portrait)** | Top Navigation Bar + wrapping metadata pills + `2×2` stat grid + stacked `Activity Calendar` (full width, generous `48px` day cells) above `Heatmap` + `30-Day Trend` + stacked `Completion / Details / Insights` cards | Zero `display: none` feature loss |
| **`375px` & `320px` (Mobile)** | Sticky `56px` mobile sub-header (`Back` icon + truncated Habit Title + `Export` menu button + `ThemeToggle`), followed by visible wrap-able `Difficulty / Goal / Reminder` pills, `2×2` stat grid (`1-col` or compact `2×2` at `320px`), `Activity Calendar` (`38px` day cells), horizontally scrollable `12-Week Heatmap` inside card (`min-width: 300px` inner matrix), `30-Day Trend` chart (`height: 170px`), and collapsed/stacked `Insights & Export` cards | **No horizontal page scroll**; **no hidden controls** |

---

## 5. Loading, Empty & Error States

- **Loading State:** Structured skeleton layout mirroring the topbar, 4 stat cards, calendar grid placeholder, and trend frame (`aria-busy="true"`).
- **Not Found / Error State:** Centered editorial error card (`48px` icon well with `AlertCircle`, `Playfair Display` heading `"Habit not found"`, concise explanation, and `Back to Dashboard` primary CTA).
- **No Log Data State (Trend & Insights):** Calm bordered empty container inside the Trend card (`TrendingUp` icon + `"No activity logged yet. Select any day on the calendar to record your first completion."`) with direct click-to-log hint.

---

## 6. Light & Dark Theme Treatment

- **Dark Theme:** Midnight (`#0F172A`) background with `#1E293B` elevated analytics cards (`1px solid rgba(209, 250, 229, 0.10)`), glowing emerald completed calendar days (`rgba(16, 185, 129, 0.22)` fill with `#10B981` border and `#F0FDF4` ink), `#10B981` Recharts trend line.
- **Light Theme:** Soft botanical `#F0FDF4` → `#FFFFFF` layered canvas, crisp `#FFFFFF` analytics cards with forest-tinted shadows (`rgba(5, 46, 22, 0.08)`), `#D1FAE5` / `#047857` high-contrast completed calendar cells (`#065F46` ink on `#D1FAE5` or `#FFFFFF` ink on `#047857`), `#047857` Recharts trend line, and visible emerald heatmap progression (`#A7F3D0` → `#047857`).

