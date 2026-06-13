import React from 'react';

const styles = {
  card: {
    background: '#1e293b',
    border: '1px solid #334155',
    borderRadius: '12px',
    padding: '20px 22px',
    flex: '1 1 160px',
    minWidth: '140px',
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  icon: {
    fontSize: '20px',
    lineHeight: 1,
  },
  label: {
    fontSize: '12px',
    fontWeight: '500',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  value: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#f1f5f9',
    letterSpacing: '-0.5px',
    lineHeight: 1,
    marginBottom: '4px',
  },
  unit: {
    fontSize: '13px',
    color: '#64748b',
    fontWeight: '400',
  },
  sub: {
    fontSize: '12px',
    color: '#475569',
    marginTop: '4px',
  },
};

export default function StatCard({ icon, label, value, unit, sub }) {
  return (
    <div style={styles.card}>
      <div style={styles.topRow}>
        <span style={styles.icon}>{icon}</span>
        <span style={styles.label}>{label}</span>
      </div>
      <div style={styles.value}>
        {value !== undefined && value !== null ? value.toLocaleString() : '--'}
        {unit && <span style={styles.unit}> {unit}</span>}
      </div>
      {sub && <div style={styles.sub}>{sub}</div>}
    </div>
  );
}
