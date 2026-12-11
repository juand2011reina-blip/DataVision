import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KpiCard } from '../components/KpiCard';
import { RevenueBarChart } from '../components/Charts';
import { dataService, type DashboardData } from '../services/api';
import { notifyError } from '../services/notifications';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dataService.getDashboard()
      .then(({ data }) => setDashboard(data))
      .catch((requestError: unknown) => {
        setError(notifyError(requestError, 'No se pudo cargar el panel.'));
      });
  }, []);

  if (!dashboard) {
    return (
      <div className="dv-card" style={{ maxWidth: '640px', margin: '48px auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Tu negocio, de un vistazo</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '12px 0 20px' }}>
          {error || 'Cargando indicadores de tu conjunto de datos...'}
        </p>
        {error && <button className="dv-btn dv-btn-primary" onClick={() => navigate('/importar')}>Importar datos</button>}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Tu negocio, de un vistazo</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          {dashboard.period} · {dashboard.dataset_name} · el pulso comercial de tu empresa.
        </p>
      </div>

      {/* Barra de filtros y acciones */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Indicadores calculados a partir de tus datos importados.</span>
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
        <KpiCard label="Ingresos totales" value={dashboard?.total_revenue ?? '—'} delta={dashboard?.revenue_delta ?? '—'} trend="up" comparison="vs. periodo anterior" />
        <KpiCard label="Clientes únicos" value={dashboard?.unique_clients.toLocaleString() ?? '—'} delta={dashboard?.clients_delta ?? '—'} trend="up" comparison="vs. periodo anterior" />
        <KpiCard label="Conversión web" value={dashboard?.web_conversion ?? '—'} delta={dashboard?.conversion_delta ?? '—'} trend="up" comparison="vs. periodo anterior" />
      </div>

      {/* Gráfica principal y canales */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Ingresos en crecimiento</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                La facturación sube un {dashboard?.revenue_delta ?? '—'} respecto al periodo anterior.
              </p>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Últimos 6 meses</span>
          </div>
          <RevenueBarChart data={dashboard?.monthly_series ?? []} />
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Ventas por canal</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', marginBottom: '20px' }}>
              Participación en los ingresos
            </p>

            {(dashboard?.channels ?? []).map((ch) => (
              <div key={ch.name} style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>{ch.name}</span>
                  <span style={{ fontWeight: 600 }}>{ch.amount}</span>
                </div>
                <div style={{ height: '6px', backgroundColor: 'var(--bg-surface-soft)', borderRadius: '4px' }}>
                  <div style={{ width: `${ch.percent}%`, height: '100%', backgroundColor: ch.color, borderRadius: '4px' }} />
                </div>
              </div>
            ))}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {dashboard?.channels[0] ? `${dashboard.channels[0].name} aporta el ${dashboard.channels[0].percent}% del total.` : 'No hay desglose por canal disponible.'}
          </span>
        </div>
      </div>

      {/* Fila inferior: Lo más destacado + Banner IA */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Lo más destacado de {dashboard?.period ?? 'tu conjunto'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Filas analizadas</span>
              <strong>{dashboard?.rows_count.toLocaleString() ?? '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Duplicados</span>
              <strong>{dashboard?.duplicates.toLocaleString() ?? '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Valores vacíos</span>
              <strong>{dashboard?.nulls_total.toLocaleString() ?? '—'}</strong>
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
              Explora tus indicadores y recibe recomendaciones a partir de los datos importados.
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