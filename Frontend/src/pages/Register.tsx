import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { notifyError } from '../services/notifications';
import { toast } from 'react-toastify';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    try {
      await register(String(form.get('full_name')), String(form.get('email')), String(form.get('password')));
      toast.success('Cuenta creada correctamente.');
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo crear la cuenta. Comprueba la conexión e inténtalo de nuevo.'));
    } finally {
      setSubmitting(false);
    }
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
          <label className="dv-label" htmlFor="register-name">Nombre completo</label>
          <input id="register-name" name="full_name" className="dv-input" autoComplete="name" placeholder="Laura García" minLength={2} maxLength={120} required />
          <span className="dv-help">Así te verán en tu espacio de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label" htmlFor="register-email">Correo electrónico</label>
          <input id="register-email" name="email" className="dv-input" type="email" autoComplete="email" placeholder="laura@empresa.com" required />
          <span className="dv-help">Utiliza tu correo de trabajo.</span>
        </div>

        <div className="dv-field">
          <label className="dv-label" htmlFor="register-password">Contraseña</label>
          <input id="register-password" name="password" className="dv-input" type="password" autoComplete="new-password" placeholder="............" minLength={12} maxLength={128} pattern="(?=.*[A-Za-z])(?=.*\d).{12,}" title="Usa entre 12 y 128 caracteres, con una letra y un número." required />
          <span className="dv-help">Al menos 12 caracteres, una letra y un número.</span>
        </div>

        <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Al crear tu cuenta aceptas las Condiciones de uso y la Política de privacidad.
        </p>

        {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}
        <button type="submit" className="dv-btn dv-btn-primary" style={{ width: '100%' }} disabled={submitting}>
          {submitting ? 'Creando cuenta...' : 'Crear cuenta'}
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