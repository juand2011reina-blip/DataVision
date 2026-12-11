import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { dataService, type DatasetPreview } from '../services/api';
import { notifyError } from '../services/notifications';
import { toast } from 'react-toastify';

export const ImportDataPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInput = useRef<HTMLInputElement>(null);
  const [dataset, setDataset] = useState<DatasetPreview | null>(null);
  const [datasetName, setDatasetName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    dataService.getLatestDataset()
      .then(({ data }) => {
        setDataset(data);
        setDatasetName(data.dataset_name);
      })
      .catch((requestError: unknown) => {
        if (!axios.isAxiosError(requestError) || requestError.response?.status !== 404) {
          setError(notifyError(requestError, 'No se pudo cargar el conjunto de datos.'));
        }
      });
  }, []);

  const selectFile = (selectedFile: File | null) => {
    if (!selectedFile) return;
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'xlsx'].includes(extension ?? '') || selectedFile.size > 25 * 1024 * 1024) {
      const message = 'Selecciona un archivo CSV o XLSX de hasta 25 MB.';
      setError(message);
      toast.warning(message);
      return;
    }
    setFile(selectedFile);
    setDataset(null);
    if (!datasetName.trim()) setDatasetName(selectedFile.name.replace(/\.[^.]+$/, ''));
    setError('');
    toast.info('Archivo listo para importar.');
  };

  const handleUpload = async () => {
    if (!file) {
      const message = 'Selecciona un archivo CSV o Excel antes de importarlo.';
      setError(message);
      toast.warning(message);
      return;
    }
    if (!datasetName.trim()) {
      const message = 'Escribe un nombre para el conjunto de datos.';
      setError(message);
      toast.warning(message);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const { data } = await dataService.uploadCsv(file, datasetName.trim());
      setDataset(data);
      setDatasetName(data.dataset_name);
      setFile(null);
      toast.success('Datos importados correctamente.');
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo importar el archivo.'));
    } finally {
      setLoading(false);
    }
  };

  const columns = dataset?.preview[0] ? Object.keys(dataset.preview[0]) : [];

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
            <button className="dv-btn dv-btn-primary" type="button" onClick={() => fileInput.current?.click()}>
              Archivo local
            </button>
            <button className="dv-btn dv-btn-secondary" disabled title="Esta conexión estará disponible próximamente.">
              Google Sheets
            </button>
            <button className="dv-btn dv-btn-secondary" disabled title="Esta conexión estará disponible próximamente.">
              Base de datos
            </button>
          </div>

          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              selectFile(event.dataTransfer.files[0] ?? null);
            }}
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
              <input
                ref={fileInput}
                type="file"
                accept=".csv,.xlsx"
                hidden
                onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
              />
            </label>
            <button className="dv-btn dv-btn-primary" style={{ marginLeft: '8px' }} onClick={() => void handleUpload()} disabled={loading}>
              {loading ? 'Importando...' : 'Importar y revisar'}
            </button>
            {error && <p role="alert" style={{ color: 'var(--color-error)', marginTop: '12px' }}>{error}</p>}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', fontSize: '13px' }}>
            <div>
              <strong>{file?.name ?? dataset?.filename ?? 'Ningún archivo importado'}</strong>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {dataset ? `${dataset.rows.toLocaleString()} filas · ${dataset.columns} columnas · ${dataset.duplicates} duplicados · ${dataset.nulls_total} valores vacíos` : 'Elige un archivo para obtener su vista previa.'}
              </div>
            </div>
            {dataset && <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Listo para revisar</span>}
          </div>
        </div>

        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Configuración</h3>
          <div className="dv-field">
            <label className="dv-label" htmlFor="dataset-name">Nombre del conjunto</label>
            <input id="dataset-name" className="dv-input" value={datasetName} onChange={(e) => setDatasetName(e.target.value)} />
            <span className="dv-help">Podrás editarlo más adelante.</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Separador detectado</span>
            <strong>Detectado al importar</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Formato numérico</span>
            <strong>Detectado al importar</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Encabezados</span>
            <strong>Detectado al importar</strong>
          </div>
        </div>
      </div>

      {/* Tabla de vista previa */}
      <div className="dv-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Vista previa del archivo</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {dataset ? `${dataset.preview.length} de ${dataset.rows.toLocaleString()} filas · ${columns.length} columnas` : 'Importa un archivo para ver sus filas.'}
          </span>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--bg-surface-soft)', textAlign: 'left' }}>
              {columns.map((col) => (
                <th key={col} style={{ padding: '12px 14px', fontWeight: 600 }}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataset?.preview.map((row, index) => (
              <tr key={`${dataset.dataset_id}-${index}`} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                {columns.map((column) => <td key={column} style={{ padding: '12px 14px' }}>{row[column]}</td>)}
              </tr>
            ))}
            {!dataset && <tr><td colSpan={Math.max(columns.length, 1)} style={{ padding: '18px', color: 'var(--text-secondary)' }}>Aún no hay una vista previa disponible.</td></tr>}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Siguiente paso: detectar faltantes y duplicados.</span>
        <button className="dv-btn dv-btn-primary" disabled={!dataset} onClick={() => navigate('/procesar')}>
          Continuar al procesamiento
        </button>
      </div>
    </div>
  );
};