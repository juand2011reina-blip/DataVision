import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { notifyError } from '../services/notifications';
import { toast } from 'react-toastify';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await login(String(form.get('email')), String(form.get('password')), form.get('remember') === 'on');
      toast.success('Sesión iniciada correctamente.');
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo iniciar sesión. Comprueba la conexión e inténtalo de nuevo.'));
    } finally {
      setSubmitting(false);
    }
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
          <label className="dv-label" htmlFor="login-email">Correo electrónico</label>
          <input id="login-email" name="email" className="dv-input" type="email" autoComplete="email" placeholder="laura@empresa.com" required />
          <span className="dv-help">Utiliza tu correo de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label" htmlFor="login-password">Contraseña</label>
          <input id="login-password" name="password" className="dv-input" type="password" autoComplete="current-password" placeholder="............" required />
          <span className="dv-help">Tu contraseña se guarda de forma segura.</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" name="remember" defaultChecked /> Mantener mi sesión
          </label>
          <Link to="/recuperar" style={{ color: 'var(--color-primary)', textDecoration: 'none' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}
        <button type="submit" className="dv-btn dv-btn-primary" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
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