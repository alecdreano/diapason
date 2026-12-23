import { loadJson, saveJson } from '@/app/storage';

/** Sons (guitares et piano) : des notes enregistrées (dossier `public/sounds/<id>/`, une par demi-ton). Le choix est mémorisé et vaut pour tous les modules. */
export type Voice = 'steel' | 'nylon' | 'jazz' | 'concert' | 'salon' | 'upright' | 'ebass';

export const VOICES: readonly { id: Voice; name: string; hint: string }[] = [
  { id: 'steel', name: 'Feu de camp', hint: 'Folk' },
  { id: 'nylon', name: 'Sérénade', hint: 'Classique' },
  { id: 'jazz', name: 'Velours', hint: 'Jazz' },
  { id: 'concert', name: 'Piano', hint: 'Piano' },
];

/** Sons réservés (Alex's mode, basses du backing track) : absent du choix des Réglages. */
export const HIDDEN_VOICES: readonly Voice[] = ['salon', 'upright', 'ebass'];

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
