// All fetch calls to the backend live here.
// A single API_BASE constant is the only place the host:port is set.

import { getToken } from '../auth.js';

const API_BASE = 'http://localhost:3001';

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.message || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// Auth endpoints

export function signup(email, password) {
  return request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function login(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request('/auth/me');
}

// Metrics endpoints

export function getSummary() {
  return request('/api/metrics/summary');
}

export function getSteps(range = '7d') {
  return request(`/api/metrics/steps?range=${range}`);
}

export function getHeartRate(range = '7d') {
  return request(`/api/metrics/heart-rate?range=${range}`);
}

export function getSleep(range = '7d') {
  return request(`/api/metrics/sleep?range=${range}`);
}

export function getHrv(range = '7d') {
  return request(`/api/metrics/hrv?range=${range}`);
}

export function getCalories(range = '7d') {
  return request(`/api/metrics/calories?range=${range}`);
}

export function getActiveMinutes(range = '7d') {
  return request(`/api/metrics/active-minutes?range=${range}`);
}
