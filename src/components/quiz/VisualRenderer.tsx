'use client';

// Visual data type for quiz visual elements (previously in questions.ts)
export type VisualData =
  | { type: 'sign'; signs: { name: string; lit: string; les: string }[] }
  | { type: 'speed'; v: number; color: 'red' | 'blue' }
  | { type: 'semaforo'; color: 'red' | 'green' | 'yellow' | 'yellow_blink' }
  | { type: 'road'; subtype: string }
  | { type: 'info'; icon: string; txt_it: string; txt_es: string };

// ── Road Sign Image (uses real official sign images from the dictionary) ──
// Maps the internal quiz sign names to the actual image files from the PDF manual
const SIGN_IMAGE_MAP: Record<string, string> = {
  stop: 'sign_p014_02_precedenza.jpeg',
  dare_precedenza: 'sign_p014_00_precedenza.jpeg',
  obbligo_dx: 'sign_p026_02_obbligo.jpeg',
  ciclabile: 'sign_p029_02_obbligo.jpeg',
  obbligo_doppio: 'sign_p027_02_obbligo.jpeg',
  autostrada: 'sign_p035_02_indicazione.jpeg',
  divieto_accesso: 'sign_p018_00_divieto.jpeg',
  divieto_moto: 'sign_p020_04_divieto.jpeg',
  divieto_camion: 'sign_p021_00_divieto.jpeg',
  pericolo_generico: 'sign_p012_05_pericolo.jpeg',
  curva_dx: 'sign_p007_02_pericolo.jpeg',
  bambini: 'sign_p010_05_pericolo.jpeg',
  discesa: 'sign_p009_04_pericolo.jpeg',
  divieto_sorpasso: 'sign_p018_03_divieto.jpeg',
  triangolo_emergenza: 'sign_p050_02_pannello_integrativo.jpeg',
};

function RoadSignImage({ name }: { name: string }) {
  const imageFile = SIGN_IMAGE_MAP[name];
  if (!imageFile) {
    return (
      <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">
        ?
      </div>
    );
  }
  return (
    <div className="drop-shadow-md">
      <img
        src={`/signs/${imageFile}`}
        alt={name}
        className="w-[85px] h-[85px] object-contain"
      />
    </div>
  );
}

// ── Speed Disc ─────────────────────────────────────────
function SpeedDisc({ v, color }: { v: number; color: 'red' | 'blue' }) {
  const borderColor = color === 'red' ? '#ff4b4b' : '#1cb0f6';
  const shadowColor = color === 'red' ? '#ea2b2b' : '#1899d6';
  return (
    <div
      className="w-[85px] h-[85px] rounded-full flex flex-col items-center justify-center drop-shadow-md"
      style={{
        backgroundColor: color === 'red' ? '#fff' : '#fff',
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
      style={{ backgroundColor: '#2a2a2a', boxShadow: '0 4px 0 rgba(0,0,0,0.3)' }}
    >
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          backgroundColor: litR ? '#ff4b4b' : '#4a1a1a',
          boxShadow: litR ? '0 0 12px #ff4b4b, inset 0 2px 4px rgba(0,0,0,0.4)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
        }}
      />
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          backgroundColor: litY ? '#ffc800' : '#4a3a00',
          boxShadow: litY ? '0 0 12px #ffc800, inset 0 2px 4px rgba(0,0,0,0.4)' : 'inset 0 2px 4px rgba(0,0,0,0.4)',
          animation: color === 'yellow_blink' ? 'blink 1s infinite' : undefined,
        }}
      />
      <div
        className="w-[30px] h-[30px] rounded-full"
        style={{
          backgroundColor: litG ? '#58cc02' : '#1a3a0a',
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
        backgroundColor: '#f7f7f7',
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
            <div key={`${s.name}_${i}`} className="flex flex-col items-center gap-1.5">
              <RoadSignImage name={s.name} />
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
