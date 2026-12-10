# Screenshot Capture Checklist

Automated headless browser binaries (`Chrome`, `Edge`, `Playwright`) were not present in the documentation build environment, so screenshots have not been committed yet. Follow this checklist to capture verified visuals against a local or controlled test workspace without exposing personal data, JWTs, credentials, or real user emails.

## Capture Rules

- **Format:** Optimized `.webp` (or `.png`) saved in this directory (`docs/assets/screenshots/`).
- **Framing:** Clean viewport capture without browser developer tools, extensions bar, bookmarks bar, or OS taskbar chrome.
- **Demo Account:** Use seeded synthetic habits (for example: *Morning Mobility*, *Deep Reading*, *Evening Hydration*) and a disposable test admin/user account. Never capture production user records or real emails.

## Required Captures

| Filename | Route | Theme | Viewport | Focus / State |
|---|---|---|---|---|
| `landing-page.webp` | `/` | Dark | `1440x900` | Editorial Hero + Habit Rhythm Stage above the fold |
| `login.webp` | `/login` | Dark | `1440x900` | Split login view + HabitFlow Companion (`welcome` state) |
| `signup.webp` | `/signup` | Light | `1440x900` | Registration form + companion look-toward-input state |
| `dashboard-dark.webp` | `/dashboard` | Dark | `1440x900` | Greeting header, 4 KPI tiles, habit grid, Achievement Spotlight |
| `dashboard-light.webp` | `/dashboard` | Light | `1440x900` | Light theme parity across sidebar, KPIs, and habit cards |
| `habit-creation.webp` | `/dashboard` | Dark | `1440x900` | `CreateHabitModal` showing Quick Templates or Custom Icon grid |
| `habit-detail.webp` | `/habit/:habitId` | Dark | `1440x900` | Activity Calendar, 12-week Heatmap, 30-day Trend Chart, Insights rail |
| `achievements.webp` | `/achievements` | Dark | `1440x900` | Collectible medallion gallery + tier breakdown |
| `admin-dashboard.webp` | `/admin` | Dark | `1440x900` | Platform KPIs, User Directory table, Category Chart, Operations rail |
| `mobile-dashboard.webp` | `/dashboard` | Light | `375x812` | Mobile top bar + responsive KPI/habit stacking |

## Recommended Local Capture Flow

1. Start the backend (`npm run server`) pointing at a local/sandbox database (`NODE_ENV=development`).
2. Start the frontend (`npm run dev`) on `http://localhost:3000`.
3. Capture viewports via Chrome DevTools **Device Mode** (`Cmd/Ctrl + Shift + M` → **Capture screenshot**) and optimize to WebP before committing.
4. Once captured, embed them in the **Visual Walkthrough** section of the root [`README.md`](../../../README.md).

