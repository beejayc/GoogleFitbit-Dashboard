# Sprint Zero — Scope

## Reference

- **Company URL:** https://github.com/arpanghosh8453/fitbit-grafana.git
- **Repo URL:** https://github.com/arpanghosh8453/fitbit-grafana.git

## Build configuration

- **Project type:** web-app
- **Stack profile:** node-react
- **Data layer:** local

A React+Vite UI talking to an Express API, with mock data served locally (no external account needed). At clickable scope, no real SQLite or auth is used — all data is hardcoded/in-memory.

## Build level

**clickable**

A walkthrough with fake/dummy health data and no backend persistence — suited for pitching the dashboard concept and flow.

## Core loop

User lands on a personal health dashboard that displays comprehensive fitness metrics (steps, heart rate, sleep, calories, activity) pulled from mock Fitbit/Google Health data. The dashboard shows trends, daily summaries, and key stats in a clean visual layout.

## Excludes

- Live Fitbit/Google Health API sync (no OAuth, no real API calls)
- Real authentication
- Data persistence beyond the mock layer

## Assumptions made during scoping

- [ASSUMED] Data layer set to `local` — recorded for future MVP upgrade, but at `clickable` scope no SQLite or env file is needed.
- [ASSUMED] The reference repo (fitbit-grafana) is used as the product reference, not a separate company site.
- [ASSUMED] "Comprehensive health metrics" means steps, heart rate, sleep duration/quality, calories burned, and active minutes — standard Fitbit data categories.