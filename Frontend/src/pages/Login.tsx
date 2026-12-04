import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <AuthLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '24px' }}>
        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>BIENVENIDO A PANEL</span>
        <span style={{ color: 'var(--text-secondary)' }}>Español</span>
      </div>

      <h2 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Vuelve a tus datos.</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '28px' }}>
        Inicia sesión y continúa donde lo dejaste.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="dv-field">
          <label className="dv-label">Correo electrónico</label>
          <input className="dv-input" type="email" placeholder="laura@empresa.com" required />
          <span className="dv-help">Utiliza tu correo de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label">Contraseña</label>
          <input className="dv-input" type="password" placeholder="............" required />
          <span className="dv-help">Tu contraseña se guarda de forma segura.</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" defaultChecked /> Mantener mi sesión
          </label>
          <Link to="/recuperar" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <button type="submit" className="dv-btn dv-btn-primary" style={{ width: '100%' }}>
          Iniciar sesión
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '24px' }}>
        ¿Es tu primera vez?{' '}
        <Link to="/registro" style={{ color: 'var(--color-primary)', fontWeight: 500, textDecoration: 'none' }}>
          Crear una cuenta
        </Link>
      </p>

      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '36px' }}>
        ¿Necesitas ayuda? soporte@panel.es
      </p>
    </AuthLayout>
  );
};