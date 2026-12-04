import React from 'react';
import { useNavigate } from 'react-router-dom';
import { KpiCard } from '../components/KpiCard';
import { RevenueBarChart } from '../components/Charts';

const MONTHLY_REVENUE = [
  { month: 'May', value: 88000 },
  { month: 'Jun', value: 95000 },
  { month: 'Jul', value: 91000 },
  { month: 'Ago', value: 108000 },
  { month: 'Sep', value: 113870 },
  { month: 'Oct', value: 128450 },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Tu negocio, de un vistazo</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Octubre 2026 · el pulso comercial de tu empresa.
        </p>
      </div>

      {/* Barra de filtros y acciones */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="dv-btn dv-btn-secondary">01–31 oct 2026</button>
          <button className="dv-btn dv-btn-secondary">Todos los canales</button>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="dv-btn dv-btn-secondary" onClick={() => navigate('/importar')}>
            Importar datos
          </button>
          <button className="dv-btn dv-btn-primary" onClick={() => navigate('/informes')}>
            Crear informe
          </button>
        </div>
      </div>

      {/* KPIs principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <KpiCard label="Ingresos totales" value="128.450 €" delta="12,8 %" trend="up" comparison="vs. septiembre" />
        <KpiCard label="Clientes únicos" value="842" delta="6,4 %" trend="up" comparison="vs. septiembre" />
        <KpiCard label="Conversión web" value="3,8 %" delta="0,4 pp" trend="up" comparison="vs. septiembre" />
      </div>

      {/* Gráfica principal y canales */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Ingresos en crecimiento</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                La facturación sube un 12,8 % respecto a septiembre.
              </p>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Últimos 6 meses</span>
          </div>
          <RevenueBarChart data={MONTHLY_REVENUE} />
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Ventas por canal</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', marginBottom: '20px' }}>
              Participación en los ingresos
            </p>

            {[
              { name: 'Online', amount: '74.200 €', pct: '57.8%', color: '#5B4CE6' },
              { name: 'Tiendas', amount: '38.500 €', pct: '30%', color: '#119DA4' },
              { name: 'Compañeros', amount: '15.750 €', pct: '12.2%', color: '#2E86DE' },
            ].map((ch) => (
              <div key={ch.name} style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>{ch.name}</span>
                  <span style={{ fontWeight: 600 }}>{ch.amount}</span>
                </div>
                <div style={{ height: '6px', backgroundColor: 'var(--bg-surface-soft)', borderRadius: '4px' }}>
                  <div style={{ width: ch.pct, height: '100%', backgroundColor: ch.color, borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Online aporta el 57,8 % del total.</span>
        </div>
      </div>

      {/* Fila inferior: Lo más destacado + Banner IA */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Lo más destacado de octubre</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Pedidos completados</span>
              <strong>1.016</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Ticket medio</span>
              <strong>126,43 €</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Sesiones web → compras online</span>
              <strong>15.447 → 587</strong>
            </div>
          </div>
        </div>

        <div
          className="dv-card"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            borderColor: 'transparent',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>¿Qué explica el crecimiento?</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Explora el efecto de cada canal y recibe recomendaciones para noviembre.
            </p>
          </div>
          <button className="dv-btn dv-btn-primary" style={{ width: '100%', marginTop: '16px' }} onClick={() => navigate('/ia')}>
            Explorar con IA
          </button>
        </div>
      </div>
    </div>
  );
};