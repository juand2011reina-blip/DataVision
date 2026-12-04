import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
});

export const authService = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (full_name: string, email: string, password: string) =>
    api.post('/auth/register', { full_name, email, password }),
  recover: (email: string) => api.post('/auth/recover', { email }),
};

export const dataService = {
  uploadCsv: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/upload/', form);
  },
  cleanDataset: (datasetId: string) =>
    api.post('/clean/apply', { dataset_id: datasetId }),
  getDashboard: () => api.get('/analytics/dashboard'),
  askAI: (datasetId: string, question: string) =>
    api.post('/ai/ask', { dataset_id: datasetId, question }),
};