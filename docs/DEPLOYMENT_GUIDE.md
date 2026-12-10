# HabitFlow Deployment Guide

This document describes the deployed three-service architecture observed in the repository and distinguishes **verified configuration files** from **platform dashboard settings** that must be configured in Vercel, Render, MongoDB Atlas, and Google Cloud Console.

---

## 1. Verified vs. Platform Configuration Overview

| Component | Verified in Repository | Platform / Dashboard Setting (Configure Outside Git) |
|---|---|---|
| **Frontend Hosting (Vercel)** | [`vercel.json`](../vercel.json) rewrites `/(.*)` → `/index.html`; `npm run build` outputs `dist/` | Vercel build settings (`npm run build`, output `dist`), `VITE_GOOGLE_CLIENT_ID`, optional `VITE_API_URL` |
| **Frontend API Target** | [`src/utils/api.ts`](../src/utils/api.ts) uses `VITE_API_URL` or defaults in production to `https://taskmanager-mxeg.onrender.com/api` | Update `VITE_API_URL` if backend Render URL changes |
| **Backend Hosting (Render)** | [`server/package.json`](../server/package.json) (`npm start` → `node server.js`), `/api/health` endpoint | Render Root Directory `server`, Build Command `npm install`, Start Command `npm start`, env variables |
| **Database (MongoDB Atlas)** | `mongoose.connect(process.env.MONGODB_URI)` in `server/server.js` | Atlas cluster network allowlist & database credentials |

---

## 2. Backend Deployment (Render)

1. **Service Configuration:**
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health` (returns HTTP `200` `{ "status": "ok", "message": "Server is running" }`)
2. **Required Environment Variables on Render:**
   - `NODE_ENV=production`
   - `MONGODB_URI`: Production Atlas connection string
   - `JWT_SECRET`: High-entropy random secret (at least 32 random bytes; never reuse development placeholders)
   - `GOOGLE_CLIENT_ID`: Matching Google Cloud OAuth Web Client ID
   - `FRONTEND_URL`: Exact Vercel production origin (e.g., `https://task-manager-kappa-coral.vercel.app`)
   - `ALLOWED_ORIGINS`: Comma-separated list if serving additional custom domains or Vercel preview domains

---

## 3. Frontend Deployment (Vercel)

1. **Build Configuration:**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build` (runs `tsc && vite build`)
   - **Output Directory:** `dist`
   - **SPA Routing:** Checked-in [`vercel.json`](../vercel.json) automatically routes deep links (`/login`, `/dashboard`, `/habit/:id`, `/achievements`, `/admin`) to `/index.html`.
2. **Environment Variables on Vercel:**
   - `VITE_GOOGLE_CLIENT_ID`: Web Client ID matching `GOOGLE_CLIENT_ID` on Render
   - `VITE_API_URL`: Backend `/api` base URL (optional if targeting existing `https://taskmanager-mxeg.onrender.com/api`)

---

## 4. Google OAuth Cloud Console Configuration

In Google Cloud Console → **Credentials** → OAuth 2.0 Web Client:
- **Authorized JavaScript origins:** Add your exact Vercel URL(s) (e.g., `https://task-manager-kappa-coral.vercel.app`) alongside `http://localhost:3000` for development.
- Without the exact HTTPS origin registered, Google sign-in popups fail with `origin_mismatch`.

---

## 5. Recommended Deployment Sequence & Post-Deploy Checks

1. Deploy backend changes to Render first and wait for `/api/health` to return `200 OK`.
2. Deploy frontend changes to Vercel.
3. Run post-deployment verification carefully:
   - Inspect [`index.html`](../index.html) metadata, `/favicon.svg` SVG icon (`200`), and light/dark Landing view at `/`.
   - Verify unknown deep links (e.g., `/dashboard` directly loaded in browser) resolve via `vercel.json` rewrite without Vercel `404`.
   - Confirm email signup/login, failed credential login inline error display, Google OAuth (`POST /api/auth/google`), and CORS headers against live Render endpoint.
   - Verify non-admin users cannot access `/admin` UI or `/api/admin/*` endpoints.
4. **Cold-Start Note:** On Render free-tier instances, the first API request after idle spin-down can take 30+ seconds; client Axios uses a `35000ms` timeout (`src/utils/api.ts`).

