import { useEffect, useRef, useState } from 'react';
import { clampBpm } from '@/audio/beatClock';
import { stopAll } from '@/audio/engine';
import { Metronome } from '@/audio/metronome';

interface Options {
  bpm: number;
  beats: number;
  perBeat: number;
  /** Clic audible ? */
  click: boolean;
  /** Joue la case `step` de la mesure `bar` (1, 2…) avec ce `delay` (secondes) à partir de maintenant. */
  play: (step: number, bar: number, delay: number) => void;
}

/**
 * Lecteur de motif en boucle, calé sur l'horloge audio : un clic sur « lancer », un second coupe.
 * Tempo, clic et motif peuvent changer pendant la lecture sans la couper. Partagé par strumming et arpèges.
 */
export function usePatternPlayer(o: Options) {
  const [running, setRunning] = useState(false);
  const [now, setNow] = useState<{ step: number; bar: number } | null>(null);
  const live = useRef({ play: o.play, perBeat: o.perBeat, bar: 0 });
  live.current.play = o.play;
  live.current.perBeat = o.perBeat;
  const metro = useRef<Metronome | null>(null);
  const runningRef = useRef(false);
  runningRef.current = running;
  const config = { bpm: clampBpm(o.bpm), beatsPerBar: o.beats, subdivision: o.perBeat, accent: true, volume: o.click ? 0.45 : 0 };

  useEffect(() => {
    const m = new Metronome(
      (t) => setNow({ step: t.beat * live.current.perBeat + t.sub, bar: live.current.bar }),
      (t, audioNow) => {
        const step = t.beat * live.current.perBeat + t.sub;
        if (step === 0) live.current.bar += 1;
        live.current.play(step, live.current.bar, Math.max(0, t.time - audioNow));
      },
    );
    m.onHalt = () => {
      setRunning(false);
      setNow(null);
    };
    metro.current = m;
    return () => m.stop();
  }, []);

  useEffect(() => {
    if (runningRef.current) metro.current?.update(config);
  });

  const toggle = () => {
    if (runningRef.current) {
      metro.current?.stop();
      stopAll();
      setRunning(false);
      setNow(null);
      return;
    }
    live.current.bar = 0;
    metro.current?.start(config);
    setRunning(true);
  };
  return { running, now, toggle };
}
