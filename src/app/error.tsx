'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to the console for debugging
    console.error('=== CLIENT-SIDE ERROR ===');
    console.error('Message:', error.message);
    console.error('Stack:', error.stack);
    console.error('Digest:', error.digest);
    console.error('========================');
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#fff3f3] to-white dark:from-[#0f0f1a] dark:to-[#0a0a18] p-6">
      <div className="text-6xl mb-4">⚠️</div>
      <h2 className="text-2xl font-black text-[#ff4b4b] mb-3">Errore App</h2>
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-5 max-w-lg w-full shadow-lg border-2 border-[#ff4b4b]/30 mb-4">
        <p className="text-sm font-bold text-[#3c3c3c] dark:text-[#ccc] mb-2">Error Details:</p>
        <p className="text-xs text-[#ff4b4b] font-mono break-words mb-3">{error.message}</p>
        {error.stack && (
          <details className="text-[10px] text-[#888] font-mono">
            <summary className="cursor-pointer text-[#1cb0f6] font-bold mb-1">Stack Trace</summary>
            <pre className="whitespace-pre-wrap break-words max-h-40 overflow-auto">{error.stack}</pre>
          </details>
        )}
      </div>
      <button
        onClick={reset}
        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1cb0f6] to-[#1899d6] text-white font-extrabold shadow-[0_3px_0_#1899d6] active:translate-y-0.5 active:shadow-none transition-all"
      >
        Riprova / Reintentar
      </button>
    </div>
  );
}
