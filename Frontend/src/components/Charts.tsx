import React from 'react';

interface RevenuePoint {
  month: string;
  value: number;
}

interface RevenueBarChartProps {
  data: RevenuePoint[];
  dark?: boolean;
}

export const RevenueBarChart: React.FC<RevenueBarChartProps> = ({ data, dark = false }) => {
  const maxValue = Math.max(...data.map((point) => point.value), 1);

  return (
    <div
      aria-label="Gráfica de ingresos mensuales"
      style={{ display: 'flex', alignItems: 'flex-end', gap: '10px', height: '140px', paddingTop: '16px' }}
    >
      {data.map((point) => (
        <div key={point.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%' }}>
          <div
            style={{
              width: '100%',
              maxWidth: '36px',
              height: `${Math.max((point.value / maxValue) * 100, 8)}%`,
              marginTop: 'auto',
              borderRadius: '6px 6px 2px 2px',
              background: dark ? '#7A68EB' : 'var(--color-primary)',
            }}
            className="revenue-bar"
            title={`${point.month}: ${point.value.toLocaleString('es-ES')} €`}
          />
          <span style={{ fontSize: '11px', color: dark ? '#94A0B8' : 'var(--text-secondary)' }}>
            {point.month}
          </span>
        </div>
      ))}
    </div>
  );
};