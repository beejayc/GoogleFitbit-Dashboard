# User stories

_Level: clickable. Expanded from `docs/prd.md`._

---

## Must-have

### Story 1 — Sign up (mock)

**Story:** As a new visitor, I want to sign up with an email and password so that I can access the dashboard.

**Acceptance criteria:**

- Given I am on `/signup`, when the page loads, then I see an email input, a password input, a "Create account" button, and a link to the login page.
- Given I am on `/signup`, when I enter any non-empty email and password and click "Create account", then I am redirected to `/dashboard`.
- Given I am on `/signup`, when I click "Create account" with either field empty, then the button does nothing and the empty field is visually highlighted (e.g. red border or error text).
- Given I am on `/login`, when I see the page, then there is a "Don't have an account? Sign up" link that navigates to `/signup`.

**Priority:** Must-have
**Effort:** Small

---

### Story 2 — Log in (mock)

**Story:** As a returning visitor, I want to log in with email and password so that I can reach my dashboard.

**Acceptance criteria:**

- Given I open the app at `/`, when the page loads (and no session exists), then I am redirected to `/login`.
- Given I am on `/login`, when the page loads, then I see an email input, a password input, and a "Sign in" button.
- Given I am on `/login`, when I enter any non-empty email and password and click "Sign in", then I am redirected to `/dashboard`.
- Given I am on `/login`, when I click "Sign in" with either field empty, then the form does not submit and shows an inline message (e.g. "Please fill in all fields").

**Priority:** Must-have
**Effort:** Small

---

### Story 3 — Session persists across reload

**Story:** As a signed-in user, I want my session to persist when I reload the page so that I do not have to log in every time.

**Acceptance criteria:**

- Given I have logged in and am on `/dashboard`, when I reload the browser, then I remain on `/dashboard` (not redirected to `/login`).
- Given I have not logged in, when I navigate directly to `/dashboard`, then I am redirected to `/login`.

**Priority:** Must-have
**Effort:** Small

---

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends and the login screen is shown.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a "Log out" button or link is visible in the navigation bar.
- Given I am on `/dashboard`, when I click "Log out", then I am redirected to `/login`.
- Given I have just logged out, when I navigate to `/dashboard`, then I am redirected to `/login` (session cleared).

**Priority:** Must-have
**Effort:** Small

---

### Story 5 — Dashboard stat cards

**Story:** As a signed-in user, I want to see headline stat cards on the dashboard so that I can immediately read my key metrics without studying a chart.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then I see at least four stat cards: "Steps today", "Resting heart rate", "Sleep score", and "Calories burned".
- Given I am on `/dashboard`, when the stat cards render, then each card displays a numeric value and a label (e.g. "8,243 steps").
- Given I am on `/dashboard`, when I look at the stat cards, then no card shows "undefined", "null", "NaN", or an empty value.

**Priority:** Must-have
**Effort:** Small

---

### Story 6 — Steps chart

**Story:** As a signed-in user, I want to see a steps chart so that I can track my daily activity trend over time.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a steps chart is visible with a heading (e.g. "Daily Steps").
- Given I am viewing the steps chart, when the chart renders, then it displays at least 7 data points (one per day for the default 7-day range).
- Given I am viewing the steps chart, when I look at the Y-axis, then values are in whole numbers and labelled (e.g. "10,000").
- Given I am viewing the steps chart, when I look at the X-axis, then dates are labelled (e.g. "Jun 5", "Jun 6").

**Priority:** Must-have
**Effort:** Small

---

### Story 7 — Heart rate chart

**Story:** As a signed-in user, I want to see a resting heart rate chart so that I can monitor my cardiovascular trend.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a resting heart rate chart is visible with a heading (e.g. "Resting Heart Rate").
- Given I am viewing the heart rate chart, when the chart renders, then it shows daily resting HR values in a plausible range (45–90 bpm) with visible variance across days.
- Given I am viewing the heart rate chart, when I look at the Y-axis, then values are labelled in bpm.

**Priority:** Must-have
**Effort:** Small

---

### Story 8 — Sleep summary

**Story:** As a signed-in user, I want to see a sleep summary so that I can understand my sleep duration and quality.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a sleep section is visible with a heading (e.g. "Sleep").
- Given I am viewing the sleep section, when the page renders, then I see last night's sleep duration (hours and minutes) and sleep score as a stat card or chart label.
- Given I am viewing the sleep section, when the chart renders, then it shows daily sleep duration as a bar chart for the active time range, with values in hours.

**Priority:** Must-have
**Effort:** Small

---

### Story 9 — Time-range switching (Today / 7d / 30d)

**Story:** As a signed-in user, I want to switch between Today, 7-day, and 30-day views for any chart so that I can see different trend windows.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then each chart section has a row of time-range buttons: "Today", "7 days", "30 days".
- Given I am viewing a chart on the "7 days" range, when I click "30 days", then the chart re-renders with 30 data points and the "30 days" button appears selected (e.g. highlighted).
- Given I am viewing a chart on the "30 days" range, when I click "Today", then the chart shows a single summary value or bar for today's data.
- Given I click a time-range button, when the chart re-renders, then it does not show a blank or error state — mock data must exist for all three ranges.

**Priority:** Must-have
**Effort:** Medium

---

## Should-have

### Story 10 — HRV trend chart

**Story:** As a signed-in user, I want to see a heart rate variability (HRV) trend chart so that I can assess my recovery over time.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then an HRV chart is visible with a heading (e.g. "Heart Rate Variability").
- Given I am viewing the HRV chart, when the chart renders, then it shows daily HRV values in a plausible range (20–80 ms) with visible day-to-day variation.
- Given I am viewing the HRV chart, when I look at the Y-axis, then values are labelled in ms.

**Priority:** Should-have
**Effort:** Small

---

### Story 11 — SpO2 stat card

**Story:** As a signed-in user, I want to see my blood oxygen (SpO2) reading so that I can spot any anomalies.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a stat card labelled "SpO2" or "Blood Oxygen" is visible.
- Given I am viewing the SpO2 card, when it renders, then the value is in a plausible range (94–100%) and displayed with a "%" unit.

**Priority:** Should-have
**Effort:** Small

---

### Story 12 — Active minutes chart

**Story:** As a signed-in user, I want to see my active minutes per day so that I can track workout consistency.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then an active minutes chart or stacked bar is visible.
- Given I am viewing the active minutes chart, when it renders, then it shows at least two activity zones (e.g. "Active" and "Very active") as differently-coloured bars or segments.

**Priority:** Should-have
**Effort:** Small

---

### Story 13 — Calories burned trend

**Story:** As a signed-in user, I want to see a calories-burned trend so that I can compare energy output across days.

**Acceptance criteria:**

- Given I am on `/dashboard`, when the page loads, then a calories section is visible with a heading (e.g. "Calories Burned").
- Given I am viewing the calories chart, when it renders, then it shows daily calorie values in a plausible range (1,500–4,000 kcal) with visible day-to-day variation.

**Priority:** Should-have
**Effort:** Small

---

## Nice-to-have

- Hourly steps heatmap (24×7 grid showing step distribution by hour of day).
- Sleep regularity heatmap (night-by-night bedtime and wake-time consistency).
- Per-metric detail page with a full-width deep-dive chart.
- Light/dark mode toggle.
- "Last synced" mock timestamp in the dashboard header.

---

## Edge cases to discuss

- **Empty today view:** When "Today" is selected and it is before midnight (i.e. the day is not over), should the Today chart show partial data (e.g. steps so far) or a "Data not yet available" message? (Suggested default: show partial mock data.)
- **Stat card overflow:** What should happen if a mock step count exceeds 5 digits (e.g. 12,500)? Ensure the card layout doesn't clip large numbers.
- **Chart render on first load:** If the frontend requests `/api/metrics/steps?range=7d` and the backend is slow or unavailable, the chart will be blank. At clickable scope this shouldn't happen (same-machine mock), but consider showing a loading state rather than an empty chart.
- **Login redirect loop:** If a logged-in user navigates to `/login`, they should be redirected to `/dashboard` rather than seeing the login form again.

---

## Questions for the team

1. Should time-range switching be per-chart (each chart has its own Today/7d/30d selector) or a single global page-level selector? The PRD assumed per-chart — confirm before building the layout. `[NEEDS CLARIFICATION]`
2. Should the dashboard be a single scrollable page (all metric sections stacked), or use a tab/card navigation to keep each metric on its own panel? (Default assumed: single scrollable page.)