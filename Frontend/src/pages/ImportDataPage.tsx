import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SalesRow } from '../interfaces';

const PREVIEW_ROWS: SalesRow[] = [
  { fecha: '01/10/2026', pedido: 'V-1001', canal: 'Online', cliente: 'CL-0621', importe: '149,90 €', estado: 'Completado' },
  { fecha: '01/10/2026', pedido: 'V-1002', canal: 'Tiendas', cliente: 'CL-0184', importe: '89,00 €', estado: 'Completado' },
  { fecha: '01/10/2026', pedido: 'V-1003', canal: 'Partners', cliente: 'CL-0340', importe: '210,00 €', estado: 'Completado' },
  { fecha: '02/10/2026', pedido: 'V-1004', canal: 'Sin dato', cliente: 'CL-0107', importe: '64,50 €', estado: 'Completado' },
  { fecha: '02/10/2026', pedido: 'V-1005', canal: 'Online', cliente: 'CL-0256', importe: '129,00 €', estado: 'Completado' },
];

export const ImportDataPage: React.FC = () => {
  const navigate = useNavigate();
  const [source, setSource] = useState<'local' | 'sheets' | 'db'>('local');
  const [datasetName, setDatasetName] = useState('Ventas · octubre 2026');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Conecta el origen de tus datos</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Importa ventas y clientes desde CSV, Excel o una fuente conectada.
        </p>
      </div>

      {/* Stepper de 3 pasos */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'var(--color-primary-soft)', color: 'var(--color-primary)', fontWeight: 600, fontSize: '13px' }}>
          1 Seleccionar fuente
        </div>
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}>
          2 Revisar estructura
        </div>
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', fontSize: '13px' }}>
          3 Procesar datos
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '16px' }}>
        <div className="dv-card">
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Selecciona una fuente</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
            <button className={`dv-btn ${source === 'local' ? 'dv-btn-primary' : 'dv-btn-secondary'}`} onClick={() => setSource('local')}>
              Archivo local
            </button>
            <button className={`dv-btn ${source === 'sheets' ? 'dv-btn-primary' : 'dv-btn-secondary'}`} onClick={() => setSource('sheets')}>
              Google Sheets
            </button>
            <button className={`dv-btn ${source === 'db' ? 'dv-btn-primary' : 'dv-btn-secondary'}`} onClick={() => setSource('db')}>
              Base de datos
            </button>
          </div>

          <div
            style={{
              border: '1px dashed var(--border-subtle)',
              borderRadius: '10px',
              padding: '28px',
              textAlign: 'center',
              backgroundColor: 'var(--bg-canvas)',
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>Arrastra aquí tu archivo CSV o Excel</div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Formatos: .csv, .xlsx · hasta 25 MB por archivo
            </div>
            <label className="dv-btn dv-btn-secondary" style={{ cursor: 'pointer' }}>
              Seleccionar archivo
              <input type="file" accept=".csv,.xlsx" hidden />
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '13px' }}>
            <div>
              <strong>ventas_octubre_2026.csv</strong>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>4,8 MB · 1.028 filas · 12 columnas</div>
            </div>
            <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Listo para revisar</span>
          </div>
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Configuración</h3>
          <div className="dv-field">
            <label className="dv-label">Nombre del conjunto</label>
            <input className="dv-input" value={datasetName} onChange={(e) => setDatasetName(e.target.value)} />
            <span className="dv-help">Podrás editarlo más adelante.</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Separador detectado</span>
            <strong>Punto y coma (;)</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Formato numérico</span>
            <strong>1.234,56</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Encabezados</span>
            <strong>Primera fila</strong>
          </div>
        </div>
      </div>

      {/* Tabla de vista previa */}
      <div className="dv-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Vista previa del archivo</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>5 de 1.028 filas · 6 de 12 columnas</span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-surface-soft)', textAlign: 'left' }}>
              {['Fecha', 'Pedido', 'Canal', 'Cliente', 'Importe', 'Estado'].map((col) => (
                <th key={col} style={{ padding: '12px 14px', fontWeight: 600 }}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PREVIEW_ROWS.map((row) => (
              <tr key={row.pedido} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <td style={{ padding: '12px 14px' }}>{row.fecha}</td>
                <td style={{ padding: '12px 14px' }}>{row.pedido}</td>
                <td style={{ padding: '12px 14px', color: row.canal === 'Sin dato' ? 'var(--color-amber)' : 'inherit', fontWeight: row.canal === 'Sin dato' ? 600 : 400 }}>
                  {row.canal}
                </td>
                <td style={{ padding: '12px 14px' }}>{row.cliente}</td>
                <td style={{ padding: '12px 14px' }}>{row.importe}</td>
                <td style={{ padding: '12px 14px' }}>{row.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Siguiente paso: detectar faltantes y duplicados.</span>
        <button className="dv-btn dv-btn-primary" onClick={() => navigate('/procesar')}>
          Continuar al procesamiento
        </button>
      </div>
    </div>
  );
};