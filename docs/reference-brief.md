# Reference brief — fitbit-grafana

**Company URL:** https://github.com/arpanghosh8453/fitbit-grafana
**Repo URL:** https://github.com/arpanghosh8453/fitbit-grafana.git
**Language(s):** Python 3

---

## What it does

fitbit-grafana is an open-source self-hosted tool that automatically pulls health metrics from Fitbit's REST API, stores them in a local InfluxDB time-series database, and visualises them through pre-built Grafana dashboards. It exists because Fitbit's native app buries granular data (intraday heart rate, HRV, sleep patterns) behind a paid subscription; this project exposes the same data for free via the public API and renders it in richer charts than the official app provides. Target users are quantified-self enthusiasts and developers who want full ownership of their health data.

### New Updates
Google Health API v4 is the official replacement for the legacy Fitbit Web API. It is the exact infrastructure you need to query data from the screenless Fitbit Air to build a custom dashboard.If you are building or migrating a personal fitness dashboard using data from the Fitbit Air, you must implement the new platform before the legacy Fitbit Web API is permanently turned down in September 2026.Key API Architectural ChangesUnified Infrastructure: The Google Health API consolidates data from Fitbit, Pixel Watch, and Android's Health Connect into a single stream.Authentication: The legacy Fitbit OAuth is gone. You must use standard Google OAuth 2.0 libraries.Protocols: The API supports both standard REST (JSON payload) and high-performance gRPC (Protocol Buffers).Endpoints: Base API requests are routed through health.googleapis.com/v4/.Step-by-Step Setup for a Fitbit Air DashboardCreate a Google Cloud ProjectGo to the Google Cloud Console and start a new project.Enable the APISearch for Google Health API in the API Library and enable it for your project.Configure the OAuth Consent ScreenRegister your dashboard client and specify the data access permissions (scopes) you require.Request Data ScopesSelect required scopes under the v4.users.dataTypes.dataPoints resource, which includes Activity & Fitness (steps, distance), Health Metrics (HRV, resting heart rate), and Sleep Stages.Supported Fitbit Air Data TypesBecause the Fitbit Air syncs directly to the new Google Health App, your dashboard can request these specific core metrics:Activity Tracking: Steps, distance, total calories, and active zone minutes.Biometrics: Heart rate, daily heart rate variability (HRV), and respiratory rate.Sleep Analytics: Deep, REM, and Light sleep stages.Device Management: Paired device status via v4.users.pairedDevices.Developer ResourcesReview the official Google Health API Developer Overview for getting started guides.Follow the step-by-step instructions in the Fitbit to Google Health API Migration Guide to map your existing endpoint structures.Would you like assistance writing a sample Python request script to fetch heart rate data from the v4 endpoint, or would you like to explore gRPC boilerplate code for your dashboard backend?13 sitesBuilt a personal Fitbit dashboard for myself with AI coaching forMay 27, 2026 — remishqua_ • 13d ago. Looks like it supports both the old Fitbit API and the new Google Health API. The Google Health API has data...Reddit·r/fitbitBuilt a web dashboard for viewing Fitbit/Google Health data on ...Jun 4, 2026 — Built a web dashboard for viewing Fitbit/Google Health data on desktop. I wanted a web view of my Fitbit/Google Health data while ...Reddit·r/fitbitHealth API - Google for DevelopersWelcome to the Google Health API. The Google Health API is the next generation of the Fitbit Web API. It lets you view and manage ...Google for DevelopersShow allz
All current integrations utilizing the Fitbit Web API and Fitbit Authorization must be fully migrated to the new Google Health API and Google OAuth 2.0 prior to this milestone to ensure uninterrupted data continuity for your users

## Core user flow

1. User creates a Fitbit developer app at dev.fitbit.com and obtains a client ID and secret.
2. User runs the setup script (or Docker Compose) which launches a local OAuth flow and stores the access/refresh tokens.
3. The `Fitbit_Fetch.py` script runs on a schedule, calls the Fitbit API for each metric category, and writes time-series rows into InfluxDB.
4. User opens Grafana at `localhost:3000`, adds InfluxDB as a datasource, and imports the pre-built dashboard JSON (or pulls from Grafana Cloud by ID).
5. Dashboard auto-refreshes as new data arrives; historical backfill can be triggered manually to import past years of data.

## How it works (high level)

- Python scheduler polls Fitbit REST API endpoints per metric category, respecting the 150 calls/hour rate limit with intelligent batching.
- InfluxDB (v1.x or v2.x) stores measurements as time-series with tags for user/device; schema documented in `extra/`.
- Grafana reads InfluxDB via its native datasource plugin and renders the pre-built dashboard JSON files in `Grafana_Dashboard/`.
- Docker Compose wires the three services (fetcher, InfluxDB, Grafana) together with environment variables for credentials and timezone.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Intraday heart rate | Per-minute HR data, more granular than native app |
| Daily step count | Steps per day with hourly heatmap |
| Sleep tracking | Duration, stages, regularity heatmap |
| SpO2 (blood oxygen) | Daily blood oxygen readings |
| Breathing rate | Resting breathing rate trend |
| HRV (heart rate variability) | Daily HRV metric |
| Activity minutes | Active / fairly active / very active minute zones |
| Calories burned | Daily calorie expenditure |
| Sleep score | Fitbit-computed sleep score |
| Device battery level | Tracker battery % over time |
| Historical backfill | Bulk import of past data with rate-limit handling |
| Automated token refresh | OAuth tokens refreshed automatically, no manual re-auth |
| Google Health API support | Migration path from deprecated Fitbit Web API |
| InfluxDB v1/v2/v3 support | Multi-version database compatibility |
| Docker Compose deploy | One-command local deployment |
| Grafana dashboard import | Pre-built JSON dashboards, also available on Grafana Cloud |

## Data model (if repo provided)

- **measurements** (InfluxDB series): one series per metric type (e.g. `heart_rate`, `steps`, `sleep_summary`, `spo2`, `hrv`, `activity_minutes`, `breathing_rate`, `calories`, `battery`)
- Each measurement has: `time` (timestamp), `value` (numeric reading), tags for `user_id` / `device_id`
- Sleep records have sub-fields: `duration`, `efficiency`, `stages` (deep/light/rem/wake minutes), `score`
- No relational joins — pure time-series, one row per data point

## Key files and folders

| Path | What it does |
|------|--------------|
| `Fitbit_Fetch.py` | Main script — API polling, rate-limit handling, InfluxDB writes |
| `compose.yml` | Docker Compose wiring fetcher + InfluxDB + Grafana |
| `Grafana_Dashboard/` | Pre-built dashboard JSON files for import |
| `extra/` | Schema docs and Google Health API migration guide |
| `requirements.txt` | Python deps (requests, influxdb-client, schedule, etc.) |

## Who it's for

The person setting it up is a developer or technical user comfortable running Docker and creating a Fitbit developer app. The end user viewing the dashboard is the same person — it's a single-user self-hosted tool for personal health data ownership.

## Things worth flagging

1. **No web UI of its own** — Grafana is the entire frontend; there are no custom HTML/React components to reference for our build. We design the dashboard UI from scratch.
2. **Fitbit API rate limits are severe** (150 calls/hour) — irrelevant for our clickable build with dummy data, but the mock data shape should reflect the real API response structure so an MVP upgrade is straightforward.
3. **Time-series data, not relational** — the natural display pattern is charts and sparklines over time ranges (7d, 30d, 90d), not tables. Our dashboard should prioritise trend charts.
4. **No auth UX in the reference** — OAuth is a CLI/env-var flow, not a login form. We'll add a simple login screen for the web-app shell.
5. **Google Health API migration** is an ongoing concern in the project (Fitbit deprecated its own API in favour of Google's); our dummy data layer sidesteps this entirely but it's the main real-world complexity a live version would face.