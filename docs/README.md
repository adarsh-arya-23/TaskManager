# HabitFlow Documentation Hub

Welcome to the canonical engineering documentation for **HabitFlow**. Every technical specification in this directory has been verified directly against the repository source code.

## Recommended Reading Paths

| Audience | Suggested Path |
|---|---|
| **New Contributor / Developer** | [Root README](../README.md) → [Development Guide](DEVELOPMENT_GUIDE.md) → [Architecture](ARCHITECTURE.md) → [Testing](TESTING.md) |
| **Backend / API Engineer** | [API Documentation](API_DOCUMENTATION.md) → [Database Design](DATABASE_DESIGN.md) → [System Design](SYSTEM_DESIGN.md) → [Authentication & Security](AUTHENTICATION_AND_SECURITY.md) |
| **Frontend / Design Systems Engineer** | [Architecture](ARCHITECTURE.md) → [Design Decisions](DESIGN_DECISIONS.md) → [`design-system/habitflow/MASTER.md`](../design-system/habitflow/MASTER.md) |
| **Security & Operations Reviewer** | [Authentication & Security](AUTHENTICATION_AND_SECURITY.md) → [Deployment Guide](DEPLOYMENT_GUIDE.md) → [Testing](TESTING.md) |

## Document Inventory

| File | Scope & Responsibilities |
|---|---|
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | High-level topology, frontend layered modules, Express middleware pipeline, error boundaries, and hosting architecture. |
| [`SYSTEM_DESIGN.md`](SYSTEM_DESIGN.md) | Behavioral walkthroughs & Mermaid diagrams for auth, daily completions, duplicate protection, streaks, XP, badges, analytics, exports, and admin guards. |
| [`DATABASE_DESIGN.md`](DATABASE_DESIGN.md) | Mongoose schemas (`User`, `Habit`, `DailyLog`), ER diagram, index rules, cascade deletes, and consistency trade-offs. |
| [`API_DOCUMENTATION.md`](API_DOCUMENTATION.md) | Verified HTTP methods, auth requirements, validation rules, status codes, and example JSON payloads across `/api/*`. |
| [`DESIGN_DECISIONS.md`](DESIGN_DECISIONS.md) | ADR-style rationale, alternatives, and trade-offs for key technical and UI system choices. |
| [`AUTHENTICATION_AND_SECURITY.md`](AUTHENTICATION_AND_SECURITY.md) | Credential hashing, JWT verification, Google OAuth verification, admin self-protection, CORS policy, known gaps, and security checklist. |
| [`DEVELOPMENT_GUIDE.md`](DEVELOPMENT_GUIDE.md) | Prerequisites, PowerShell & Unix install commands, environment configuration, MongoDB Atlas setup, and troubleshooting. |
| [`DEPLOYMENT_GUIDE.md`](DEPLOYMENT_GUIDE.md) | Verified Vercel + Render + MongoDB Atlas deployment pipeline, required env configuration, and verification steps. |
| [`TESTING.md`](TESTING.md) | Automated Node test suite, TypeScript/Vite build checks, preview probing, known coverage gaps, and manual QA checklist. |
| [`portfolio/PORTFOLIO_CASE_STUDY.md`](portfolio/PORTFOLIO_CASE_STUDY.md) | Historical product & UX case study archive documenting early design rationale. |

## Assets & Related Documentation

- **Brand Vector Assets (`docs/assets/branding/`):** Copied from [`src/assets/brand/`](../src/assets/brand/) containing official *Convergent Keystone H* light, dark, symbol, and app-icon SVGs used across documentation and the application.
- **Screenshots (`docs/assets/screenshots/`):** See [`docs/assets/screenshots/README.md`](assets/screenshots/README.md) for the exact viewport capture checklist and sanitized demo data guidelines.
- **Design System Specifications:** Complete visual tokens, component standards, and page layouts live in [`design-system/habitflow/`](../design-system/habitflow/MASTER.md) (`MASTER.md`, `APP_DESIGN_SYSTEM.md`, and `pages/*.md`).
- **Archived Portfolio Case Study:** Historical narrative notes live in [`docs/portfolio/PORTFOLIO_CASE_STUDY.md`](portfolio/PORTFOLIO_CASE_STUDY.md); always treat the numbered guides above and `design-system/habitflow/` as the current technical source of truth.

