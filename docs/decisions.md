# Decisions

_Sprint Zero build compared to fitbit-grafana (arpanghosh8453). Level: clickable._

## Why this document exists

We are building a clickable health dashboard prototype inspired by fitbit-grafana — a self-hosted tool that pulls real Fitbit data into InfluxDB and visualises it in Grafana. Our goal is a browser demo that shows the dashboard concept convincingly with realistic dummy data, so stakeholders can evaluate the layout and metric selection before any API or database work begins. Every cut below reflects that goal: we simplified or deferred everything that requires real infrastructure, and kept everything the eye sees.

## Scope decisions

### Fitbit / Google Health API integration

- **Reference does:** Calls Fitbit's REST API (and Google Health API as a migration path) with OAuth 2.0 tokens to fetch real user data on a schedule.
- **We chose to:** Serve all data from a static mock dataset in the Express backend — no API calls, no OAuth flow.
- **Reason:** Out of scope for a clickable demo; the goal is to validate the UI layout, not prove the API integration works.

### Live sync and scheduling

- **Reference does:** Runs a Python scheduler that polls Fitbit every N minutes, handles 429 rate-limit errors, and backfills historical data.
- **We chose to:** Skip entirely — all data is pre-baked in the mock layer.
- **Reason:** Explicitly excluded in `docs/scope.md`; live sync is an MVP-level concern.

### Historical data backfill

- **Reference does:** Provides a bulk-import mode that imports years of historical data while respecting the 150-calls/hour rate limit.
- **We chose to:** Not implement. Mock data provides 30 days of plausible history per metric, which is enough for the demo time-range UI.
- **Reason:** Out of scope for a clickable demo; the back-fill UX is not part of the core dashboard loop.

### InfluxDB time-series storage

- **Reference does:** Writes all measurements to InfluxDB (v1, v2, or v3) as time-series data with per-user tags.
- **We chose to:** Replace with in-memory mock data returned by Express endpoints — no database at all.
- **Reason:** At clickable scope there is no persistence requirement; InfluxDB is infrastructure for a live version.

### Grafana dashboards

- **Reference does:** Uses Grafana as its entire frontend — pre-built JSON dashboard files imported into a running Grafana instance.
- **We chose to:** Build a custom React UI that reproduces the visual concept (stat cards + line charts) using Recharts or Chart.js.
- **Reason:** Grafana is not suitable as a clickable prototype tool; a React app gives us a shareable URL with a custom design that the team can record a Loom over.

### Automated token refresh

- **Reference does:** Handles Fitbit OAuth token refresh automatically so the sync never breaks.
- **We chose to:** Not implement — no OAuth tokens exist in the mock layer.
- **Reason:** Out of scope for a clickable demo.

### Google Health API migration path

- **Reference does:** Provides a migration guide and code path for users whose Fitbit Web API access was deprecated in favour of Google's Health Connect API.
- **We chose to:** Not implement — irrelevant without a real API integration.
- **Reason:** Out of scope for a clickable demo.

### Docker / Docker Compose deployment

- **Reference does:** Ships a `compose.yml` that wires the fetcher, InfluxDB, and Grafana together for one-command deployment.
- **We chose to:** Use `node index.js` (backend) and `npm run dev` (frontend) — standard local dev commands, no containers.
- **Reason:** A clickable demo should clone-and-run without Docker; simplicity over deployment fidelity.

### Device battery level tracking

- **Reference does:** Tracks and graphs Fitbit device battery percentage over time.
- **We chose to:** Exclude from the clickable build — lower-priority metric, no equivalent in the core dashboard loop.
- **Reason:** Does not affect the credibility of the health metrics demo; can be added at MVP.

### Intraday / per-minute heart rate

- **Reference does:** Collects per-minute heart rate data for granular intraday charts.
- **We chose to:** Simplify to daily resting heart rate trend — a daily data point per metric is sufficient for clickable time-range charts.
- **Reason:** Intraday resolution multiplies mock data complexity without changing the demo's visual impression.

### SpO2 and breathing rate trend charts

- **Reference does:** Tracks SpO2 and breathing rate over time with full charting.
- **We chose to:** Show SpO2 as a summary stat card only (no trend chart) at clickable scope; breathing rate deferred entirely.
- **Reason:** Should-have in the PRD; the core loop is the dashboard summary view, not per-metric deep dives.

### Hourly steps heatmap and sleep regularity heatmap

- **Reference does:** Renders two Grafana heatmap panels — one for hourly step distribution and one for bedtime regularity across nights.
- **We chose to:** Defer both. The clickable build uses a standard line/bar chart for steps and a simple sleep duration card.
- **Reason:** Heatmaps are a nice-to-have (PRD section 5); implementing them in a custom chart library adds scope without changing the demo's core message.

---

## Technical decisions

### Stack: React + Vite frontend, Express backend, local mock data

- **We chose:** React (Vite) frontend in `client/`, Express backend in `server/`, no database — all data served as hardcoded JSON from Express route handlers.
- **Reason:** `node-react` is the default zero-setup Sprint Zero profile. Local data layer means the demo runs immediately after clone with no account, no `.env`, and no Docker.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP.
- **Reason:** Browser-driven tests catch the real user journey, including the mock login flow and dashboard render. MCP means the agent drives the browser without wiring a test framework by hand.

### Build level: clickable

- **We chose:** clickable.
- **Reason:** The user explicitly wants dummy data and a demo-ready prototype. No real API, no persistence, and no auth validation are needed at this stage — the goal is to validate the dashboard concept visually before committing to infrastructure work.

### Mock data design

- **We chose:** Express returns 30 days of pre-generated health metrics per category (steps, heart rate, sleep, HRV, calories, activity minutes) with realistic variance — not flat/uniform numbers.
- **Reason:** Uniform mock data (e.g. 8,000 steps every day) destroys demo credibility. The seed values should mimic real human variation (lower steps on weekends, fluctuating HR, irregular sleep duration) so stakeholders believe what they're seeing.

---

## What we'd add next

1. **Live Fitbit API sync (real OAuth + data fetch)** — the highest-value next step; once this works, the mock layer is replaced with real data and the product becomes genuinely useful.
2. **HRV and SpO2 trend charts** — already in the mock data model, just need chart components added; low lift, high credibility gain.
3. **Hourly steps heatmap** — the most visually distinctive panel in the reference Grafana dashboard; a strong differentiator for a v2 demo.
4. **Real login with SQLite auth** — upgrade the mock login to the Sprint Zero `local` data layer (SQLite + self-issued JWT) to make the app multi-user and persistent.
5. **"Last synced" indicator + manual refresh button** — even in mock mode, showing a timestamp and a refresh button makes the UI feel like a live product to stakeholders.
