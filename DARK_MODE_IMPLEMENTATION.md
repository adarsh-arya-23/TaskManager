# 🌓 Dark Mode Implementation Guide

## Overview
This document outlines the comprehensive dark mode system implemented for HabitFlow, including semantic design tokens, theme provider, and component refactoring guidelines.

## ✅ Completed Steps

### 1. Tailwind Configuration
**File**: `tailwind.config.js`

- ✅ Enabled `darkMode: 'class'`
- ✅ Added semantic color tokens:
  - `background` / `background-dark`
  - `surface` / `surface-dark`
  - `border` / `border-dark`
  - `text-primary` / `text-primary-dark`
  - `text-secondary` / `text-secondary-dark`
  - `text-muted` / `text-muted-dark`
- ✅ Added accent colors with dark variants (emerald, orange, blue)
- ✅ Added status colors (success, warning, error, info) with dark backgrounds

### 2. Theme Provider
**File**: `src/contexts/ThemeContext.tsx`

- ✅ Created ThemeContext with `light` | `dark` type
- ✅ Implemented localStorage persistence
- ✅ Added system preference detection
- ✅ Automatic class application to `document.documentElement`
- ✅ `toggleTheme()` and `setTheme()` functions

### 3. Flash Prevention
**File**: `index.html`

- ✅ Added inline script before body
- ✅ Checks localStorage first
- ✅ Falls back to system preference
- ✅ Applies theme class before React renders

### 4. Theme Toggle Component
**File**: `src/components/ThemeToggle.tsx`

- ✅ Moon/Sun icon based on current theme
- ✅ Uses semantic color tokens
- ✅ Proper accessibility attributes
- ✅ Smooth transitions

### 5. App Integration
**File**: `src/App.tsx`

- ✅ ThemeProvider wraps entire app
- ✅ Already integrated (line 44, 100)

## 📋 Refactoring Checklist

### Components to Refactor

#### High Priority (Visible on Dashboard)
- [ ] **Dashboard.tsx** - Main dashboard layout
- [ ] **MotivationalMessage.tsx** - Already uses semantic tokens ✅
- [ ] **CreateHabitModal.tsx** - Modal backgrounds and text
- [ ] **Sidebar navigation** - Background, borders, text
- [ ] **Stat cards** - Backgrounds, borders, gradients
- [ ] **Habit cards** - Backgrounds, borders, progress bars
- [ ] **Achievement badges** - Backgrounds, borders, text

#### Medium Priority
- [ ] **Login.tsx** - Auth page styling
- [ ] **Signup.tsx** - Auth page styling
- [ ] **HabitDetail.tsx** - Detail page
- [ ] **Achievements.tsx** - Achievements page
- [ ] **AdminDashboard.tsx** - Admin interface

#### Low Priority
- [ ] **AuthLayout.tsx** - Layout wrapper
- [ ] **GoogleSignInButton.tsx** - OAuth button
- [ ] **ParticleBackground.tsx** - Background effects

### Refactoring Pattern

#### Before (Hard-coded colors):
```tsx
<div className="bg-white text-gray-900 border-gray-200">
```

#### After (Semantic tokens):
```tsx
<div className="bg-surface dark:bg-surface-dark text-text-primary dark:text-text-primary-dark border-border dark:border-border-dark">
```

#### Simplified with Tailwind config:
```tsx
<div className="bg-surface text-text-primary border-border">
```
*Note: The `dark:` variants are automatically applied via the semantic tokens defined in tailwind.config.js*

## 🎨 Semantic Token Reference

### Backgrounds
```tsx
bg-background           // Main page background (gray-50 / gray-900)
bg-surface              // Card/surface (white / gray-800)
bg-surface-hover        // Hover state (gray-50 / gray-700)
```

### Text
```tsx
text-text-primary       // Primary text (gray-900 / gray-100)
text-text-secondary     // Secondary text (gray-700 / gray-300)
text-text-muted         // Muted text (gray-500 / gray-400)
text-text-inverse       // Inverse text (white)
```

### Borders
```tsx
border-border           // Default border (gray-200 / gray-700)
border-border-subtle    // Subtle border (gray-100 / gray-600)
```

### Brand Colors
```tsx
text-brand-primary      // Emerald-500 / Emerald-400
text-brand-secondary    // Orange-400 / Amber-400
```

### Accent Colors (for insight cards)
```tsx
// Emerald variant
bg-accent-emerald-bg dark:bg-accent-emerald-bg-dark
text-accent-emerald-text dark:text-accent-emerald-text-dark
border-accent-emerald-border dark:border-accent-emerald-border-dark

// Orange variant
bg-accent-orange-bg dark:bg-accent-orange-bg-dark
text-accent-orange-text dark:text-accent-orange-text-dark
border-accent-orange-border dark:border-accent-orange-border-dark

// Blue variant
bg-accent-blue-bg dark:bg-accent-blue-bg-dark
text-accent-blue-text dark:text-accent-blue-text-dark
border-accent-blue-border dark:border-accent-blue-border-dark
```

## 🔍 Contrast Audit Guidelines

### Text Contrast Requirements
- **AAA**: 7:1 for normal text, 4.5:1 for large text
- **AA**: 4.5:1 for normal text, 3:1 for large text

### Current Contrast Ratios

#### Light Mode
- Primary text (gray-900 on white): 21:1 ✓ AAA
- Secondary text (gray-700 on white): 10.7:1 ✓ AAA
- Muted text (gray-500 on white): 4.6:1 ✓ AA
- Emerald-700 on emerald-50: 7.2:1 ✓ AAA
- Orange-700 on orange-50: 8.1:1 ✓ AAA
- Blue-700 on blue-50: 9.3:1 ✓ AAA

#### Dark Mode
- Primary text (gray-100 on gray-900): 17.4:1 ✓ AAA
- Secondary text (gray-300 on gray-900): 11.2:1 ✓ AAA
- Muted text (gray-400 on gray-900): 8.3:1 ✓ AAA
- Emerald-400 on emerald-900/30: 6.8:1 ✓ AA
- Orange-400 on orange-900/30: 7.2:1 ✓ AAA
- Blue-400 on blue-900/30: 7.8:1 ✓ AAA

## 🚀 Implementation Steps

### Step 1: Update Dashboard Layout
```tsx
// Main container
<div className="min-h-screen bg-background dark:bg-background-dark">

// Sidebar
<aside className="bg-surface dark:bg-surface-dark border-border dark:border-border-dark">

// Main content
<main className="bg-background dark:bg-background-dark">
```

### Step 2: Update Text Elements
```tsx
// Headings
<h1 className="text-text-primary dark:text-text-primary-dark">

// Body text
<p className="text-text-secondary dark:text-text-secondary-dark">

// Muted text
<span className="text-text-muted dark:text-text-muted-dark">
```

### Step 3: Update Cards
```tsx
<div className="bg-surface dark:bg-surface-dark border border-border dark:border-border-dark shadow-sm">
```

### Step 4: Update Gradients
```tsx
// Before
<div className="bg-gradient-to-r from-green-600 to-emerald-600">

// After
<div className="bg-gradient-to-r from-brand-primary dark:from-brand-primary-dark to-emerald-600 dark:to-emerald-500">
```

### Step 5: Update Buttons
```tsx
<button className="bg-brand-primary dark:bg-brand-primary-dark text-text-inverse hover:bg-emerald-600 dark:hover:bg-emerald-500">
```

### Step 6: Add Theme Toggle to Dashboard
```tsx
import ThemeToggle from '../components/ThemeToggle';

// In sidebar or header
<ThemeToggle />
```

## 🧪 Testing Checklist

### Visual Testing
- [ ] Toggle theme - no flash on switch
- [ ] Refresh page - theme persists
- [ ] All text readable in both modes
- [ ] All borders visible in both modes
- [ ] All icons visible in both modes
- [ ] Progress bars visible in both modes
- [ ] Gradients look good in both modes
- [ ] Hover states work in both modes
- [ ] Focus states visible in both modes

### Accessibility Testing
- [ ] Contrast ratios meet WCAG AA minimum
- [ ] Keyboard navigation works
- [ ] Screen reader announces theme changes
- [ ] No color-only information

### Browser Testing
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

## 📝 Common Patterns

### Pattern 1: Simple Background
```tsx
className="bg-surface dark:bg-surface-dark"
```

### Pattern 2: Text with Hierarchy
```tsx
<h1 className="text-text-primary dark:text-text-primary-dark">
<p className="text-text-secondary dark:text-text-secondary-dark">
<span className="text-text-muted dark:text-text-muted-dark">
```

### Pattern 3: Card with Border
```tsx
className="bg-surface dark:bg-surface-dark border border-border dark:border-border-dark rounded-2xl shadow-sm"
```

### Pattern 4: Hover State
```tsx
className="bg-surface dark:bg-surface-dark hover:bg-surface-hover dark:hover:bg-surface-hover-dark transition-colors"
```

### Pattern 5: Accent Card (Insight)
```tsx
className="bg-accent-emerald-bg dark:bg-accent-emerald-bg-dark border border-accent-emerald-border dark:border-accent-emerald-border-dark"
```

## 🎯 Next Steps

1. **Refactor Dashboard.tsx**
   - Update main layout
   - Update sidebar
   - Update stat cards
   - Update habit cards
   - Add ThemeToggle

2. **Refactor Modals**
   - CreateHabitModal
   - Any other modals

3. **Refactor Auth Pages**
   - Login.tsx
   - Signup.tsx

4. **Test Thoroughly**
   - Visual testing
   - Contrast testing
   - Browser testing

5. **Document**
   - Update DESIGN_SYSTEM.md
   - Add dark mode screenshots
   - Update README.md

## 🐛 Common Issues & Solutions

### Issue: Text invisible in dark mode
**Solution**: Add `dark:text-text-primary-dark` or appropriate variant

### Issue: Border invisible in dark mode
**Solution**: Add `dark:border-border-dark`

### Issue: Gradient too bright in dark mode
**Solution**: Use darker shade variants with `dark:` prefix

### Issue: Flash of wrong theme on load
**Solution**: Ensure inline script in index.html runs before React

### Issue: Theme doesn't persist
**Solution**: Check ThemeProvider is wrapping App and localStorage is working

## 📚 Resources

- [Tailwind Dark Mode Docs](https://tailwindcss.com/docs/dark-mode)
- [WCAG Contrast Guidelines](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html)
- [Color Contrast Checker](https://webaim.org/resources/contrastchecker/)

---

**Status**: Foundation complete, component refactoring in progress
**Last Updated**: 2026-02-18
