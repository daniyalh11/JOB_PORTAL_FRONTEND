# Job Portal Admin Dashboard

A modern admin interface for monitoring job imports, partner companies, and talent pipeline insights. Built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui components.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Key Pages](#key-pages)
- [API Integration](#api-integration)
- [Styling & UI Enhancements](#styling--ui-enhancements)
- [Troubleshooting](#troubleshooting)

## Features

- **Dashboard Overview**: Real-time import stats, queue health, and an import history table styled for rapid scanning.
- **Jobs Directory**: Search, filter, and paginate job listings with card-based presentation and detail view.
- **Job Insights**: Visual breakdown of job stats and queue metrics using interactive charts.
- **Sample Companies Page**: Mock analytics for partner companies, including hiring momentum charts and skill badges.
- **Talent Pipeline Page**: Demonstrates candidate funnel metrics, upcoming interactions, and conversion outlooks.
- **Unified Top Navigation**: Responsive pill-style navigation with theme toggle, search, and avatar.
- **Consistent Loaders**: Overlay loaders across all primary pages for cohesive feedback during async work.

## Tech Stack

- **Runtime**: Node.js (tested with v18+)
- **Frontend**: React 18, TypeScript, Vite
- **UI**: Tailwind CSS, shadcn/ui, lucide-react icons, Recharts
- **State/Data**: Native hooks and custom API helpers

## Getting Started

### Prerequisites

- Node.js v18 or later (use [nvm](https://github.com/nvm-sh/nvm#installing-and-updating) for easy version management)
- npm (ships with Node.js)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd job-portal-project

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env   # if the example file exists (otherwise see below)

# 4. Start the development server
npm run dev

# 5. Open the URL printed in the terminal (defaults to http://localhost:5173)
```

### Environment Variables

The project reads API URLs from Vite-prefixed environment variables. Create a `.env` file in the project root and configure:

```env
VITE_API_BASE_URL=https://job-portal-backend-tsdd.onrender.com
```

- For job listings the app also calls `https://job-portal-backend-tsdd.onrender.com/api/jobs`.
- Update these values if your backend lives elsewhere.

### Available Scripts

```bash
npm run dev       # Start the Vite dev server with hot-module replacement
npm run build     # Create an optimized production build in /dist
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint over the source files
```

## Project Structure

```
├─ public/              # Static assets served as-is
├─ src/
│  ├─ components/       # Reusable UI components (including PageLoader, navbar)
│  ├─ lib/              # API helpers (jobsApi.ts, importApi.ts)
│  ├─ pages/            # Route-level pages (Dashboard, Jobs, JobStats, Companies, Talent, etc.)
│  ├─ hooks/            # Custom hooks (theme, mobile detection)
│  ├─ main.tsx          # App bootstrap
│  └─ App.tsx           # Route definitions and application shell
├─ index.html           # Vite entry point
├─ package.json         # Scripts and dependencies
├─ tsconfig*.json       # TypeScript compiler configuration
└─ README.md            # Project documentation (this file)
```

## Key Pages

- `/` – **Dashboard**: Metrics cards, queue statistics, and stylized import history table.
- `/jobs` – **Jobs Listing**: Search, filters, cards, pagination, and detail links.
- `/jobs/:id` – **Job Details**: Full description view with action buttons.
- `/jobs/stats` – **Job Insights**: Pie chart and stat cards summarizing import performance.
- `/companies` – **Sample Companies**: Mock analytics highlighting partner hiring trends.
- `/talent` – **Talent Pipeline**: Sample funnel metrics, upcoming events, and conversion summary.

## API Integration

- Import data is retrieved via helper functions in `src/lib/importApi.ts`.
- Jobs data is fetched through `src/lib/jobsApi.ts` with normalization to handle varying backend payloads.
- Ensure your backend endpoints align with the expected routes:
  - `GET /api/import/logs`
  - `GET /api/import/stats`
  - `GET /api/import/queue-stats`
  - `POST /api/import/start`
  - `GET /api/jobs`
  - `GET /api/jobs/:id`
  - `GET /api/jobs/stats/summary`

## Styling & UI Enhancements

- Tailwind utility classes and CSS variables (see `src/index.css`) control the design system.
- Theme toggle (light/dark) persists via `useTheme` hook.
- Animated gradients, hover lifts, and loaders provide a polished feel throughout the app.

## Troubleshooting

- **404 Responses**: If the jobs or stats endpoints return 404, verify the backend URL in `.env` and check that the routes exist.
- **CORS Issues**: Configure your backend to allow the dev server origin (`http://localhost:5173`).
- **Port Conflicts**: Override Vite’s default port with `npm run dev -- --port=3000` if necessary.
- **Type Errors**: Run `npm run lint` and review TypeScript diagnostics for hints.

Happy building! 🎉
