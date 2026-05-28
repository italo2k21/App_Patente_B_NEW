'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAppStore } from '@/lib/store';
import { T } from '@/lib/data/translations';

function t(key: string, lang: 'it' | 'es'): string {
  return T[key]?.[lang] ?? key;
}

export interface TourStep {
  target: string;        // CSS selector for the element to highlight
  titleIt: string;       // Title in Italian
  titleEs: string;       // Title in Spanish
  descIt: string;        // Description in Italian
  descEs: string;        // Description in Spanish
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  spotlightPadding?: number;
  action?: string;       // Optional action label (e.g., "Click here")
}

const TOUR_STEPS: TourStep[] = [
  {
    target: '[data-tour="lang-switch"]',
    titleIt: '🌐 Cambia Lingua',
    titleEs: '🌐 Cambiar Idioma',
    descIt: 'Passa tra Italiano e Spagnolo per studiare nella tua lingua preferita. Le domande sono sempre in italiano (come nell\'esame reale), ma le spiegazioni e l\'interfaccia saranno nella lingua scelta.',
    descEs: 'Alterna entre Italiano y Español para estudiar en tu idioma preferido. Las preguntas siempre están en italiano (como en el examen real), pero las explicaciones y la interfaz estarán en el idioma elegido.',
    position: 'bottom',
  },
  {
    target: '[data-tour="dark-mode"]',
    titleIt: '🌙 Tema Chiaro/Scuro',
    titleEs: '🌙 Tema Claro/Oscuro',
    descIt: 'Cambia tra tema chiaro e scuro per studiare comodamente in qualsiasi momento della giornata. Proteggi i tuoi occhi di notte!',
    descEs: 'Cambia entre tema claro y oscuro para estudiar cómodamente en cualquier momento del día. ¡Protege tus ojos de noche!',
    position: 'bottom',
  },
  {
    target: '[data-tour="settings-btn"]',
    titleIt: '⚙️ Impostazioni',
    titleEs: '⚙️ Configuración',
    descIt: 'Accedi alle impostazioni per personalizzare: timer, spiegazioni, vibrazione e ordine casuale delle domande.',
    descEs: 'Accede a la configuración para personalizar: temporizador, explicaciones, vibración y orden aleatorio de las preguntas.',
    position: 'bottom',
  },
  {
    target: '[data-tour="stats-bar"]',
    titleIt: '📊 Le Tue Statistiche',
    titleEs: '📊 Tus Estadísticas',
    descIt: 'Monitora i tuoi progressi: 🔥 Serie di giorni consecutivi, ⭐ Punti XP guadagnati, ❤️ Vite rimanenti (massimo 5). Perdi una vita per ogni risposta sbagliata!',
    descEs: 'Monitorea tus progresos: 🔥 Racha de días consecutivos, ⭐ Puntos XP ganados, ❤️ Vidas restantes (máximo 5). ¡Pierdes una vida por cada respuesta incorrecta!',
    position: 'bottom',
  },
  {
    target: '[data-tour="sim-mode"]',
    titleIt: '🎯 Simulazione Esame',
    titleEs: '🎯 Simulación Examen',
    descIt: 'La modalità più importante! Simula l\'esame reale: 30 domande in 30 minuti con un massimo di 4 errori. Se sbagli 5 o più, sei bocciato. Allenati qui fino a superarlo costantemente!',
    descEs: '¡El modo más importante! Simula el examen real: 30 preguntas en 30 minutos con un máximo de 4 errores. Si fallas 5 o más, estás reprobado. ¡Entrena aquí hasta aprobar constantemente!',
    position: 'bottom',
    spotlightPadding: 12,
  },
  {
    target: '[data-tour="study-mode"]',
    titleIt: '📚 Modalità Studio',
    titleEs: '📚 Modo Estudio',
    descIt: 'Studia per argomento con spiegazioni dettagliate. Perfetto per capire gli errori e imparare i concetti alla base di ogni domanda.',
    descEs: 'Estudia por tema con explicaciones detalladas. Perfecto para entender los errores y aprender los conceptos detrás de cada pregunta.',
    position: 'bottom',
  },
  {
    target: '[data-tour="dictionary-mode"]',
    titleIt: '🪧 Dizionario Segnali',
    titleEs: '🪧 Diccionario de Señales',
    descIt: 'Impara tutti i 226 segnali stradali! Sfoglia le immagini, usa le flashcard o fai il quiz specializzato. Conoscere i segnali è fondamentale per l\'esame.',
    descEs: '¡Aprende las 226 señales de tráfico! Navega las imágenes, usa las flashcard o haz el quiz especializado. Conocer las señales es fundamental para el examen.',
    position: 'bottom',
    spotlightPadding: 12,
  },
  {
    target: '[data-tour="thematic-mode"]',
    titleIt: '🗂️ Quiz Tematico',
    titleEs: '🗂️ Quiz Temático',
    descIt: 'Scegli una categoria specifica per concentrarti sui punti deboli. 13 categorie disponibili: precedenza, segnali, velocità e altre!',
    descEs: 'Elige una categoría específica para enfocarte en tus puntos débiles. ¡13 categorías disponibles: prioridad, señales, velocidad y más!',
    position: 'bottom',
  },
  {
    target: '[data-tour="saved-mode"]',
    titleIt: '🔖 Domande Salvate',
    titleEs: '🔖 Preguntas Guardadas',
    descIt: 'Salva le domande difficili durante il quiz e ripassale qui. Un modo efficace per concentrarsi sugli errori ricorrenti.',
    descEs: 'Guarda las preguntas difíciles durante el quiz y repásalas aquí. Un modo efectivo de enfocarse en los errores recurrentes.',
    position: 'bottom',
  },
  {
    target: '[data-tour="category-slider"]',
    titleIt: '📂 Categorie Rapide',
    titleEs: '📂 Categorías Rápidas',
    descIt: 'Scorri orizzontalmente per vedere tutte le 13 categorie! Usa le frecce o scorri con il dito per navigare. Clicca su una categoria per iniziare un quiz tematico specifico.',
    descEs: 'Desliza horizontalmente para ver las 13 categorías. Usa las flechas o desliza con el dedo para navegar. Haz clic en una categoría para iniciar un quiz temático específico.',
    position: 'top',
  },
  {
    target: '[data-tour="progress-section"]',
    titleIt: '📈 Il Tuo Progresso',
    titleEs: '📈 Tu Progreso',
    descIt: 'Monitora la percentuale di completamento e l\'accuratezza. L\'obiettivo è raggiungere il 100% di completamento con almeno l\'80% di accuratezza per essere pronti per l\'esame!',
    descEs: 'Monitorea el porcentaje de completado y la precisión. ¡El objetivo es alcanzar el 100% de completado con al menos 80% de precisión para estar listo para el examen!',
    position: 'top',
  },
];

export default function TourGuide() {
  const lang = useAppStore((s) => s.lang);
  const tourCompleted = useAppStore((s) => s.tourCompleted);
  const setTourCompleted = useAppStore((s) => s.setTourCompleted);
  const screen = useAppStore((s) => s.screen);

  const [active, setActive] = useState(false);
  const [step, setStep] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [fadeDir, setFadeDir] = useState<'in' | 'out'>('in');
  const overlayRef = useRef<HTMLDivElement>(null);

  const currentStep = TOUR_STEPS[step];
  const totalSteps = TOUR_STEPS.length;

  // Track if component is mounted to prevent state updates after unmount
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ALL HOOKS MUST BE BEFORE ANY CONDITIONAL RETURNS (Rules of Hooks)

  const endTour = useCallback(() => {
    setFadeDir('out');
    setTimeout(() => {
      if (!mountedRef.current) return;
      setActive(false);
      setTourCompleted(true);
    }, 200);
  }, [setTourCompleted]);

  const nextStep = useCallback(() => {
    setFadeDir('out');
    setTimeout(() => {
      if (!mountedRef.current) return;
      if (step < totalSteps - 1) {
        setStep(step + 1);
        setFadeDir('in');
      } else {
        endTour();
      }
    }, 150);
  }, [step, totalSteps, endTour]);

  const prevStep = useCallback(() => {
    if (step > 0) {
      setFadeDir('out');
      setTimeout(() => {
        if (!mountedRef.current) return;
        setStep(step - 1);
        setFadeDir('in');
      }, 150);
    }
  }, [step]);

  // Calculate target position (client-only, guarded by active flag)
  const updatePosition = useCallback(() => {
    if (!active || !currentStep || !mountedRef.current) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    try {
      const el = document.querySelector(currentStep.target);
      if (!el) {
        setTargetRect(null);
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setTargetRect(null);
        return;
      }
      setTargetRect(rect);

      // Calculate tooltip position
      const padding = currentStep.spotlightPadding || 8;
      const tooltipWidth = 320;
      const tooltipHeight = 200;
      const pos = currentStep.position || 'bottom';

      let top = 0;
      let left = 0;

      switch (pos) {
        case 'bottom':
          top = rect.bottom + padding + 12;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
        case 'top':
          top = rect.top - padding - tooltipHeight - 12;
          left = rect.left + rect.width / 2 - tooltipWidth / 2;
          break;
        case 'left':
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.left - padding - tooltipWidth - 12;
          break;
        case 'right':
          top = rect.top + rect.height / 2 - tooltipHeight / 2;
          left = rect.right + padding + 12;
          break;
        case 'center':
          top = window.innerHeight / 2 - tooltipHeight / 2;
          left = window.innerWidth / 2 - tooltipWidth / 2;
          break;
      }

      // Clamp to viewport
      left = Math.max(12, Math.min(left, window.innerWidth - tooltipWidth - 12));
      top = Math.max(12, Math.min(top, window.innerHeight - tooltipHeight - 12));

      setTooltipPos({ top, left });

      // Scroll element into view if not visible
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch {
      setTargetRect(null);
    }
  }, [active, currentStep]);

  useEffect(() => {
    if (active) {
      updatePosition();
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
      return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
      };
    }
  }, [active, updatePosition, step]);

  // Auto-start tour for first-time users on home screen
  useEffect(() => {
    if (!tourCompleted && screen === 'home') {
      const timer = setTimeout(() => {
        if (mountedRef.current) setActive(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [tourCompleted, screen]);

  // Skip to next step when target element is not found
  useEffect(() => {
    if (!active || !currentStep || targetRect !== null) return;
    const timer = setTimeout(() => {
      if (!mountedRef.current) return;
      if (step < totalSteps - 1) {
        setStep((s) => s + 1);
      } else {
        setActive(false);
        setTourCompleted(true);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [active, currentStep, targetRect, step, totalSteps, setTourCompleted]);

  // --- ALL HOOKS ABOVE, CONDITIONAL RETURNS BELOW ---

  // Don't render if not on home screen and tour is not active
  if (screen !== 'home' && !active) return null;

  const startTour = () => {
    setStep(0);
    setFadeDir('in');
    setActive(true);
  };

  const skipTour = () => {
    endTour();
  };

  // Tour trigger button (always visible on home)
  if (!active) {
    return (
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-center gap-1">
        <button
          onClick={startTour}
          data-tour="tour-btn"
          className="relative group"
          title={t('tour_btn_title', lang)}
        >
          {/* Outer pulsing ring - animated gear effect */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[72px] h-[72px] rounded-full animate-tour-pulse-ring"
              style={{
                backgroundImage: 'conic-gradient(from 0deg, #1cb0f6 0deg, transparent 15deg, #1cb0f6 30deg, transparent 45deg, #1cb0f6 60deg, transparent 75deg, #1cb0f6 90deg, transparent 105deg, #1cb0f6 120deg, transparent 135deg, #1cb0f6 150deg, transparent 165deg, #1cb0f6 180deg, transparent 195deg, #1cb0f6 210deg, transparent 225deg, #1cb0f6 240deg, transparent 255deg, #1cb0f6 270deg, transparent 285deg, #1cb0f6 300deg, transparent 315deg, #1cb0f6 330deg, transparent 345deg, #1cb0f6 360deg)',
              }}
            />
          </div>

          {/* Glow background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[68px] h-[68px] rounded-full bg-[#1cb0f6]/20 animate-tour-glow" />
          </div>

          {/* Main button body */}
          <div className="relative w-[60px] h-[60px] rounded-full bg-gradient-to-br from-[#1cb0f6] via-[#1899d6] to-[#1cb0f6] shadow-lg shadow-[#1cb0f6]/40 flex items-center justify-center text-white text-2xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-active:scale-95 border-[3px] border-white/30">
            <span className="group-hover:animate-bounce drop-shadow-md">🧭</span>
          </div>

          {/* Notification badge for new users */}
          {!tourCompleted && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#ff4b4b] rounded-full flex items-center justify-center text-[9px] font-black text-white animate-pulse shadow-md shadow-[#ff4b4b]/50 border border-white/50">
              !
            </span>
          )}
        </button>

        {/* Label below button */}
        <span className="text-[10px] font-black text-[#1cb0f6] tracking-wide uppercase drop-shadow-sm bg-white/80 dark:bg-[#1a1a2e]/80 px-2 py-0.5 rounded-full backdrop-blur-sm border border-[#1cb0f6]/20 shadow-sm">
          {lang === 'it' ? 'Guida' : 'Guía'}
        </span>
      </div>
    );
  }

  // Target element not found — show overlay with loading state
  if (!targetRect) {
    return (
      <div className="fixed inset-0 z-[9998] bg-black/40 flex items-center justify-center">
        <div className="w-8 h-8 border-[3px] border-white/30 border-t-[#1cb0f6] rounded-full animate-spin" />
      </div>
    );
  }

  const padding = currentStep.spotlightPadding || 8;

  return (
    <>
      {/* Dark overlay with spotlight cutout */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[9998] transition-opacity duration-200"
        style={{
          backgroundImage: `radial-gradient(
            ellipse ${targetRect.width + padding * 2}px ${targetRect.height + padding * 2}px
            at ${targetRect.left + targetRect.width / 2}px ${targetRect.top + targetRect.height / 2}px,
            transparent 0%,
            transparent 98%,
            rgba(0,0,0,0.55) 100%
          )`,
          backgroundColor: 'rgba(0,0,0,0.55)',
        }}
        onClick={skipTour}
      />

      {/* Spotlight border ring */}
      <div
        className="fixed z-[9999] rounded-xl border-2 border-[#1cb0f6] pointer-events-none transition-all duration-300"
        style={{
          top: targetRect.top - padding,
          left: targetRect.left - padding,
          width: targetRect.width + padding * 2,
          height: targetRect.height + padding * 2,
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.55), 0 0 20px rgba(28,176,246,0.4)',
        }}
      />

      {/* Pulsing dot on spotlight */}
      <div
        className="fixed z-[9999] pointer-events-none animate-ping"
        style={{
          top: targetRect.top - padding - 4,
          left: targetRect.left - padding - 4,
          width: '12px',
          height: '12px',
        }}
      >
        <div className="w-3 h-3 rounded-full bg-[#1cb0f6]" />
      </div>

      {/* Tooltip card */}
      <div
        className={`fixed z-[10000] transition-all duration-200 ${fadeDir === 'in' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
        style={{
          top: tooltipPos.top,
          left: tooltipPos.left,
          maxWidth: 320,
          width: 'calc(100vw - 24px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-2xl border-2 border-[#1cb0f6]/30 overflow-hidden">
          {/* Header with step indicator */}
          <div className="bg-gradient-to-r from-[#1cb0f6] to-[#1899d6] px-4 py-2.5 flex items-center justify-between">
            <div className="text-white font-black text-sm">
              {lang === 'it' ? currentStep.titleIt : currentStep.titleEs}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/70 text-[11px] font-bold">
                {step + 1}/{totalSteps}
              </span>
              <button
                onClick={skipTour}
                className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-white text-xs hover:bg-white/30 transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1 bg-[#e5e5e5] dark:bg-[#333]">
            <div
              className="h-full bg-gradient-to-r from-[#58cc02] to-[#1cb0f6] transition-all duration-300"
              style={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            />
          </div>

          {/* Description */}
          <div className="px-4 py-3">
            <p className="text-[13px] leading-relaxed text-[#3c3c3c] dark:text-[#ccc] font-medium">
              {lang === 'it' ? currentStep.descIt : currentStep.descEs}
            </p>
          </div>

          {/* Navigation buttons */}
          <div className="px-4 pb-3 flex items-center justify-between">
            <div className="flex gap-1.5">
              {step > 0 ? (
                <button
                  onClick={prevStep}
                  className="px-3 py-1.5 rounded-xl bg-[#e8f4ff] dark:bg-[#252540] text-[#1cb0f6] text-[12px] font-extrabold hover:bg-[#d0ebff] dark:hover:bg-[#303050] transition-colors active:scale-95"
                >
                  ‹ {lang === 'it' ? 'Indietro' : 'Atrás'}
                </button>
              ) : (
                <button
                  onClick={skipTour}
                  className="px-3 py-1.5 rounded-xl bg-[#f0f0f0] dark:bg-[#252530] text-[#888] text-[12px] font-extrabold hover:bg-[#e0e0e0] dark:hover:bg-[#303030] transition-colors"
                >
                  {lang === 'it' ? 'Salta' : 'Saltar'}
                </button>
              )}
            </div>
            <button
              onClick={nextStep}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#1cb0f6] to-[#1899d6] text-white text-[12px] font-extrabold shadow-[0_2px_0_#1899d6] active:translate-y-0.5 active:shadow-none transition-all hover:shadow-md"
            >
              {step === totalSteps - 1
                ? (lang === 'it' ? 'Finito! 🎉' : '¡Listo! 🎉')
                : (lang === 'it' ? 'Avanti ›' : 'Siguiente ›')
              }
            </button>
          </div>

          {/* Step dots */}
          <div className="px-4 pb-3 flex justify-center gap-1">
            {TOUR_STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === step
                    ? 'w-4 bg-[#1cb0f6]'
                    : i < step
                    ? 'w-1.5 bg-[#1cb0f6]/40'
                    : 'w-1.5 bg-[#ddd] dark:bg-[#444]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
