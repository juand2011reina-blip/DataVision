// frontend/src/pages/AIAssistantPage.tsx
import React, { useState } from 'react';

export const AIAssistantPage: React.FC = () => {
  const [question, setQuestion] = useState('¿Cómo mejorar la conversión web?');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>De los datos a la siguiente acción</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Pregunta, interpreta resultados y anticipa tu próximo mes.
          </p>
          <div style={{ fontSize: '12px', marginTop: '8px' }}>
            <strong>Conjunto activo: Ventas · octubre 2026 / versión limpia v2</strong>
          </div>
        </div>
        <button className="dv-btn dv-btn-secondary">Nueva conversación</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        {/* Chat del Asistente Comercial */}
        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Asistente comercial</h3>
            <span style={{ color: 'var(--color-success)', fontSize: '12px', fontWeight: 600 }}>Contexto preparado</span>
          </div>

          <div style={{ backgroundColor: 'var(--color-primary-soft)', padding: '14px 16px', borderRadius: '10px' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '4px' }}>TÚ</div>
            <div style={{ fontSize: '14px', fontWeight: 500 }}>¿Por qué han aumentado los ingresos en octubre?</div>
          </div>

          <div>
            <h4 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              El canal online explica la mayor parte del crecimiento.
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
              Los ingresos pasan de 113.870 € a 128.450 €: un aumento de 14.580 € (+12,8 %) respecto a septiembre.
            </p>

            {[
              { n: '01', t: 'Online aporta el 83,7 % del crecimiento', d: 'Genera 12.200 € adicionales, frente a 1.500 € de tiendas y 880 € de partners.' },
              { n: '02', t: 'Hay una oportunidad en el checkout', d: 'De 1.240 carritos iniciados, 587 completan la compra. La tasa de abandono es del 52,7 %.' },
              { n: '03', t: 'Qué haría a continuación', d: 'Revisar los pasos de pago y probar una campaña de recuperación de carritos con un grupo de control.' },
            ].map((item) => (
              <div key={item.n} style={{ marginBottom: '12px', fontSize: '13px' }}>
                <strong style={{ color: 'var(--color-primary)', marginRight: '6px' }}>{item.n}</strong>
                <strong>{item.t}</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{item.d}</p>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="dv-btn dv-btn-secondary">Comparar canales</button>
            <button className="dv-btn dv-btn-secondary">Explicar conversión</button>
          </div>

          <div className="dv-field">
            <label className="dv-label">Tu siguiente pregunta</label>
            <input className="dv-input" value={question} onChange={(e) => setQuestion(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Revisa las conclusiones antes de compartirlas.</span>
            <button className="dv-btn dv-btn-primary">Enviar consulta</button>
          </div>
        </div>

        {/* Columna derecha: Previsión y Priorización */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="dv-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Previsión de noviembre</h3>
            <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700 }}>142.600 €</div>
            <div style={{ color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600, marginTop: '4px' }}>
              +11,0 % frente a octubre
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '16px', height: '100px', margin: '18px 0' }}>
              <div style={{ flex: 1, height: '72%', backgroundColor: '#119DA4', borderRadius: '6px' }} />
              <div style={{ flex: 1, height: '84%', backgroundColor: '#7A68EB', borderRadius: '6px' }} />
              <div style={{ flex: 1, height: '100%', backgroundColor: '#5B4CE6', borderRadius: '6px' }} />
            </div>

            <div style={{ fontSize: '12px' }}>
              <div style={{ color: 'var(--text-secondary)' }}>Intervalo ilustrativo del 90 %:</div>
              <strong>131.000 € – 154.000 €</strong>
            </div>
          </div>

          <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Prioriza estas acciones</h3>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>ALTA · Conversión web</div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Investiga fricción en el pago antes de invertir más en captación.</p>
            </div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>MEDIA · Mix de canales</div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Compara el coste de adquisición online con el de tiendas y partners.</p>
            </div>
            <button className="dv-btn dv-btn-secondary" style={{ width: '100%' }}>Añadir a un informe</button>
          </div>
        </div>
      </div>
    </div>
  );
};