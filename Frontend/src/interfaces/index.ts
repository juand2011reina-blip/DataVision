export interface UserProfile {
  name: string;
  email: string;
  role: string;
}

export interface KpiMetric {
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down' | 'neutral';
  comparison: string;
}

export interface SalesRow {
  fecha: string;
  pedido: string;
  canal: string;
  cliente: string;
  importe: string;
  estado: string;
}

export interface ReportItem {
  id: string;
  nombre: string;
  periodo: string;
  creado: string;
  estado: 'Compartido' | 'Guardado' | 'Borrador';
}