# FitDash

A clickable health dashboard prototype inspired by [fitbit-grafana](https://github.com/arpanghosh8453/fitbit-grafana). Displays comprehensive fitness metrics — steps, heart rate, sleep, HRV, calories, and activity minutes — on a single scrollable dashboard with trend charts and headline stat cards.

Built with Sprint Zero. No API keys, no database, no accounts required. Clone and run in under two minutes.

---

## Google FitBit Air 
![Google Fitbit Air](image-1.png)


## What it does

- Login shell (any email + password works — this is a demo prototype)
- Dashboard with six metric sections, each with Today / 7-day / 30-day range toggles
- Five headline stat cards: steps, resting heart rate, sleep score, calories, SpO2
- Realistic mock data with day-to-day variance (not flat numbers)
- Frontend route guard — `/dashboard` redirects to `/login` without a session

---

## Quickstart

Requires Node.js 18+.

**Terminal 1 — backend:**

```bash
cd server
npm install
node index.js
```

**Terminal 2 — frontend:**

```bash
cd client
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

**Demo login:** any non-empty email and password.

---

## Project structure

```
FitDash/
├── server/
│   └── index.js          — Express API, all 10 mock endpoints
├── client/
│   └── src/
│       ├── api/
│       │   └── client.js — all fetch calls, single API_BASE constant
│       ├── auth.js       — localStorage session helpers
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Signup.jsx
│       │   └── Dashboard.jsx
│       └── components/
│           ├── StatCard.jsx     — headline metric card
│           ├── MetricChart.jsx  — reusable chart with range toggle
│           └── NavBar.jsx
└── docs/                 — full spec set (scope, PRD, API contract, decisions)
```

---

## API endpoints

All served from `http://localhost:3001`. All responses are mock data — no authentication is enforced at this prototype level.

| Method | Path | Returns |
|--------|------|---------|
| POST | `/auth/signup` | `{ access_token, user }` |
| POST | `/auth/login` | `{ access_token, user }` |
| GET | `/auth/me` | `{ id, email }` |
| GET | `/api/metrics/summary` | All stat card values |
| GET | `/api/metrics/steps?range=today\|7d\|30d` | Daily step counts |
| GET | `/api/metrics/heart-rate?range=` | Resting HR trend |
| GET | `/api/metrics/sleep?range=` | Sleep duration + score |
| GET | `/api/metrics/hrv?range=` | Heart rate variability |
| GET | `/api/metrics/calories?range=` | Calories burned |
| GET | `/api/metrics/active-minutes?range=` | Active / fairly active / very active minutes |

Full request/response shapes with example data are in `docs/api-contract.md`.

---

## Stack

| Part | Tech | Port |
|------|------|------|
| Frontend | React + Vite (plain JS/JSX) | 5173 |
| Backend | Express (Node.js) | 3001 |
| Data | In-memory mock — no database | — |
| Charts | Recharts | — |

---

## Upgrading to a live build

This prototype uses mock data. To connect real Fitbit data:

1. Upgrade scope to `MVP` — adds SQLite, real login with password hashing, and JWT sessions (no external account needed).
2. Add a Fitbit OAuth flow — exchange the auth code for an access token, then call the Fitbit Web API (or Google Health API) to replace mock data with real measurements.
3. Add a sync scheduler — poll the API on a schedule, store results in SQLite, serve historical data from the database.

The `docs/decisions.md` file ranks these additions by value-per-effort.

---

## Dashboard

![Dashboard](<Screenshot 2026-06-13 at 08-40-05 FitDash — Personal Health Dashboard.png>)


## Stopping the servers

```bash
pkill -f "node index.js"
pkill -f "vite"
```
