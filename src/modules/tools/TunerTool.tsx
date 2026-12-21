import { loadJson } from '@/app/storage';
import { IN_TUNE_CENTS } from '@/audio/pitch';
import { CUSTOM_TUNING_ID, DEFAULT_CUSTOM_MIDI, TUNER_PRESETS, type StringNumber, type Tuning, customTuning } from '@/theory';
import { type MicStatus } from './useMicrophonePitch';

export const MIC_MESSAGES: Partial<Record<MicStatus, string>> = {
  denied: 'Le micro est refusé. Autorise-le dans les réglages du navigateur (icône de cadenas, près de l’adresse), puis réessaie.',
  unavailable: 'Aucun micro disponible sur cet appareil ou ce navigateur.',
  error: 'Impossible de démarrer le micro. Réessaie, ou utilise les notes de référence.',
};

export const TUNER_KEY = 'tools.tuner';
export const GAUGE_RANGE = 50; // cents affichés de chaque côté
const MAX_ANGLE = 62; // degrés de rotation de l'aiguille pour ±50 cents

export interface Saved {
  tuning: string;
  custom: number[];
  flat: boolean;
}

export function loadTunerSaved(): Saved {
  const s = loadJson<Partial<Saved>>(TUNER_KEY, {});
  const custom =
    Array.isArray(s.custom) && s.custom.length === 6 && s.custom.every((n) => Number.isFinite(n)) ? s.custom : [...DEFAULT_CUSTOM_MIDI];
  const ids = [...TUNER_PRESETS.map((t) => t.id), CUSTOM_TUNING_ID];
  return { tuning: ids.includes(s.tuning ?? '') ? s.tuning! : 'standard', custom, flat: s.flat === true };
}

/** Une corde vue de face : elle vibre quand on l'écoute ou qu'on la joue. */
export function VibratingString({ s, active }: { s: StringNumber; active: boolean }) {
  const thickness = 1 + (6 - s) * 0.45;
  return (
    <svg className={'vstring' + (active ? ' vibrating' : '')} viewBox="0 0 24 120" aria-hidden="true" preserveAspectRatio="none">
      <path d="M12 0 L12 120" strokeWidth={thickness} />
    </svg>
  );
}

export function Dial({ cents, active, inTune }: { cents: number; active: boolean; inTune: boolean }) {
  const cx = 160;
  const cy = 150;
  const r = 124;
  const pt = (deg: number, radius: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number, radius: number) => {
    const [x1, y1] = pt(from, radius);
    const [x2, y2] = pt(to, radius);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const zone = (IN_TUNE_CENTS / GAUGE_RANGE) * MAX_ANGLE;
  const ticks = [-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50];
  const angle = (cents / GAUGE_RANGE) * MAX_ANGLE;
  return (
    <svg className={'dial' + (inTune ? ' in-tune' : '') + (active ? ' live' : '')} viewBox="0 0 320 176" aria-hidden="true">
      <path className="dial-track" d={arc(-MAX_ANGLE, MAX_ANGLE, r)} />
      <path className="dial-zone" d={arc(-zone, zone, r)} />
      {inTune && <circle className="dial-halo" cx={cx} cy={cy} r="14" />}
      {ticks.map((c) => {
        const a = (c / GAUGE_RANGE) * MAX_ANGLE;
        const major = c % 50 === 0 || c === 0;
        const [x1, y1] = pt(a, r - (major ? 16 : 9));
        const [x2, y2] = pt(a, r + 2);
        return <line key={c} className={'dial-tick' + (major ? ' major' : '')} x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      {[-50, 0, 50].map((c) => {
        const [x, y] = pt((c / GAUGE_RANGE) * MAX_ANGLE, r + 16);
        return (
          <text key={c} className="dial-label" x={x} y={y} textAnchor="middle">
            {c > 0 ? `+${c}` : c === 0 ? '0' : `−${-c}`}
          </text>
        );
      })}
      <g className="dial-needle" style={{ transform: `rotate(${active ? angle : 0}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
        <line x1={cx} y1={cy} x2={cx} y2={cy - r + 8} />
        <circle cx={cx} cy={cy} r="7" />
      </g>
    </svg>
  );
}

/** Accordage choisi dans l'accordeur (préréglage ou personnalisé), partagé avec la page d'accueil. */
export function tuningFromSaved(saved: Saved): Tuning {
  return saved.tuning === CUSTOM_TUNING_ID
    ? customTuning(saved.custom, saved.flat)
    : (TUNER_PRESETS.find((t) => t.id === saved.tuning) ?? TUNER_PRESETS[0]!);
}
