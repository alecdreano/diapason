import { loadJson, saveJson } from '@/app/storage';

/** Sons (guitares et piano) : des notes enregistrées (dossier `public/sounds/<id>/`, une par demi-ton). Le choix est mémorisé et vaut pour tous les modules. */
export type Voice =
  'steel' | 'nylon' | 'jazz' | 'concert' | 'salon' | 'upright' | 'ebass' | 'bassround' | 'bassmute' | 'rhodes' | 'wurli' | 'pianet';

export const VOICES: readonly { id: Voice; name: string; hint: string }[] = [
  { id: 'steel', name: 'Feu de camp', hint: 'Folk' },
  { id: 'nylon', name: 'Sérénade', hint: 'Classique' },
  { id: 'jazz', name: 'Velours', hint: 'Jazz' },
  { id: 'concert', name: 'Piano', hint: 'Piano' },
];

/** Sons réservés (Alex's mode, basses et claviers du backing track) : absents du choix des Réglages. */
export const HIDDEN_VOICES: readonly Voice[] = ['salon', 'upright', 'ebass', 'bassround', 'bassmute', 'rhodes', 'wurli', 'pianet'];

/**
 * Notes enregistrées de chaque son : un fichier `public/sounds/<id>/<midi>.mp3` tous les `step` demi-tons de `lo` à `hi`
 * (une note absente est jouée depuis la plus proche, décalée d'au plus `step / 2` demi-ton). Guitares et pianos : Mi2 à Mi6, chaque demi-ton.
 */
export interface SampleRange {
  lo: number;
  hi: number;
  step: number;
}
export const SAMPLE_RANGES: Record<Voice, SampleRange> = {
  steel: { lo: 40, hi: 88, step: 1 },
  nylon: { lo: 40, hi: 88, step: 1 },
  jazz: { lo: 40, hi: 88, step: 1 },
  concert: { lo: 40, hi: 88, step: 1 },
  salon: { lo: 40, hi: 88, step: 1 },
  upright: { lo: 28, hi: 52, step: 1 },
  ebass: { lo: 28, hi: 52, step: 1 },
  bassround: { lo: 32, hi: 56, step: 1 },
  bassmute: { lo: 32, hi: 56, step: 1 },
  rhodes: { lo: 48, hi: 78, step: 2 },
  wurli: { lo: 48, hi: 78, step: 2 },
  pianet: { lo: 48, hi: 78, step: 2 },
};
/** Numéros MIDI des fichiers d'un son. */
export const sampleNotes = (v: Voice): number[] => {
  const r = SAMPLE_RANGES[v];
  return Array.from({ length: Math.floor((r.hi - r.lo) / r.step) + 1 }, (_, i) => r.lo + i * r.step);
};

export const DEFAULT_VOICE: Voice = 'concert';

/** Reconnaît un identifiant valide ; les anciens réglages (synthèse) retombent sur le son par défaut. */
export function parseVoice(v: unknown): Voice {
  return VOICES.find((x) => x.id === v)?.id ?? DEFAULT_VOICE;
}

let current: Voice = parseVoice(loadJson<unknown>('voice', DEFAULT_VOICE));
const listeners = new Set<() => void>();

export const getVoice = (): Voice => current;

export function setVoice(v: Voice): void {
  if (v === current) return;
  current = v;
  saveJson('voice', v);
  listeners.forEach((f) => f());
}

export function onVoiceChange(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
