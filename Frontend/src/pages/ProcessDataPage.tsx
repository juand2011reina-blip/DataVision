import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const ProcessDataPage: React.FC = () => {
  const navigate = useNavigate();
  const [cleaned, setCleaned] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Datos fiables, mejores decisiones</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Revisa la calidad del archivo antes de comenzar tu análisis.
          </p>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            ventas_octubre_2026.csv · Importado el 02 nov 2026
          </div>
        </div>
        <button className="dv-btn dv-btn-secondary" onClick={() => navigate('/importar')}>
          Cambiar archivo
        </button>
      </div>

      {/* KPIs de auditoría */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="dv-card">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Filas importadas</span>
          <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>
            {cleaned ? '1.016' : '1.028'}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {cleaned ? 'Versión limpia v2' : 'Original sin modificar'}
          </span>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Variables detectadas</span>
          <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>12</div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Tipos: fecha · texto · número</span>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Incidencias a resolver</span>
          <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>
            {cleaned ? '0' : '18'}
          </div>
          <span style={{ background: cleaned ? '#E5F5EE' : '#FFF3D6', color: cleaned ? '#16805A' : '#9C5C08', padding: '2px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 }}>
            {cleaned ? 'Resuelto' : 'Pendiente'}
          </span>{' '}
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>12 duplicados · 6 nulos</span>
        </div>
      </div>

      {/* Banner de alerta ámbar */}
      <div
        style={{
          backgroundColor: 'var(--color-warning-soft)',
          color: 'var(--color-warning)',
          padding: '16px 20px',
          borderRadius: '10px',
          fontSize: '13px',
        }}
      >
        <strong style={{ display: 'block', marginBottom: '4px' }}>
          {cleaned ? 'Limpieza aplicada correctamente.' : 'Revisa 12 pedidos duplicados y 6 valores faltantes.'}
        </strong>
        Las reglas están preparadas, pero aún no se han aplicado. El archivo original se conservará.
      </div>

      {/* Tabla de variables + Reglas de limpieza */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Variables y valores faltantes</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-surface-soft)', textAlign: 'left' }}>
                <th style={{ padding: '10px 12px' }}>Variable</th>
                <th style={{ padding: '10px 12px' }}>Tipo</th>
                <th style={{ padding: '10px 12px' }}>Nulos</th>
                <th style={{ padding: '10px 12px' }}>Tratamiento</th>
              </tr>
            </thead>
            <tbody>
              {[
                { v: 'pedido_id', t: 'Texto', n: 0, tr: 'Eliminar 12 duplicados' },
                { v: 'fecha', t: 'Fecha', n: 0, tr: 'DD/MM/AAAA' },
                { v: 'canal', t: 'Categoría', n: cleaned ? 0 : 5, tr: 'Recuperar desde CRM' },
                { v: 'region', t: 'Categoría', n: cleaned ? 0 : 1, tr: 'Asignar «Sin asignar»' },
                { v: 'importe', t: 'Decimal', n: 0, tr: 'Conservar 2 decimales' },
                { v: 'cliente_id', t: 'Texto', n: 0, tr: 'Conservar identificador' },
              ].map((item) => (
                <tr key={item.v} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{item.v}</td>
                  <td style={{ padding: '10px 12px' }}>{item.t}</td>
                  <td style={{ padding: '10px 12px', color: item.n > 0 ? 'var(--color-amber)' : 'inherit', fontWeight: item.n > 0 ? 700 : 400 }}>
                    {item.n}
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>{item.tr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Reglas de limpieza</h3>
            <div>
              <strong>✓ Eliminar duplicados</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>12 filas · conservar el primer pedido_id.</p>
            </div>
            <div>
              <strong>✓ Recuperar canal de venta</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>5 valores · coincidencia por pedido en CRM.</p>
            </div>
            <div>
              <strong>✓ Completar región</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>1 valor · usar la etiqueta «Sin asignar».</p>
            </div>
            <div>
              <strong>✓ Normalizar formatos</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Fechas DD/MM/AAAA e importes en EUR.</p>
            </div>
          </div>

          <button className="dv-btn dv-btn-primary" style={{ width: '100%', marginTop: '20px' }} onClick={() => setCleaned(true)}>
            {cleaned ? 'Limpieza aplicada ✓' : 'Aplicar limpieza'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ fontSize: '13px' }}>Resultado esperado: 1.016 filas y 12 variables</strong>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>1.028 filas - 12 duplicados · 6 valores completados · original conservado</div>
        </div>
        <button className="dv-btn dv-btn-primary" disabled={!cleaned} onClick={() => navigate('/dashboard')}>
          Continuar al análisis
        </button>
      </div>
    </div>
  );
};