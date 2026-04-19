# Claude Cost Optimizer Dashboard

A production-ready Next.js 14 dashboard for real-time monitoring of Claude API usage, cost savings, and optimization metrics.

## Features

- **Real-time Dashboard** — live stats: requests, cache hit rate, tokens compressed, cost savings
- **Cost Visualization** — line/bar/pie charts (Recharts) with before/after optimization comparison
- **Request History Table** — sortable, filterable, paginated
- **Settings Page** — API key input, model selector, optimization sliders (cache size, max tokens, compression ratio)
- **Analytics Page** — monthly cost projection, hourly breakdown, model usage, insights

## Tech Stack

- **Next.js 14** + React 18 + TypeScript
- **Tailwind CSS** — dark theme
- **Recharts** — charts
- **Framer Motion** — animations
- **Lucide React** — icons

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/usage` | Log an API request |
| `GET`  | `/api/stats?period=24h` | Get statistics |
| `GET/POST` | `/api/settings` | Read/write settings |
| `GET`  | `/api/history` | Paginated request history |
| `POST` | `/api/reset` | Reset all statistics |
| `GET`  | `/api/export` | Download CSV |

## Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set environment variables in the Vercel dashboard (see `.env.example`).
