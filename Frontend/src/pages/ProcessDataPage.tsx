import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dataService, type DatasetPreview } from '../services/api';
import { notifyError } from '../services/notifications';
import { toast } from 'react-toastify';

export const ProcessDataPage: React.FC = () => {
  const navigate = useNavigate();
  const [dataset, setDataset] = useState<DatasetPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dataService.getLatestDataset()
      .then(({ data }) => setDataset(data))
      .catch((requestError: unknown) => {
        setError(notifyError(requestError, 'No se pudo cargar el conjunto de datos.'));
      })
      .finally(() => setLoading(false));
  }, []);

  const variables = useMemo(() => {
    const sample = dataset?.preview[0];
    if (!sample || !dataset) return [];
    return Object.keys(sample).map((name) => {
      const values = dataset.preview.map((row) => row[name]).filter((value) => value && value !== 'Sin dato');
      const numeric = values.length > 0 && values.every((value) => Number.isFinite(Number(value)));
      return {
        name,
        type: numeric ? 'Número' : 'Texto',
        missing: dataset.nulls_by_col[name] ?? 0,
      };
    });
  }, [dataset]);

  const applyCleaning = async () => {
    if (!dataset) return;
    setCleaning(true);
    setError('');
    try {
      await dataService.cleanDataset(dataset.dataset_id);
      const { data } = await dataService.getLatestDataset();
      setDataset(data);
      toast.success('Limpieza aplicada. El conjunto limpio ya está disponible.');
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo limpiar el conjunto de datos.'));
    } finally {
      setCleaning(false);
    }
  };

  const cleaned = dataset?.status === 'cleaned';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Datos fiables, mejores decisiones</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Revisa la calidad del archivo antes de comenzar tu análisis.
          </p>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
            {loading ? 'Cargando conjunto de datos...' : dataset ? `${dataset.dataset_name} · ${dataset.filename}` : 'No hay un conjunto de datos importado.'}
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
            {dataset ? dataset.rows.toLocaleString() : '—'}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {cleaned ? 'Versión limpia' : 'Original sin modificar'}
          </span>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Variables detectadas</span>
          <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>{dataset?.columns ?? '—'}</div>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Columnas detectadas</span>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Incidencias a resolver</span>
          <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700, margin: '8px 0' }}>
            {dataset ? (dataset.duplicates + dataset.nulls_total).toLocaleString() : '—'}
          </div>
          <span style={{ background: cleaned ? '#E5F5EE' : '#FFF3D6', color: cleaned ? '#16805A' : '#9C5C08', padding: '2px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 600 }}>
            {cleaned ? 'Procesado' : 'Pendiente'}
          </span>{' '}
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {dataset ? `${dataset.duplicates} duplicados · ${dataset.nulls_total} nulos` : 'Sin datos'}
          </span>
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
          {cleaned ? 'Limpieza aplicada correctamente.' : dataset ? `Revisa ${dataset.duplicates} duplicados y ${dataset.nulls_total} valores faltantes.` : 'Importa un conjunto para comenzar la limpieza.'}
        </strong>
        La limpieza elimina filas duplicadas y completa valores vacíos en las columnas «canal» y «region». El archivo original se conserva.
      </div>
      {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}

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
              {variables.map((item) => (
                <tr key={item.name} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{item.name}</td>
                  <td style={{ padding: '10px 12px' }}>{item.type}</td>
                  <td style={{ padding: '10px 12px', color: item.missing > 0 ? 'var(--color-amber)' : 'inherit', fontWeight: item.missing > 0 ? 700 : 400 }}>
                    {item.missing}
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>
                    {item.name.toLowerCase() === 'canal' || item.name.toLowerCase() === 'region' ? 'Completar valores vacíos' : 'Sin cambios'}
                  </td>
                </tr>
              ))}
              {variables.length === 0 && <tr><td colSpan={4} style={{ padding: '14px', color: 'var(--text-secondary)' }}>No hay columnas que mostrar.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Reglas de limpieza</h3>
            <div>
              <strong>✓ Eliminar duplicados</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{dataset?.duplicates ?? 0} filas · conservar la primera aparición.</p>
            </div>
            <div>
              <strong>✓ Completar canal de venta</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Completa valores vacíos con «Online».</p>
            </div>
            <div>
              <strong>✓ Completar región</strong>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Completa valores vacíos con «Sin asignar».</p>
            </div>
          </div>

          <button className="dv-btn dv-btn-primary" style={{ width: '100%', marginTop: '20px' }} onClick={() => void applyCleaning()} disabled={!dataset || cleaning || cleaned}>
            {cleaning ? 'Aplicando...' : cleaned ? 'Limpieza aplicada ✓' : 'Aplicar limpieza'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <strong style={{ fontSize: '13px' }}>Resultado: {dataset?.rows.toLocaleString() ?? '—'} filas y {dataset?.columns ?? '—'} variables</strong>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>El original se conserva y el conjunto limpio queda disponible para análisis.</div>
        </div>
        <button className="dv-btn dv-btn-primary" disabled={!cleaned} onClick={() => navigate('/dashboard')}>
          Continuar al análisis
        </button>
      </div>
    </div>
  );
};