import React from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { toast } from 'react-toastify';

export const RecoverPage: React.FC = () => {
  return (
    <AuthLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '24px' }}>
        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>RECUPERAR ACCESO</span>
        <span style={{ color: 'var(--text-secondary)' }}>Español</span>
      </div>

      <h2 style={{ fontSize: '32px', fontWeight: 700, marginBottom: '8px' }}>Recupera tu acceso.</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
        La recuperación estará disponible cuando se configure el envío seguro de correo.
      </p>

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
        <strong style={{ display: 'block', marginBottom: '4px' }}>Recuperación temporalmente desactivada</strong>
        No se enviará ningún enlace hasta configurar y verificar el servicio de correo. Contacta con soporte para recuperar tu cuenta.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <a
          href="mailto:soporte@panel.es?subject=Recuperaci%C3%B3n%20de%20acceso"
          className="dv-btn dv-btn-secondary"
          style={{ width: '100%', textDecoration: 'none' }}
          onClick={() => toast.info('Abriendo tu aplicación de correo para contactar con soporte.')}
        >
          Contactar con soporte
        </a>
        <Link to="/login" className="dv-btn dv-btn-subtle" style={{ width: '100%', textDecoration: 'none' }}>
          Volver al inicio de sesión
        </Link>
      </div>
    </AuthLayout>
  );
};