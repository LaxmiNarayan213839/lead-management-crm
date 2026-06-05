# LeadFlow — Lead Management CRM

A modern, professional, fully responsive **Lead Management CRM** for small businesses.
Clean SaaS dashboard UI, card-based layout, a professional blue & white palette,
smooth animations, beautiful charts, and full **dark mode** support.

Built as a monorepo with a **React + TypeScript** frontend and a **Node.js + Express + MongoDB** backend.

---

## ✨ Features

- **Login page** — branded split-screen layout, email/password form, remember me, forgot-password, show/hide password, demo credentials.
- **Dashboard** — overview cards (Total / New / Qualified / Converted / Lost), conversion & growth chart, status distribution donut, revenue widgets, recent leads table, quick actions.
- **Lead Management** — modern data table with debounced search (name / email / company), status filtering, sortable columns, pagination, row actions, and an Add Lead button.
- **Add / Edit Lead** — validated form (React Hook Form + Zod) with all required fields and lead status options.
- **Lead Details modal** — full info, edit, delete (with confirmation), and an activity history timeline.
- **Statistics** — conversion analytics, status distribution, monthly growth, top performing sources, and revenue estimation widgets.
- **UX polish** — sidebar + top navbar, toast notifications, loading skeletons, confirmation dialogs, professional empty states, and error handling throughout.
- **Dark mode** — system-aware, persisted, toggle in the top bar.

## 🧱 Tech Stack

**Frontend:** React, TypeScript, Vite, Tailwind CSS, ShadCN-style UI (Radix primitives), React Query, React Hook Form, Zod, Recharts, lucide-react.

**Backend:** Node.js, Express, Mongoose, MongoDB, Zod.

## 📁 Project Structure

```
lead-management-crm/
├── client/                 # React + TypeScript frontend (Vite)
│   └── src/
│       ├── components/      # ui/ (ShadCN), layout/, charts/, leads/, dashboard/, common/
│       ├── context/         # ThemeProvider, AuthProvider
│       ├── hooks/           # useLeads, useStats, useDebounce, use-toast
│       ├── pages/           # Login, Dashboard, Leads, Statistics
│       ├── lib/             # api client, utils
│       └── types.ts
├── server/                 # Express + MongoDB backend
│   └── src/
│       ├── models/Lead.ts
│       ├── routes/          # leads.ts, stats.ts
│       ├── data/            # sample lead generator
│       ├── db.ts            # Mongo connection (+ in-memory fallback)
│       ├── seed.ts
│       └── index.ts
└── package.json            # npm workspaces + root scripts
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (developed on Node 22)

### Install
```bash
npm install
```

### Run (dev)
Runs the API and the Vite dev server together:
```bash
npm run dev
```
- Frontend: http://localhost:5173
- API: http://localhost:4000

> **No MongoDB? No problem.** If `MONGODB_URI` is not set, the server automatically
> starts an **in-memory MongoDB** and seeds it with realistic sample leads, so the
> app works out of the box with zero setup. To use a real database, copy
> `server/.env.example` to `server/.env` and set `MONGODB_URI`.

### Demo credentials
```
Email:    admin@leadflow.io
Password: password123
```

### Other scripts
```bash
npm run build       # build server + client
npm run seed        # re-seed the database with sample leads
npm run lint        # lint client + server
npm run typecheck   # typecheck client + server
npm start           # run the built server
```

## 🔌 API Endpoints

| Method | Endpoint                | Description                                              |
| ------ | ----------------------- | ------------------------------------------------------- |
| GET    | `/api/leads`            | List leads (`search`, `status`, `sort`, `order`, `page`, `limit`) |
| POST   | `/api/leads`            | Create a lead                                           |
| GET    | `/api/leads/:id`        | Get a single lead                                       |
| PUT    | `/api/leads/:id`        | Update a lead (logs an activity)                        |
| DELETE | `/api/leads/:id`        | Delete a lead                                           |
| GET    | `/api/leads/search?q=`  | Search leads by name / email / company                  |
| GET    | `/api/stats`            | Aggregated metrics for dashboard & statistics           |
| GET    | `/api/health`           | Health check                                            |

## 🧪 Notes

- Authentication is a **frontend stub** (no auth endpoint was requested) using the demo credentials above.
- Sample data is generated deterministically and spread across the last ~7 months for realistic charts.
