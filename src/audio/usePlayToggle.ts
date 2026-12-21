import { useCallback, useEffect, useRef, useState } from 'react';
import { onStopAll, remainingMs, stopAll } from './engine';

/**
 * Bouton « écouter » à bascule : un clic lance l'extrait, un second clic le coupe aussitôt (pas de pause :
 * relancer repart de zéro). `play(fn)` lance `fn` (qui programme les sons) ; l'état `playing` retombe tout seul
 * à la fin du son, ou dès qu'une coupure générale a lieu (un autre extrait démarre, bouton stop).
 */
export function usePlayToggle(): { playing: boolean; play: (start: () => void) => void; stop: () => void } {
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const playingRef = useRef(false);
  const set = useCallback((v: boolean) => {
    playingRef.current = v;
    setPlaying(v);
  }, []);
  useEffect(
    () =>
      onStopAll(() => {
        window.clearTimeout(timer.current);
        set(false);
      }),
    [set],
  );
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const play = useCallback(
    (start: () => void) => {
      const wasPlaying = playingRef.current;
      stopAll();
      if (wasPlaying) return;
      start();
      set(true);
      timer.current = window.setTimeout(() => set(false), remainingMs() + 150);
    },
    [set],
  );
  return { playing, play, stop: stopAll };
}
