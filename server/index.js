// FitDash mock API server
// Stack: node-react / local / clickable
// All endpoints return in-memory mock data. No database, no JWT verification.

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(express.json());
app.use(cors({ origin: 'http://localhost:5173' }));

// ---------------------------------------------------------------------------
// Mock data generators
// ---------------------------------------------------------------------------

// Returns an ISO date string for a day offset from today.
// offset 0 = today, offset -1 = yesterday, etc.
function isoDate(offsetDays) {
  const d = new Date('2026-06-12');
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

// Returns the last N dates ending today (index 0 = oldest, last = today).
function lastNDates(n) {
  const dates = [];
  for (let i = -(n - 1); i <= 0; i++) {
    dates.push(isoDate(i));
  }
  return dates;
}

// Deterministic pseudo-random integer in [min, max] keyed by a seed string.
// Implements djb2 hash then applies a Wang hash finaliser to scatter nearby
// inputs widely — so adjacent dates produce very different values in charts.
// All arithmetic stays in unsigned 32-bit space to avoid sign issues.
function seeded(seed, min, max) {
  // djb2 hash
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = ((h << 5) + h + seed.charCodeAt(i)) >>> 0; // keep unsigned 32-bit
  }
  // Wang hash avalanche — scrambles so that seeds differing by one char diverge widely
  h = (h ^ (h >>> 16)) >>> 0;
  h = Math.imul(h, 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  // Map to [min, max]
  const range = max - min + 1;
  return min + (h % range);
}

// Build a generic { date, value } series for a given metric key.
function buildSeries(dates, metricKey, min, max) {
  return dates.map((date) => ({
    date,
    value: seeded(date + metricKey, min, max),
  }));
}

// Slice a pre-built 30-day array down to the requested range.
function sliceRange(series, range) {
  if (range === 'today') return [series[series.length - 1]];
  if (range === '30d') return series;
  // default: 7d
  return series.slice(-7);
}

// ---------------------------------------------------------------------------
// Pre-built 30-day series (all based on dates ending 2026-06-12)
// ---------------------------------------------------------------------------

const DATES_30 = lastNDates(30);

const STEPS_30 = buildSeries(DATES_30, 'steps', 4000, 12000);
const HR_30 = buildSeries(DATES_30, 'hr', 55, 75);
const HRV_30 = buildSeries(DATES_30, 'hrv', 25, 65);
const CALORIES_30 = buildSeries(DATES_30, 'calories', 1800, 3500);

// Sleep has a distinct shape: { date, durationMinutes, score }
const SLEEP_30 = DATES_30.map((date) => ({
  date,
  durationMinutes: seeded(date + 'sleepdur', 300, 540),
  score: seeded(date + 'sleepscore', 55, 92),
}));

// Active minutes has a distinct shape: { date, active, fairlyActive, veryActive }
// veryActive spikes on workout days (~30% of days), near-zero on rest days.
// Using 'wkout' as the key — gives ~3 workout days in a 7-day window, ~9 in 30 days.
const ACTIVE_30 = DATES_30.map((date) => {
  const workoutDay = seeded(date + 'wkout', 0, 9) >= 7; // ~30% chance
  return {
    date,
    active: seeded(date + 'active', 15, 42),
    fairlyActive: seeded(date + 'fairly', 8, 28),
    veryActive: workoutDay ? seeded(date + 'very', 40, 90) : seeded(date + 'verylow', 0, 12),
  };
});

// ---------------------------------------------------------------------------
// Auth endpoints  [MOCK]
// ---------------------------------------------------------------------------

const MOCK_USER = {
  id: 'usr_01HXK9P2M3N4Q5R6S7T8',
  email: 'sarah.chen@example.com',
};
const MOCK_TOKEN = 'mock-jwt-token-abc123';

// POST /auth/signup
app.post('/auth/signup', (_req, res) => {
  res.status(201).json({
    access_token: MOCK_TOKEN,
    user: { ...MOCK_USER },
  });
});

// POST /auth/login
app.post('/auth/login', (_req, res) => {
  res.status(200).json({
    access_token: MOCK_TOKEN,
    user: { ...MOCK_USER },
  });
});

// GET /auth/me
app.get('/auth/me', (_req, res) => {
  res.status(200).json({ ...MOCK_USER });
});

// ---------------------------------------------------------------------------
// Metrics endpoints  [MOCK]
// All return mock data regardless of any auth header (clickable scope).
// ---------------------------------------------------------------------------

// GET /api/metrics/summary
app.get('/api/metrics/summary', (_req, res) => {
  // Pull today's values from the pre-built series for consistency.
  const today = DATES_30[DATES_30.length - 1];
  const stepsToday = STEPS_30[STEPS_30.length - 1].value;
  const restingHeartRate = HR_30[HR_30.length - 1].value;
  const sleepScoreLast = SLEEP_30[SLEEP_30.length - 1].score;
  const caloriesBurnedToday = CALORIES_30[CALORIES_30.length - 1].value;

  res.status(200).json({
    stepsToday,
    restingHeartRate,
    sleepScoreLast,
    caloriesBurnedToday,
    spo2Last: 97, // SpO2 is summary-only per contract; no trend endpoint
    date: today,
  });
});

// Helper to parse and validate range param.
function parseRange(raw) {
  const r = (raw || '7d').toLowerCase();
  if (!['today', '7d', '30d'].includes(r)) return null;
  return r;
}

// GET /api/metrics/steps
app.get('/api/metrics/steps', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    unit: 'steps',
    data: sliceRange(STEPS_30, range),
  });
});

// GET /api/metrics/heart-rate
app.get('/api/metrics/heart-rate', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    unit: 'bpm',
    data: sliceRange(HR_30, range),
  });
});

// GET /api/metrics/sleep  (distinct shape: durationMinutes + score, no unit field)
app.get('/api/metrics/sleep', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    data: sliceRange(SLEEP_30, range),
  });
});

// GET /api/metrics/hrv
app.get('/api/metrics/hrv', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    unit: 'ms',
    data: sliceRange(HRV_30, range),
  });
});

// GET /api/metrics/calories
app.get('/api/metrics/calories', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    unit: 'kcal',
    data: sliceRange(CALORIES_30, range),
  });
});

// GET /api/metrics/active-minutes  (distinct shape: active, fairlyActive, veryActive, no value field)
app.get('/api/metrics/active-minutes', (req, res) => {
  const range = parseRange(req.query.range);
  if (!range) {
    return res.status(400).json({ error: 'bad_request', message: 'range must be today, 7d, or 30d.' });
  }
  res.status(200).json({
    range,
    unit: 'minutes',
    data: sliceRange(ACTIVE_30, range),
  });
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`FitDash API running on http://localhost:${PORT}`);
  console.log('Scope: clickable — all endpoints return mock data.');
});
