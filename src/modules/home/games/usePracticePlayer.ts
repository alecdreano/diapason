import { useEffect, useRef, useState } from 'react';
import { clampBpm, type Tick } from '@/audio/beatClock';
import { loadVoice, scheduleClick, stopAll } from '@/audio/engine';
import { getVoice } from '@/audio/voice';
import { isKitReady, loadKit, playHitOnMaster } from '@/audio/kit';
import { Metronome } from '@/audio/metronome';
import { drumHits, guitarVoice } from './practiceLogic';

export type Backing = 'click' | 'drums';
/** `listen` : l'app joue le motif ; `play` : une mesure de décompte puis l'accompagnement seul, à l'utilisateur de jouer. */
export type PlayMode = 'listen' | 'play';

interface Options {
  bpm: number;
  beats: number;
  perBeat: number;
  backing: Backing;
  /** En mode `listen`, joue la case `step` de la mesure `bar` (0 = première) avec ce délai en secondes. */
  play: (step: number, bar: number, delay: number) => void;
}

/** Lecteur en boucle calé sur l'horloge audio. `now.bar` vaut -1 pendant le décompte. */
export function usePracticePlayer(o: Options) {
  const [mode, setMode] = useState<PlayMode | null>(null);
  const [now, setNow] = useState<{ step: number; bar: number } | null>(null);
  const live = useRef(o);
  live.current = o;
  const session = useRef({ mode: null as PlayMode | null, bar: 0 });
  const metro = useRef<Metronome | null>(null);
  // Volume nul : le métronome sert d'horloge, les clics (sur les temps seulement) et la batterie sont programmés ici.
  const config = { bpm: clampBpm(o.bpm), beatsPerBar: o.beats, subdivision: o.perBeat, accent: false, volume: 0 };

  useEffect(() => {
    void loadKit();
    void loadVoice(guitarVoice(getVoice())); // prêt avant le premier « Écouter »
    const bars = new WeakMap<Tick, number>();
    const m = new Metronome(
      (t) => setNow({ step: t.beat * live.current.perBeat + t.sub, bar: bars.get(t) ?? 0 }),
      (t, audioNow) => {
        const { perBeat, beats, backing, play } = live.current;
        const step = t.beat * perBeat + t.sub;
        if (step === 0) session.current.bar += 1;
        const bar = session.current.bar;
        bars.set(t, bar);
        const countIn = bar < 0;
        // Batterie pas encore chargée (ou hors ligne) : le clic la remplace, pour ne jamais rester muet.
        if (backing === 'drums' && isKitReady()) {
          const hits = countIn ? (t.sub === 0 ? [{ hit: 'hat' as const, vel: 0.8 }] : []) : drumHits(step, beats, perBeat);
          for (const h of hits) playHitOnMaster(h.hit, h.vel, t.time);
        } else if (t.sub === 0) {
          scheduleClick(t.time, t.beat === 0 ? 'accent' : 'beat', 0.45, true);
        }
        if (!countIn && session.current.mode === 'listen') play(step, bar, Math.max(0, t.time - audioNow));
      },
    );
    m.onHalt = () => {
      session.current.mode = null;
      setMode(null);
      setNow(null);
    };
    metro.current = m;
    return () => {
      m.stop();
      if (session.current.mode) stopAll(); // fenêtre fermée en pleine lecture : rien ne doit sonner après
    };
  }, []);

  useEffect(() => {
    if (session.current.mode) metro.current?.update(config);
  });

  const stop = () => {
    if (!session.current.mode) return;
    session.current.mode = null;
    metro.current?.stop();
    stopAll();
    setMode(null);
    setNow(null);
  };
  /** Lance un mode ; un second appui sur le même bouton coupe. */
  const toggle = (next: PlayMode) => {
    const again = session.current.mode === next;
    stop();
    if (again) return;
    void loadKit(); // sans effet si déjà chargée ; réessaie après un échec
    session.current = { mode: next, bar: next === 'play' ? -2 : -1 }; // le premier temps ajoute 1
    metro.current?.start(config);
    setMode(next);
  };
  // Nouveau motif : la lecture en cours repart dans le même mode, une fois le motif en place (donc au rendu suivant).
  const pending = useRef<PlayMode | null>(null);
  useEffect(() => {
    const next = pending.current;
    pending.current = null;
    if (next) toggle(next);
  });
  /** À appeler juste avant de changer de motif : arrêté, on le reste. */
  const carryOver = () => {
    pending.current = session.current.mode;
    stop();
  };
  return { mode, now, toggle, stop, carryOver };
}
