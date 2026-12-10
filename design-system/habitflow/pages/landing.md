# Landing Page Design Specification — HabitFlow

> **INHERITANCE:** This page specification extends and overrides [`design-system/habitflow/MASTER.md`](../MASTER.md) specifically for HabitFlow's public landing page (`/`).  
> Every rule in `MASTER.md` (scoped `.lp-root` tokens, green-centered brand palette, `Playfair Display` + `Inter` + `JetBrains Mono` typography, organic radii, dual-theme parity, and Framer Motion 12 boundaries) applies unless refined here.

---

**Page:** Public Landing Page (`/`)  
**Role:** Cinematic Product Trailer & Account-Creation Conversion Experience  
**Stack:** React 18 · Vite · TypeScript · Tailwind CSS 3 · Framer Motion 12 (`^12.24.8`)  
**Scope Selector:** `.lp-root` (strictly isolated from existing application CSS and routes)  
**Primary Conversion Target:** `/signup` (**Create Account**)  
**Secondary Returning-User Path:** `/login` (**Sign In**)  
**Updated:** 2026-12-10  

---

## 1. Overall Art Direction

The landing page must feel like a **cinematic product trailer**—not a generic SaaS feature matrix, not a static dashboard clone, and not a product manual. Every visual decision exists to make daily consistency feel tactile, serene, and immediately desirable.

### Core Art Direction Principles

- **Asymmetric Editorial Staging:** Pair wide, authoritative `Playfair Display` headlines with offset, multi-layered product preview frames (`7/5` and `5/7` column splits) rather than repetitive centered headers over three equal cards.
- **Controlled Typographic Tension:** Contrast upright `Playfair Display` (`600`/`700`) with selective *italic* emphasis (`500i`) on pivotal emotional words, grounded by clean `Inter` narrative paragraphs and crisp `JetBrains Mono` telemetry badges (`tabular-nums`).
- **Emerald Atmospheric Lighting:** Use radial emerald (`#10B981`) and deep forest (`#047857`) light fields combined with subtle botanical contour lines and fine architectural grid hairlines to create depth before a user scrolls.
- **Layered Product Craft:** Present HabitFlow's actual mechanics (habits, streaks, XP, levels, achievement badges, calendars, heatmaps, and 30-day trends) through curated, elevated surface planes (`--lp-bg-surface` over `--lp-bg-surface-alt`) rather than raw screenshots or cluttered widgets.
- **Intentional Visual Density:** Every viewport combines focused narrative copy (`<= 45–60 words` per block) with rich, scannable product telemetry so the page feels composed and substantial without visual noise.
- **Equal Light & Dark Luxury:** Light mode uses layered `#FFFFFF` → `#F0FDF4` → `#D1FAE5` botanical depth, visible emerald atmosphere, and forest-tinted shadows; Dark mode uses `#0F172A` → `#052E16` depth with `#10B981` luminous highlights and `#1F2937` translucent frames.
- **Strict Token & Radius Inheritance:** All surfaces, borders, buttons, and radii inherit directly from `MASTER.md` (`--lp-radius-xs` `4px` through `--lp-radius-pill` `9999px`; zero sharp `0px` brutalist edges; zero blue/purple/pink/gold primary brand colors).

---

## 2. Navigation Specification

Avoid a tall, heavy multi-row SaaS navbar or a cluttered dropdown bar. Use a **refined floating editorial capsule** on desktop that anchors seamlessly into a compact translucent bar on narrower screens.

### Structure & Elements (Simplified Phase 8 Navigation)

| Zone | Content | Behavior & Target |
|------|---------|-------------------|
| **Left — Brand Identity** | **HabitFlowLogo** (`Convergent Keystone H` geometric emblem + `HabitFlow` `Playfair Display` editorial wordmark) | Links/scrolls smoothly to `#top` (`aria-label="HabitFlow home"`). |
| **Right — Controls & CTAs** | 1. **Inline Theme Toggle** (`Sun` / `Moon` via `lucide-react` consuming `useTheme()`)<br>2. **Log in** link (`to="/login"`, crisp secondary action)<br>3. **Get Started** pill CTA (`to="/signup"`, `.lp-nav-cta`) | Fits cleanly on a single bar across all breakpoints (`320px`–`1440px`), eliminating unnecessary section-anchor links and hamburger drawers. |

### Styling & Scroll States

- **Desktop Geometry (`>= 768px`):** Centered floating capsule (`max-width: 1120px`, `top: 18px`, `height: 60px`, `padding: 0 10px 0 20px`, `border-radius: var(--lp-radius-pill)`), background `var(--lp-bg-nav)`, `backdrop-filter: blur(16px)`, `1px solid var(--lp-border-subtle)`, elevation `var(--lp-shadow-sm)`.
- **Scroll Refinement:** After scrolling past `24px`, subtly tighten backdrop opacity and elevate border to `var(--lp-border-accent)` for crisp legibility over rich product visuals.
- **Mobile Navigation (`320px`–`767px`):** Streamlined single-line floating capsule (`height: 56px`) preserving **HabitFlowLogo**, **Theme Toggle**, **Log in**, and **Get Started** with zero hamburger overlay required.

---

## 3. Hero Composition (`Act I — #top`)

The Hero is the centerpiece of the landing experience. It must look complete, luminous, and unmistakably purposeful **above the fold before any scroll**.

### Layout & Proportions

- **Viewport Framing:** `min-height: min(92svh, 860px)` on desktop (`1440px`), reserving clean breathing room above the fold so the full editorial headline, value copy, CTAs, and layered product stage appear intact at `1440×900` and `1280×800`.
- **Asymmetric Grid (`1440px`):** `12-column` split (`max-width: 1280px`, `gap: 48px`, `align-items: center`):
  - **Left Column (`7 columns` / ~56%):** Editorial narrative column.
  - **Right Column (`5 columns` / ~44%):** Layered atmospheric Habit Rhythm Stage extending slightly right for asymmetric editorial tension (contained within `overflow-x: clip`).

### Left Narrative Column

1. **Eyebrow Badge (`JetBrains Mono`, `12px`, uppercase):**  
   `DAILY HABIT ARCHITECTURE` inside a subtle pill (`var(--lp-accent-soft)`, `var(--lp-border-subtle)`).
2. **Editorial Headline (`Playfair Display`, `--lp-text-hero`):**  
   Short, evocative 2-line to 3-line statement combining crisp upright serif with selective *italic* emphasis (`500i`) on 1–2 pivotal words:  
   - *Headline direction:* `Build daily habits` / `that` *quietly* `compound.` (or `Turn daily intention` / `into` *unbroken* `momentum.`)
   - Selective italic word(s) may take subtle emerald/forest tonal highlight (`color: var(--lp-accent-primary)` in dark mode or `#047857` in light mode) for instant visual focal pull.
3. **Supporting Copy (`Inter`, `--lp-text-lead`, `max-width: 46ch`):**  
   Concise 2-sentence explanation communicating HabitFlow's core loop immediately: track daily and weekly habits, protect streaks, earn difficulty-based XP toward new levels, and see every day on clear calendars and heatmaps.
4. **Action Hierarchy:**
   - **Primary CTA:** `Get Started` (`<Link to="/signup">`, `.lp-btn-primary` + `ArrowRight` SVG icon).
   - **Secondary Path:** `Log in` (`<Link to="/login">`, `.lp-btn-secondary`).
5. **Tightened Above-the-Fold Discipline:** Rely on the interactive three-plane `HabitRhythmStage` directly beside the Hero narrative rather than repeating capability pills below the CTA row.

### Right Visual Stage (Distinctive Abstract + Product Composition)

No stock photography, no generic floating neon blobs, and no fake live-user analytics. Build a **3-plane architectural product composition** coded with crisp HTML/SVG + CSS tokens:

1. **Plane 0 — Emerald Atmospheric Field & Contour Rings:**  
   Soft concentric SVG arc rings / hairline coordinate grid centered behind the stage, illuminated by a focused radial emerald glow (`#10B981` at `16%–22%` opacity in dark mode; `#10B981` + `#D1FAE5` botanical light wash in light mode).
2. **Plane 1 — Primary Daily Habit Stage (Foreground Elevated Frame, `--lp-radius-xl`):**  
   A tactile, editorial product frame displaying **3 representative daily habits** modeled directly on HabitFlow's real `Habit` schema (`Morning Mobility · Daily · Hard +20 XP`, `Deep Reading · Daily · Medium +10 XP`, `Evening Hydration · Daily · Easy +5 XP`):
   - Crisp `lucide-react` icons (`Dumbbell`, `BookOpen`, `Droplet`) inside cohesive emerald/forest icon wells.
   - Completed vs. ready check-in states, `JetBrains Mono` streak pills (`Flame` icon + `14d streak`), and an illustrated **XP Level Progress Bar** anchored cleanly to HabitFlow's real XP system (`Level 4 · XP Progress`).
3. **Plane 2 — Offset Companion Depth Card (Bottom-Left or Top-Right Overlap):**  
   A smaller overlapping glass card (`backdrop-filter: blur(16px)`, `--lp-shadow-xl`) showing a crisp **mini 7×6 emerald consistency matrix** (ordered green squares showing rhythmic daily completion—visually illustrating momentum without inventing user claims).

---

## 4. Storytelling Sections (`Acts II – V`)

Keep copy concise, rhythmic, and purposeful. Never include testimonials, customer logos, user count claims, or exhaustive feature tables.

### Act II — The Problem (`#problem`)

- **Purpose:** Communicate the real emotional and practical friction of maintaining consistency over time.
- **Copy Direction:**
  - *Eyebrow (`JetBrains Mono`):* `01 / THE FRICTION`
  - *Headline (`Playfair Display`, `--lp-text-display`):* `Motivation sparks.` *Consistency* `drifts.`
  - *Narrative (`Inter`, max 2 short paragraphs, `<= 55 words` total):* Explain why intentions collapse in week two—progress feels invisible day to day, generic checklists treat every task the same, and a single missed day creates the illusion of starting over from zero.
- **Visual Metaphor & Composition:**
  - Asymmetric `5 / 7` split resting on a subtly shifted tonal surface (`--lp-bg-surface-alt` band or bordered editorial stage).
  - **Visual Metaphor ("The Fading Cadence"):** An editorial abstract visualization contrasting an unguided month—sparse, disconnected dots with long broken gaps in muted slate/border tokens—visually conveying how invisible effort feels without a feedback loop. Minimal `JetBrains Mono` captions (`Day 01` → `Day 09` → `Gap`) clarify the metaphor without clutter.

### Act III — The Transformation (`#transformation`)

- **Purpose:** Show how HabitFlow turns small, repeatable daily actions into visible, rewarding progress.
- **Copy Direction:**
  - *Eyebrow (`JetBrains Mono`):* `02 / THE SHIFT`
  - *Headline (`Playfair Display`, `--lp-text-display`):* `Every check-in leaves` *a visible trace.*
  - *Narrative (`Inter`, concise 2–3 beat sequence):* Show the structural shift: instead of relying on fleeting willpower, HabitFlow pairs simple daily check-ins with active streaks, difficulty-weighted XP (`+5`, `+10`, `+20 XP`), and clear historical rhythm.
- **Visual Transition & Composition:**
  - Asymmetric `7 / 5` inverted editorial cadence.
  - **Visual Progression ("Scattered → Structured"):** A curated horizontal/stepped transformation canvas driven by scroll position (`useScroll` + `useTransform` on desktop; clean static layout on reduced motion/mobile):
    1. **Beat 01 — Frictionless Capture:** Define `daily` or `weekly` cadence, pick `Easy` (`+5 XP`), `Medium` (`+10 XP`), or `Hard` (`+20 XP`).
    2. **Beat 02 — Protected Streaks:** Consecutive check-ins illuminate an unbroken emerald chain (`currentStreak` & `longestStreak`).
    3. **Beat 03 — Compounding Clarity:** Scattered marks snap into a cohesive green cadence strip—bridging directly into the full Product Reveal.

### Act IV — The Product Reveal (`#product-reveal`)

- **Purpose:** Showcase actual HabitFlow functionality through curated, tactile product-inspired interface compositions—without turning the page into an instruction manual or inventing fake features.
- **Copy Direction:**
  - *Eyebrow (`JetBrains Mono`):* `03 / INSIDE HABITFLOW`
  - *Headline (`Playfair Display`, `--lp-text-display`):* `Designed to make your` *progress* `unmistakable.`
  - *Subcopy (`Inter`, 1–2 sentences):* Introduce the real workspace pillars visitors get upon creating an account.

#### Curated Showcase Architecture (Interactive 3-Pillar Stage)

To achieve **intentional visual density without card bloat**, present **one elevated Product Showcase Stage** paired with **3 interactive chapter tabs** (`role="tablist"`, keyboard arrow/Tab operable) that smoothly transition the focal workspace composition—plus a compact horizontal preview strip on mobile so all three capabilities are effortless to inspect:

1. **Tab 01 — Daily Habits & Streaks** *(grounded in `Dashboard.tsx` & `CreateHabitModal.tsx`)*
   - **Visualized Real Mechanics:**
     - Habit cards displaying `name`, `description`, `goalType` (`Daily` / `Weekly`), `difficultyLevel` (`Easy +5 XP`, `Medium +10 XP`, `Hard +20 XP`), `currentStreak`, `longestStreak`, and `totalCompletions`.
     - Quick-template & custom-habit creation preview cue (showing categories like Fitness & Health, Learning & Education, Productivity & Work using `lucide-react` icons—no emoji icons).
   - **Landing Color Discipline:** Override the existing app's multi-hue/orange/purple card accents on this landing preview with HabitFlow's cohesive emerald, forest, mint, and charcoal styling so the editorial visual story never fractures.

2. **Tab 02 — XP, Levels & Achievements** *(grounded in `useXPSystem.ts`, `Dashboard.tsx` & `Achievements.tsx`)*
   - **Visualized Real Mechanics:**
     - **Level Progress Module:** Circular SVG progress ring (matching `Achievements.tsx` `ProgressRing`) and level XP bar showing level milestone tracking (`500 XP` level steps / XP to next level).
     - **Real Achievement Badges:** Showcase 4 real badges directly from `ALL_ACHIEVEMENTS`—e.g., **First Step** (`Common · +10 XP`), **7-Day Warrior** (`Rare · +100 XP`), **Comeback Hero** (`Rare · +75 XP`), and **Monthly Master** (`Epic · +300 XP`) or **Century Champion** (`Legendary · +1000 XP`)—displaying unlocked vs. locked progression rings and requirement hints (`"Maintain a 7-day streak"`).
   - **Landing Visual Discipline:** Render badge icons with crisp `lucide-react` vectors (`Shield`, `Star`, `Flame`, `Zap`, `Crown`) and green-palette tonal differentiation across rarity pills (deep mint, emerald outline, forest solid, luminous emerald glow) rather than bringing in off-brand pink/purple/blue/gold fills.

3. **Tab 03 — Calendars, Heatmaps & Trends** *(grounded in `HabitDetail.tsx` & `useHabitStats.ts`)*
   - **Visualized Real Mechanics:**
     - **Monthly Activity Calendar:** Crisp 7-column calendar grid displaying **Completed** (solid emerald/forest), **Missed** (muted charcoal/soft-border), **Today** (luminous accent ring), and **Daily Note indicator dot**.
     - **12-Week Activity Heatmap:** Authentic Sunday–Saturday 12-week emerald intensity matrix (`4px` rounded cells `--lp-radius-xs`, `Less → More` legend).
     - **30-Day Trend Line:** Clean SVG/line curve visualizing completion rhythm alongside `last7Rate` vs. `prev7Rate` momentum readout (`Completion Rate`, `Current Streak`, `Longest Streak`).
   - **Authenticity Note:** Label the stage subtly (`Workspace Preview · Sample Routine`) in `JetBrains Mono` (`11px`) so visitors clearly understand it demonstrates the product experience rather than claiming real user telemetry.

### Act V — The Closing Invitation (`#closing-cta`)

- **Purpose:** Deliver a quiet, memorable closing conviction and convert interest into account creation.
- **Composition:**
  - Full-width centered or offset editorial monolith enclosed in a generous `--lp-radius-xl` atmospheric chamber (`max-width: 1120px`, `padding: 80px 48px` on desktop) lit by a deep emerald radial aura behind the headline.
  - *Eyebrow (`JetBrains Mono`):* `BEGIN TODAY`
  - *Closing Headline (`Playfair Display`, `--lp-text-display` to `--lp-text-hero`):* `Make today the day` *your streak* `begins.`
  - *Supporting Line (`Inter`, max 1 sentence):* `Create your HabitFlow workspace in seconds—track daily habits, earn XP, and watch consistency take shape.`
  - *Conversion Actions:*
    - Primary CTA: **Create Account** (`/signup`, `.lp-btn-primary` with generous hit target).
    - Secondary CTA: **Sign In** (`/login`, `.lp-btn-secondary` `"Already have an account? Sign in"`).
  - **Zero gimmicks:** No countdown timers, no fake "free for limited time" badges, no testimonial strip.

---

## 5. Visual Composition & Responsive Breakpoint Rules

### Breakpoint Blueprint (`1440px` / `768px` / `375px`)

| Dimension | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`375px`) |
|-----------|--------------------|------------------|------------------|
| **Container Max Width** | `1280px` (`padding-inline: 56px`) | `100%` (`padding-inline: 32px`) | `100%` (`padding-inline: 20px`) |
| **Vertical Act Rhythm** | `96px–120px` section padding (`128px` Hero bottom clearance) | `72px–88px` section padding | `56px–68px` section padding |
| **Hero Layout** | `12-col` asymmetric split (`7 col` copy / `5 col` stage, `gap: 48px`) | `12-col` condensed split or clean staggered stack (`max-w-[600px]` stage below copy, `gap: 36px`) | Single vertical flow: Headline + copy + CTAs (`y=0..460px`), layered compact stage directly below (`gap: 32px`) |
| **Hero H1 Size** | `72px–76px` (`4.75rem`) | `52px–58px` (`clamp`) | `42px–44px` (`2.75rem`), `line-height: 1.06` |
| **Section H2 Size** | `48px–52px` (`3.25rem`) | `38px–42px` | `32px–34px` (`2rem`) |
| **Act II & III Grids** | Asymmetric `5/7` and `7/5` alternating splits | Balanced `6/6` or `1-col` copy above `1-col` visual frame | Single column: narrative headline → visual metaphor → concise body copy |
| **Act IV Product Stage** | Interactive 3-tab selector + wide asymmetric showcase stage (`min-height: 460px`) | Horizontal pill tabs above compact stacked showcase (`padding: 24px`) | Scrollable/wrap compact pill tabs (`44px` min-height) + focused single-panel stage; heatmap container uses internal `overflow-x-auto` |
| **Decorative Background** | Multi-layer emerald radial halos, SVG contour arcs, subtle parallax (`±28px`) | Softened radial halos, SVG contours static or subtle (`±12px`) | Lightweight CSS radial glow only; disable complex parallax & shrink contour rings to avoid visual crowding |

### Anti-Clutter & Whitespace Discipline

1. **Avoid Excessive Whitespace:** Never leave empty half-screens between acts. Use background tonal transitions (`--lp-bg-gradient` → `--lp-bg-surface-alt` → `--lp-bg-canvas`), subtle hairline dividers (`var(--lp-border-subtle)`), and controlled `56px–120px` vertical padding so acts flow seamlessly like scenes in a trailer.
2. **Avoid Excessive Card Grids:** Never lay out 6–9 identical feature boxes in a grid. Restrict each section to **at most one primary showcase frame** and **one supporting accent card** (or tabbed view in Act IV).
3. **Zero Horizontal Page Overflow:** Apply `overflow-x: clip` (not `overflow-x: hidden`, preserving `position: sticky` behavior) on `.lp-root` so decorative glows never introduce a horizontal scrollbar at `375px`.

---

## 6. Motion Direction (Framer Motion 12 Only)

All animations use the existing **`framer-motion` (`^12.24.8`)** dependency exclusively. **Do NOT add GSAP, Flip, SplitText, Lenis, or any other animation library.**

### Section & Interaction Choreography

| Target | Framer Motion Mechanism | Parameters & Behavior |
|--------|-------------------------|------------------------|
| **Root Wrapper** | `<MotionConfig reducedMotion="user">` | Globally honors OS `prefers-reduced-motion` across all Framer Motion elements. |
| **Hero Entrance Choreography** | Container `variants` (`hidden` → `visible` on mount) | `staggerChildren: 0.08`, `delayChildren: 0.05`. Sequence: Eyebrow (`0ms`) → Headline line 1 (`80ms`) → Headline line 2 (`160ms`) → Subcopy (`240ms`) → CTA group (`300ms`). Curve: `[0.22, 1, 0.36, 1]`. |
| **Headline Reveals (Acts II–V)** | Pre-wrapped block `<span>` lines inside `motion.div` with `whileInView` | `viewport={{ once: true, amount: 0.25 }}`; `y: 18 → 0`, `opacity: 0 → 1`, `duration: 0.6s`, `ease: [0.22, 1, 0.36, 1]`. No DOM word/letter splitting scripts. |
| **Hero Product Stage Entrance** | `motion.div` layered entrance (`initial` → `animate`) | Plane 1 enters at `delay: 0.2s`, `y: 26 → 0`, `opacity: 0 → 1`, `duration: 0.75s`; Plane 2 companion card enters at `delay: 0.36s`, `y: 18 → 0`. |
| **Scroll-Triggered Storytelling** | `whileInView` + `useScroll` / `useTransform` on Act II & III | Act II disconnected dots fade cleanly (`staggerChildren: 0.04`); Act III cadence bars animate sequentially or scrub smoothly on desktop from offset positions into horizontal alignment. |
| **Act IV Tab Transitions** | `<AnimatePresence mode="wait">` around active tab panel | Subtle `y: 10 → 0` + `opacity: 0 → 1` (`duration: 0.28s`) when switching between *Daily Habits*, *XP & Achievements*, and *Calendars & Heatmaps*. Optional `layoutId="lp-tab-pill"` for the active tab highlight. |
| **Subtle Decorative Parallax** | `useScroll({ target })` + `useTransform(scrollYProgress, [0, 1], [-24, 24])` | Applied **only** to decorative background contour rings and secondary floating depth planes on viewports `>= 1024px`. Never apply parallax to primary readable text or CTAs. |
| **CTA & Card Hover States** | CSS transitions / `whileHover` + `whileTap` | Primary CTA: subtle `translateY(-1px)` + shadow elevation (`200ms`). Press state: `whileTap={{ scale: 0.98 }}`. Zero layout-shifting scale jumps on cards. |
| **Atmospheric Ambient Glow** | Low-frequency GPU drift (`x`, `y`, `opacity`) | `16s` `easeInOut` loop with subtle `±12px` drift on Hero & Closing CTA emerald halos (desktop only, disabled on reduced motion). |

### Mobile Simplification & Reduced-Motion Fallbacks

- **Mobile (`< 768px`):** Disable scroll-scrubbed parallax (`useScroll`/`useTransform` bypassed when `!isDesktop`) and disable infinite ambient glow loops so scroll stays locked at 60fps on mobile GPUs. Keep simple `opacity` + modest `12px` `y` `whileInView` reveals.
- **Reduced Motion (`useReducedMotion() === true`):**
  - Skip all vertical `y` translations, `scale` entrances, scroll parallax, `layoutId` slides, and infinite background loops.
  - Render final states immediately (or with a brief `150ms` opacity fade on tab switch).
- **Cleanup:** Use Framer Motion hooks (`useScroll`, `useReducedMotion`) rather than raw `window.addEventListener('scroll', ...)`. Any `window.matchMedia('(min-width: 1024px)')` listener for desktop parallax gating must clean up via `removeEventListener` on unmount.

---

## 7. Light & Dark Theme Art Direction (Per-Section Matrix)

Both themes are designed as full-strength visual worlds. **Light mode is atmospheric, layered, and tactile—never dark mode with white swapped in.**

| Section | Dark Theme (`[data-theme='dark']` / `.dark`) | Light Theme (`[data-theme='light']`) |
|---------|----------------------------------------------|--------------------------------------|
| **Global Canvas & Atmospheric Ground** | Deep midnight (`#0F172A`) fading through dark forest (`#052E16`), lit by `#10B981` radial glows (`16%` opacity) and subtle `rgba(209, 250, 229, 0.05)` coordinate lines. | Warm white (`#FFFFFF`) transitioning through soft green (`#F0FDF4`) into mint (`#D1FAE5`), layered with visible `#10B981` radial ambient washes (`14%–18%` opacity) and `rgba(4, 120, 87, 0.07)` botanical grid/contour lines. |
| **Navigation Capsule** | Translucent midnight glass (`rgba(15, 23, 42, 0.78)`), `rgba(209, 250, 229, 0.14)` hairline border, `#FFFFFF` brand/CTA text on `#10B981` pill (`#052E16` ink). | Frosted soft-green glass (`rgba(240, 253, 244, 0.84)`), `rgba(4, 120, 87, 0.18)` border, forest-tinted shadow, `#052E16` brand text, `#047857` pill CTA with `#FFFFFF` ink. |
| **Act I — Hero** | `#FFFFFF` headline with `#10B981` italic emphasis; `#F0FDF4` subcopy. Hero stage uses `#1F2937` translucent slate cards (`rgba(31, 41, 55, 0.78)`) rim-lit by `rgba(16, 185, 129, 0.35)` border and deep shadow. | `#052E16` headline with `#047857` italic emphasis; `#1F2937` subcopy. Hero stage sits over an illuminated mint/emerald botanical halo (`#D1FAE5` wash), crisp `#FFFFFF` elevated cards (`rgba(255, 255, 255, 0.90)`), visible `#047857`/20% border, and layered forest-tinted elevation shadows. |
| **Act II — The Problem** | Deep forest tonal panel (`rgba(5, 46, 22, 0.68)`) recessed against midnight canvas; muted disconnected dots (`rgba(209, 250, 229, 0.18)`) vs. crisp `#F0FDF4` narrative. | Soft Mint editorial band (`#D1FAE5` at `55%–80%` over `#F0FDF4`) contrasting against white outer sections; broken rhythm dots in muted forest-slate (`rgba(4, 120, 87, 0.18)`) paired with high-contrast `#052E16` serif headline. |
| **Act III — The Transformation** | Return to midnight-forest atmospheric gradient; animated emerald cadence bars glow softly (`#10B981`) as they align into structured rhythm. | Clean `#F0FDF4` / `#FFFFFF` layered canvas with a soft emerald aura behind the alignment track; bars solidify into rich `#047857` and `#10B981` steps with crisp white surface cards. |
| **Act IV — Product Reveal** | High-depth `#1F2937` showcase stage (`rgba(31, 41, 55, 0.82)`) with nested `#0F172A` inner modules (`0.65` opacity), glowing emerald heatmap cells, and `#D1FAE5` subtle borders. | Warm `#FFFFFF` outer showcase frame (`rgba(255, 255, 255, 0.92)`) framed by a soft green aura, nested `#F0FDF4` & `#D1FAE5` inner tiles, crisp `rgba(4, 120, 87, 0.18)` hairlines, and `#10B981` → `#047857` heatmap progression. |
| **Act V — Closing Invitation** | Dark forest atmospheric chamber (`#052E16` → `#0F172A`) with focused `#10B981` halo behind headline, `#10B981` primary CTA (`#052E16` text), and translucent `#D1FAE5` secondary Sign In outline. | Rich layered Mint & Soft Green sanctuary (`linear-gradient(155deg, #F0FDF4 0%, #D1FAE5 100%)`) with crisp `#FFFFFF` inner framing glow, visible emerald ambient rings, `#047857` primary CTA (`#FFFFFF` text), and `#052E16` Sign In outline. |

---

## 8. Conversion, UX & Accessibility Specifications

### Conversion Funnel & CTA Hierarchy

1. **Primary Conversion Path (`/signup`):**
   - Placed consistently in **3 non-intrusive locations**: Floating Nav (top right), Hero primary CTA (`Create Account`), and Closing Invitation primary CTA (`Create Account`).
   - Styled exclusively with `.lp-btn-primary` so the primary action is never visually diluted.
2. **Returning User Path (`/login`):**
   - Clear, respectful **Sign In** links in Navigation, Hero secondary action, and Closing Invitation secondary action.
   - Styled with `.lp-btn-secondary` or clean editorial text link styling—clearly subordinate to `Create Account`.
3. **Auth-Aware Routing Compatibility:**
   - When `/` is wired to the landing page in a future implementation phase, authenticated sessions should continue to navigate cleanly to `/dashboard`, while unauthenticated visitors see the landing experience and can transition directly to `/signup` or `/login` via existing `react-router-dom` `<Link>` routes.
4. **Evidence & Integrity Guardrail:**
   - **Zero** fabricated testimonials, **zero** invented user counts, **zero** fake ratings, and **zero** artificial customer logo bars. Product credibility comes entirely from transparent visual demonstration of HabitFlow's real mechanics.

### Keyboard, Focus & Screen-Reader Accessibility

- **Semantic Landmarks:** Wrap navigation in `<header>` + `<nav aria-label="Primary">`, storytelling acts in `<main>` with `<section aria-labelledby="...">` headings (`h1` strictly once in Hero, `h2` per Act II–V, `h3` inside showcase modules), and a clean minimal `<footer>` containing brand copyright/links.
- **Visible Focus States:** Every link, CTA button, theme toggle, mobile menu trigger, and Act IV tab must display a `2px solid var(--lp-ring-focus)` outline with `3px` offset on `:focus-visible`.
- **Interactive Tab Pattern (Act IV):** Implement accessible ARIA tabs (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`), supporting Left/Right Arrow key switching in addition to click/tap.
- **Decorative Visual Isolation:** Mark pure atmospheric SVGs, contour rings, and abstract Problem/Transformation rhythm dots with `aria-hidden="true"` so screen readers announce meaningful narrative content without noise.
- **Contrast & Touch Targets:** Maintain `>= 4.5:1` contrast for all body/UI text (`>= 3:1` for large display text/graphics) in both themes, and ensure `>= 44px × 44px` interactive touch areas on mobile viewports.

---

## 9. Implementation Boundaries & Preservation Contract

The landing page must be implemented in a future phase as an **isolated, self-contained route/module** without disturbing HabitFlow's existing application.

### Explicitly Preserved (Do NOT Modify)

| Area | Preserved Files / Systems | Boundary Requirement |
|------|---------------------------|----------------------|
| **Dashboard & Core App** | `src/pages/Dashboard.tsx`, `HabitDetail.tsx`, `Achievements.tsx`, `AdminDashboard.tsx`, `CreateHabitModal.tsx`, `MotivationalMessage.tsx` | Zero visual, structural, or behavioral changes. |
| **Auth Pages & Logic** | `src/pages/Login.tsx`, `Signup.tsx`, `AuthLayout.tsx`, `AuthFormInput.tsx`, `GoogleSignInButton.tsx`, `src/contexts/AuthContext.tsx`, `src/utils/api.ts` | Existing authentication flows, Google OAuth, form design, and API handling remain completely intact. |
| **Global CSS Variables** | `src/index.css` (`:root`, `[data-theme='light']`, `--bg-primary-gradient`, `--color-primary`, `--auth-*`, `--ach-*`, `--chm-*`, `--adm-*`) | Do not overwrite, rename, or override existing app CSS variables. Scope all landing styles inside `.lp-root` in a dedicated stylesheet (e.g., `src/styles/landing.css`). |
| **Tailwind Config** | `tailwind.config.js` | Do not modify global `theme.extend.colors` or existing keyframes/utilities. Use scoped CSS variables and standard Tailwind utilities inside landing components. |
| **Dependencies** | `package.json`, `package-lock.json` | Do not install GSAP, Flip, SplitText, AOS, Lenis, or extra UI kits. Use existing `react`, `react-router-dom`, `lucide-react`, and `framer-motion` (`^12.24.8`). |
| **Theme Context** | `src/contexts/ThemeContext.tsx` | Reuse `useTheme()` (`theme`, `toggleTheme`) directly so switching light/dark mode on `/` persists seamlessly into `/login`, `/signup`, and `/dashboard`. |

---

## 10. Pre-Implementation Verification Checklist

Before shipping the landing page in a future implementation pass, verify:

- [ ] Rules in both `design-system/habitflow/MASTER.md` and `design-system/habitflow/pages/landing.md` are satisfied
- [ ] All landing CSS rules and fonts (`Playfair Display`, `Inter`, `JetBrains Mono`) are scoped under `.lp-root` with zero impact on existing routes
- [ ] Navigation includes brand mark, <= 3 section anchors, integrated theme toggle, `Sign In` (`/login`), and prominent `Create Account` (`/signup`)
- [ ] Hero renders a complete, atmospheric, value-clear composition above the fold before scrolling at `1440px` and `375px`
- [ ] Acts II–V follow the exact storytelling arc with zero fake testimonials, fabricated metrics, ratings, or logos
- [ ] Act IV showcases real HabitFlow capabilities (daily/weekly habits, difficulty XP, streaks, level progress, real achievement badges, calendar, 12-week heatmap, 30-day trend)
- [ ] Light and Dark themes both show rich emerald atmospheric lighting, layered depth, and `>= 4.5:1` contrast
- [ ] Framer Motion 12 choreography uses GPU-composited properties only, disables heavy parallax on mobile, and honors `prefers-reduced-motion`
- [ ] Responsive layout passes cleanly at `1440px`, `768px`, and `375px` with zero horizontal overflow
- [ ] Existing `/login`, `/signup`, `/dashboard`, `/habit/:habitId`, `/achievements`, and `/admin` routes render identically to before

