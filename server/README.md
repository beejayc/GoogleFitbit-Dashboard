# FitDash API server

Express on port 3001. Stack: node-react / local / clickable.

No account, no .env, no database. All data is in-memory mock data.

## Quick start

```bash
cd server
npm install
node index.js
```

Server starts at http://localhost:3001 and logs:

```
FitDash API running on http://localhost:3001
Scope: clickable — all endpoints return mock data.
```

## Endpoints

| Method | Path                          | Description                                 |
|--------|-------------------------------|---------------------------------------------|
| POST   | /auth/signup                  | Mock signup — returns hardcoded token       |
| POST   | /auth/login                   | Mock login — returns hardcoded token        |
| GET    | /auth/me                      | Returns the mock user profile               |
| GET    | /api/metrics/summary          | All stat card values in one request         |
| GET    | /api/metrics/steps            | Daily step count series                     |
| GET    | /api/metrics/heart-rate       | Daily resting heart rate series             |
| GET    | /api/metrics/sleep            | Nightly sleep duration and score            |
| GET    | /api/metrics/hrv              | Daily heart rate variability series         |
| GET    | /api/metrics/calories         | Daily calories burned series                |
| GET    | /api/metrics/active-minutes   | Daily activity zone breakdown               |

All `/api/metrics/*` routes accept a `?range=today|7d|30d` query param (default: `7d`).

## Mock data notes

Values are deterministic (same on every restart) and vary realistically across days:
steps 4000-12000, HR 55-75 bpm, sleep 300-540 min / score 55-92, HRV 25-65 ms,
calories 1800-3500 kcal, veryActive spikes 40-90 on workout days (~30% of days).

SpO2 is a fixed value (97) in /api/metrics/summary only — no trend endpoint per the contract.

## Upgrading to MVP

At MVP scope, replace the in-memory arrays with SQLite (better-sqlite3) and add real
bcryptjs password hashing + jsonwebtoken auth. The endpoint shapes stay identical.
