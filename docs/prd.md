# FitDash — PRD

_Built with Sprint Zero. Reference: fitbit-grafana (arpanghosh8453). Level: clickable._

## 1. Problem statement

People who wear fitness trackers want a unified view of their health trends — steps, heart rate, sleep, SpO2, HRV — but the native Fitbit app fragments this data across separate tabs and hides granular charts behind a paid subscription. A self-hosted personal health dashboard that surfaces all metrics on one screen, with trend charts over time, gives users the full picture without the paywall. This build is a clickable prototype to validate the dashboard layout and metric selection before committing to a live API integration.

## 2. Goals

1. Enable a user to see all key health metrics (steps, heart rate, sleep, SpO2, HRV, calories, activity minutes) on a single screen in under 3 seconds.
2. Enable a user to switch between time range views (Today, 7 days, 30 days) for any metric without a page reload.
3. Enable a stakeholder to walk through the full dashboard experience using realistic dummy data, without needing any device or API credentials.
4. Make the dashboard convincing enough that a viewer understands what the live version would feel like.

## 3. Non-goals

- Live Fitbit or Google Health API sync — no OAuth, no real API calls, no token management.
- Real authentication — the login screen is a UI shell; any input proceeds to the dashboard.
- Data persistence — no database writes; all data is hardcoded mock data served by the Express backend.
- Historical backfill UI — bulk import and rate-limit handling are out of scope.
- Multi-user support — this is a single-user demo.
- Device battery tracking, SpO2 intraday, or breathing rate trend — lower-priority metrics deferred to MVP.

## 4. Users & use cases

**The demo presenter** is a PM or founder showing the concept to investors or users. They open the app in a browser, walk through the login screen, land on the dashboard, and scroll through charts explaining what each metric means. They may flip between time ranges to show how trend data would work. They need the data to look real and the UI to feel polished enough to be credible.

**The solo health enthusiast** (future live user) has a Fitbit or Google Pixel Watch and checks their stats each morning. They want yesterday's sleep score, resting heart rate trend, and step count visible the moment the dashboard loads — no clicking into sub-pages.

**The developer evaluating the kit** opens the repo, runs `npm install && node index.js`, and sees a working app in the browser. They use this to understand what an MVP integration would need to add on top.

## 5. User stories

### Must-have

- As a visitor, I want to see a login screen so that the app feels like a real authenticated product.
- As a visitor, I want to enter any email and password and land on the dashboard so that I can demo the product without real credentials.
- As a signed-in user, I want to see a dashboard summarising all my key health metrics so that I get a full picture at a glance.
- As a signed-in user, I want to see a steps chart so that I can track my daily activity trend.
- As a signed-in user, I want to see a heart rate chart (resting HR trend) so that I can track cardiovascular health over time.
- As a signed-in user, I want to see a sleep summary (duration and score) so that I can understand my sleep quality.
- As a signed-in user, I want to switch between Today, 7-day, and 30-day views for any chart so that I can see short and medium-term trends.
- As a signed-in user, I want to see headline stat cards (today's steps, current resting HR, last night's sleep score, calories burned) so that key numbers are immediately visible without reading a chart.
- As a signed-in user, I want to log out and return to the login screen so that the session flow feels complete.

### Should-have

- As a signed-in user, I want to see an HRV (heart rate variability) trend chart so that I can assess recovery.
- As a signed-in user, I want to see a SpO2 (blood oxygen) summary card so that I can spot any anomalies.
- As a signed-in user, I want to see active minutes per day (active / fairly active / very active zones) so that I can track workout consistency.
- As a signed-in user, I want a calories-burned trend so that I can compare output across days.

### Nice-to-have

- Hourly steps heatmap (as in the reference Grafana dashboard).
- Sleep regularity heatmap (night-by-night bedtime consistency).
- Per-metric detail page with deeper chart breakdown.
- Light/dark mode toggle.
- "Last synced" timestamp display (mock value) to simulate live-sync feel.

## 6. Acceptance criteria

**Login screen**
- Given I open the app, when the page loads, then I see an email field, a password field, and a "Sign in" button.
- Given I am on the login screen, when I enter any non-empty email and password and click "Sign in", then I am taken to the dashboard without an error.
- Given I am on the login screen, when I click "Sign in" with empty fields, then the button does nothing (or shows inline validation text).

**Dashboard — stat cards**
- Given I am logged in, when the dashboard loads, then I see at minimum four stat cards: today's steps, resting heart rate, last night's sleep score, and calories burned — all populated with mock numeric values.

**Dashboard — charts**
- Given I am logged in, when the dashboard loads, then I see at minimum a steps chart and a heart rate chart rendered with mock data.
- Given I am viewing a chart, when I click "Today", "7 days", or "30 days", then the chart re-renders with data for that range (mock data appropriate to the range).

**Logout**
- Given I am on the dashboard, when I click the logout button, then I am returned to the login screen and the dashboard is no longer accessible without re-entering credentials (front-end route guard).

## 7. Risks & assumptions

**Risks**
- Mock data that looks too uniform (e.g. exactly 8,000 steps every day) will undermine the demo's credibility — the seed data must have realistic variance.
- If the chart library chosen has a complex setup, it could blow past the clickable scope — use a lightweight option (e.g. Recharts or Chart.js) with minimal configuration.

**Assumptions**
- [ASSUMPTION] "Comprehensive health metrics" in the user's brief means the five core Fitbit categories: steps, heart rate, sleep, SpO2/HRV, and calories/activity minutes. Battery level is excluded from the clickable scope.
- [ASSUMPTION] The dashboard is a single-page app — all metric sections are visible on scroll, not on separate routes.
- [ASSUMPTION] Time-range switching (Today/7d/30d) is per-chart, not a global page filter, since different metrics have different natural ranges.
- [ASSUMPTION] "Log out" is a front-end route guard only — no server-side session to invalidate at clickable scope.

## 8. Open questions

- Should each chart section be collapsible, or is a single long scrollable dashboard acceptable for the demo? (Default: single scrollable page — revisit at MVP if layout feedback suggests otherwise.)

## 9. Success metrics

**Leading indicator:** A first-time viewer can identify the core loop (open app → log in → view all health metrics) without any explanation within 60 seconds of landing on the demo.

**Lagging indicator:** A developer can clone the repo, run two commands, and have a working dashboard in their browser in under 5 minutes.
