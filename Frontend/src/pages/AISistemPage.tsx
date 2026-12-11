import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { dataService, type AIAnswer, type DatasetPreview } from '../services/api';
import { notifyError } from '../services/notifications';
import { toast } from 'react-toastify';

export const AIAssistantPage: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [conversationId, setConversationId] = useState<string>();
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [dataset, setDataset] = useState<DatasetPreview | null>(null);
  const [answer, setAnswer] = useState<AIAnswer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [typingMessage, setTypingMessage] = useState<{ index: number; text: string } | null>(null);
  const [typedCharacters, setTypedCharacters] = useState(0);
  const chatHistoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!typingMessage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedCharacters(typingMessage.text.length);
      setTypingMessage(null);
      return;
    }

    let visibleCharacters = 0;
    const intervalId = window.setInterval(() => {
      visibleCharacters = Math.min(visibleCharacters + 2, typingMessage.text.length);
      setTypedCharacters(visibleCharacters);
      if (visibleCharacters === typingMessage.text.length) {
        window.clearInterval(intervalId);
        setTypingMessage(null);
      }
    }, 18);

    return () => window.clearInterval(intervalId);
  }, [typingMessage]);

  useEffect(() => {
    const chatHistory = chatHistoryRef.current;
    if (chatHistory) chatHistory.scrollTop = chatHistory.scrollHeight;
  }, [messages, typedCharacters, loading]);

  useEffect(() => {
    dataService.getLatestDataset()
      .then(({ data }) => setDataset(data))
      .catch((requestError: unknown) => {
        if (axios.isAxiosError(requestError) && requestError.response?.status === 404) {
          setError('Importa primero un conjunto de datos para iniciar un análisis.');
          return;
        }
        setError(notifyError(requestError, 'No se pudo cargar el conjunto de datos.'));
      });
  }, []);

  const handleAsk = async () => {
    if (!dataset || !question.trim()) {
      const message = dataset ? 'Escribe una pregunta antes de enviarla.' : 'Importa primero un conjunto de datos.';
      setError(message);
      toast.warning(message);
      return;
    }
    const sentQuestion = question.trim();
    setLoading(true);
    setError('');
    setQuestion('');
    setMessages((current) => [...current, { role: 'user', text: sentQuestion }]);
    try {
      const { data } = await dataService.askAI(dataset.dataset_id, sentQuestion, conversationId);
      setAnswer(data);
      setConversationId(data.conversation_id);
      const assistantText = data.assistant_message || data.summary;
      const assistantIndex = messages.length + 1;
      setMessages((current) => [...current, { role: 'assistant', text: assistantText }]);
      setTypedCharacters(0);
      setTypingMessage({ index: assistantIndex, text: assistantText });
      toast.success('Análisis completado.');
    } catch (requestError) {
      setError(notifyError(requestError, 'No se pudo analizar la pregunta.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 700 }}>De los datos a la siguiente acción</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Pregunta, interpreta resultados y anticipa tu próximo mes.
          </p>
          <div style={{ fontSize: '12px', marginTop: '8px' }}>
            <strong>{dataset ? `Conjunto activo: ${dataset.dataset_name}${dataset.status === 'cleaned' ? ' / versión limpia' : ''}` : 'Cargando conjunto activo...'}</strong>
          </div>
        </div>
        <button className="dv-btn dv-btn-secondary" disabled={loading} onClick={() => {
          setAnswer(null);
          setConversationId(undefined);
          setMessages([]);
          setQuestion('');
          setTypingMessage(null);
          setTypedCharacters(0);
          setError('');
        }}>Nueva conversación</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>
        {/* Chat del Asistente Comercial */}
        <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Asistente comercial</h3>
            <span style={{ color: dataset ? 'var(--color-success)' : 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>
              {dataset ? 'Contexto preparado' : 'Importa datos para empezar'}
            </span>
          </div>

          <div>
            <h4 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              {answer?.headline ?? 'Pregunta sobre los datos de tu conjunto.'}
            </h4>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
              {answer?.summary ?? 'El análisis utilizará el conjunto de datos importado.'}
            </p>

            {(answer?.points ?? []).map((item) => (
              <div key={item.num} style={{ marginBottom: '12px', fontSize: '13px' }}>
                <strong style={{ color: 'var(--color-primary)', marginRight: '6px' }}>{item.num}</strong>
                <strong>{item.title}</strong>
                <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{item.desc}</p>
              </div>
            ))}
          </div>

          <div
            ref={chatHistoryRef}
            className="ai-chat-history"
            aria-label="Conversación con el asistente"
            aria-live="off"
          >
            {messages.length === 0 && !loading && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                La conversación aparecerá aquí.
              </p>
            )}
            {messages.map((message, index) => {
              const isTyping = typingMessage?.index === index;
              const visibleText = isTyping
                ? typingMessage.text.slice(0, typedCharacters)
                : message.text;

              return (
                <div
                  key={`${message.role}-${index}`}
                  className={`ai-chat-message ${message.role === 'user' ? 'ai-chat-message-user' : 'ai-chat-message-assistant'}`}
                >
                  <strong>{message.role === 'user' ? 'Tú' : 'IA'}</strong>
                  <p className={isTyping ? 'ai-typing-cursor' : undefined}>{visibleText}</p>
                </div>
              );
            })}
            {loading && (
              <div className="ai-chat-message ai-chat-message-assistant" role="status">
                <strong>IA</strong>
                <p>Analizando tu consulta...</p>
              </div>
            )}
          </div>

          {error && <p role="alert" style={{ color: 'var(--color-error)' }}>{error}</p>}
          <div className="dv-field">
            <label className="dv-label">Tu siguiente pregunta</label>
            <input className="dv-input" placeholder="Escribe tu pregunta..." value={question} onChange={(e) => setQuestion(e.target.value)} onKeyDown={(event) => {
              if (event.key === 'Enter' && !loading) void handleAsk();
            }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Revisa las conclusiones antes de compartirlas.</span>
            <button className="dv-btn dv-btn-primary" onClick={() => void handleAsk()} disabled={loading || !dataset}>
              {loading ? 'Analizando...' : 'Enviar consulta'}
            </button>
          </div>
        </div>

        {/* Columna derecha: Previsión y Priorización */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="dv-card">
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>
              {answer?.forecast ? `Previsión de ${answer.forecast.month}` : 'Previsión de ingresos'}
            </h3>
            {answer?.forecast ? <>
              <div className="kpi-value" style={{ fontSize: '32px', fontWeight: 700 }}>{answer.forecast.amount}</div>
              <div style={{ color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600, marginTop: '4px' }}>
                {answer.forecast.delta}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', margin: '18px 0' }}>
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Límite inferior</div>
                  <strong style={{ fontSize: '12px' }}>{answer.forecast.interval.split(' – ')[0]}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Estimación</div>
                  <strong style={{ fontSize: '12px' }}>{answer.forecast.amount}</strong>
                </div>
                <div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Límite superior</div>
                  <strong style={{ fontSize: '12px' }}>{answer.forecast.interval.split(' – ')[1]}</strong>
                </div>
              </div>
            </> : <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              La previsión aparece al consultar un conjunto con columnas de fecha e importe y al menos dos meses de datos.
            </p>}
          </div>

          <div className="dv-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Puntos para revisar</h3>
            {answer?.points.slice(0, 2).map((point) => (
              <div key={point.num}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--color-primary)' }}>DATO {point.num}</div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{point.title}</p>
              </div>
            )) ?? <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Envía una consulta para ver información del conjunto.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};