# HabitFlow Design System

## 🎨 Color Palette

### Primary Colors
- **Green Primary**: `from-green-500 to-emerald-600` (Gradients)
- **Green Solid**: `#10b981` (emerald-500)
- **Green Light**: `#d1fae5` (green-100)
- **Green Dark**: `#047857` (green-700)

### Secondary Colors
- **Orange/Fire**: `from-orange-400 to-red-500` (Streaks)
- **Yellow/Gold**: `from-yellow-400 to-orange-500` (Achievements)
- **Blue/Info**: `from-blue-400 to-indigo-500` (Completions)

### Neutral Colors
- **Gray 900**: `#111827` (Primary text)
- **Gray 800**: `#1f2937` (Secondary text)
- **Gray 700**: `#374151` (Tertiary text)
- **Gray 600**: `#4b5563` (Muted text)
- **Gray 500**: `#6b7280` (Placeholder)
- **Gray 200**: `#e5e7eb` (Borders)
- **Gray 100**: `#f3f4f6` (Backgrounds)

### Semantic Colors
- **Success**: Green palette
- **Warning**: Yellow/Amber palette
- **Error**: Red palette (`from-red-500 to-orange-500`)
- **Info**: Blue palette

## 📐 Spacing System

### Base Unit: 4px (0.25rem)

- **xs**: 2px (0.5)
- **sm**: 4px (1)
- **md**: 8px (2)
- **lg**: 12px (3)
- **xl**: 16px (4)
- **2xl**: 20px (5)
- **3xl**: 24px (6)
- **4xl**: 32px (8)
- **5xl**: 40px (10)
- **6xl**: 48px (12)

### Common Patterns
- **Card padding**: `p-6` (24px)
- **Section spacing**: `mb-12` or `mb-14` (48-56px)
- **Element gap**: `gap-4` or `gap-6` (16-24px)
- **Button padding**: `px-6 py-3` (24px × 12px)

## 🔲 Border Radius

### Standard Sizes
- **sm**: `rounded-lg` (0.5rem / 8px)
- **md**: `rounded-xl` (0.75rem / 12px)
- **lg**: `rounded-2xl` (1rem / 16px)
- **xl**: `rounded-3xl` (1.5rem / 24px)
- **full**: `rounded-full` (9999px)

### Usage Patterns
- **Cards**: `rounded-2xl`
- **Buttons**: `rounded-xl`
- **Icons**: `rounded-xl` or `rounded-full`
- **Badges**: `rounded-full`
- **Progress bars**: `rounded-full`

## 🌑 Shadows

### Elevation System
- **sm**: `shadow-md` - Subtle elevation
- **md**: `shadow-lg` - Default cards
- **lg**: `shadow-xl` - Elevated cards
- **xl**: `shadow-2xl` - Prominent elements

### Colored Shadows
- **Green**: `shadow-green-500/30` (default), `shadow-green-500/40` (hover)
- **Yellow**: `shadow-yellow-500/30` (default), `shadow-yellow-500/40` (hover)
- **Orange**: `shadow-orange-500/40`

### Usage
- **Resting state**: `shadow-lg`
- **Hover state**: `shadow-2xl`
- **Active buttons**: Colored shadows

## 🎭 Glassmorphism

### Standard Pattern
```css
bg-white/70 backdrop-blur-md border border-white/50
```

### Variations
- **Strong**: `bg-white/80 backdrop-blur-md`
- **Light**: `bg-white/60 backdrop-blur-sm`
- **Colored**: `bg-green-50/80 backdrop-blur-md`

## 📝 Typography

### Font Families
- **Headings**: `font-family: 'Outfit', sans-serif`
- **Body**: `font-family: 'Inter', sans-serif`

### Scale
- **5xl**: `text-5xl` (48px) - Main welcome
- **4xl**: `text-4xl` (36px) - Section headers, stat numbers
- **3xl**: `text-3xl` (30px) - Subsection headers
- **2xl**: `text-2xl` (24px) - Card titles
- **xl**: `text-xl` (20px) - Habit titles, large stats
- **lg**: `text-lg` (18px) - Descriptions
- **base**: `text-base` (16px) - Body text
- **sm**: `text-sm` (14px) - Helper text
- **xs**: `text-xs` (12px) - Labels

### Weights
- **bold**: `font-bold` (700) - Headlines, numbers
- **semibold**: `font-semibold` (600) - Labels, buttons
- **medium**: `font-medium` (500) - Body emphasis
- **normal**: `font-normal` (400) - Body text

### Line Heights
- **tight**: `leading-tight` - Large headings
- **relaxed**: `leading-relaxed` - Body text, descriptions

## 🎴 Card System

### Base Card
```tsx
className="relative bg-white/70 backdrop-blur-md rounded-2xl p-6 shadow-lg border border-white/50 overflow-hidden"
```

### Interactive Card
```tsx
className="group relative bg-white/70 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-white/50 hover:border-green-300/50 overflow-hidden"
```

### Stat Card
```tsx
className="group relative bg-white/70 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-white/50 hover:border-{color}-200/50 overflow-hidden"
```

### Empty State Card
```tsx
className="relative bg-gradient-to-br from-white/90 via-{color}-50/80 to-{color}-50/90 backdrop-blur-md rounded-2xl p-16 text-center shadow-2xl border-2 border-{color}-200/50 overflow-hidden"
```

## 🏷️ Badge System

### Streak Badge
```tsx
className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-white text-sm font-semibold shadow-md"
```

### Count Badge
```tsx
className="inline-flex items-center justify-center px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full text-white text-sm font-semibold shadow-md"
```

### Status Badge
```tsx
className="px-2 py-1 bg-{color}-100 text-{color}-700 rounded-md text-xs font-medium"
```

## 📊 Progress Bar System

### Standard Progress Bar
```tsx
<div className="h-2 bg-gray-200 rounded-full overflow-hidden">
  <div className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-700 shadow-sm" style={{ width: `${percentage}%` }} />
</div>
```

### Labeled Progress Bar
```tsx
<div className="mb-5">
  <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
    <span className="font-medium">Current Progress</span>
    <span className="font-semibold text-green-600">{current}/{total} days</span>
  </div>
  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
    <div className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-700" style={{ width: `${percentage}%` }} />
  </div>
</div>
```

## 🔘 Button System

### Primary Button
```tsx
className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all focus-ring active-scale"
```

### Secondary Button
```tsx
className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/60 text-gray-700 font-semibold shadow-md hover:shadow-lg hover:bg-white/80 transition-all focus-ring active-press"
```

### Danger Button
```tsx
className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-red-50 to-red-100/50 text-red-600 hover:from-red-100 hover:to-red-200/50 hover:shadow-md transition-all focus-ring active-press"
```

### Icon Button
```tsx
className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-white/60 hover:shadow-md hover:text-gray-800 transition-all backdrop-blur-sm group focus-ring active-press"
```

## 🎯 Icon System

### Icon Container (Stat Cards)
```tsx
className="w-14 h-14 bg-gradient-to-br from-{color}-400 via-{color}-500 to-{color}-600 rounded-xl flex items-center justify-center shadow-lg shadow-{color}-500/40 group-hover:scale-110 transition-transform duration-300"
```

### Icon Container (Empty States)
```tsx
className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-{color}-100 to-{color}-100 rounded-2xl mb-4 shadow-lg"
```

### Icon Container (Habits)
```tsx
className="w-16 h-16 bg-gradient-to-br from-{color}-400 to-{color}-600 rounded-2xl flex items-center justify-center shadow-lg shadow-{color}-500/30 group-hover:scale-110 transition-transform duration-300"
```

## ⚡ Animation System

### Timing
- **Fast**: 200ms - Button presses, quick feedback
- **Standard**: 300ms - Hover states, transitions
- **Smooth**: 400-600ms - Entrance animations
- **Slow**: 700ms+ - Progress bars, special effects

### Easing
- **Standard**: `cubic-bezier(0.4, 0, 0.2, 1)`
- **Ease-out**: `ease-out` - Entrances
- **Ease-in-out**: `ease-in-out` - Loops

### Common Animations
- **Hover lift**: `hover:-translate-y-1`
- **Icon scale**: `group-hover:scale-110`
- **Active press**: `active:scale-0.98`
- **Fade in up**: `animate-fade-in-up opacity-0`
- **Stagger**: `stagger-1` through `stagger-6`

## 🎨 Gradient Patterns

### Primary Gradients
- **Green**: `from-green-500 via-emerald-500 to-teal-600`
- **Orange**: `from-orange-400 via-orange-500 to-red-500`
- **Yellow**: `from-yellow-400 via-amber-500 to-orange-500`
- **Blue**: `from-blue-400 via-blue-500 to-indigo-600`

### Background Gradients
- **Green subtle**: `from-green-500/5 to-emerald-500/10`
- **Yellow subtle**: `from-yellow-400/10 via-amber-400/5 to-orange-400/10`
- **Mint**: `from-emerald-50 via-green-50 to-teal-50`

## 📱 Responsive Breakpoints

### Grid Patterns
- **Mobile**: `grid-cols-1`
- **Tablet**: `md:grid-cols-2`
- **Desktop**: `lg:grid-cols-3`

### Common Usage
- **Stats**: 1 → 3 columns
- **Habits**: 1 → 2 → 3 columns
- **Badges**: Horizontal scroll (no breakpoints)

## ♿ Accessibility

### Focus States
- **Ring**: `focus-ring` or `focus-ring-inset`
- **Color**: Green (#10b981)
- **Width**: 2px
- **Offset**: 2px (or -2px for inset)

### Interactive Elements
- **Keyboard**: `tabIndex={0}` for custom clickables
- **Role**: `role="button"` for non-button clickables
- **ARIA**: Descriptive labels and titles

### Motion
- **Reduced motion**: All animations respect `prefers-reduced-motion`
- **Duration**: Set to 0.01ms for reduced-motion users

## 🎯 Usage Examples

### Stat Card Example
```tsx
<div className="group relative bg-white/70 backdrop-blur-md rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-white/50 hover:border-orange-200/50 overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
  <div className="relative">
    <div className="flex items-center justify-between mb-4">
      <div className="w-14 h-14 bg-gradient-to-br from-orange-400 via-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/40 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-7 h-7 text-white" />
      </div>
      <div className="text-right">
        <p className="text-4xl font-bold text-gray-900 mb-1 number-transition">{value}</p>
        <p className="text-sm text-gray-600 font-semibold uppercase tracking-wide">Label</p>
      </div>
    </div>
    <div className="h-2 bg-gradient-to-r from-orange-400 to-red-500 rounded-full shadow-inner"></div>
  </div>
</div>
```

### Habit Card Example
```tsx
<div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 cursor-pointer border-2 border-gray-200/50 hover:border-green-300/50 overflow-hidden focus-ring-inset" tabIndex={0} role="button">
  <div className="absolute inset-0 bg-gradient-to-br from-green-500/0 to-emerald-500/0 group-hover:from-green-500/5 group-hover:to-emerald-500/5 transition-all duration-300"></div>
  <div className="relative z-10">
    {/* Card content */}
  </div>
</div>
```

## 🔄 Consistency Checklist

- [ ] All cards use `rounded-2xl`
- [ ] All buttons use `rounded-xl`
- [ ] All icons use consistent sizing (w-14 h-14 for stats, w-16 h-16 for habits)
- [ ] All gradients follow the defined patterns
- [ ] All shadows use the elevation system
- [ ] All interactive elements have focus states
- [ ] All animations use standard timing (200/300/700ms)
- [ ] All text follows the typography scale
- [ ] All spacing follows the 4px grid
- [ ] All colors come from the defined palette
