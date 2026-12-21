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
