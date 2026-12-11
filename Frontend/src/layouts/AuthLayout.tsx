import React from 'react';
import { RevenueBarChart } from '../components/Charts';

const AUTH_SERIES = [
  { month: 'May', value: 88 },
  { month: 'Jun', value: 96 },
  { month: 'Jul', value: 92 },
  { month: 'Ago', value: 108 },
  { month: 'Sep', value: 114 },
  { month: 'Oct', value: 128 },
];

export const AuthLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="auth-layout" style={{ display: 'grid', gridTemplateColumns: '44% 56%', minHeight: '100vh' }}>
      {/* Panel izquierdo oscuro (#141C30) */}
      <aside
        className="auth-panel"
        style={{
          backgroundColor: 'var(--bg-nav)',
          color: 'var(--text-inverse)',
          padding: '48px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '48px' }}>
            Panel / ventas
          </div>
          <h1 style={{ fontSize: '42px', lineHeight: 1.12, fontWeight: 700, marginBottom: '20px' }}>
            Tus ventas.
            <br />
            La siguiente
            <br />
            buena decisión.
          </h1>
          <p style={{ color: '#B4BED2', fontSize: '15px', lineHeight: 1.5, maxWidth: '380px' }}>
            Conecta tus datos, descubre qué impulsa tu negocio y convierte cada análisis en acción.
          </p>
        </div>

        {/* Tarjeta gráfica ilustrativa */}
        <div
          style={{
            backgroundColor: '#1B253E',
            borderRadius: '14px',
            padding: '24px',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94A0B8', marginBottom: '8px' }}>
            <span>INGRESOS / OCTUBRE</span>
            <span style={{ color: '#FFFFFF', fontWeight: 600 }}>+12,8 %</span>
          </div>
          <div className="kpi-value" style={{ fontSize: '28px', fontWeight: 700, marginBottom: '8px' }}>
            128.450 €
          </div>
          <RevenueBarChart data={AUTH_SERIES} dark />
          <p style={{ fontSize: '11px', color: '#8390A8', marginTop: '14px' }}>
            Datos ilustrativos · un mismo negocio, de principio a fin.
          </p>
        </div>

        <footer style={{ fontSize: '12px', color: '#8390A8' }}>
          <div style={{ color: '#D0D7E5', marginBottom: '6px' }}>De la hoja de cálculo a una visión compartida.</div>
          <div>Privacidad · Condiciones · Ayuda</div>
        </footer>
      </aside>

      {/* Panel derecho blanco (#FFFFFF) */}
      <main
        className="auth-form-panel"
        style={{
          backgroundColor: 'var(--bg-surface)',
          padding: '40px 64px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div style={{ width: '100%', maxWidth: '420px' }}>{children}</div>
      </main>
    </div>
  );
};