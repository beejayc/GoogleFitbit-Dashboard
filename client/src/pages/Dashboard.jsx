import React, { useState, useEffect } from 'react';
import NavBar from '../components/NavBar.jsx';
import StatCard from '../components/StatCard.jsx';
import MetricChart from '../components/MetricChart.jsx';
import {
  getSummary,
  getSteps,
  getHeartRate,
  getSleep,
  getHrv,
  getCalories,
  getActiveMinutes,
} from '../api/client.js';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0f172a',
    color: '#e2e8f0',
  },
  main: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '32px 24px 64px',
  },
  pageHeader: {
    marginBottom: '28px',
  },
  pageTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#f1f5f9',
    letterSpacing: '-0.5px',
    marginBottom: '4px',
  },
  pageSubtitle: {
    fontSize: '14px',
    color: '#64748b',
  },
  statsRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
    marginBottom: '32px',
  },
  sectionHeading: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    marginBottom: '16px',
  },
  loadingStats: {
    color: '#475569',
    fontSize: '14px',
    padding: '20px 0',
  },
};

// Determine greeting based on hour
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// Format today's date for subtitle
function todayLabel() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');

  useEffect(() => {
    getSummary()
      .then((data) => {
        setSummary(data);
        setSummaryLoading(false);
      })
      .catch((err) => {
        setSummaryError(err.message || 'Failed to load summary');
        setSummaryLoading(false);
      });
  }, []);

  function renderStatCards() {
    if (summaryLoading) {
      return <div style={styles.loadingStats}>Loading stats...</div>;
    }
    if (summaryError) {
      return <div style={{ ...styles.loadingStats, color: '#f87171' }}>{summaryError}</div>;
    }
    return (
      <div style={styles.statsRow}>
        <StatCard
          icon="&#128247;"
          label="Steps Today"
          value={summary?.stepsToday}
          unit="steps"
          sub="Daily goal: 10,000"
        />
        <StatCard
          icon="&#128153;"
          label="Resting Heart Rate"
          value={summary?.restingHeartRate}
          unit="bpm"
          sub="Resting"
        />
        <StatCard
          icon="&#128564;"
          label="Sleep Score"
          value={summary?.sleepScoreLast}
          unit="/ 100"
          sub="Last night"
        />
        <StatCard
          icon="&#128293;"
          label="Calories Burned"
          value={summary?.caloriesBurnedToday}
          unit="kcal"
          sub="Today"
        />
        <StatCard
          icon="&#128171;"
          label="Blood Oxygen"
          value={summary?.spo2Last}
          unit="%"
          sub="SpO2"
        />
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <NavBar />
      <main style={styles.main}>
        <div style={styles.pageHeader}>
          <h1 style={styles.pageTitle}>{getGreeting()}, here's your health overview</h1>
          <p style={styles.pageSubtitle}>{todayLabel()}</p>
        </div>

        <div style={styles.sectionHeading}>Today at a glance</div>
        {renderStatCards()}

        <div style={styles.sectionHeading}>Trends</div>

        <MetricChart
          title="Daily Steps"
          icon="&#128247;"
          subtitle="Step count per day"
          type="bar"
          fetchFn={getSteps}
          dataKey="value"
          unit="steps"
          color="#38bdf8"
          defaultRange="7d"
        />

        <MetricChart
          title="Resting Heart Rate"
          icon="&#128153;"
          subtitle="Beats per minute"
          type="line"
          fetchFn={getHeartRate}
          dataKey="value"
          unit="bpm"
          color="#f472b6"
          defaultRange="7d"
        />

        <MetricChart
          title="Sleep Duration"
          icon="&#128564;"
          subtitle="Hours of sleep per night (hover for detail)"
          type="bar"
          fetchFn={getSleep}
          dataKey="durationMinutes"
          unit=""
          color="#a78bfa"
          defaultRange="7d"
        />

        <MetricChart
          title="Heart Rate Variability"
          icon="&#129504;"
          subtitle="HRV in milliseconds — higher is better"
          type="line"
          fetchFn={getHrv}
          dataKey="value"
          unit="ms"
          color="#34d399"
          defaultRange="7d"
        />

        <MetricChart
          title="Calories Burned"
          icon="&#128293;"
          subtitle="Total daily calorie expenditure"
          type="bar"
          fetchFn={getCalories}
          dataKey="value"
          unit="kcal"
          color="#fb923c"
          defaultRange="7d"
        />

        <MetricChart
          title="Active Minutes"
          icon="&#127939;"
          subtitle="Daily activity zone breakdown"
          type="active-stacked"
          fetchFn={getActiveMinutes}
          dataKey={null}
          unit="min"
          color="#6366f1"
          defaultRange="7d"
        />
      </main>
    </div>
  );
}
