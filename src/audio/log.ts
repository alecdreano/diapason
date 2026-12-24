import { loadJson, saveJson } from '@/app/storage';

/** Journal des incidents du son (les derniers seulement), gardé sur le téléphone pour la page `#/diagnostic`. Aucune donnée personnelle. */
export interface AudioEvent {
  at: number;
  event: string;
  detail: string;
}

const KEY = 'audio.log';
const MAX = 60;

export const audioLog = (): AudioEvent[] => {
  const v = loadJson<unknown>(KEY, []);
  return Array.isArray(v) ? (v as AudioEvent[]) : [];
};

export function logAudio(event: string, detail = ''): void {
  saveJson(KEY, [...audioLog(), { at: Date.now(), event, detail }].slice(-MAX));
}
