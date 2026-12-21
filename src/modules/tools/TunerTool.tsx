import { loadJson } from '@/app/storage';
import {
  type StringCount,
  type TunerTuning,
  buildTuning,
  clampShift,
  clampTunerMidi,
  defaultCustomMidi,
  findTunerPreset,
  transposeMidi,
} from '@/theory';
import { type MicStatus } from './useMicrophonePitch';

/** Clés de dictionnaire (zone `home`) des messages d'erreur du micro. */
export const MIC_MESSAGES: Partial<Record<MicStatus, string>> = {
  denied: 'home.mic-denied',
  unavailable: 'home.mic-unavailable',
  error: 'home.mic-error',
};

export const TUNER_KEY = 'tools.tuner';
export const CUSTOM_ID = 'custom';

export interface Saved {
  /** Id d'un préréglage, ou `custom`. */
  tuning: string;
  /** Transposition en demi-tons (préréglages seulement). */
  shift: number;
  /** Hauteurs MIDI de l'accordage libre (6 ou 7 cordes, du grave à l'aigu). */
  custom: number[];
  /** Bémols plutôt que dièses. */
  flat: boolean;
}

/** Anciens préréglages « plus bas » : devenus un préréglage + une transposition. */
const LEGACY: Record<string, { tuning: string; shift: number }> = {
  halfDown: { tuning: 'standard', shift: -1 },
  dStandard: { tuning: 'standard', shift: -2 },
  dropC: { tuning: 'dropD', shift: -2 },
};

export function loadTunerSaved(): Saved {
  const s = loadJson<Partial<Saved>>(TUNER_KEY, {});
  const custom =
    Array.isArray(s.custom) && (s.custom.length === 6 || s.custom.length === 7) && s.custom.every((n) => Number.isFinite(n))
      ? s.custom.map(clampTunerMidi)
      : defaultCustomMidi(6);
  const legacy = LEGACY[s.tuning ?? ''];
  const tuning = legacy ? legacy.tuning : s.tuning === CUSTOM_ID || findTunerPreset(s.tuning ?? '') ? s.tuning! : 'standard';
  const base = findTunerPreset(tuning);
  const wanted = (legacy?.shift ?? 0) + (typeof s.shift === 'number' ? s.shift : 0);
  return { tuning, shift: base ? clampShift(base.midi, wanted) : 0, custom, flat: s.flat === true };
}

export interface ResolvedTuning extends TunerTuning {
  readonly count: StringCount;
  readonly isCustom: boolean;
  /** Id du préréglage de départ (`custom` pour un accordage libre). */
  readonly id: string;
  readonly shift: number;
}

/** Accordage choisi dans l'accordeur : préréglage transposé, ou accordage libre. */
export function resolveTuning(saved: Saved): ResolvedTuning {
  const preset = findTunerPreset(saved.tuning);
  if (!preset) {
    const midi = saved.custom;
    return { ...buildTuning(midi, saved.flat), count: midi.length === 7 ? 7 : 6, isCustom: true, id: CUSTOM_ID, shift: 0 };
  }
  const shift = clampShift(preset.midi, saved.shift);
  // Une transposition vers le grave s'écrit naturellement en bémols (Mi♭ standard), vers l'aigu en dièses.
  const midi = transposeMidi(preset.midi, shift);
  return {
    ...buildTuning(midi, saved.flat || shift < 0),
    count: preset.midi.length === 7 ? 7 : 6,
    isCustom: false,
    id: preset.id,
    shift,
  };
}

/** Une corde vue de face : elle vibre quand on l'écoute ou qu'on la joue. */
export function VibratingString({ index, count, active }: { index: number; count: number; active: boolean }) {
  // Les cordes graves sont plus épaisses : `index` 0 = la plus grave.
  const thickness = 1 + ((count - 1 - index) / (count - 1)) * 2.25;
  return (
    <svg className={'vstring' + (active ? ' vibrating' : '')} viewBox="0 0 24 120" aria-hidden="true" preserveAspectRatio="none">
      <path d="M12 0 L12 120" strokeWidth={thickness} />
    </svg>
  );
}
