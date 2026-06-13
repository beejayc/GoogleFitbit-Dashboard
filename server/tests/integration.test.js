// FitDash integration tests — clickable scope
// Run with: node server/tests/integration.test.js

const BASE = 'http://localhost:3001';

let passed = 0;
let failed = 0;
const results = [];

function assert(name, condition, detail = '') {
  if (condition) {
    console.log(`  PASS  ${name}`);
    passed++;
    results.push({ name, status: 'PASS', detail });
  } else {
    console.log(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`);
    failed++;
    results.push({ name, status: 'FAIL', detail });
  }
}

async function get(path, headers = {}) {
  const res = await fetch(`${BASE}${path}`, { headers });
  let body;
  try { body = await res.json(); } catch { body = null; }
  return { status: res.status, body };
}

async function post(path, bodyObj) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(bodyObj),
  });
  let body;
  try { body = await res.json(); } catch { body = null; }
  return { status: res.status, body };
}

async function run() {
  console.log('\nFitDash Integration Tests\n' + '='.repeat(40));

  // Test 1 — POST /auth/signup
  {
    const { status, body } = await post('/auth/signup', { email: 'test@example.com', password: 'pass123' });
    assert('1. POST /auth/signup → 201', status === 201, `got ${status}`);
    assert('1. POST /auth/signup body has access_token', typeof body?.access_token === 'string', JSON.stringify(body));
    assert('1. POST /auth/signup body has user.email', typeof body?.user?.email === 'string', JSON.stringify(body));
  }

  // Test 2 — POST /auth/login
  {
    const { status, body } = await post('/auth/login', { email: 'test@example.com', password: 'pass123' });
    assert('2. POST /auth/login → 200', status === 200, `got ${status}`);
    assert('2. POST /auth/login body has access_token', typeof body?.access_token === 'string', JSON.stringify(body));
    assert('2. POST /auth/login body has user.email', typeof body?.user?.email === 'string', JSON.stringify(body));
  }

  // Test 3 — GET /auth/me
  {
    const { status, body } = await get('/auth/me');
    assert('3. GET /auth/me → 200', status === 200, `got ${status}`);
    assert('3. GET /auth/me has id', typeof body?.id === 'string', JSON.stringify(body));
    assert('3. GET /auth/me has email', typeof body?.email === 'string', JSON.stringify(body));
  }

  // Test 4 — GET /api/metrics/summary
  {
    const { status, body } = await get('/api/metrics/summary');
    assert('4. GET /api/metrics/summary → 200', status === 200, `got ${status}`);
    assert('4. summary has stepsToday', typeof body?.stepsToday === 'number', JSON.stringify(body));
    assert('4. summary has restingHeartRate', typeof body?.restingHeartRate === 'number', JSON.stringify(body));
    assert('4. summary has sleepScoreLast', typeof body?.sleepScoreLast === 'number', JSON.stringify(body));
    assert('4. summary has caloriesBurnedToday', typeof body?.caloriesBurnedToday === 'number', JSON.stringify(body));
    assert('4. summary has spo2Last', typeof body?.spo2Last === 'number', JSON.stringify(body));
    assert('4. summary has date', typeof body?.date === 'string', JSON.stringify(body));
  }

  // Test 5 — GET /api/metrics/steps?range=7d → 7 {date, value} points
  {
    const { status, body } = await get('/api/metrics/steps?range=7d');
    assert('5. GET /api/metrics/steps?range=7d → 200', status === 200, `got ${status}`);
    assert('5. steps 7d data array exists', Array.isArray(body?.data), JSON.stringify(body?.data?.length));
    assert('5. steps 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const firstPoint = body?.data?.[0];
    assert('5. steps 7d point has date', typeof firstPoint?.date === 'string', JSON.stringify(firstPoint));
    assert('5. steps 7d point has value', typeof firstPoint?.value === 'number', JSON.stringify(firstPoint));
  }

  // Test 6 — GET /api/metrics/steps?range=30d → 30 points
  {
    const { status, body } = await get('/api/metrics/steps?range=30d');
    assert('6. GET /api/metrics/steps?range=30d → 200', status === 200, `got ${status}`);
    assert('6. steps 30d has 30 points', body?.data?.length === 30, `got ${body?.data?.length}`);
  }

  // Test 7 — GET /api/metrics/steps?range=today → 1 point
  {
    const { status, body } = await get('/api/metrics/steps?range=today');
    assert('7. GET /api/metrics/steps?range=today → 200', status === 200, `got ${status}`);
    assert('7. steps today has 1 point', body?.data?.length === 1, `got ${body?.data?.length}`);
  }

  // Test 8 — GET /api/metrics/heart-rate?range=7d → 7 {date, value} points
  {
    const { status, body } = await get('/api/metrics/heart-rate?range=7d');
    assert('8. GET /api/metrics/heart-rate?range=7d → 200', status === 200, `got ${status}`);
    assert('8. heart-rate 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const p = body?.data?.[0];
    assert('8. heart-rate point has date+value', typeof p?.date === 'string' && typeof p?.value === 'number', JSON.stringify(p));
  }

  // Test 9 — GET /api/metrics/sleep?range=7d → 7 points with {date, durationMinutes, score}
  {
    const { status, body } = await get('/api/metrics/sleep?range=7d');
    assert('9. GET /api/metrics/sleep?range=7d → 200', status === 200, `got ${status}`);
    assert('9. sleep 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const p = body?.data?.[0];
    assert('9. sleep point has date', typeof p?.date === 'string', JSON.stringify(p));
    assert('9. sleep point has durationMinutes (NOT value)', typeof p?.durationMinutes === 'number', JSON.stringify(p));
    assert('9. sleep point has score', typeof p?.score === 'number', JSON.stringify(p));
    assert('9. sleep point does NOT use {date, value} shape', p?.value === undefined, `found value=${p?.value}`);
  }

  // Test 10 — GET /api/metrics/hrv?range=7d → 7 {date, value} points
  {
    const { status, body } = await get('/api/metrics/hrv?range=7d');
    assert('10. GET /api/metrics/hrv?range=7d → 200', status === 200, `got ${status}`);
    assert('10. hrv 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const p = body?.data?.[0];
    assert('10. hrv point has date+value', typeof p?.date === 'string' && typeof p?.value === 'number', JSON.stringify(p));
  }

  // Test 11 — GET /api/metrics/calories?range=7d → 7 {date, value} points
  {
    const { status, body } = await get('/api/metrics/calories?range=7d');
    assert('11. GET /api/metrics/calories?range=7d → 200', status === 200, `got ${status}`);
    assert('11. calories 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const p = body?.data?.[0];
    assert('11. calories point has date+value', typeof p?.date === 'string' && typeof p?.value === 'number', JSON.stringify(p));
  }

  // Test 12 — GET /api/metrics/active-minutes?range=7d → 7 points {date, active, fairlyActive, veryActive}
  {
    const { status, body } = await get('/api/metrics/active-minutes?range=7d');
    assert('12. GET /api/metrics/active-minutes?range=7d → 200', status === 200, `got ${status}`);
    assert('12. active-minutes 7d has 7 points', body?.data?.length === 7, `got ${body?.data?.length}`);
    const p = body?.data?.[0];
    assert('12. active-minutes has date', typeof p?.date === 'string', JSON.stringify(p));
    assert('12. active-minutes has active', typeof p?.active === 'number', JSON.stringify(p));
    assert('12. active-minutes has fairlyActive', typeof p?.fairlyActive === 'number', JSON.stringify(p));
    assert('12. active-minutes has veryActive', typeof p?.veryActive === 'number', JSON.stringify(p));
    assert('12. active-minutes does NOT use {date, value} shape', p?.value === undefined, `found value=${p?.value}`);
  }

  // Test 13 — Variance check: steps 30d must have at least 3 distinct values
  {
    const { body } = await get('/api/metrics/steps?range=30d');
    const values = (body?.data || []).map((d) => d.value);
    const distinct = new Set(values).size;
    assert('13. steps 30d has at least 3 distinct values (variance check)', distinct >= 3, `distinct values: ${distinct}`);
  }

  // Test 14 — No /api/metrics/spo2 endpoint → expect 404
  {
    const { status } = await get('/api/metrics/spo2');
    assert('14. GET /api/metrics/spo2 → 404 (endpoint does not exist)', status === 404, `got ${status}`);
  }

  console.log('\n' + '='.repeat(40));
  console.log(`Results: ${passed} passed, ${failed} failed out of ${passed + failed} assertions`);
  console.log('='.repeat(40) + '\n');

  // Return top-level test count (some "tests" span multiple assertions)
  const testResults = [
    results.find(r => r.name.startsWith('1.') && r.name.includes('201')),
    results.find(r => r.name.startsWith('2.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('3.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('4.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('5.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('6.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('7.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('8.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('9.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('10.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('11.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('12.') && r.name.includes('200')),
    results.find(r => r.name.startsWith('13.')),
    results.find(r => r.name.startsWith('14.')),
  ];
}

run().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
