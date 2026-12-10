# HabitFlow Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/habitflow/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** HabitFlow  
**Category:** Habit-Tracking & Daily Productivity SaaS  
**Scope:** Landing Page & Brand Storytelling Design System (Scoped — Existing App Preserved)  
**Target Stack:** React 18 · Vite · TypeScript · Tailwind CSS 3 · Framer Motion 12  
**Visual Direction:** Cinematic Editorial · Premium Modern SaaS · Asymmetric Green-Centered Storytelling  
**Design Dials:** Variance 8/10 (Bold / Asymmetric) | Motion 8/10 (Choreographed Framer Motion 12) | Density 7/10 (Intentional Visual Density)  
**Updated:** 2026-12-10  

---

## 1. Project Identity & Existing App Compatibility

### Product Identity

**HabitFlow** is a premium habit-tracking and daily productivity SaaS application designed to turn daily intentions into sustainable momentum.

HabitFlow helps users:
- **Create and track daily habits** with friction-free check-ins and flexible schedules.
- **Build consistency through streaks** that reward unbroken daily discipline.
- **Earn XP, levels, and achievement badges** as tangible milestones of effort.
- **Visualize progress through calendars, heatmaps, and charts** across weeks and months.
- **Monitor personal growth over time** with clear, motivating telemetry.

### Existing Application Compatibility & Scoping Rules

HabitFlow already ships a working React 18 + Vite + TypeScript + Tailwind CSS 3 + Framer Motion 12 application (`src/index.css`, `tailwind.config.js`, `src/contexts/ThemeContext.tsx`) with active `/login`, `/signup`, `/dashboard`, `/habit/:habitId`, `/achievements`, and `/admin` routes.

1. **No Global Token Overwrites:** Do **not** modify global CSS variables in `src/index.css` (`:root`, `[data-theme='light']`, `--color-primary`, `--bg-primary-gradient`, `--auth-*`, `--ach-*`, `--chm-*`, `--adm-*`) or existing keys in `tailwind.config.js`.
2. **Strict Landing-Page Scoping:** All landing-page tokens (`--lp-*`), typography utility classes, and atmospheric surface styles **must** be scoped inside a dedicated root selector (such as `.lp-root` or `[data-lp-scope]`) and a dedicated stylesheet or module so existing app pages remain visually untouched.
3. **Theme Integration:** Respect the existing `ThemeContext` mechanism on `<html>`, which toggles both `data-theme="light" | "dark"` and the Tailwind `.dark` class. Scope landing-page theme selectors to `.lp-root` combined with `[data-theme='dark']` / `.dark` and `[data-theme='light']`.
4. **Protected App Experiences:** Existing `/login`, `/signup`, `/dashboard`, `/habit/:habitId`, `/achievements`, and `/admin` experiences must remain untouched during the landing-page design phase.

---

## 2. Visual Direction

### Approved Aesthetic Pillars

- **Cinematic Editorial:** Treat the landing page like an authored digital monograph—generous negative space paired with high-contrast typographic authority and controlled pacing.
- **Premium Modern SaaS:** Polished surfaces, crisp hairline borders, tactile controls, and unmistakable product craftsmanship.
- **Bold, Asymmetric Compositions:** Break monotonous centered stacks using offset split grids, staggered visual frames, and intentional visual tension between editorial copy and product telemetry.
- **Rich Visual Storytelling:** Guide the visitor from emotional friction to calm, measurable daily progress.
- **Intentional Visual Density:** Pair expansive editorial breathing room with focused, information-rich product frames (streaks, XP bars, heatmaps) rather than sparse filler or cluttered walls of widgets.
- **Atmospheric, Layered Graphics:** Multi-plane backgrounds combining deep botanical gradients, soft radial emerald lighting, subtle contour/grid textures, and elevated translucent cards.
- **Sophisticated Typography:** Expressive editorial serif headlines anchored by crisp geometric sans body copy and monospaced telemetry figures.
- **Green-Centered Brand Identity:** Every primary brand touchpoint flows from HabitFlow's emerald, forest, mint, and deep-forest palette.

### Official Brand Logo Identity (**Convergent Keystone H**)

- **Symbol Concept:** An interlocking geometric monogram (`viewBox="0 0 32 32"`) joining a grounded left anchor pillar (`x=5.5..11`) across an ascending organic stride bridge (`y=15.8..12.2`) into a taller ascending right pillar (`x=21..26.5`, `y=5..26.5`). Designed cleanly as bold filled vector paths for razor-sharp legibility from `16×16px` upward.
- **Wordmark:** `Playfair Display` (`600` upright `"Habit"`, `-0.025em` tracking) paired with selective italic emphasis (`500i` `"Flow"` in `--hf-accent-text` / emerald).
- **Reusable Asset Suite (`src/assets/brand/` & `src/components/brand/HabitFlowLogo.tsx`):**
  - `habitflow-symbol.svg` & `habitflow-symbol-mono.svg` — Standalone emblem (full color & monochrome `currentColor`)
  - `habitflow-logo-light.svg` & `habitflow-logo-dark.svg` — Horizontal lockups for light and dark canvases
  - `habitflow-logo-mono.svg` — Single-ink monochrome horizontal lockup
  - `habitflow-app-icon.svg` — `64×64px` rounded forest-emerald app tile
  - `habitflow-favicon.svg` + `public/favicon.svg` — `32×32px` browser tab icon replacing legacy flame graphics
- **Clear Space & Minimum Sizes:** Keep clear space around the emblem equal to at least `0.5×` symbol width (`16px` around a `32px` badge). Minimum sizes: `16×16px` favicon, `24×24px` symbol mark in collapsed rails, `110px` horizontal lockup width.
- **Logo vs. Mascot Distinction:** The *Convergent Keystone H* is HabitFlow's permanent product & navigation emblem (Landing, Auth topbar, AppShell sidebar/mobile header, Favicon). **The HabitFlow Companion** (`src/components/mascot/HabitFlowMascot.tsx`) is a separate reactive botanical sprout-pebble character reserved for onboarding & authentication expression feedback—never swap or merge their visual silhouettes.
- **Brand Motion:** Optional restrained two-step accumulation entrance (`220ms` left pillar -> `80ms` staggered bridge & right ascension -> `240ms` wordmark settle via Framer Motion), respecting `useReducedMotion()` and omitted on persistent route switches.
- **Forbidden Brand Marks:** Do not revert to generic leaf checkmarks, stock Lucide icons (`Flame`, `Zap`, `Sprout`) as the product logo, orange gradients, or cluttered 3D badges.

### Disallowed Aesthetics

- **No Brutalism or Anti-Design:** Never use raw unstyled aesthetics, harsh 0px sharp corners, or stark unpolished borders.
- **No Generic Dashboard Templates:** Avoid sterile cookie-cutter SaaS hero-plus-3-card grids or bloated admin-template aesthetics.
- **No Generic AI-Generated Layouts:** Avoid repetitive icon-box rows, vague gradient blobs over plain white pages, or meaningless filler badges.
- **No Off-Brand Color Schemes:** Never introduce blue, purple, pink, or gold as primary brand colors.

---

## 3. Typography System (Landing-Scoped)

Use **exact** three-font pairing scoped strictly to the landing-page design system (`--lp-font-display`, `--lp-font-sans`, `--lp-font-mono`). Do **not** alter global typography rules on the existing application.

### Font Stack

| Role | Family | Weights & Styles | CSS Variable | Usage |
|------|--------|------------------|--------------|-------|
| **Display / Headlines** | `Playfair Display` | `500`, `600`, `700` + Italic `400i`, `500i`, `600i` | `--lp-font-display` | Expressive editorial headlines, section titles, selected italic emphasis words |
| **Body & Interface** | `Inter` | `400`, `500`, `600`, `700` | `--lp-font-sans` | Narrative body copy, navigation links, buttons, feature captions, UI controls |
| **Metrics & Telemetry** | `JetBrains Mono` | `400`, `500`, `600` | `--lp-font-mono` | Streak counters, XP values, level indicators, heatmap dates, technical labels, micro-metadata |

### Scoped Loading Reference

Include `Playfair Display` and `JetBrains Mono` alongside `Inter` only where needed for the landing experience (without overriding existing app fonts such as `Outfit` on dashboard views):

```html
<link
  href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400;1,500;1,600&display=swap"
  rel="stylesheet"
/>
```

```css
.lp-root {
  --lp-font-display: 'Playfair Display', Georgia, 'Times New Roman', serif;
  --lp-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --lp-font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

### Type Scale & Editorial Rules

| Token | Value | Family | Line Height | Tracking | Usage |
|-------|-------|--------|-------------|----------|-------|
| `--lp-text-hero` | `clamp(2.75rem, 5.5vw, 4.75rem)` | `Playfair Display` | `1.04` | `-0.025em` | Hero H1 statement (with selective *italic* key phrase) |
| `--lp-text-display` | `clamp(2rem, 3.6vw, 3.25rem)` | `Playfair Display` | `1.10` | `-0.02em` | Section headlines (Acts 2–5) |
| `--lp-text-title` | `clamp(1.375rem, 2vw, 1.75rem)` | `Playfair Display` / `Inter` | `1.25` | `-0.015em` | Card titles, showcase callouts |
| `--lp-text-lead` | `clamp(1.0625rem, 1.3vw, 1.25rem)` | `Inter` | `1.60` | `-0.005em` | Hero subcopy, narrative intros |
| `--lp-text-body` | `1rem` (`16px`) | `Inter` | `1.65` | `0em` | Standard body copy (`max-width: 62ch`) |
| `--lp-text-ui` | `0.875rem` (`14px`) | `Inter` | `1.45` | `0em` | Nav items, buttons, form controls |
| `--lp-text-metric` | `clamp(1.25rem, 2vw, 1.75rem)` | `JetBrains Mono` | `1.15` | `-0.02em` | XP totals, streak counts (`font-variant-numeric: tabular-nums`) |
| `--lp-text-mono-label` | `0.75rem` (`12px`) | `JetBrains Mono` | `1.35` | `0.08em` | Section eyebrows, technical tags, metadata (uppercase) |

- **Italic Discipline:** Use `Playfair Display` *italic* (`font-style: italic; font-weight: 500`) sparingly on 1–3 pivotal words inside a headline to create editorial rhythm—never italicize full paragraphs.
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums;` to all `JetBrains Mono` counters, streak readouts, XP percentages, and animated numbers to prevent layout jitter.

---

## 4. Brand Colors & Dual-Theme Architecture

### Approved Brand Foundation Palette

All landing-page design tokens derive from HabitFlow's green-centered foundation palette. These tokens are landing-scoped design references and do **not** overwrite existing application theme tokens.

| Swatch Name | Hex | Primitive Token | Brand Role |
|-------------|-----|-----------------|------------|
| **Emerald** | `#10B981` | `--lp-emerald` | Luminous brand accent, dark-mode primary CTA fill, atmospheric glow, active streaks |
| **Forest Green** | `#047857` | `--lp-forest` | Deep brand anchor, light-mode primary CTA fill, crisp light-mode interactive ink |
| **Mint** | `#D1FAE5` | `--lp-mint` | Soft botanical accent, light-mode sectional highlight, dark-mode delicate rim/tag ink |
| **Soft Green** | `#F0FDF4` | `--lp-soft-green` | Light-mode editorial canvas surface, dark-mode soft body/headline ink |
| **Dark Forest** | `#052E16` | `--lp-dark-forest` | Dark-mode deep forest surface, high-contrast ink on Emerald & Mint |
| **Midnight** | `#0F172A` | `--lp-midnight` | Dark-mode deep slate-night base backdrop, light-mode high-contrast headline ink |
| **Charcoal** | `#1F2937` | `--lp-charcoal` | Dark-mode elevated slate surface, light-mode readable body copy |
| **White** | `#FFFFFF` | `--lp-white` | Light-mode crisp surface plane, high-contrast CTA text on Forest Green, dark-mode display ink |

**Color Guardrails:**
- **Do NOT** introduce blue, purple, pink, or gold as primary brand colors.
- **Functional Feedback Only:** Destructive error states (if an inline form/control ever requires one) may use semantic `#DC2626` strictly for validation messaging—never as a decorative or brand accent.

---

### Dual-Theme Parity Rules

Both Dark and Light themes must feel intentionally art-directed and visually rich. **Light mode must never look like a plain, flat white inversion of dark mode.**

#### Dark Theme (`[data-theme='dark']` / `.dark` inside `.lp-root`)
- **Surface Choreography:** Layered deep forest (`#052E16`) and midnight (`#0F172A`) canvases paired with translucent charcoal (`#1F2937` / `rgba(31, 41, 55, 0.72)`) elevated showcase panels.
- **Atmospheric Lighting:** Radial emerald (`#10B981` at `12%–20%` opacity) and forest (`#047857` at `22%–30%`) ambient blooms behind hero and product reveal sections, paired with crisp hairline borders (`rgba(209, 250, 229, 0.14)` / `rgba(16, 185, 129, 0.28)`).
- **Readable Depth:** Pure white (`#FFFFFF`) display headlines, soft green (`#F0FDF4`) body copy, and mint (`#D1FAE5`) micro-labels ensure `>13:1` contrast against dark surfaces. Primary Emerald (`#10B981`) CTAs use Dark Forest (`#052E16`) text (`5.88:1` WCAG AA contrast).

#### Light Theme (`[data-theme='light']` inside `.lp-root`)
- **Surface Choreography:** Layered warm white (`#FFFFFF`) and soft green (`#F0FDF4`) editorial bands contrasted against Mint (`#D1FAE5`) narrative callouts and translucent white glass-like product frames (`rgba(255, 255, 255, 0.86)`).
- **Visible Atmospheric Graphics:** Soft emerald (`rgba(16, 185, 129, 0.14)`) and mint (`#D1FAE5`) radial washes, subtle botanical contour/dot-grid textures in `rgba(4, 120, 87, 0.08)`, and luminous emerald rim accents—giving light mode unmistakable depth and atmospheric richness.
- **Shadows & Crisp Ink:** Subtle dark-forest-tinted shadows (`rgba(5, 46, 22, 0.08)` / `rgba(15, 23, 42, 0.10)`) separate elevated surfaces. Midnight (`#0F172A`) and Dark Forest (`#052E16`) headings paired with Charcoal (`#1F2937`) body text achieve `>14:1` contrast. Primary Forest Green (`#047857`) CTAs use crisp White (`#FFFFFF`) text (`5.48:1` WCAG AA contrast).

### Semantic Theme Tokens (Landing-Scoped)

| Semantic Token | Dark Theme Value | Light Theme Value | Usage & Verified Contrast |
|----------------|------------------|-------------------|---------------------------|
| `--lp-bg-canvas` | `#0F172A` | `#F0FDF4` | Root page backdrop |
| `--lp-bg-gradient` | `radial-gradient(ellipse at 70% 0%, rgba(16, 185, 129, 0.16), transparent 55%), linear-gradient(160deg, #0F172A 0%, #052E16 52%, #0F172A 100%)` | `radial-gradient(ellipse at 75% 8%, rgba(16, 185, 129, 0.16), transparent 52%), linear-gradient(165deg, #FFFFFF 0%, #F0FDF4 48%, #D1FAE5 100%)` | Atmospheric hero & storytelling canvas |
| `--lp-bg-surface` | `rgba(31, 41, 55, 0.78)` | `rgba(255, 255, 255, 0.88)` | Primary elevated cards & product reveal frames |
| `--lp-bg-surface-alt` | `rgba(5, 46, 22, 0.72)` | `#D1FAE5` | Editorial contrast bands & nested stat modules |
| `--lp-bg-nav` | `rgba(15, 23, 42, 0.78)` | `rgba(240, 253, 244, 0.82)` | Sticky/floating top navigation with `backdrop-filter: blur(14px)` |
| `--lp-text-primary` | `#FFFFFF` | `#052E16` | Headlines (`17.85:1` dark / `14.24:1` light) |
| `--lp-text-secondary` | `#F0FDF4` | `#1F2937` | Body paragraphs (`17.05:1` dark / `14.02:1` light) |
| `--lp-text-muted` | `rgba(209, 250, 229, 0.76)` | `#047857` | Sub-labels, eyebrows, captions (`5.24:1+` light) |
| `--lp-accent-primary` | `#10B981` | `#047857` | Active links, highlight strokes, accent icons (`7.04:1` on `#0F172A` / `5.24:1` on `#F0FDF4`) |
| `--lp-accent-soft` | `rgba(16, 185, 129, 0.16)` | `rgba(16, 185, 129, 0.14)` | Pill badge fills, icon wells, heatmap active tints |
| `--lp-cta-bg` | `#10B981` | `#047857` | Primary CTA button fill |
| `--lp-cta-bg-hover` | `#D1FAE5` | `#052E16` | Primary CTA hover fill |
| `--lp-cta-text` | `#052E16` | `#FFFFFF` | Primary CTA label (`5.88:1` dark / `5.48:1` light) |
| `--lp-cta-secondary-bg` | `rgba(209, 250, 229, 0.08)` | `rgba(255, 255, 255, 0.75)` | Secondary CTA / outline pill fill |
| `--lp-cta-secondary-text` | `#F0FDF4` | `#052E16` | Secondary CTA label |
| `--lp-border-subtle` | `rgba(209, 250, 229, 0.12)` | `rgba(4, 120, 87, 0.16)` | Card & section hairline dividers |
| `--lp-border-accent` | `rgba(16, 185, 129, 0.42)` | `rgba(4, 120, 87, 0.35)` | Interactive hover borders & active showcase frames |
| `--lp-glow-ambient` | `rgba(16, 185, 129, 0.24)` | `rgba(16, 185, 129, 0.20)` | Atmospheric radial light halos |
| `--lp-ring-focus` | `#10B981` | `#047857` | Accessible `2px` keyboard focus outline |

---

## 5. Spacing, Geometry & Elevation

### Spacing Scale (4px Base Grid)

| Token | Value | Usage |
|-------|-------|-------|
| `--lp-space-1` | `4px` / `0.25rem` | Micro-gaps, heatmap cell gutters |
| `--lp-space-2` | `8px` / `0.5rem` | Icon-to-label gaps, inline pills |
| `--lp-space-3` | `12px` / `0.75rem` | Compact card stacks, input inner spacing |
| `--lp-space-4` | `16px` / `1rem` | Standard element spacing |
| `--lp-space-6` | `24px` / `1.5rem` | Card padding, asymmetric grid column gap |
| `--lp-space-8` | `32px` / `2rem` | Showcase frame padding, feature module gaps |
| `--lp-space-12` | `48px` / `3rem` | Sub-section separation |
| `--lp-space-16` | `64px` / `4rem` | Storytelling block spacing (mobile/tablet) |
| `--lp-space-24` | `96px` / `6rem` | Section vertical cadence (desktop) |
| `--lp-space-32` | `128px` / `8rem` | Hero vertical framing & dramatic act transitions |

### Border Radius Tokens (Organic Editorial SaaS)

Reject sharp `0px` brutalist edges. Use refined, consistent radii aligned with HabitFlow's tactile, organic geometry:

| Token | Value | Usage |
|-------|-------|-------|
| `--lp-radius-xs` | `4px` | Calendar heatmap cells, mini progress segments |
| `--lp-radius-sm` | `8px` | Compact tags, inline code/metric chips |
| `--lp-radius-md` | `12px` | Standard buttons, inputs, nested telemetry tiles |
| `--lp-radius-lg` | `16px` | Editorial feature cards, bento modules |
| `--lp-radius-xl` | `24px` | Hero product stage, interactive showcase frames, modals |
| `--lp-radius-pill` | `9999px` | Primary CTA pills, eyebrow badges, streak/XP capsules |

### Elevation & Shadows

| Token | Dark Theme | Light Theme | Usage |
|-------|------------|-------------|-------|
| `--lp-shadow-sm` | `0 2px 8px rgba(0, 0, 0, 0.35)` | `0 2px 10px rgba(5, 46, 22, 0.06)` | Subtle surface separation, pills |
| `--lp-shadow-md` | `0 12px 30px -8px rgba(0, 0, 0, 0.50), 0 0 0 1px rgba(209, 250, 229, 0.08)` | `0 12px 30px -8px rgba(5, 46, 22, 0.10), 0 0 0 1px rgba(4, 120, 87, 0.10)` | Feature cards, secondary frames |
| `--lp-shadow-xl` | `0 28px 64px -16px rgba(0, 0, 0, 0.65), 0 0 60px -12px rgba(16, 185, 129, 0.18)` | `0 28px 60px -16px rgba(5, 46, 22, 0.16), 0 0 48px -12px rgba(16, 185, 129, 0.14)` | Hero product reveal & focal editorial showcase |

---

## 6. Component Specifications (Landing-Scoped)

All landing components must honor `cursor: pointer` on clickable elements, smooth `150ms–250ms` transitions, consistent `lucide-react` SVG icons (never emojis), and WCAG AA contrast.

### Primary & Secondary Buttons

```css
/* Primary CTA (Pill or 12px Editorial Radius) */
.lp-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 28px;
  border-radius: var(--lp-radius-pill);
  background: var(--lp-cta-bg);
  color: var(--lp-cta-text);
  font-family: var(--lp-font-sans);
  font-size: 0.9375rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  box-shadow: var(--lp-shadow-sm);
  transition: background-color 200ms cubic-bezier(0.22, 1, 0.36, 1),
              transform 200ms cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 200ms cubic-bezier(0.22, 1, 0.36, 1);
  cursor: pointer;
}

.lp-btn-primary:hover {
  background: var(--lp-cta-bg-hover);
  transform: translateY(-1px);
  box-shadow: var(--lp-shadow-md);
}

.lp-btn-primary:focus-visible {
  outline: 2px solid var(--lp-ring-focus);
  outline-offset: 3px;
}

/* Secondary Ghost / Outline CTA */
.lp-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 24px;
  border-radius: var(--lp-radius-pill);
  background: var(--lp-cta-secondary-bg);
  color: var(--lp-cta-secondary-text);
  border: 1px solid var(--lp-border-accent);
  font-family: var(--lp-font-sans);
  font-size: 0.9375rem;
  font-weight: 500;
  transition: background-color 200ms ease, border-color 200ms ease, transform 200ms ease;
  cursor: pointer;
}
```

### Editorial Showcase Cards & Product Reveal Frames

```css
.lp-card {
  background: var(--lp-bg-surface);
  border: 1px solid var(--lp-border-subtle);
  border-radius: var(--lp-radius-lg);
  padding: var(--lp-space-8);
  box-shadow: var(--lp-shadow-md);
  backdrop-filter: blur(14px);
  transition: border-color 240ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.lp-card-interactive {
  cursor: pointer;
}

.lp-card-interactive:hover {
  border-color: var(--lp-border-accent);
  transform: translateY(-2px);
}

.lp-showcase-frame {
  background: var(--lp-bg-surface);
  border: 1px solid var(--lp-border-accent);
  border-radius: var(--lp-radius-xl);
  padding: var(--lp-space-6);
  box-shadow: var(--lp-shadow-xl);
  backdrop-filter: blur(16px);
}
```

### Telemetry & Gamification Micro-Elements

- **Eyebrow / Technical Pill:** `JetBrains Mono`, `12px`, uppercase, `letter-spacing: 0.08em`, `border-radius: 9999px`, `background: var(--lp-accent-soft)`, `border: 1px solid var(--lp-border-subtle)`, `color: var(--lp-accent-primary)`.
- **Streak & XP Readouts:** Rendered with `JetBrains Mono`, `tabular-nums`, paired with crisp `lucide-react` icons (`Flame`, `Sparkles`, `Trophy`, `Calendar`, `CheckCircle2`), strictly within the green/forest/mint/white/charcoal palette (avoiding orange/gold/blue/purple off-brand accents on the landing showcase).
- **Progress Heatmap Preview:** 4px rounded squares (`--lp-radius-xs`) stepping cleanly through `var(--lp-border-subtle)` -> `rgba(16, 185, 129, 0.30)` -> `rgba(16, 185, 129, 0.60)` -> `#10B981` -> `#047857`.

---

## 7. Layout & Conversion Strategy (Product Storytelling)

### Pattern: 5-Act Cinematic Product Storytelling

Structure the landing experience as a focused narrative arc rather than a feature catalog or social-proof wall:

| Act | Section | Core Narrative Job | Composition & Conversion Role |
|-----|---------|--------------------|-------------------------------|
| **1** | **Hero** | Arresting editorial hook + emotional promise of daily momentum | Asymmetric split composition: `Playfair Display` headline (selective italic phrase), concise `Inter` subcopy, prominent **Create Account** primary CTA (plus secondary **Sign In** link), and layered atmospheric emerald visual frame. |
| **2** | **Problem** | Articulate why consistency breaks down in real life | High-contrast editorial typography & visual pacing illustrating invisible daily effort, broken streaks, and the friction of rigid task lists. |
| **3** | **Transformation** | Show how HabitFlow turns small actions into measurable progress | Asymmetric storytelling transition shifting from friction to clarity—showing daily check-ins compounding into visible rhythm and calm accountability. |
| **4** | **Product Reveal** | Showcase the real HabitFlow craft in context | Layered, interactive-feeling visual stage presenting **habits**, **streaks**, **XP & levels**, **achievement badges**, and **calendar/heatmap/chart** views in both themes. Curated clarity—never a bloated manual. |
| **5** | **Closing CTA** | Memorable parting thought & clear conversion invitation | Full-bleed atmospheric band with an evocative editorial closing line and prominent account-creation CTA. |

### Strict Content Guardrails

- **No Fake Social Proof:** Do **not** include fabricated testimonials, testimonial carousels, invented user counts ("50,000+ users"), fake star ratings, or unverified company logos.
- **No Exhaustive Manual:** Do **not** turn the landing page into a comprehensive documentation table or exhaustive settings showcase. Highlight the core experience cleanly.
- **Primary Conversion Goal:** Drive clean, high-intent signups (`/signup`) while offering a frictionless path for returning users (`/login`).

---

## 8. Motion System (Framer Motion 12)

Use the project's existing **`framer-motion` (`^12.24.8`)** exclusively. **Do NOT install GSAP, Flip, SplitText, or any external animation libraries.**

### Choreography Architecture

| Motion Layer | Framer Motion API | Timing & Physics | Purpose |
|--------------|-------------------|------------------|---------|
| **1. Cinematic Hero Entrance** | `motion.*` with `variants` (`initial="hidden" animate="visible"`) | `duration: 0.7s`, `ease: [0.22, 1, 0.36, 1]`, `staggerChildren: 0.09` | Orchestrated mount sequence: eyebrow -> headline lines -> subcopy -> CTA pair -> showcase frame |
| **2. Scroll-Triggered Section Reveals** | `whileInView` + `viewport={{ once: true, amount: 0.18 }}` | `duration: 0.65s`, `ease: [0.22, 1, 0.36, 1]` | Smooth reveal of storytelling acts as the reader scrolls; never trap content at `opacity: 0` |
| **3. Controlled Staggered Typography** | `variants` container on explicit line/block wrappers | `staggerChildren: 0.07`, `y: 18 -> 0`, `opacity: 0 -> 1` | Editorial headline & narrative cadence using pure CSS/React block wrappers (no text-splitting plugin) |
| **4. Subtle Decorative Parallax** | `useScroll({ target })` + `useTransform(scrollYProgress, [0, 1], [-28, 28])` | Scrubbed `transform: translateY()` only | Subtle depth separation on decorative atmospheric layers and floating product accents |
| **5. Layered Section Transitions** | `whileInView` elevation & tonal surface blending | `duration: 0.75s`, `ease: [0.22, 1, 0.36, 1]` | Tactile handoff between Hero, Problem, Transformation, and Product Reveal planes |
| **6. Atmospheric Background Drift** | `animate={{ x: [...], y: [...], opacity: [...] }}` | `duration: 14–18s`, `repeat: Infinity`, `ease: 'easeInOut'` | Slow, meditative ambient emerald luminescence in background orbs/halos |

### Performance, Reduced Motion & Cleanup Rules

1. **Reduced Motion First:**
   - Wrap the landing experience in `<MotionConfig reducedMotion="user">`.
   - Use Framer Motion's `useReducedMotion()` hook inside custom parallax or ambient loop components to bypass scroll-scrubbed translation and infinite drift—rendering static resting layers immediately.
   - Include a CSS `@media (prefers-reduced-motion: reduce)` safeguard for any CSS transitions/keyframes.
2. **GPU-Composited Properties Only:**
   - Animate **only** `transform` (`x`, `y`, `scale`, `rotate`) and `opacity`.
   - Never animate layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`) or expensive paint properties (`filter: blur()`, `box-shadow` loops).
3. **Mobile Performance:**
   - Keep parallax travel minimal or disabled below `768px` (`useMediaQuery` / responsive guard) to prevent scroll jitter on mobile GPUs.
   - Limit simultaneous animated layers and avoid large full-screen `backdrop-filter` animations.
4. **Component Cleanup:**
   - Prefer declarative Framer Motion hooks (`useScroll`, `useInView`, `useReducedMotion`) which automatically register and dispose listeners on unmount.
   - If custom `matchMedia` listeners or observers are added, return an explicit cleanup callback from `useEffect`.

---

## 9. Anti-Patterns (Do NOT Use)

- ❌ **Link-in-Bio or generic template patterns** — HabitFlow is a habit-tracking and personal growth SaaS.
- ❌ **Brutalism / zero-radius sharp geometry** — Always use the refined `4px–24px` + pill radius scale.
- ❌ **Blue, purple, pink, or gold primary brand colors** — Stay grounded in HabitFlow's emerald, forest, mint, soft green, dark forest, midnight, charcoal, and white palette.
- ❌ **Calistoga or off-brand fonts** — Use `Playfair Display`, `Inter`, and `JetBrains Mono` exclusively on the landing system.
- ❌ **GSAP, Flip, SplitText, or new animation packages** — Use existing Framer Motion 12 only.
- ❌ **Fake testimonials, fabricated user metrics, or invented ratings** — Zero manufactured social proof.
- ❌ **Plain white light mode** — Light mode must match dark mode in atmospheric depth, emerald graphics, and layered surfaces.
- ❌ **Global CSS / Tailwind mutation** — Never alter existing app theme variables or dashboard/auth pages.
- ❌ **Emojis as UI icons** — Use `lucide-react` SVG icons consistently.
- ❌ **Layout-shifting hovers** — Never apply scale/dimension changes that shift adjacent elements.
- ❌ **Low contrast text or missing focus rings** — Maintain 4.5:1+ text contrast and visible 2px focus indicators.

---

## 10. Pre-Delivery Checklist

Before completing any landing-page implementation, verify:

- [ ] Page-override check performed (`design-system/habitflow/pages/[page-name].md` consulted if present)
- [ ] Existing app CSS (`src/index.css`), `tailwind.config.js`, `/login`, `/signup`, `/dashboard`, `/habit/:habitId`, `/achievements`, and `/admin` are completely untouched
- [ ] All landing-page tokens and fonts (`Playfair Display`, `Inter`, `JetBrains Mono`) are strictly scoped (`.lp-root`)
- [ ] Both Light (`[data-theme='light']`) and Dark (`[data-theme='dark']` / `.dark`) themes exhibit equal visual depth, atmospheric emerald graphics, and `>= 4.5:1` text contrast
- [ ] Zero off-brand blue/purple/pink/gold primary accents, zero fake testimonials, zero Brutalist 0px styling
- [ ] Framer Motion 12 powers all choreography using GPU-composited properties only, with `<MotionConfig reducedMotion="user">` and `useReducedMotion()` respected
- [ ] All icons come from `lucide-react` (no emojis as UI icons) and all interactive controls have `cursor: pointer`
- [ ] Keyboard navigation and `2px` focus rings (`:focus-visible`) work across theme toggle, nav links, and CTAs
- [ ] Responsive verification passes at `375px`, `768px`, `1024px`, and `1440px` with zero horizontal overflow
- [ ] Fixed/sticky navigation never obscures section content or anchor targets
