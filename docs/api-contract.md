# API contract

_Sprint Zero build. Stack: node-react. Data layer: local. Level: clickable._

## Auth

The backend exposes `POST /auth/signup` and `POST /auth/login`, which take `{ email, password }` and return `{ access_token, user }`. At `clickable` level these endpoints return a hardcoded mock token and do not write to a database or verify credentials.

The client stores `access_token` in `localStorage` and sends it as `Authorization: Bearer <token>` on all protected calls. At `clickable` level, protected routes do not verify the token — they return mock data regardless. All endpoints are marked `[MOCK]`.

Invalid or expired tokens return `401 Unauthorized` (not enforced at clickable level, but the shape is specified for MVP upgrade).

## Base URL

`http://localhost:3001`

## Entities

- `User` — the authenticated identity (email + session token, no password in responses)
- `StatCard` — a single headline metric value shown as a card on the dashboard
- `MetricPoint` — one data point in a time-series (a date and a numeric value)
- `MetricSeries` — a named time-series response containing an array of `MetricPoint`
- `SleepRecord` — a single night's sleep data (duration, score, stages)
- `ActiveMinutesPoint` — one day's activity zone breakdown (active, fairly active, very active minutes)

---

## Endpoints

### POST /auth/signup

**Purpose:** Register a new user (mock — accepts any input)
**Auth:** public
**Request body:**
```json
{
  "email": "sarah.chen@example.com",
  "password": "hunter2"
}
```
**Response:** `201 Created`
```json
{
  "access_token": "mock-jwt-token-abc123",
  "user": {
    "id": "usr_01HXK9P2M3N4Q5R6S7T8",
    "email": "sarah.chen@example.com"
  }
}
```
**Notes:** `[MOCK]` — at clickable level, always returns 201 with a hardcoded token regardless of input. At MVP, writes to SQLite users table and returns a real JWT.

---

### POST /auth/login

**Purpose:** Log in an existing user (mock — accepts any non-empty credentials)
**Auth:** public
**Request body:**
```json
{
  "email": "sarah.chen@example.com",
  "password": "hunter2"
}
```
**Response:** `200 OK`
```json
{
  "access_token": "mock-jwt-token-abc123",
  "user": {
    "id": "usr_01HXK9P2M3N4Q5R6S7T8",
    "email": "sarah.chen@example.com"
  }
}
```
**Notes:** `[MOCK]` — at clickable level, returns 200 with a hardcoded token for any non-empty body. At MVP, verifies password hash and returns a real JWT signed with `JWT_SECRET`.

---

### GET /auth/me

**Purpose:** Return the currently authenticated user's profile
**Auth:** required (`Authorization: Bearer <token>`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "id": "usr_01HXK9P2M3N4Q5R6S7T8",
  "email": "sarah.chen@example.com"
}
```
**Notes:** `[MOCK]` — returns a hardcoded user object regardless of the token. Used by the frontend to populate the nav bar user display.

---

### GET /api/metrics/summary

**Purpose:** Return all dashboard stat card values in a single request
**Auth:** required
**Request body:** none
**Response:** `200 OK`
```json
{
  "stepsToday": 8243,
  "restingHeartRate": 62,
  "sleepScoreLast": 78,
  "caloriesBurnedToday": 2341,
  "spo2Last": 97,
  "date": "2026-06-12"
}
```
**Notes:** `[MOCK]` — all values are hardcoded with realistic variance. This is a convenience endpoint; the frontend calls it once on dashboard load to populate all stat cards without waiting for individual chart requests.

---

### GET /api/metrics/steps

**Purpose:** Return daily step count data for the requested time range
**Auth:** required
**Query params:** `range` — one of `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "unit": "steps",
  "data": [
    { "date": "2026-06-06", "value": 6210 },
    { "date": "2026-06-07", "value": 9845 },
    { "date": "2026-06-08", "value": 4102 },
    { "date": "2026-06-09", "value": 11340 },
    { "date": "2026-06-10", "value": 7863 },
    { "date": "2026-06-11", "value": 5900 },
    { "date": "2026-06-12", "value": 8243 }
  ]
}
```
**Notes:** `[MOCK]` — `today` returns a single data point; `7d` returns 7 points; `30d` returns 30 points. Values must have realistic day-to-day variance (lower on weekends, occasional high days). Never return all identical values.

---

### GET /api/metrics/heart-rate

**Purpose:** Return daily resting heart rate data
**Auth:** required
**Query params:** `range` — `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "unit": "bpm",
  "data": [
    { "date": "2026-06-06", "value": 64 },
    { "date": "2026-06-07", "value": 61 },
    { "date": "2026-06-08", "value": 67 },
    { "date": "2026-06-09", "value": 59 },
    { "date": "2026-06-10", "value": 63 },
    { "date": "2026-06-11", "value": 66 },
    { "date": "2026-06-12", "value": 62 }
  ]
}
```
**Notes:** `[MOCK]` — values in range 50–80 bpm with plausible day-to-day variation of ±3–6 bpm.

---

### GET /api/metrics/sleep

**Purpose:** Return nightly sleep records (duration and score)
**Auth:** required
**Query params:** `range` — `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "data": [
    { "date": "2026-06-06", "durationMinutes": 421, "score": 72 },
    { "date": "2026-06-07", "durationMinutes": 498, "score": 85 },
    { "date": "2026-06-08", "durationMinutes": 367, "score": 61 },
    { "date": "2026-06-09", "durationMinutes": 445, "score": 78 },
    { "date": "2026-06-10", "durationMinutes": 510, "score": 88 },
    { "date": "2026-06-11", "durationMinutes": 392, "score": 67 },
    { "date": "2026-06-12", "durationMinutes": 465, "score": 80 }
  ]
}
```
**Notes:** `[MOCK]` — `durationMinutes` in range 300–540 (5–9 hours); `score` in range 55–92. Vary both realistically across days. `today` returns a single record for last night (date = today).

---

### GET /api/metrics/hrv

**Purpose:** Return daily heart rate variability data
**Auth:** required
**Query params:** `range` — `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "unit": "ms",
  "data": [
    { "date": "2026-06-06", "value": 38 },
    { "date": "2026-06-07", "value": 45 },
    { "date": "2026-06-08", "value": 31 },
    { "date": "2026-06-09", "value": 52 },
    { "date": "2026-06-10", "value": 41 },
    { "date": "2026-06-11", "value": 36 },
    { "date": "2026-06-12", "value": 44 }
  ]
}
```
**Notes:** `[MOCK]` — values in range 25–65 ms with realistic variance. Higher HRV on rest days, lower after poor sleep.

---

### GET /api/metrics/calories

**Purpose:** Return daily calories burned data
**Auth:** required
**Query params:** `range` — `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "unit": "kcal",
  "data": [
    { "date": "2026-06-06", "value": 2105 },
    { "date": "2026-06-07", "value": 2890 },
    { "date": "2026-06-08", "value": 1980 },
    { "date": "2026-06-09", "value": 3240 },
    { "date": "2026-06-10", "value": 2450 },
    { "date": "2026-06-11", "value": 2210 },
    { "date": "2026-06-12", "value": 2341 }
  ]
}
```
**Notes:** `[MOCK]` — values in range 1,800–3,500 kcal with active day spikes.

---

### GET /api/metrics/active-minutes

**Purpose:** Return daily activity zone breakdown (active, fairly active, very active minutes)
**Auth:** required
**Query params:** `range` — `today`, `7d`, `30d` (default: `7d`)
**Request body:** none
**Response:** `200 OK`
```json
{
  "range": "7d",
  "unit": "minutes",
  "data": [
    { "date": "2026-06-06", "active": 22, "fairlyActive": 14, "veryActive": 8 },
    { "date": "2026-06-07", "active": 35, "fairlyActive": 20, "veryActive": 45 },
    { "date": "2026-06-08", "active": 18, "fairlyActive": 9, "veryActive": 0 },
    { "date": "2026-06-09", "active": 40, "fairlyActive": 25, "veryActive": 62 },
    { "date": "2026-06-10", "active": 28, "fairlyActive": 15, "veryActive": 12 },
    { "date": "2026-06-11", "active": 20, "fairlyActive": 10, "veryActive": 5 },
    { "date": "2026-06-12", "active": 30, "fairlyActive": 18, "veryActive": 22 }
  ]
}
```
**Notes:** `[MOCK]` — `veryActive` spikes on workout days (45–90 min), near-zero on rest days. `active` and `fairlyActive` maintain low baseline on all days.

---

## Conventions

- All request and response bodies are JSON.
- Timestamps and dates are ISO 8601 strings (`"2026-06-12"` for dates, `"2026-06-12T08:30:00Z"` for datetimes).
- The backend never returns `user_id` in response bodies — it is implicit from the session.
- `POST` returns `201 Created` with the created resource.
- Error responses use shape: `{ "error": "short_code", "message": "Human readable." }`
- All `/api/*` routes require `Authorization: Bearer <token>` header. At `clickable` level the backend does not verify the token — it returns mock data for any request. At MVP, missing or invalid tokens return `401 Unauthorized`.
- The `range` query param is case-insensitive. Unknown range values return `400 Bad Request` (at MVP+).

---

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response field names or shapes. The frontend and backend engineers build against this document in parallel — shape drift breaks the build.
- Do not introduce a separate auth mechanism — auth flows exactly as described in the Auth section above for the `local` data layer.
- Do not skip mock data realism: values must vary day-to-day as the Notes fields specify. Flat identical values will make the demo unconvincing.