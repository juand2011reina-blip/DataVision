import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';

export const RecoverPage: React.FC = () => {
  const [sent, setSent] = useState(false);

  return (
    <AuthLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '24px' }}>
        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>RECUPERAR ACCESO</span>
        <span style={{ color: 'var(--text-secondary)' }}>Español</span>
      </div>

      <h2 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Recupera tu acceso.</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
        Te enviaremos un enlace para crear una nueva contraseña.
      </p>

      <div className="dv-field" style={{ marginBottom: '20px' }}>
        <label className="dv-label">Correo electrónico</label>
        <input className="dv-input" type="email" placeholder="laura@empresa.com" />
        <span className="dv-help">Utiliza tu correo de trabajo.</span>
      </div>

      <button
        type="button"
        onClick={() => setSent(true)}
        className="dv-btn dv-btn-primary"
        style={{ width: '100%', marginBottom: '16px' }}
      >
        {sent ? 'Enlace enviado ✓' : 'Enviar enlace de recuperación'}
      </button>

      <div
        style={{
          backgroundColor: 'var(--color-info-soft)',
          color: 'var(--color-info)',
          padding: '16px',
          borderRadius: '10px',
          fontSize: '12px',
          lineHeight: 1.5,
          marginBottom: '16px',
        }}
      >
        <strong style={{ display: 'block', marginBottom: '4px' }}>¿No recibes el enlace?</strong>
        Revisa tu carpeta de spam. Si el correo está registrado, recibirás las instrucciones en unos minutos.
      </div>

      <Link to="/login" className="dv-btn dv-btn-subtle" style={{ width: '100%', textDecoration: 'none' }}>
        Volver al inicio de sesión
      </Link>
    </AuthLayout>
  );
};