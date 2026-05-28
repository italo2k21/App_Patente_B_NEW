'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('=== GLOBAL CLIENT-SIDE ERROR ===');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    console.error('Digest:', error.digest);
    console.error('================================');
  }, [error]);

  return (
    <html lang="it">
      <body>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '24px',
          backgroundColor: '#fff3f3',
          fontFamily: 'system-ui, sans-serif'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚠️</div>
          <h2 style={{ color: '#ff4b4b', fontSize: '24px', fontWeight: 'bold', marginBottom: '12px' }}>
            Errore Critico / Error Crítico
          </h2>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '16px',
            padding: '20px',
            maxWidth: '500px',
            width: '100%',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            border: '2px solid rgba(255,75,75,0.3)',
            marginBottom: '16px'
          }}>
            <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#3c3c3c', marginBottom: '8px' }}>
              Error Details:
            </p>
            <p style={{ fontSize: '12px', color: '#ff4b4b', fontFamily: 'monospace', wordBreak: 'break-word', marginBottom: '12px' }}>
              {error.message}
            </p>
            {error.stack && (
              <details style={{ fontSize: '10px', color: '#888', fontFamily: 'monospace' }}>
                <summary style={{ cursor: 'pointer', color: '#1cb0f6', fontWeight: 'bold', marginBottom: '4px' }}>
                  Stack Trace
                </summary>
                <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: '160px', overflow: 'auto' }}>
                  {error.stack}
                </pre>
              </details>
            )}
          </div>
          <button
            onClick={reset}
            style={{
              padding: '10px 24px',
              borderRadius: '12px',
              backgroundImage: 'linear-gradient(to right, #1cb0f6, #1899d6)',
              color: 'white',
              fontWeight: 'bold',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Riprova / Reintentar
          </button>
        </div>
      </body>
    </html>
  );
}
