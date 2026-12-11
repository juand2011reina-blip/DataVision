import React from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/importar', label: 'Importar datos' },
  { to: '/procesar', label: 'Procesar datos' },
  { to: '/analisis', label: 'Análisis' },
  { to: '/ia', label: 'Inteligencia artificial' },
  { to: '/informes', label: 'Informes' },
];

export const DashboardLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const currentTitle =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to))?.label.toUpperCase() || 'DASHBOARD';

  return (
    <div className="dashboard-shell" style={{ display: 'flex', height: '100vh', overflow: 'hidden', backgroundColor: 'var(--bg-canvas)' }}>
      {/* Menú lateral fijo de 264px */}
      <aside
        className="dashboard-sidebar"
        style={{
          width: '264px',
          backgroundColor: 'var(--bg-nav)',
          color: 'var(--text-inverse)',
          padding: '28px 16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          height: '100vh',
          overflowY: 'auto',
        }}
      >
        <div>
          <div style={{ padding: '0 12px', marginBottom: '28px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700 }}>
              Panel / ventas
            </div>
            <div style={{ fontSize: '10px', letterSpacing: '0.08em', color: '#8390A8', marginTop: '4px' }}>
              ESPACIO COMERCIAL
            </div>
          </div>

          <nav className="dashboard-nav" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                style={({ isActive }) => ({
                  padding: '12px 14px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 500,
                  textDecoration: 'none',
                  color: isActive ? '#FFFFFF' : '#B4BED2',
                  backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            className="dashboard-content"
            style={{
              backgroundColor: '#1B253E',
              borderRadius: '10px',
              padding: '14px',
              fontSize: '12px',
            }}
          >
            <div style={{ fontSize: '10px', color: '#8390A8', marginBottom: '4px' }}>ESPACIO DE TRABAJO</div>
            <div style={{ fontWeight: 600, color: '#FFFFFF' }}>Análisis de datos</div>
            <div style={{ color: '#94A0B8', fontSize: '11px', marginTop: '2px' }}>Importa un archivo para comenzar</div>
          </div>

          <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#B4BED2' }}>
            <span>Ayuda y soporte</span>
            <button
              type="button"
              onClick={() => {
                void logout()
                  .then(() => {
                    toast.success('Sesión cerrada.');
                    navigate('/login', { replace: true });
                  })
                  .catch(() => toast.error('No se pudo cerrar la sesión en el servidor.'));
              }}
              style={{ color: '#B4BED2', textDecoration: 'none', background: 'none', border: 0, padding: 0, textAlign: 'left', cursor: 'pointer' }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      {/* Área principal */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          height: '100vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          padding: '24px 36px',
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '12px',
            color: 'var(--text-secondary)',
            marginBottom: '16px',
          }}
        >
          <span>VENTAS Y NEGOCIO / {currentTitle}</span>
          <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
            {user?.name} · {user?.role}
          </span>
        </header>

        <main style={{ flex: 1 }}>
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>

        <footer
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: 'var(--text-secondary)',
            marginTop: '32px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-subtle)',
          }}
        >
          <span>DataVision · Análisis basado en tus datos</span>
          <span>Importa un conjunto para actualizar tus indicadores.</span>
        </footer>
      </div>
    </div>
  );
};