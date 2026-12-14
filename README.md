# ALbaraka GYM — Website, Member Portal & Admin SaaS Dashboard

Full-stack gym & fitness center web application for **ALbaraka GYM** (Cité Dar Chaabane, Sidi Alouane 5190) built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, **Framer Motion**, **Lucide React**, and **Prisma + SQLite**.

## Features

- **Public Website (`/`):**
  - High-energy dark-mode hero with opening hours (`Tue–Sun · 10:00 – 21:00`, `Monday · Closed`) and Sidi Alouane location highlights
  - Interactive training program cards (**Bodybuilding**, **Cardio**, **CrossFit**, **Personal Training**) with detail modals
  - Location & contact section with Google Plus Code (`9W8W+F9 Sidi Alouane`), phone (`+216 53 260 324`), and Google Maps directions
  - Direct navbar access to **Member Login** and **Admin Access**

- **Member Portal (`/member`, `/member/login`):**
  - Phone number (`+216 XX XXX XXX`) and personal PIN/password login backed by `HttpOnly` signed session cookies
  - Personal pass dashboard displaying **Active / Expiring Soon / Expired** status, **Start Date**, **Expiration Date**, and **Remaining Days** countdown with real-time cross-tab & polling sync

- **Admin Command Center (`/admin`, `/admin/login`):**
  - Protected by server-side `.env` `ADMIN_PASSWORD`, rate-limited login (max 5 failed attempts), Next.js `proxy.ts` route protection, and `HttpOnly` HMAC-SHA256 session cookies
  - SaaS workspace with `⌘K` Command Palette, KPI cards (Active Members, Expiring Soon ≤ 5 days, Expired Passes, Monthly Revenue in **DT**), Roster Health Distribution, and Active Tier Mix
  - Full member CRUD with automatic End Date calculation (`50 DT` monthly, `135 DT` quarterly, `480 DT` annual), manual date override, auto/custom Login PIN management, 1-click `+1M` / `+3M` / `+1Y` renewals, instant search, status/plan filters, and CSV export

## Setup

1. Copy `.env.example` to `.env` and configure `ADMIN_PASSWORD` and `AUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies, initialize SQLite, and start the server:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

Open `http://localhost:3000` in your browser.

## Database Utilities

- `npm run db:push` — Sync Prisma schema to SQLite (`prisma/dev.db`)
- `npm run db:seed` — Populate sample gym members (optional)
- `node prisma/clear.mjs` — Remove all member records from the database
