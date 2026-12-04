import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  return (
    <AuthLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '24px' }}>
        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>CREAR CUENTA</span>
        <span style={{ color: 'var(--text-secondary)' }}>Español</span>
      </div>

      <h2 style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1.15, marginBottom: '8px' }}>
        Empieza a entender tu negocio.
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
        Crea tu espacio de trabajo para analizar ventas, clientes y conversión.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="dv-field">
          <label className="dv-label">Nombre completo</label>
          <input className="dv-input" placeholder="Laura García" required />
          <span className="dv-help">Así te verán en tu espacio de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label">Correo electrónico</label>
          <input className="dv-input" type="email" placeholder="laura@empresa.com" required />
          <span className="dv-help">Utiliza tu correo de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label">Contraseña</label>
          <input className="dv-input" type="password" placeholder="............" required />
          <span className="dv-help">Al menos 12 caracteres, una letra y un número.</span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Al crear tu cuenta aceptas las Condiciones de uso y la Política de privacidad.
        </p>

        <button type="submit" className="dv-btn dv-btn-primary" style={{ width: '100%' }}>
          Crear cuenta
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '20px' }}>
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 500, textDecoration: 'none' }}>
          Inicia sesión
        </Link>
      </p>
    </AuthLayout>
  );
};