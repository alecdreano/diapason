import { type JazzSlot, type PianoVoicing, createJazzStream, jazzChordNotes, pianoVoicing } from '@/theory/jazz';
import { pitchClass } from '@/theory/notes';
import { getAudioContext, loadVoice, onStopAll, playNote, setBusy, stopAll } from './engine';

/**
 * Alex's mode : un piano calme joue seul sur une grille de jazz infinie.
 * Rien n'est réglable : tempo, tonalités et accords sont tirés au hasard (`theory/jazz.ts`), le piano est enregistré
 * (son « Salon », indépendant du son choisi dans les Réglages), avec un peu de réverbération.
 * Comme le métronome, on programme les notes un peu à l'avance sur l'horloge audio (toutes les 50 ms, 0,6 s d'avance).
 */
export const ALEX_VOICE = 'salon' as const;

export interface AlexPlayer {
  /** Charge le piano puis lance la lecture. Renvoie faux si le piano n'a pas pu être chargé (hors-ligne). */
  start(): Promise<boolean>;
  stop(): void;
  /** Rythme des changements d'accord, de 0 (lent) à 1 (rapide) ; s'applique dès l'accord suivant. */
  setPace(pace: number): void;
  readonly running: boolean;
}

const LOOKAHEAD = 0.6;
const TICK_MS = 50;

/** Réponse impulsionnelle d'une salle douce : du bruit qui s'éteint, différent à gauche et à droite. */
function roomImpulse(ctx: AudioContext, seconds = 2.8): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const decay = Math.pow(1 - i / len, 2.8);
      lp += (Math.random() * 2 - 1 - lp) * 0.5; // adoucit les aigus : réverbération chaude
      d[i] = lp * decay;
    }
  }
  return buf;
}

/** Durée d'un temps selon la jauge : un accord (4 temps) dure de 8 s (lent) à 2 s (rapide), de façon progressive. */
export const beatSeconds = (pace: number): number => 2 * Math.pow(0.25, Math.min(1, Math.max(0, pace)));

export function createAlexPlayer(opts: {
  /** Appelé au début de chaque accord : l'accord en cours, le suivant, et sa durée en secondes. */
  onChord: (current: JazzSlot, next: JazzSlot, seconds: number) => void;
  onStop: () => void;
  rng?: () => number;
}): AlexPlayer {
  const rng = opts.rng ?? Math.random;
  const owner = {};
  let running = false;
  let starting = false;
  let timer: number | undefined;
  let bus: GainNode | null = null;
  let graph: AudioNode[] = [];
  let graphCtx: AudioContext | null = null;
  let off: (() => void) | null = null;
  const uiTimers = new Set<number>();

  const stream = createJazzStream(rng);
  let queue: JazzSlot[] = [];
  let prev: PianoVoicing | undefined;
  let nextTime = 0;
  let beat = beatSeconds(0.4);
  let pace = 0.4;
  let melody = 79;

  function note(midi: number, at: number, gain: number): void {
    const ctx = getAudioContext();
    playNote(midi, { voice: ALEX_VOICE, out: bus ?? undefined, delay: Math.max(0, at - ctx.currentTime), gain });
  }

  /** Programme les notes d'un accord qui commence à `t` (temps de l'horloge audio). */
  function play(slot: JazzSlot, t: number): void {
    const v = pianoVoicing(slot.chord, prev);
    prev = v;
    const dur = slot.beats * beat;
    // main gauche : la fondamentale, parfois doublée de la quinte
    note(v.bass[0]!, t, 0.42);
    if (rng() < 0.45 && v.bass[0]! + 7 < 52) note(v.bass[0]! + 7, t + 0.02, 0.22);
    // main droite : l'accord déroulé doucement, du grave à l'aigu
    const roll = (at: number, gain: number, notes: readonly number[]): void => {
      notes.forEach((m, i) => note(m, at + i * (0.04 + rng() * 0.025), gain * (i === notes.length - 1 ? 1.15 : 1)));
    };
    roll(t + 0.03, 0.27, v.hand);
    // un souffle plus tard : on reprend l'accord plus doucement (comme un pianiste qui respire)
    if (slot.beats >= 4 && rng() < 0.6) roll(t + beat * (rng() < 0.5 ? 2 : 2.5), 0.15, v.hand.slice(-3));
    if (slot.beats >= 8) roll(t + beat * 4, 0.2, v.hand);
    // quelques notes de mélodie, éparses, dans les notes de l'accord (et ses couleurs)
    const pcs = jazzChordNotes(slot.chord).map(pitchClass);
    const count = rng() < 0.25 ? 0 : rng() < 0.6 ? 1 : 2;
    const spots = [0.5, 1, 1.5, 2.5, 3, 3.5, 4.5, 5.5, 6.5].filter((b) => b < slot.beats - 0.25);
    for (let k = 0; k < count && spots.length > 0; k++) {
      const at = spots.splice(Math.floor(rng() * spots.length), 1)[0]!;
      const cands: number[] = [];
      for (let m = 69; m <= 87; m++) if (pcs.includes(((m % 12) + 12) % 12)) cands.push(m);
      cands.sort((a, b) => Math.abs(a - melody) - Math.abs(b - melody));
      const m = cands[Math.min(cands.length - 1, Math.floor(rng() * 3))]!;
      melody = m;
      note(m, t + at * beat + (rng() - 0.5) * 0.04, 0.17 + rng() * 0.06);
    }
    void dur;
  }

  /** Branche le piano et sa réverbération sur `ctx` (au démarrage, et après un remplacement du contexte audio). */
  function connect(ctx: AudioContext): void {
    bus = ctx.createGain();
    bus.gain.value = 0.9;
    const dry = ctx.createGain();
    dry.gain.value = 0.8;
    const room = ctx.createConvolver();
    room.buffer = roomImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    bus.connect(dry).connect(ctx.destination);
    bus.connect(room).connect(wet).connect(ctx.destination);
    graph = [bus, dry, room, wet];
    graphCtx = ctx;
    nextTime = ctx.currentTime + 0.15;
  }

  function tick(): void {
    const ctx = getAudioContext();
    if (ctx !== graphCtx) {
      uiTimers.forEach((id) => window.clearTimeout(id));
      uiTimers.clear();
      connect(ctx);
    }
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05; // onglet endormi : on ne rattrape pas
      while (queue.length < 3) queue.push(stream.next());
      beat = beatSeconds(pace);
      const slot = queue.shift()!;
      const next = queue[0]!;
      const t = nextTime;
      play(slot, t);
      const secs = slot.beats * beat;
      const id = window.setTimeout(
        () => {
          uiTimers.delete(id);
          if (running) opts.onChord(slot, next, secs);
        },
        Math.max(0, (t - ctx.currentTime) * 1000),
      );
      uiTimers.add(id);
      nextTime += secs;
    }
  }

  function halt(fromStopAll: boolean): void {
    if (!running && !starting) return;
    running = false;
    starting = false;
    window.clearInterval(timer);
    uiTimers.forEach((id) => window.clearTimeout(id));
    uiTimers.clear();
    off?.();
    off = null;
    const b = bus;
    const nodes = graph;
    bus = null;
    graph = [];
    graphCtx = null;
    if (!fromStopAll) stopAll(); // coupe aussi les notes déjà programmées
    if (b) {
      const ctx = getAudioContext();
      try {
        b.gain.cancelScheduledValues(ctx.currentTime);
        b.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
      } catch {
        /* contexte mort */
      }
      window.setTimeout(() => nodes.forEach((n) => n.disconnect()), 400);
    }
    setBusy(owner, false);
    opts.onStop();
  }

  return {
    async start() {
      if (running || starting) return true;
      starting = true;
      setBusy(owner, true);
      off = onStopAll(() => halt(true));
      getAudioContext(); // créé / réveillé dans le geste, avant l'attente du piano (iPhone l'exige)
      const ok = await loadVoice(ALEX_VOICE);
      if (!starting) return ok; // coupé pendant le chargement
      if (!ok) {
        halt(false);
        return false;
      }
      beat = beatSeconds(pace);
      queue = [];
      prev = undefined;
      starting = false;
      running = true;
      connect(getAudioContext());
      tick();
      timer = window.setInterval(tick, TICK_MS);
      return true;
    },
    stop: () => halt(false),
    setPace(v) {
      pace = Math.min(1, Math.max(0, v));
    },
    get running() {
      return running;
    },
  };
}
