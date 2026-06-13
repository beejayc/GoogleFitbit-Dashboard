import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const RANGES = [
  { label: 'Today', value: 'today' },
  { label: '7 days', value: '7d' },
  { label: '30 days', value: '30d' },
];

const styles = {
  section: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '16px',
    padding: '24px',
    marginBottom: '24px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  icon: {
    fontSize: '20px',
  },
  title: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#f1f5f9',
    letterSpacing: '-0.2px',
  },
  subtitle: {
    fontSize: '12px',
    color: '#64748b',
    marginTop: '2px',
  },
  toggleRow: {
    display: 'flex',
    gap: '4px',
    background: '#0f172a',
    border: '1px solid #334155',
    borderRadius: '8px',
    padding: '3px',
  },
  toggleBtn: {
    padding: '5px 14px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  toggleActive: {
    background: '#6366f1',
    color: '#fff',
  },
  toggleInactive: {
    background: 'transparent',
    color: '#64748b',
  },
  chartWrap: {
    width: '100%',
    height: '220px',
  },
  loading: {
    height: '220px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#475569',
    fontSize: '14px',
  },
  error: {
    height: '220px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#f87171',
    fontSize: '13px',
    gap: '6px',
  },
};

// Format ISO date string to short label like "Jun 12"
function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T12:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

// Convert minutes to "Xh Ym" string
function minsToHoursLabel(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

// Custom tooltip for sleep chart to show hours:minutes
function SleepTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const mins = payload[0]?.value;
  return (
    <div style={{
      background: '#0f172a',
      border: '1px solid #334155',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '13px',
      color: '#e2e8f0',
    }}>
      <p style={{ color: '#64748b', marginBottom: '4px' }}>{label}</p>
      <p style={{ color: '#a78bfa', fontWeight: '600' }}>
        {minsToHoursLabel(mins)}
      </p>
    </div>
  );
}

// Generic dark tooltip
function DarkTooltip({ active, payload, label, unit }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: '#0f172a',
      border: '1px solid #334155',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '13px',
      color: '#e2e8f0',
      minWidth: '130px',
    }}>
      <p style={{ color: '#64748b', marginBottom: '6px' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color || '#818cf8', fontWeight: '600', marginBottom: '2px' }}>
          {entry.name !== 'value' ? `${entry.name}: ` : ''}
          {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
          {unit ? ` ${unit}` : ''}
        </p>
      ))}
    </div>
  );
}

// Tick formatters
const axisStyle = { fill: '#475569', fontSize: 11 };

export default function MetricChart({ title, icon, subtitle, type, fetchFn, dataKey, unit, color, defaultRange }) {
  const [range, setRange] = useState(defaultRange || '7d');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchFn(range);
      // Normalise sleep records to use durationMinutes as the primary value key
      const raw = res.data || [];
      const normalised = raw.map((d) => ({
        ...d,
        date: formatDate(d.date),
        // for sleep chart, map durationMinutes -> value
        ...(d.durationMinutes !== undefined ? { value: d.durationMinutes } : {}),
      }));
      setData(normalised);
    } catch (e) {
      setError(e.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [range, fetchFn]);

  useEffect(() => { load(); }, [load]);

  const commonCartesian = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
      <XAxis
        dataKey="date"
        tick={axisStyle}
        tickLine={false}
        axisLine={false}
        interval={range === '30d' ? 4 : 0}
      />
      <YAxis
        tick={axisStyle}
        tickLine={false}
        axisLine={false}
        width={48}
        tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}
      />
    </>
  );

  function renderChart() {
    if (loading) return <div style={styles.loading}>Loading...</div>;
    if (error) return <div style={styles.error}><span>&#9888;</span> {error}</div>;
    if (!data.length) return <div style={styles.loading}>No data</div>;

    if (type === 'active-stacked') {
      return (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barSize={range === '30d' ? 6 : 14}>
            {commonCartesian}
            <Tooltip content={<DarkTooltip unit="min" />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
            <Bar dataKey="active" name="Active" stackId="a" fill="#38bdf8" radius={[0, 0, 0, 0]} />
            <Bar dataKey="fairlyActive" name="Fairly Active" stackId="a" fill="#818cf8" radius={[0, 0, 0, 0]} />
            <Bar dataKey="veryActive" name="Very Active" stackId="a" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    if (type === 'bar') {
      const isSleep = dataKey === 'durationMinutes' || title.toLowerCase().includes('sleep');
      return (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} barSize={range === '30d' ? 6 : 14}>
            {commonCartesian}
            {isSleep
              ? <Tooltip content={<SleepTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              : <Tooltip content={<DarkTooltip unit={unit} />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
            }
            <Bar dataKey="value" name={title} fill={color || '#6366f1'} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );
    }

    // Default: line chart
    return (
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          {commonCartesian}
          <Tooltip content={<DarkTooltip unit={unit} />} cursor={{ stroke: '#334155' }} />
          <Line
            type="monotone"
            dataKey="value"
            name={title}
            stroke={color || '#818cf8'}
            strokeWidth={2}
            dot={{ r: range === '30d' ? 2 : 4, fill: color || '#818cf8', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: color || '#818cf8' }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <div style={styles.section}>
      <div style={styles.header}>
        <div>
          <div style={styles.titleRow}>
            <span style={styles.icon}>{icon}</span>
            <span style={styles.title}>{title}</span>
          </div>
          {subtitle && <div style={styles.subtitle}>{subtitle}</div>}
        </div>
        <div style={styles.toggleRow}>
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              style={{
                ...styles.toggleBtn,
                ...(range === r.value ? styles.toggleActive : styles.toggleInactive),
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
      <div style={styles.chartWrap}>
        {renderChart()}
      </div>
    </div>
  );
}
