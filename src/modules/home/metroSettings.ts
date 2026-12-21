import { clampBpm } from '@/audio/beatClock';
import { CLICK_TIMBRES, type ClickTimbre } from '@/audio/engine';
import type { MetronomeConfig } from '@/audio/metronome';
import {
  type AccentLevel,
  type BeatUnit,
  type Trainer,
  type TimeSignature,
  clampBeats,
  clampTrainer,
  fitAccents,
} from '@/audio/signatures';

/** Même clé que l'ancienne page Outils : le réglage suit d'un endroit à l'autre. */
export const METRO_KEY = 'tools.metronome';

/** Tous les réglages du métronome de l'accueil (le moteur audio n'en lit qu'une partie). */
export interface MetroSettings extends MetronomeConfig {
  /** Valeur du temps : 4 = noire, 8 = croche. Le tempo compte cette note. */
  unit: BeatUnit;
  accents: AccentLevel[];
  timbre: ClickTimbre;
  trainer: Trainer;
}

export const signatureOf = (s: Pick<MetroSettings, 'beatsPerBar' | 'unit'>): TimeSignature => ({ beats: s.beatsPerBar, unit: s.unit });

/** Réglages valides à partir de n'importe quoi (stockage ancien, partiel ou corrompu). */
export function normalizeSettings(raw: Partial<MetroSettings> | null | undefined): MetroSettings {
  const r = raw ?? {};
  const beatsPerBar = clampBeats(r.beatsPerBar ?? 4);
  const unit: BeatUnit = r.unit === 8 ? 8 : 4;
  return {
    bpm: clampBpm(typeof r.bpm === 'number' ? r.bpm : 100),
    beatsPerBar,
    unit,
    subdivision: [1, 2, 3, 4].includes(r.subdivision ?? 0) ? r.subdivision! : 1,
    accent: true,
    accents: fitAccents(r.accents, { beats: beatsPerBar, unit }),
    timbre: CLICK_TIMBRES.includes(r.timbre as ClickTimbre) ? (r.timbre as ClickTimbre) : 'classic',
    volume: typeof r.volume === 'number' && Number.isFinite(r.volume) ? Math.min(1, Math.max(0.1, r.volume)) : 0.8,
    trainer: clampTrainer(r.trainer),
  };
}
