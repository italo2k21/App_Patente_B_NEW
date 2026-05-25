'use client';

import type { VisualData } from '@/lib/data/questions';

// ── Road Sign SVG ──────────────────────────────────────
function RoadSignSVG({ name }: { name: string }) {
  const signMap: Record<string, { shape: string; bg: string; border: string; content: React.ReactNode }> = {
    stop: {
      shape: 'octagon',
      bg: '#ff4b4b',
      border: '#ea2b2b',
      content: (
        <text x="50" y="56" textAnchor="middle" fill="white" fontSize="18" fontWeight="900" fontFamily="sans-serif">
          STOP
        </text>
      ),
    },
    dare_precedenza: {
      shape: 'triangle-down',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <text x="50" y="62" textAnchor="middle" fill="#333" fontSize="8" fontWeight="800" fontFamily="sans-serif">
          PRECEDENZA
        </text>
      ),
    },
    obbligo_dx: {
      shape: 'circle',
      bg: '#1cb0f6',
      border: '#1899d6',
      content: (
        <path d="M45 35 L65 50 L45 65" fill="white" stroke="white" strokeWidth="4" strokeLinejoin="round" />
      ),
    },
    ciclabile: {
      shape: 'circle',
      bg: '#1cb0f6',
      border: '#1899d6',
      content: (
        <g transform="translate(28, 25) scale(0.7)">
          <circle cx="15" cy="30" r="12" fill="none" stroke="white" strokeWidth="3" />
          <circle cx="45" cy="30" r="12" fill="none" stroke="white" strokeWidth="3" />
          <path d="M15 30 L30 10 L40 30 M30 10 L35 10" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ),
    },
    obbligo_doppio: {
      shape: 'circle',
      bg: '#1cb0f6',
      border: '#1899d6',
      content: (
        <g>
          <path d="M30 35 L50 50 L30 65" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M70 35 L50 50 L70 65" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
    },
    autostrada: {
      shape: 'circle',
      bg: '#1cb0f6',
      border: '#1899d6',
      content: (
        <text x="50" y="58" textAnchor="middle" fill="white" fontSize="28" fontWeight="900" fontFamily="sans-serif">
          A
        </text>
      ),
    },
    divieto_accesso: {
      shape: 'circle',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <rect x="30" y="44" width="40" height="8" fill="#ff4b4b" rx="2" />
      ),
    },
    divieto_moto: {
      shape: 'circle',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g transform="translate(28, 25) scale(0.65)">
          <circle cx="15" cy="30" r="10" fill="none" stroke="#333" strokeWidth="3" />
          <circle cx="45" cy="30" r="10" fill="none" stroke="#333" strokeWidth="3" />
          <path d="M15 30 L25 12 L35 30 M25 12 L30 12" fill="none" stroke="#333" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ),
    },
    divieto_camion: {
      shape: 'circle',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g transform="translate(22, 26) scale(0.6)">
          <rect x="5" y="15" width="40" height="22" rx="3" fill="#333" />
          <rect x="48" y="22" width="18" height="15" rx="2" fill="#555" />
          <circle cx="18" cy="40" r="5" fill="#333" stroke="white" strokeWidth="2" />
          <circle cx="55" cy="40" r="5" fill="#333" stroke="white" strokeWidth="2" />
        </g>
      ),
    },
    pericolo_generico: {
      shape: 'triangle-up',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <text x="50" y="60" textAnchor="middle" fill="#ff4b4b" fontSize="28" fontWeight="900" fontFamily="sans-serif">
          !
        </text>
      ),
    },
    curva_dx: {
      shape: 'triangle-up',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g>
          <path d="M40 65 Q40 35 60 35" fill="none" stroke="#333" strokeWidth="4" strokeLinecap="round" />
          <path d="M55 28 L63 36 L55 44" fill="#333" />
        </g>
      ),
    },
    bambini: {
      shape: 'triangle-up',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g transform="translate(32, 30) scale(0.65)">
          <circle cx="12" cy="8" r="6" fill="#333" />
          <rect x="6" y="16" width="12" height="20" rx="3" fill="#333" />
          <circle cx="32" cy="8" r="6" fill="#333" />
          <rect x="26" y="16" width="12" height="20" rx="3" fill="#333" />
        </g>
      ),
    },
    discesa: {
      shape: 'triangle-up',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g>
          <line x1="30" y1="45" x2="70" y2="60" stroke="#333" strokeWidth="4" />
          <path d="M62 58 L72 62 L66 52" fill="#333" />
        </g>
      ),
    },
    divieto_sorpasso: {
      shape: 'circle',
      bg: 'white',
      border: '#ff4b4b',
      content: (
        <g transform="translate(20, 28) scale(0.55)">
          <rect x="0" y="5" width="30" height="20" rx="4" fill="#1cb0f6" />
          <rect x="35" y="5" width="30" height="20" rx="4" fill="#ff4b4b" />
        </g>
      ),
    },
    triangolo_emergenza: {
      shape: 'triangle-up',
      bg: '#ff4b4b',
      border: '#ff9600',
      content: (
        <text x="50" y="60" textAnchor="middle" fill="white" fontSize="18" fontWeight="900" fontFamily="sans-serif">
          ▲
        </text>
      ),
    },
  };

  const sign = signMap[name];
  if (!sign) {
    return (
      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">
        ?
      </div>
    );
  }

  const renderShape = () => {
    switch (sign.shape) {
      case 'circle':
        return (
          <svg viewBox="0 0 100 100" width="85" height="85">
            <circle cx="50" cy="50" r="46" fill={sign.bg} stroke={sign.border} strokeWidth="6" />
            {sign.content}
          </svg>
        );
      case 'triangle-up':
        return (
          <svg viewBox="0 0 100 100" width="85" height="85">
            <polygon points="50,6 96,90 4,90" fill={sign.bg} stroke={sign.border} strokeWidth="6" />
            {sign.content}
          </svg>
        );
      case 'triangle-down':
        return (
          <svg viewBox="0 0 100 100" width="85" height="85">
            <polygon points="50,94 4,10 96,10" fill={sign.bg} stroke={sign.border} strokeWidth="6" />
            {sign.content}
          </svg>
        );
      case 'octagon':
        return (
          <svg viewBox="0 0 100 100" width="85" height="85">
            <polygon
              points="35,4 65,4 96,35 96,65 65,96 35,96 4,65 4,35"
              fill={sign.bg}
              stroke={sign.border}
              strokeWidth="4"
            />
            {sign.content}
          </svg>
        );
      default:
        return null;
    }
  };

  return <div className="drop-shadow-md">{renderShape()}</div>;
}

// ── Speed Disc ─────────────────────────────────────────
function SpeedDisc({ v, color }: { v: number; color: 'red' | 'blue' }) {
  const borderColor = color === 'red' ? '#ff4b4b' : '#1cb0f6';
  const shadowColor = color === 'red' ? '#ea2b2b' : '#1899d6';
  return (
    <div
      className="w-[85px] h-[85px] rounded-full flex flex-col items-center justify-center drop-shadow-md"
      style={{
        background: color === 'red' ? '#fff' : '#fff',
        border: `5px solid ${borderColor}`,
        boxShadow: `0 4px 0 ${shadowColor}`,
      }}
    >
      <span className="text-2xl font-black leading-none" style={{ color: '#333' }}>
        {v}
      </span>
      <span className="text-[9px] font-extrabold opacity-70 mt-0.5">km/h</span>
    </div>
  );
}

// ── Semaforo ──────────────────────────────────────────
function SemaforoSVG({ color }: { color: 'red' | 'green' | 'yellow' | 'yellow_blink' }) {
  const litR = color === 'red';
  const litY = color === 'yellow' || color === 'yellow_blink';
  const litG = color === 'green';
  return (
    <div
      className="rounded-2xl p-2.5 flex flex-col gap-1.5 w-12 items-center"
      style={{ background: '#2a2a2a', boxShadow: '0 4px 0 rgba(0,0,0,0.3)' }}
    >
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          background: litR ? '#ff4b4b' : '#4a1a1a',
          boxShadow: litR ? '0 0 12px #ff4b4b, inset 0 2px 4px rgba(0,0,0,0.4)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
        }}
      />
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          background: litY ? '#ffc800' : '#4a3a00',
          boxShadow: litY ? '0 0 12px #ffc800, inset 0 2px 4px rgba(0,0,0,0.4)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
          animation: color === 'yellow_blink' ? 'blink 1s infinite' : undefined,
        }}
      />
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          background: litG ? '#58cc02' : '#1a3a0a',
          boxShadow: litG ? '0 0 12px #58cc02, inset 0 2px 4px rgba(0,0,0,0.4)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
        }}
      />
    </div>
  );
}

// ── Road Marking ──────────────────────────────────────
function RoadMarkingSVG({ subtype }: { subtype: string }) {
  switch (subtype) {
    case 'continuous':
      return (
        <svg viewBox="0 0 200 60" width="200" height="60">
          <rect x="0" y="0" width="200" height="60" fill="#444" rx="4" />
          <rect x="0" y="28" width="200" height="4" fill="white" />
        </svg>
      );
    case 'dashed':
      return (
        <svg viewBox="0 0 200 60" width="200" height="60">
          <rect x="0" y="0" width="200" height="60" fill="#444" rx="4" />
          {[0, 30, 60, 90, 120, 150].map((x) => (
            <rect key={x} x={x} y="28" width="18" height="4" fill="white" />
          ))}
        </svg>
      );
    case 'crosswalk':
      return (
        <svg viewBox="0 0 200 80" width="200" height="80">
          <rect x="0" y="0" width="200" height="80" fill="#444" rx="4" />
          {[0, 28, 56, 84, 112, 140, 168].map((x) => (
            <rect key={x} x={x} y="5" width="20" height="70" fill="white" rx="1" />
          ))}
        </svg>
      );
    case 'arrows':
      return (
        <svg viewBox="0 0 200 80" width="200" height="80">
          <rect x="0" y="0" width="200" height="80" fill="#444" rx="4" />
          {/* Straight arrow */}
          <path d="M50 65 L50 20 L40 30 M50 20 L60 30" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Left arrow */}
          <path d="M100 65 L100 35 L80 35 M100 35 L90 25" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Right arrow */}
          <path d="M150 65 L150 35 L170 35 M150 35 L160 25" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

// ── Info Box ──────────────────────────────────────────
function InfoBox({ icon, txt }: { icon: string; txt: string }) {
  return (
    <div
      className="inline-flex flex-col items-center gap-2 min-w-[160px] p-4 rounded-2xl text-center"
      style={{
        background: '#f7f7f7',
        border: '2px solid #e5e5e5',
        boxShadow: '0 4px 0 #e5e5e5',
      }}
    >
      <span className="text-4xl drop-shadow-sm">{icon}</span>
      <span className="text-xs font-black tracking-wide uppercase whitespace-pre-line text-[#3c3c3c]">
        {txt}
      </span>
    </div>
  );
}

// ── Main Visual Renderer ──────────────────────────────
export function VisualRenderer({ visual, lang }: { visual: VisualData; lang: 'it' | 'es' }) {
  switch (visual.type) {
    case 'sign':
      return (
        <div className="flex justify-center items-center gap-3 flex-wrap">
          {visual.signs.map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <RoadSignSVG name={s.name} />
              <span className="text-[11px] text-[#afafaf] font-extrabold text-center max-w-[100px]">
                {lang === 'it' ? s.lit : s.les}
              </span>
            </div>
          ))}
        </div>
      );
    case 'speed':
      return <SpeedDisc v={visual.v} color={visual.color} />;
    case 'semaforo':
      return <SemaforoSVG color={visual.color} />;
    case 'road':
      return <RoadMarkingSVG subtype={visual.subtype} />;
    case 'info':
      return <InfoBox icon={visual.icon} txt={lang === 'it' ? visual.txt_it : visual.txt_es} />;
    default:
      return null;
  }
}
