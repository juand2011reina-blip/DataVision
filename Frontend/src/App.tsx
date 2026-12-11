import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import './styles/DesignSystem.css';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/Login';
import { RegisterPage } from './pages/Register';
import { RecoverPage } from './pages/RecoverPage';
import { DashboardLayout } from './layouts/DashboardLayout';
import { DashboardPage } from './pages/Dashboard';
import { ImportDataPage } from './pages/ImportDataPage';
import { ProcessDataPage } from './pages/ProcessDataPage';
import { AIAssistantPage } from './pages/AISistemPage';
import { ReportsPage } from './pages/ReportPage';

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, error } = useAuth();
  if (loading) return <p role="status">Comprobando sesión...</p>;
  if (error) return <p role="alert">{error}</p>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegisterPage />} />
          <Route path="/recuperar" element={<RecoverPage />} />

          <Route
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/importar" element={<ImportDataPage />} />
            <Route path="/procesar" element={<ProcessDataPage />} />
            <Route path="/analisis" element={<DashboardPage />} />
            <Route path="/ia" element={<AIAssistantPage />} />
            <Route path="/informes" element={<ReportsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={4000} theme="light" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;