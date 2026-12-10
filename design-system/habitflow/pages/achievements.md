# Achievements Page Design Specification (`pages/achievements.md`)

> **INHERITS:** [`MASTER.md`](../MASTER.md) and [`APP_DESIGN_SYSTEM.md`](../APP_DESIGN_SYSTEM.md).  
> **Route:** `/achievements` (Protected)  
> **Source Files Covered:** `src/pages/Achievements.tsx`, `src/types/index.ts`, `src/components/ThemeToggle.tsx`  
> **Status:** Design Specification Only  
> **Updated:** 2026-12-10  

---

## 1. Visual Direction & Role

The Achievements page is HabitFlow's **editorial milestone gallery**. Rather than looking like a disconnected sticker sheet with clashing rainbow gradients and emojis, every badge, rarity tier, progress ring, and milestone readout must belong to one cohesive **botanical-mineral gamification system** anchored in emerald, forest, teal-jade, mint, and obsidian/slate tones.

**Critical Structural Fixes:**
1. Remove `.ach-root { height: 100vh; overflow: hidden }` so the page scrolls naturally across all viewport heights and zoom settings.
2. Replace all 12 emoji badge icons (`🌱`, `⭐`, `🔥`, etc.) and celebratory emojis (`🎉`, `🏆`) with consistent `lucide-react` vector icons.
3. Replace off-brand gold/purple/pink/blue card gradients and inline `onMouseEnter`/`onMouseLeave` shadow mutations with unified CSS semantic tokens.
4. Eliminate sub-11px text (`0.5rem` `8px` inside `ProgressRing`) by establishing an `11px` (`0.6875rem`) legibility floor.

---

## 2. Layout Hierarchy & Visual Composition

### Single-Flow Editorial Gallery (`max-width: 1280px`)

1. **Responsive Sticky Topbar (`height: auto; min-height: 56px`):**
   - **Desktop (`>= 1024px`):** Single balanced row containing:
     - Left: `Dashboard` back button (`/dashboard`, `ArrowLeft`), unified HabitFlow emerald trophy emblem (replacing `#fbbf24 → #f97316` gold-orange icon), `Achievements` title (`Playfair Display` `22px` `600`), and `· [username]` (`JetBrains Mono` `12px`).
     - Right: Compact summary strip (`Unlocked X/12`, `Ach. XP`, `Complete %`) + inline `ThemeToggle`.
   - **Tablet / Mobile (`< 1024px`):** Topbar carries only `Back` + `Achievements` title + `ThemeToggle` cleanly on 1 row (`<= 56px`), while the 3 summary pills move cleanly into the **Progress Overview Hero Banner** directly below—eliminating header crowding at `375px` and `320px`!

2. **Progress Overview Hero Banner (`.ach-overview-card`):**
   - Elevated `--hf-bg-surface` editorial banner (`--hf-radius-xl`, `padding: 24px`, subtle emerald ambient top highlight).
   - **Left:** `84px` SVG `ProgressRing` (`--hf-accent` progress stroke over `--hf-border-subtle` track) displaying `{completionPct}%` (`JetBrains Mono` `18px` `600`) and `DONE` (`11px`).
   - **Center (3-Metric Grid):**
     - `Unlocked`: `{unlocked.length}` of `{ALL_ACHIEVEMENTS.length}` total
     - `Achievement XP`: `{xpFromAchievements} XP` (`--hf-accent` emerald/forest)
     - `Up Next`: Spotlight on the closest locked achievement (or calm `"All milestones unlocked"` state with `Crown` icon)
   - **Right:** Overall milestone progress bar (`144px` wide on desktop, full width on mobile) with `JetBrains Mono` counter.

3. **Unlocked Milestones Section (`.ach-grid`):**
   - Section header with `Award` icon badge, `Unlocked` title (`Inter` `16px` `600`), and count capsule (`JetBrains Mono`).
   - Responsive grid: `4 columns` (`1280px–1440px`) → `3 columns` (`1024px`) → `2 columns` (`768px`) → `1 column` (`320px–375px`), `gap: 16px`.
   - **Empty State (0 unlocked):** Editorial empty banner (`Trophy` `32px` icon inside emerald icon well, `Playfair Display` `"Your first milestone awaits"`, concise subtitle, `"Return to Dashboard"` action).

4. **Botanical Divider (`Still Locked`):**
   - Clean horizontal hairline rule (`--hf-border-subtle`) with centered `JetBrains Mono` uppercase label (`STILL LOCKED`).

5. **Locked Milestones Section (`.ach-grid`):**
   - Same responsive column cadence displaying locked cards with slightly recessed `--hf-bg-muted` background, crisp requirement lockbox (`Lock` `13px` + requirement rule), and progress bar where verified live progress is available.

6. **Closing Momentum Banner (`.ach-footer-card`):**
   - Calm bottom callout (`Flame` icon well, concise encouragement copy, `{locked.length} remaining` pill).

---

## 3. Unified Rarity & Badge Icon System

Preserve all 12 achievements from `ALL_ACHIEVEMENTS`, mapping each to a `lucide-react` icon and a cohesive **Botanical-Mineral Rarity Tier** (eliminating pink/purple/blue/gold primary clashes):

| Rarity Tier | Semantic Token & Visual Signature | Rarity Icon | Matching Achievements |
|-------------|-----------------------------------|-------------|----------------------|
| **Common** | Neutral Slate-Mist tint (`--hf-bg-muted` fill, `1px` subtle slate border, `#94A3B8` dark / `#475569` light text) | `Shield` | *First Step* (`Sprout`/`Leaf`, `+10 XP`), *Perfect Week* (`Star`, `+50 XP`), *Habit Builder* (`Target`, `+80 XP`), *Early Bird* (`Sun`, `+60 XP`), *Night Owl* (`Moon`, `+60 XP`) |
| **Rare** | Botanical Teal-Jade (`--hf-info-bg` tint, `rgba(45, 212, 191, 0.35)` border, `#5EEAD4` dark / `#0F766E` light text) | `Star` | *7-Day Warrior* (`Flame`, `+100 XP`), *Comeback Hero* (`Shield`, `+75 XP`), *XP Grinder* (`Zap`, `+150 XP`) |
| **Epic** | Luminous Emerald (`--hf-bg-tint` fill, `rgba(16, 185, 129, 0.45)` border, `#34D399` dark / `#047857` light text) | `Zap` | *Monthly Master* (`Trophy`, `+300 XP`), *Habit Master* (`Brain`, `+200 XP`) |
| **Legendary** | Deep Forest & Mint Aurora (`linear-gradient` subtle emerald rim border, luminous `#D1FAE5` dark / `#052E16` forest-ink light treatment, `2px` top emerald accent bar) | `Crown` | *Century Champion* (`Award`, `+1000 XP`), *Perfectionist* (`Crown`, `+500 XP`) |

---

## 4. Card Anatomy & Interaction Rules

### Unlocked Achievement Card
- `border-top: 2.5px solid [tier-accent]`, `--hf-bg-surface`, `--hf-radius-lg` (`16px`), `padding: 18px`.
- Top row: `40px` icon well (tier-accented gradient with crisp white/forest Lucide icon) + Rarity pill + `+XP` capsule (`JetBrains Mono`).
- Title (`Inter` `15px` `600`, `--hf-text-primary`, solid readable contrast—removing fragile `bg-clip-text text-transparent` gradient text on Epic/Legendary titles that can lose contrast in Light mode!).
- Description (`Inter` `13px`, `--hf-text-muted`, 2-line rhythm).
- Footer (`1px` subtle divider): `Earned [MMM d, yyyy]` (`JetBrains Mono` `11px`) + `CheckCircle2` (`--hf-accent`).
- Hover (via CSS only, zero inline DOM `style` handlers): subtle `border-color` lift + `--hf-shadow-md`.

### Locked Achievement Card
- `--hf-bg-muted` fill, `opacity: 0.92`, desaturated/muted `40px` icon well, muted `+XP` badge.
- Prominent **Requirement Lockbox**: `Lock` icon + clear unlock requirement (e.g., `"Maintain a 7-day streak"`).
- **Existing Static Progress Constraint:** Currently `ALL_ACHIEVEMENTS` in `src/pages/Achievements.tsx` (`lines 41-47`) hardcodes static `progress` values (`35`, `12`, `60`, `70`, `0`) on 5 locked badges (`Monthly Master`, `Century Champion`, `Habit Master`, `XP Grinder`, `Perfectionist`) instead of computing them from `user`/`habits`. During future implementation, either wire live progress calculations from actual user stats or omit the hardcoded static progress bars so no misleading fake percentages are displayed.

---

## 5. Responsive Behavior (`1440px` → `320px`)

| Breakpoint | Topbar & Overview | Card Grid |
|------------|-------------------|-----------|
| **`1440px` / `1280px`** | Single-row Topbar with 3 `StatMiniCard`s + full horizontal `Progress Overview` banner | `4 columns` |
| **`1024px`** | Compact Topbar (3 mini-cards condensed or integrated into Overview) | `3 columns` |
| **`768px`** | Topbar drops mini-cards (shown clearly in Overview below); Overview stacks `Ring + 3-stat row` above full-width `Overall` bar | `2 columns` |
| **`375px` & `320px`** | Clean `56px` Topbar (`Back` icon/short label + `Achievements` + `ThemeToggle`); Overview stacks `Ring` centered/left beside `Unlocked / XP` stats and full-width `Up Next` row below; zero text `< 11px`; zero horizontal overflow | `1 column` |

---

## 6. Light & Dark Theme Treatment

- **Dark Theme:** Midnight-to-dark-forest background gradient; `#1E293B` unlocked cards with crisp emerald/teal tier rim-glows; `#0F172A` recessed locked cards; `#34D399` emerald highlight figures.
- **Light Theme:** Soft green (`#F0FDF4`) → Mint (`#DCFCE7`) editorial canvas; crisp `#FFFFFF` unlocked cards with dark-forest-tinted elevation (`rgba(5, 46, 22, 0.08)`), subtle emerald header aura on the Overview Banner, `#F0FDF4` locked cards with clear `rgba(4, 120, 87, 0.16)` borders, and `#047857` / `#065F46` high-contrast accents.

