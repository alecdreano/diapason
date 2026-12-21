import { useCallback, useEffect, useRef, useState } from 'react';
import { onStopAll, playChord, setBusy, stopAll } from '@/audio/engine';

/** Durée d'un accord dans la lecture d'une grille (ms) : deux temps à 80 BPM. */
export const GRID_STEP_MS = 1500;

/**
 * Lecture d'une grille d'accords, un accord après l'autre, avec l'indice de l'accord en cours (pour le surligner).
 * En boucle, la grille repart tant qu'on ne coupe pas. Un second appel à `toggle` coupe tout.
 */
export function useGridPlayer(chords: readonly (readonly number[])[], loop: boolean) {
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  const owner = useRef({});
  const live = useRef({ chords, loop });
  live.current = { chords, loop };

  const clear = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    setBusy(owner.current, false);
    setActive(null);
    setPlaying(false);
  }, []);

  useEffect(() => {
    const off = onStopAll(clear);
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
      setBusy(owner.current, false);
    };
  }, [clear]);

  const pass = useCallback(
    function run() {
      const { chords: list } = live.current;
      list.forEach((midis, i) => {
        playChord(midis, { delay: (i * GRID_STEP_MS) / 1000 });
        timers.current.push(window.setTimeout(() => setActive(i), i * GRID_STEP_MS));
      });
      timers.current.push(
        window.setTimeout(() => {
          if (live.current.loop) run();
          else clear();
        }, list.length * GRID_STEP_MS),
      );
    },
    [clear],
  );

  const toggle = useCallback(() => {
    if (playing) return stopAll();
    stopAll();
    setBusy(owner.current, true);
    setPlaying(true);
    pass();
  }, [playing, pass]);

  return { playing, active, toggle };
}
