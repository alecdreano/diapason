import { loadJson, saveJson } from '@/app/storage';

/** Sons (guitares et pianos) : des notes enregistrées (dossier `public/sounds/<id>/`, une par demi-ton). Le choix est mémorisé et vaut pour tous les modules. */
export type Voice = 'steel' | 'nylon' | 'clean' | 'jazz' | 'concert' | 'salon';

export const VOICES: readonly { id: Voice; name: string; hint: string }[] = [
  { id: 'steel', name: 'Feu de camp', hint: 'Folk' },
  { id: 'nylon', name: 'Sérénade', hint: 'Classique' },
  { id: 'clean', name: 'Cristal', hint: 'Électrique' },
  { id: 'jazz', name: 'Velours', hint: 'Jazz' },
  { id: 'concert', name: 'Grand concert', hint: 'Piano' },
  { id: 'salon', name: 'Salon', hint: 'Piano' },
];

export const DEFAULT_VOICE: Voice = 'steel';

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
