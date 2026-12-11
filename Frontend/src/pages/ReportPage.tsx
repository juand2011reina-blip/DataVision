import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { dataService, type DashboardData, type DatasetPreview } from '../services/api';
import { notifyError } from '../services/notifications';
import type { AxiosResponse } from 'axios';

type ExportFormat = 'pdf' | 'csv' | 'xlsx';

const EXPORTS: Record<ExportFormat, { label: string; filename: string }> = {
  pdf: { label: 'PDF', filename: 'datavision-informe.pdf' },
  csv: { label: 'CSV', filename: 'datavision-datos.csv' },
  xlsx: { label: 'Excel (.xlsx)', filename: 'datavision-datos.xlsx' },
};

export const ReportsPage: React.FC = () => {
  const [dataset, setDataset] = useState<DatasetPreview | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);

  useEffect(() => {
    Promise.all([dataService.getLatestDataset(), dataService.getDashboard()])
      .then(([datasetResponse, dashboardResponse]) => {
        setDataset(datasetResponse.data);
        setDashboard(dashboardResponse.data);
      })
      .catch((requestError: unknown) => {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 404) {
          setError('Importa un conjunto de datos para generar informes reales.');
          return;
        }
        setError(notifyError(requestError, 'No se pudieron cargar los datos del informe.'));
      })
      .finally(() => setLoading(false));
  }, []);

  const download = async (format: ExportFormat) => {
    setExporting(format);
    setError('');
    try {
      let response: AxiosResponse<Blob>;
      if (format === 'pdf') response = await dataService.exportPdf();
      else if (format === 'csv') response = await dataService.exportCsv();
      else response = await dataService.exportXlsx();

      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = EXPORTS[format].filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`Informe ${EXPORTS[format].label} descargado.`);
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo exportar el informe.'));
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return <p role="status">Cargando los datos del informe...</p>;
  }

  if (!dataset || !dashboard) {
    return (
      <div className="dv-card" style={{ maxWidth: '640px', margin: '48px auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Informes de tus datos</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '12px 0 20px' }}>
          {error || 'No hay un conjunto de datos disponible.'}
        </p>
        <Link className="dv-btn dv-btn-primary" to="/importar" style={{ textDecoration: 'none' }}>
          Importar datos
        </Link>
      </div>
    );
  }

  const columns = dataset.preview[0] ? Object.keys(dataset.preview[0]) : [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>Informe de {dataset.dataset_name}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Resumen calculado desde tu conjunto de datos; puedes exportarlo en varios formatos.
          </p>
        </div>
        <button className="dv-btn dv-btn-primary" onClick={() => void download('pdf')} disabled={exporting !== null}>
          {exporting === 'pdf' ? 'Generando PDF...' : 'Descargar informe PDF'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="dv-card">
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Ingresos detectados</span>
          <div className="kpi-value" style={{ fontSize: '24px', fontWeight: 700, marginTop: '8px' }}>
            {dashboard.total_revenue}
          </div>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Clientes únicos detectados</span>
          <div className="kpi-value" style={{ fontSize: '24px', fontWeight: 700, marginTop: '8px' }}>
            {dashboard.unique_clients.toLocaleString()}
          </div>
        </div>
        <div className="dv-card">
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Calidad del conjunto</span>
          <div style={{ fontSize: '14px', fontWeight: 600, marginTop: '8px' }}>
            {dataset.rows.toLocaleString()} filas · {dataset.duplicates} duplicados · {dataset.nulls_total} valores vacíos
          </div>
        </div>
      </div>

      <div className="dv-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Vista previa del conjunto</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px' }}>
              {dataset.filename} · {dashboard.period}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            {(['csv', 'xlsx'] as const).map((format) => (
              <button
                key={format}
                className="dv-btn dv-btn-secondary"
                onClick={() => void download(format)}
                disabled={exporting !== null}
              >
                {exporting === format ? 'Exportando...' : `Descargar ${EXPORTS[format].label}`}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-surface-soft)', textAlign: 'left' }}>
                {columns.map((column) => <th key={column} style={{ padding: '12px' }}>{column}</th>)}
              </tr>
            </thead>
            <tbody>
              {dataset.preview.map((row, index) => (
                <tr key={`${dataset.dataset_id}-${index}`} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  {columns.map((column) => <td key={column} style={{ padding: '12px' }}>{row[column]}</td>)}
                </tr>
              ))}
              {dataset.preview.length === 0 && (
                <tr><td colSpan={Math.max(columns.length, 1)} style={{ padding: '16px' }}>El conjunto está vacío.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}
    </div>
  );
};
