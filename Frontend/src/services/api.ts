import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export interface AuthUser {
  name: string;
  email: string;
  role: string;
}

interface AuthResponse {
  user: AuthUser;
}

export interface DatasetPreview {
  dataset_id: string;
  dataset_name: string;
  filename: string;
  rows: number;
  columns: number;
  duplicates: number;
  nulls_total: number;
  nulls_by_col: Record<string, number>;
  preview: Record<string, string>[];
  status: 'original' | 'cleaned';
}

export interface CleaningResponse {
  status: string;
  version: string;
  dataset_id: string;
  rows_before: number;
  rows_after: number;
  duplicates_removed: number;
  nulls_fixed: number;
  columns: number;
  duplicates: number;
  nulls_total: number;
  preview: Record<string, string>[];
}

export interface DashboardData {
  period: string;
  total_revenue: string;
  revenue_delta: string;
  unique_clients: number;
  clients_delta: string;
  web_conversion: string;
  conversion_delta: string;
  monthly_series: { month: string; value: number }[];
  channels: { name: string; amount: string; percent: number; color: string }[];
  dataset_name?: string;
  rows_count: number;
  duplicates: number;
  nulls_total: number;
}

export interface AIAnswer {
  headline: string;
  summary: string;
  points: { num: string; title: string; desc: string }[];
  conversation_id: string;
  provider: string;
  model: string;
  assistant_message: string;
  forecast: {
    month: string;
    amount: string;
    delta: string;
    interval: string;
    model_raw: {
      predicted_revenue: number;
      confidence_low: number;
      confidence_high: number;
    };
  } | null;
}

export const authService = {
  login: (email: string, password: string, remember: boolean) =>
    api.post<AuthResponse>('/auth/login', { email, password, remember }),
  register: (full_name: string, email: string, password: string) =>
    api.post<AuthResponse>('/auth/register', { full_name, email, password }),
  me: () => api.get<AuthUser>('/auth/me'),
  logout: () => api.post('/auth/logout'),
  recover: (email: string) => api.post('/auth/recover', { email }),
};

export const dataService = {
  uploadCsv: async (file: File, datasetName: string) => {
    const form = new FormData();
    form.append('file', file);
    form.append('dataset_name', datasetName);
    return api.post<DatasetPreview>('/upload/', form);
  },
  getLatestDataset: () => api.get<DatasetPreview>('/upload/latest'),
  cleanDataset: (datasetId: string) =>
    api.post<CleaningResponse>('/clean/apply', { dataset_id: datasetId }),
  getDashboard: () => api.get<DashboardData>('/analytics/dashboard'),
  askAI: (datasetId: string, question: string, conversationId?: string) =>
    api.post<AIAnswer>('/ai/ask', {
      dataset_id: datasetId,
      question,
      conversation_id: conversationId,
    }),
  exportPdf: () => api.get<Blob>('/analytics/export/pdf', { responseType: 'blob' }),
  exportCsv: () => api.get<Blob>('/analytics/export/csv', { responseType: 'blob' }),
  exportXlsx: () => api.get<Blob>('/analytics/export/xlsx', { responseType: 'blob' }),
};