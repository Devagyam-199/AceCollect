# AceCollect — Frontend

React + Vite + Tailwind dashboard for the AceCollect smart collection & recovery platform.
Talks to the existing Node/Express/MongoDB backend over REST + JWT — no backend code included here.

## Setup

```bash
npm install
cp .env.example .env   # point VITE_API_URL at your backend, defaults to http://localhost:5000/api
npm run dev
```

## Structure

- `src/api` — one file per backend resource (auth, customers, officers, assignments, priority/dashboard/reports), all routed through a shared axios instance that attaches the JWT and redirects to `/login` on 401.
- `src/context/AuthContext.jsx` — login/logout, persists `{ token, user }` to localStorage.
- `src/components` — reusable UI: `Sidebar`, `Navbar`, `Layout`, `StatCard`, `Badge`, `PriorityGauge` (the signature radial priority indicator), `SearchInput`, modals, loading/empty/error states.
- `src/pages/manager` — Dashboard, Customers (CRUD + search/filter), Officers, Assignments (create + filter), Reports.
- `src/pages/officer` — Dashboard (priority queue), My Assignments, Assignment Detail with status/remarks/amount update form.
- `ProtectedRoute` guards routes by role (`manager` / `officer`) and redirects appropriately.

## AI Features

- **AI Recovery Insights** — a "Sparkles" button on each customer row (Customers page) and on the officer's Assignment Detail page opens a modal calling `POST /api/ai/customer-insight/:id`, showing recovery chance, priority/risk tags, a summary, reasoning, and recommended action.
- **AI Manager Assistant** — a dark card at the top of the Manager Dashboard calls `GET /api/ai/summary` and lists the 5 AI-generated actionable insights, with a refresh button.
- **Officer Performance** — a new manager-only page (`/manager/officer-performance`) calls `getOfficerPerformance()` in `src/api/ai.js` and renders each officer's metrics plus their AI-generated rating, strengths, improvements, and manager recommendation.

  ⚠️ `officer.controller.js` already has `getOfficerPerformance` / `getOfficerPerformanceById`, but the uploaded `ai.routes.js` / officer routes only wire up `customer-insight` and `summary`. `src/api/ai.js` assumes `GET /api/officers/performance` and `GET /api/officers/performance/:id` — add those two routes to `officer.routes.js` pointing at the existing controller functions, or update the paths in `src/api/ai.js` to match wherever you mount them.

## Design

Ink-navy sidebar, paper-white content area, teal action accent, amber/red/green tier colors for priority and status. Space Grotesk for headings/numbers, Inter for UI text, IBM Plex Mono for phone numbers/currency/IDs. The priority score is always rendered as the radial "recovery meter" gauge for a consistent, ledger-like visual language across the app.
