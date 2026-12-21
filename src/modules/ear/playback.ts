import { playNote, playSequence } from '@/audio/engine';
import type { PlayMode } from './earLogic';

/** Joue deux notes : l'une après l'autre (montant/descendant) ou en même temps. `first` est jouée en premier. */
export function playInterval(first: number, second: number, mode: PlayMode): void {
  if (mode === 'together') {
    playNote(first, { gain: 0.85 });
    playNote(second, { gain: 0.85 });
  } else {
    playSequence([first, second], 800);
  }
}

/** Écoute un exemple de morceau : sa phrase (domaine public) ou les deux notes de l'intervalle, à un tempo calme. */
export function playExample(notes: readonly { midi: number; beats: number }[], bpm = 84): void {
  const beat = 60 / bpm;
  let at = 0;
  for (const n of notes) {
    playNote(n.midi, { delay: at, gain: 0.9, cutMs: Math.max(250, n.beats * beat * 1000 * 0.95) });
    at += n.beats * beat;
  }
}
