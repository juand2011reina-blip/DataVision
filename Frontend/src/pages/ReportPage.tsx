// frontend/src/pages/ReportsPage.tsx
import React, { useState } from 'react';
import { ReportItem } from '../interfaces';

const REPORTS: ReportItem[] = [
  { id: '1', nombre: 'Resumen comercial', periodo: 'Oct 2026', creado: '02 nov 2026', estado: 'Compartido' },
  { id: '2', nombre: 'Comparativa de canales', periodo: 'Sep 2026', creado: '02 oct 2026', estado: 'Guardado' },
  { id: '3', nombre: 'Evolución de ingresos', periodo: 'Ago 2026', creado: '01 sep 2026', estado: 'Guardado' },
  { id: '4', nombre: 'Previsión de ingresos', periodo: 'Nov 2026', creado: '02 nov 2026', estado: 'Borrador' },
];

export const ReportsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const filtered = REPORTS.filter((r) => r.nombre.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Tu conocimiento, siempre a mano</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Recupera análisis anteriores y comparte resultados con tu equipo.
          </p>
        </div>
        <button className="dv-btn dv-btn-primary">Crear nuevo informe</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '8px' }}>
            <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>INFORME SELECCIONADO</span>
            <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Compartido con el equipo</span>
          </div>
          <h3 style={{ fontSize: '22px', fontWeight: 700 }}>Resumen comercial · octubre 2026</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '6px 0 20px' }}>
            Ingresos, mix de canales y conversión web en una sola lectura.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Ingresos</span>
              <div className="kpi-value" style={{ fontSize: '24px', fontWeight: 700 }}>128.450 €</div>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Clientes únicos</span>
              <div className="kpi-value" style={{ fontSize: '24px', fontWeight: 700 }}>842</div>
            </div>
            <div>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Conversión web</span>
              <div className="kpi-value" style={{ fontSize: '24px', fontWeight: 700 }}>3,8 %</div>
            </div>
          </div>

          <div style={{ fontSize: '13px', marginBottom: '18px' }}>
            <strong>Conclusión principal</strong>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.5 }}>
              Online aporta el 57,8 % de los ingresos y el 83,7 % del crecimiento frente a septiembre. La prioridad es reducir la fricción en el checkout.
            </p>
          </div>

          <button className="dv-btn dv-btn-secondary">Abrir informe completo</button>
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Exportar resultados</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Elige qué quieres compartir.</p>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
            <li>✓ Resumen e indicadores</li>
            <li>✓ Gráficas y comparaciones</li>
            <li>✓ Interpretaciones de IA</li>
            <li>✓ Fuentes y fecha de actualización</li>
          </ul>
          <a href="http://localhost:8000/api/analytics/export/pdf" className="dv-btn dv-btn-primary" style={{ textDecoration: 'none' }}>
            Descargar PDF
          </a>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button className="dv-btn dv-btn-secondary">Excel (.xlsx)</button>
            <a href="http://localhost:8000/api/analytics/export/csv" className="dv-btn dv-btn-secondary" style={{ textDecoration: 'none' }}>
              CSV
            </a>
          </div>
        </div>
      </div>

      {/* Historial */}
      <div className="dv-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <input
            className="dv-input"
            style={{ width: '320px' }}
            placeholder="Buscar un informe..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="dv-btn dv-btn-secondary">Todos los periodos</button>
            <button className="dv-btn dv-btn-secondary">Todos los estados</button>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-surface-soft)', textAlign: 'left' }}>
              <th style={{ padding: '12px' }}>Informe</th>
              <th style={{ padding: '12px' }}>Período</th>
              <th style={{ padding: '12px' }}>Creado</th>
              <th style={{ padding: '12px' }}>Estado</th>
              <th style={{ padding: '12px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((rep) => (
              <tr key={rep.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '12px', fontWeight: 500 }}>{rep.nombre}</td>
                <td style={{ padding: '12px' }}>{rep.periodo}</td>
                <td style={{ padding: '12px' }}>{rep.creado}</td>
                <td style={{ padding: '12px', color: rep.estado === 'Compartido' ? 'var(--color-success)' : 'var(--text-secondary)', fontWeight: rep.estado === 'Compartido' ? 600 : 400 }}>
                  {rep.estado}
                </td>
                <td style={{ padding: '12px', color: 'var(--color-primary)', fontWeight: 500 }}>
                  {rep.estado === 'Borrador' ? 'Continuar edición' : 'Abrir · Exportar'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};