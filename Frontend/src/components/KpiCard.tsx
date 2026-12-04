import React from 'react';
import { KpiMetric } from '../interfaces';

export const KpiCard: React.FC<KpiMetric> = ({ label, value, delta, trend, comparison }) => {
  const badgeStyle =
    trend === 'up'
      ? { background: '#E5F5EE', color: '#16805A' }
      : trend === 'down'
      ? { background: '#FDECEC', color: '#C83A44' }
      : { background: '#EEF0F5', color: '#636C82' };

  return (
    <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
      <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, color: 'var(--text-primary)' }}>
        {value}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
        <span style={{ ...badgeStyle, padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
          {trend === 'up' ? '↗ ' : trend === 'down' ? '↘ ' : '— '}
          {delta}
        </span>
        <span style={{ color: 'var(--text-secondary)' }}>{comparison}</span>
      </div>
    </div>
  );
};