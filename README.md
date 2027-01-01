
# QRForge

**Create. Customize. Track. Connect.**

QRForge is a full-stack QR code generation and management platform featuring real custom QR rendering, dynamic QR codes with live-editable destinations, real scan analytics, bulk generation, team workspaces with role-based permissions, and an AI assistant.

Built with React/TypeScript on the frontend and Node/Express/Prisma on the backend.

---

## 1. Project Overview

QRForge lets you create, style, and manage QR codes for businesses, restaurants, events, marketing campaigns, and personal use.

Unlike a basic "text → QR → PNG" tool, QRForge includes:

- **Custom QR Rendering Engine:** Not a canned template. Every dot style, eye style, gradient, logo, and frame genuinely changes the rendered SVG.
- **Dynamic QR Codes:** Real backend redirect (`/q/:id`) so the destination can change after printing.
- **Real Analytics:** Built only from actually recorded scans — nothing is fabricated.
- **Bulk Generation:** Generate QR codes from CSV with live progress and ZIP export.
- **Team Workspaces:** Real, server-enforced Owner/Admin/Editor/Viewer permissions.
- **AI Assistant:** Works in demo mode out of the box and upgrades to live Claude responses if you add an API key.

---

## 2. Features

| Area | What's Included |
|---|---|
| QR Types | URL, Text, Email, Phone, SMS, WiFi, vCard, MeCard, Event, Social, Maps, Payment, Menu, PDF, Image, Video, Landing Page, Product, Business |
| Customization | Foreground/background colors, gradients, 6 dot styles, 3 eye styles, frames + CTA labels, logo upload with readability warnings, 4 error-correction levels |
| Export | PNG, JPG, WebP, SVG, PDF — all real conversions (sharp/pdfkit), no fake downloads |
| Static & Dynamic QR | Dynamic QR redirects through `/q/:id`; changing the destination never requires a new QR image |
| Management | Search, filter, sort, folders, campaigns, duplicate, pause/activate, delete, version history, activity history |
| Analytics | Real scan tracking: device, browser, OS, country, daily/weekly/monthly trends, per-QR and account-wide dashboards |
| Bulk | CSV upload, background-processed generation with live progress, ZIP download of PNGs; bulk export of existing QR codes too |
| Team | Workspaces, invite by email, Owner/Admin/Editor/Viewer roles enforced server-side, audit log |
| Brand Kit | Save default colors/CTA/logo per brand |
| AI Assistant | Rule-based demo mode by default; live Claude-powered mode if you add an API key |
| Auth | JWT + rotating refresh tokens, bcrypt password hashing, rate-limited login/register |
| UI | Light/dark/system theme, responsive (desktop/tablet/mobile), command palette (Ctrl+K), toasts, skeleton loading, empty/error states |

---

## 3. Technology Stack

### Frontend

- React 18
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui-style components (Radix primitives)
- Framer Motion
- Recharts
- React Hook Form
- Zod
- Zustand
- React Router

### Backend

- Node.js
- Express
- TypeScript
- Prisma ORM
- JWT Authentication
- Zod Validation

### Database

- SQLite by default (zero-config local development).
- The Prisma schema is written to be PostgreSQL-compatible — see Section 8.

### QR Generation

- Custom SVG rendering engine built on top of the `qrcode` library's raw matrix output (not a template).
- `sharp` for raster conversion.
- `pdfkit` for PDF export.

### AI

- Optional live integration with the Anthropic API.
- Graceful rule-based fallback with no external dependency required.

---

## 4. Requirements

Before running QRForge, make sure you have:

- Node.js 18 or later (check with `node -v`).
- npm (comes with Node.js).
- Windows 10/11 with PowerShell, or any OS with a terminal.
- No paid services required to run the full demo.

---

## 5. Installation (Windows / PowerShell)

### Step 1: Extract and Open the Project

Extract `QRForge.zip` and open the folder in VS Code.

Open the terminal and run:

```powershell
cd QRForge
```

### Step 2: Run the Setup Script

```powershell
.\setup.ps1
```

The setup script installs dependencies, creates `.env`, and sets up the database.

### If PowerShell Blocks Script Execution

Run this once first:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Alternatively, use the Command Prompt version:

```cmd
setup.bat
```

### Manual Installation

If you prefer not to use the setup script, run these commands from the QRForge root folder.

**1. Backend Dependencies, Environment, and Database**

```powershell
cd backend

npm install

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}

npx prisma generate
npx prisma migrate dev --name init

npm run seed

cd ..
```

**2. Frontend Dependencies**

```powershell
cd frontend

npm install

cd ..
```

**3. Root Dependency for the Combined Development Command**

```powershell
npm install
```

The setup script runs the same steps automatically.

Use `setup.ps1` in PowerShell or `setup.bat` in Command Prompt.

---

## 6. Environment Variables

Copy `backend/.env.example` to `backend/.env`.

Defaults work out of the box with SQLite. You only need to change things if you want PostgreSQL, live AI, or Stripe.

```env
PORT=4000
NODE_ENV=development
APP_URL=http://localhost:5173
API_PUBLIC_URL=http://localhost:4000

DATABASE_URL="file:./dev.db"

JWT_SECRET=replace_this_with_a_long_random_string_min_32_chars
JWT_REFRESH_SECRET=replace_this_with_a_different_long_random_string

JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d

UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=5

AI_API_KEY=
AI_MODEL=claude-sonnet-4-6

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

**Important:**

Change `JWT_SECRET` and `JWT_REFRESH_SECRET` to long random strings before any real deployment.

The defaults are insecure placeholders for local development only.

The frontend needs no environment variables for local development.

Vite proxies `/api` and `/uploads` to `http://localhost:4000` (see `frontend/vite.config.ts`).

---

## 7. Development Commands

### First Run

From the QRForge root folder, complete the installation in Section 5 first.

Then start both the API and frontend together:

```powershell
npm run dev
```

This starts:

| Service | URL |
|---|---|
| Backend API | http://localhost:4000 |
| Frontend | http://localhost:5173 |

Open `http://localhost:5173` in your browser.

Keep this terminal open while using the app. Account creation and login require the backend API to be running.

### Run Frontend and Backend Separately

Use two terminals if `npm run dev` reports that `concurrently` is not recognized, or if you want separate logs.

**Terminal 1 — Backend API**

```powershell
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```powershell
cd frontend
npm run dev
```

Then open:

```text
http://localhost:5173
```

### Stop the Development Servers

Press `Ctrl+C` in each terminal running a development server.

### Demo Login

| Field | Value |
|---|---|
| Email | `demo@qrforge.app` |
| Password | `Demo1234` |

The demo account is created by the seed script.

---

## 8. Database Setup

QRForge uses SQLite by default, so it runs with zero external setup.

The database file is created at:

```text
backend/prisma/dev.db
```

The file is created the first time you run `npx prisma migrate dev`.

### Useful Database Commands

Run these commands from the `backend/` directory.

**Open Prisma Studio:**

```powershell
npx prisma studio
```

**Apply Schema Changes:**

```powershell
npx prisma migrate dev
```

**Re-seed Demo Data:**

```powershell
npm run seed
```

The seed script is safe to re-run — it skips if the demo user already exists.

### Migrating to PostgreSQL

The schema (`backend/prisma/schema.prisma`) uses only cross-compatible field types.

To switch to PostgreSQL:

**Step 1:** Change the datasource provider:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

**Step 2:** Set `DATABASE_URL` in `backend/.env` to a PostgreSQL connection string.

Example:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/qrforge"
```

**Step 3:** Run the migration again against the new database:

```powershell
npx prisma migrate dev --name init
```

---

## 9. AI Setup

The AI Assistant works immediately with no setup.

It uses a rule-based engine and clearly shows a **Demo Mode** badge in the UI.

To enable live AI responses, set `AI_API_KEY` in `backend/.env`.

For more details, see:

```text
docs/AI_ASSISTANT.md
```

---

## 10. Production Build

Run the following command from the QRForge root folder:

```powershell
npm run build
```

This builds:

| Component | Output Directory |
|---|---|
| Backend | `backend/dist` |
| Frontend | `frontend/dist` |

The combined build verifies both the Express backend and Vite frontend.

Run `npm run build` after installing dependencies and changing environment configuration.

---

## 11. Project Structure

```text
QRForge/
│
├── frontend/
│   └── React + TypeScript + Vite app
│       └── src/
│           ├── components/
│           │   └── UI primitives, layout, QR-specific components
│           ├── pages/
│           │   └── Route-level pages (auth, app, landing)
│           ├── layouts/
│           │   └── Shared page shells
│           ├── services/
│           │   └── API client wrappers per domain
│           ├── store/
│           │   └── Zustand stores (auth, theme, ui)
│           ├── lib/
│           │   └── Utilities, QR type definitions
│           └── types/
│               └── Shared TypeScript types
│
├── backend/
│   ├── Express + TypeScript + Prisma API
│   ├── src/
│   │   ├── routes/
│   │   │   └── Express route definitions
│   │   ├── controllers/
│   │   │   └── Request handlers
│   │   ├── services/
│   │   │   └── Business logic (QR rendering, analytics, AI, bulk jobs...)
│   │   ├── middleware/
│   │   │   └── Auth, RBAC, error handling, uploads
│   │   ├── validators/
│   │   │   └── Zod schemas
│   │   └── config/
│   │       └── Env + Prisma client
│   │
│   ├── prisma/
│   │   └── schema.prisma + seed.ts
│   ├── uploads/
│   │   └── Local file storage (logos, bulk export ZIPs)
│   └── database/
│       └── Reserved for migration/seed scripts outside Prisma's own folder
│
├── docs/
│   ├── BILLING.md
│   └── AI_ASSISTANT.md
│
├── setup.ps1
├── setup.bat
└── README.md
```

---

## 12. Troubleshooting

| Problem | Solution |
|---|---|
| "Prisma Client not generated" error | Run `npx prisma generate` inside `backend/`. |
| `concurrently is not recognized` | Run `npm install` once from the QRForge root folder, then run `npm run dev` again. Alternatively, use the two-terminal commands above. |
| Signup or login fails | Make sure the backend is running on `http://localhost:4000` and the frontend is running on `http://localhost:5173`. |
| Port already in use | Change `PORT` in `backend/.env` or the dev server port in `frontend/vite.config.ts`. |
| PowerShell won't run `setup.ps1` | Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first. |
| Logo upload fails | Check `MAX_UPLOAD_SIZE_MB` in `backend/.env`; only PNG/JPG/WebP/SVG are accepted. |
| Dynamic QR redirect shows "does not exist" | The QR was likely created against a different `API_PUBLIC_URL`; regenerate it after setting the correct URL in `.env`. |

---

## 13. Demo Mode Notes

Several areas are intentionally honest about being "demo mode" rather than faking a production integration.

### AI Assistant

Shows a **Demo Mode** badge when no `AI_API_KEY` is set. The rule-based answers are real and useful, just not generated by a live LLM call.

### Billing

Plan changes apply instantly with no payment processed, and the API response says so explicitly (`demoMode: true`).

See `docs/BILLING.md` for wiring up real Stripe checkout.

### Password Reset

Since no transactional email provider is configured, the reset link is returned directly in the API response / shown on-screen instead of emailed.

### Seeded Analytics

The demo account's scan history (created by `npm run seed`) is clearly synthetic seed data so the Analytics dashboard isn't empty on first login.

All analytics generated from real usage (i.e., anyone actually scanning a dynamic QR code's `/q/:id` link) is real, stored `QrScan` data — never fabricated.

---

## 14. Deployment Notes

- Set real, random values for `JWT_SECRET` / `JWT_REFRESH_SECRET` in production.
- Switch `DATABASE_URL` to a managed PostgreSQL instance (see Section 8).
- Import `frontend/` as one Vercel project and `backend/` as a second Vercel project.
- Set `VITE_API_URL=https:///api` on the frontend project.
- Set `NODE_ENV=production`, `APP_URL=https://`, and `API_PUBLIC_URL=https://` on the backend project.
- The frontend and backend directories include `vercel.json`, and the backend includes `api/index.ts` for Vercel serverless deployment.
- Put the backend behind HTTPS (cookies are marked `secure` automatically when `NODE_ENV=production`).
- Swap local disk storage (`backend/src/services/storageService.ts`) for an object store (S3 / Supabase Storage) if deploying to an ephemeral filesystem. The module is written as a small, swappable abstraction for exactly this reason.
- Configure a real transactional email provider for password resets and team invites.

---

## 15. What's Fully Built vs. Architecture-Only

Per the project's own requirement to never claim a feature works when it's only scaffolded, here's an honest breakdown.

### Fully Functional — Real Data, Real Logic

- Authentication
- Onboarding
- QR creation for all 18 types
- Live custom QR rendering (colors/gradients/dot styles/eyes/frames/logo)
- Readability checks
- PNG/JPG/WebP/SVG/PDF export
- Static and dynamic QR
- Real redirect and scan tracking
- Destination editing with version history and activity history
- Search/filter/sort/folders
- Campaigns
- Bulk CSV generation with live progress and ZIP export
- Bulk export of existing codes
- Real analytics (device/browser/OS/country/timeline)
- Team workspaces with server-enforced RBAC
- Audit log
- Notifications
- Brand kits
- AI assistant (demo and live modes)
- Dark/light/system theme
- Command palette
- Responsive layout

### Architecture-Complete, Demo-Mode by Design

These features are documented honestly and are not presented as fully integrated production services.

**Stripe Billing**

- Real plan storage plus a Stripe-ready service layer.
- No live payment processing without your own Stripe keys.

**Transactional Email**

- Password reset token returned directly instead of emailed, since no email provider is configured.

**Landing-Page Builder**

- The `LANDING` QR type is fully functional, pointing at any URL you provide.
- A visual no-code page builder UI was not built in this session.

---
---

**QRForge — Create. Customize. Track. Connect.**
