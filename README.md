# AceCollect

**AI-powered Smart Collection & Recovery Platform for lending companies.**

AceCollect helps collections teams prioritize the right accounts, assign them to field officers, track recovery in real time, and navigate the shortest possible route to every customer — all backed by AI-generated insights for managers and officers alike.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Seeding Demo Data](#seeding-demo-data)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Roles & Permissions](#roles--permissions)
- [Design System](#design-system)
- [Third-Party Services](#third-party-services)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [License](#license)

---

## Overview

AceCollect is a full-stack MERN application built for lending companies to manage loan recovery operations. A **manager** oversees the full portfolio — customers, officers, assignments, and AI-driven reports — while a **field officer** works their assigned queue, updates visit outcomes, and gets an optimized daily travel route.

The platform combines deterministic business logic (a rule-based priority scoring engine) with generative AI (Google Gemini) for natural-language insights, so managers and officers get both hard numbers and plain-English guidance in the same interface.

---

## Key Features

### Manager
- **Dashboard** — live portfolio stats (total customers, due amount, high-priority accounts, recovered accounts), a portfolio funnel chart, and a portfolio-mix pie chart. Auto-refreshes when you tab back into the browser, plus a manual refresh button.
- **Customers** — full CRUD, search, status filtering, and sortable columns (Due Amount, Days Overdue, Priority). One-click **Recalculate Priority** recomputes every customer's score via the rule-based engine.
- **Officers** — roster view with contact details, live assigned-customer counts, and an availability toggle.
- **Assignments** — assign any pending customer to any officer, with search and status filtering across all assignments.
- **Officer Performance** — per-officer metrics (assigned, recovered, recovery rate, amount collected) loaded instantly, with an on-demand **AI performance report** (rating, strengths, improvement areas, manager recommendation) generated per officer, only when requested.
- **Reports** — total recovery, pending collections, estimated cost saved, and an officer-performance leaderboard with a bar chart.
- **AI Manager Assistant** — a one-click AI summary of the day's portfolio: 5 actionable insights generated from live statistics (total customers, high-priority count, pending collections, recovered amount, busiest/least-busy officer).

### Officer
- **Dashboard** — personal stats (assigned, pending, recovered, amount collected) and a priority-sorted queue of today's most urgent visits.
- **My Assignments** — every open assignment, sorted by priority, with search and status filtering.
- **Assignment Detail** — full customer profile, a visit-status update form (Pending / Visited / Recovered), remarks, and amount collected — with **partial-payment support** (see below).
- **AI Recovery Insight** — on-demand, per-customer AI estimate of recovery probability, risk tier, a one-line summary, reasoning, and a recommended next action (Call First / Field Visit / Follow Later).
- **Route Planner** — generates an optimized visiting order across every open assignment using a nearest-neighbor routing algorithm, enriched with real road distance/time, and hands off a ready-to-tap Google Maps turn-by-turn navigation link. Optionally starts from the officer's live GPS location.

### Cross-cutting
- **Partial payment handling** — if an officer collects less than the full due amount, the customer is **not** marked "Recovered." The outstanding balance is reduced by exactly what was collected, the assignment is kept at "Visited," priority is automatically recalculated against the new balance, and the officer sees a live preview of what will remain pending before they even submit.
- **JWT authentication** with role-based route protection (manager vs. officer) on both the API and the frontend.
- **Fully responsive** — a static sidebar on desktop collapses into a slide-over drawer with a hamburger trigger on mobile.
- **AI calls are strictly on-demand** — nothing calls Gemini automatically on page load; every AI feature is behind an explicit button click, to stay within free-tier quotas.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router 6, Tailwind CSS, Recharts, Axios, lucide-react |
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth | JWT (jsonwebtoken), bcryptjs |
| AI | Google Gemini (`gemini-2.5-flash`) via `@google/genai` |
| Route Optimization | Custom nearest-neighbor TSP heuristic + OSRM (road routing) + Nominatim (geocoding) |
| Charts | Recharts (bar, pie) |

---

## Architecture

```
┌─────────────────┐        REST + JWT        ┌──────────────────┐
│   React (Vite)   │ ───────────────────────▶ │  Express API      │
│   Frontend        │ ◀─────────────────────── │  (Node.js)        │
└─────────────────┘                           └──────────────────┘
                                                        │
                                        ┌───────────────┼────────────────┐
                                        ▼               ▼                ▼
                                    MongoDB        Google Gemini    Nominatim + OSRM
                                  (Mongoose)      (AI insights)    (free geocoding &
                                                                     road routing)
```

- The frontend never calls Gemini, Nominatim, or OSRM directly — all third-party calls are proxied through the Express backend, keeping API keys server-side.
- Route generation caches geocoded coordinates on the `Customer` document (`latitude`/`longitude`), so repeat route requests skip re-geocoding entirely.

---

## Project Structure

```
AceCollect/
├── backend/
│   ├── config/
│   │   └── db.js                     # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── customer.controller.js
│   │   ├── officer.controller.js
│   │   ├── assignment.controller.js  # incl. partial-payment logic
│   │   ├── priority.controller.js
│   │   ├── dashboard.controller.js
│   │   ├── report.controller.js
│   │   ├── ai.controller.js          # AI recovery insight + manager summary
│   │   └── route.controller.js       # route optimization
│   ├── middleware/
│   │   ├── auth.middleware.js        # JWT verification
│   │   └── role.middleware.js        # role-based access control
│   ├── models/
│   │   ├── user.model.js
│   │   ├── customer.model.js         # incl. cached lat/lng
│   │   └── assignment.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── customer.routes.js
│   │   ├── officer.routes.js
│   │   ├── assignment.routes.js
│   │   ├── priority.routes.js
│   │   ├── dashboard.routes.js
│   │   ├── report.routes.js
│   │   ├── ai.routes.js
│   │   └── route.routes.js
│   ├── services/
│   │   ├── gemini.service.js         # Gemini API wrapper
│   │   └── osrm.service.js           # road routing
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── priorityCalculator.js     # rule-based priority scoring
│   │   ├── geocode.js                # Nominatim geocoding w/ fallback tiers
│   │   └── routeOptimizer.js         # nearest-neighbor TSP heuristic
│   ├── seed/
│   │   └── customer.seed.js
│   └── server.js
│
└── frontend/
    ├── src/
    │   ├── api/                      # one file per backend resource
    │   │   ├── axios.js              # shared instance, JWT interceptor
    │   │   ├── auth.js
    │   │   ├── customers.js
    │   │   ├── officers.js
    │   │   ├── assignments.js
    │   │   ├── misc.js               # priority, dashboard, reports
    │   │   ├── ai.js
    │   │   └── routes.js
    │   ├── components/                # reusable UI
    │   │   ├── Layout.jsx / Sidebar.jsx / Navbar.jsx
    │   │   ├── StatCard.jsx / Badge.jsx / TierPill.jsx
    │   │   ├── PriorityGauge.jsx      # signature radial priority indicator
    │   │   ├── AIInsightModal.jsx / AIManagerAssistant.jsx
    │   │   ├── CustomerFormModal.jsx / AssignModal.jsx
    │   │   ├── SearchInput.jsx / States.jsx
    │   │   └── ProtectedRoute.jsx     # role-based route guard
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── auth/Login.jsx
    │   │   ├── manager/
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── Customers.jsx
    │   │   │   ├── Officers.jsx
    │   │   │   ├── Assignments.jsx
    │   │   │   ├── OfficerPerformance.jsx
    │   │   │   └── Reports.jsx
    │   │   └── officer/
    │   │       ├── Dashboard.jsx
    │   │       ├── MyAssignments.jsx
    │   │       ├── AssignmentDetail.jsx
    │   │       └── RoutePlanner.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (Node 22 recommended — required for native `fetch` used by the geocoding/routing services)
- A MongoDB instance (local or MongoDB Atlas)
- A Google Gemini API key ([Google AI Studio](https://ai.google.dev/) — free tier available)

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

```bash
npm run dev
```

The API will be available at `http://localhost:5000`.

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Set `VITE_API_URL` in `.env` to point at your backend:

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Seeding Demo Data

```bash
cd backend
node seed/customer.seed.js
```

This wipes existing customers and inserts 100 fake customers across real Mumbai localities, with coordinates pre-filled — so the Route Planner works immediately with zero geocoding calls. After seeding, log in as a manager and click **Recalculate Priority** on the Customers page to compute initial priority scores (they default to 0 until this is run at least once).

You'll also need at least one manager and one officer user in the `users` collection to log in — create these directly in MongoDB or via a registration script, since there's no public sign-up flow (accounts are provisioned internally).

---

## Environment Variables

**Backend (`backend/.env`)**

| Variable | Description |
|---|---|
| `PORT` | Port the Express server listens on (default `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign/verify JWTs |
| `GEMINI_API_KEY` | Google Gemini API key for AI features |

**Frontend (`frontend/.env`)**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API (e.g. `http://localhost:5000/api`) |

---

## API Reference

All endpoints are prefixed with `/api`. Endpoints marked 🔒 require a valid JWT (`Authorization: Bearer <token>`).

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Log in, returns JWT + user |
| GET 🔒 | `/auth/profile` | Get current user's profile |
| GET 🔒 | `/customers` | List all customers |
| GET 🔒 | `/customers/:id` | Get a single customer |
| POST 🔒 | `/customers` | Create a customer |
| PUT 🔒 | `/customers/:id` | Update a customer |
| DELETE 🔒 | `/customers/:id` | Delete a customer |
| GET 🔒 | `/officers` | List all officers |
| GET 🔒 | `/officers/:id` | Get a single officer |
| PUT 🔒 | `/officers/:id` | Update an officer |
| GET 🔒 | `/officers/performance` | Officer metrics (no AI — cheap, safe to auto-load) |
| GET 🔒 | `/officers/performance/:id` | Officer metrics + AI performance report |
| POST 🔒 | `/assignments/assign` | Assign a customer to an officer |
| GET 🔒 | `/assignments` | List all assignments |
| GET 🔒 | `/assignments/officer/:id` | List an officer's assignments |
| PUT 🔒 | `/assignments/:id` | Update visit status / amount collected (partial-payment aware) |
| POST 🔒 | `/priority/generate` | Recompute priority score for every customer |
| GET 🔒 | `/priority/high` | List high-priority customers |
| GET 🔒 | `/dashboard` | Manager dashboard statistics |
| GET 🔒 | `/reports` | Recovery reports + officer performance |
| POST 🔒 | `/ai/customer-insight/:id` | AI recovery insight for a customer |
| GET 🔒 | `/ai/summary` | AI-generated manager summary (5 insights) |
| GET 🔒 | `/routes/my-route` | Optimized route for the logged-in officer (`?lat=&lng=` optional) |

---

## Roles & Permissions

| Capability | Manager | Officer |
|---|:---:|:---:|
| View/manage all customers | ✅ | ❌ |
| View/manage officers | ✅ | ❌ |
| Create assignments | ✅ | ❌ |
| View all assignments | ✅ | own only |
| Update visit status / collect payment | ❌ | ✅ |
| View AI Manager Assistant | ✅ | ❌ |
| View AI Officer Performance reports | ✅ | ❌ |
| Generate AI Recovery Insight | ✅ | ✅ |
| Generate optimized route | ❌ | ✅ |

Role is embedded in the JWT at login and enforced both by backend middleware and frontend route guards (`ProtectedRoute`).

---

## Design System

- **Palette** — ink-navy sidebar (`#0F1A2B`), paper-white content background, teal action accent (`#1F6F6B`), with amber/red/green tiers for priority, risk, and status.
- **Typography** — Space Grotesk for headings and numeric emphasis, Inter for UI text, IBM Plex Mono for currency, phone numbers, and IDs (tabular figures throughout).
- **Signature component** — the `PriorityGauge`, a radial "recovery meter" that renders every customer's priority score consistently across dashboards, tables, and detail views.
- Fully responsive: sidebar becomes a slide-over drawer below the `md` breakpoint, triggered by a hamburger icon in the navbar.

---

## Third-Party Services

All AI and mapping integrations are designed to run on **free tiers**:

| Service | Purpose | Notes |
|---|---|---|
| Google Gemini (`gemini-2.5-flash`) | AI insights, summaries, performance reports | Free tier is rate-limited (e.g. 20 requests/day on some plans) — all AI features are strictly on-demand (button click), never automatic, to conserve quota |
| Nominatim (OpenStreetMap) | Geocoding customer addresses | Free, no API key; ~1 req/sec fair-use limit; falls back through address → city+state+pincode → city+state tiers |
| OSRM demo server | Real road distance/duration for routes | Free, no API key; public demo instance — not intended for heavy production traffic |
| Google Maps deep link | Turn-by-turn navigation handoff | Just a URL (`google.com/maps/dir/?api=1...`), not the paid Maps API — no key or billing required |

For production deployments with meaningful traffic, consider self-hosting OSRM and/or moving to a commercial geocoding provider (Google Geocoding, Mapbox) to avoid fair-use rate limits on the free public services.

---

## Known Limitations

- Geocoding accuracy depends on address quality — fictional or malformed addresses (e.g. from certain fake-data generators) may fail to geocode; the seed script pre-fills real coordinates to avoid this for demo data.
- The nearest-neighbor route heuristic is a fast approximation, not a guaranteed-optimal TSP solution — sufficient for daily officer workloads of a handful to a few dozen stops.
- No real-time push updates (WebSockets) — dashboards refresh on mount, on window focus, and via manual refresh buttons rather than live-streaming changes.
- No public self-registration — manager and officer accounts must be provisioned directly (e.g. via seed scripts or database inserts).

## Roadmap

- [ ] WebSocket-based live dashboard updates
- [ ] Officer self-registration with manager approval
- [ ] Push notifications for high-priority assignments
- [ ] Exportable PDF reports
- [ ] Multi-branch / multi-city support with per-branch officer pools

---

## License

This project was built as a personal/portfolio project. Add a license of your choice (MIT recommended for open-sourcing) before publishing publicly.
