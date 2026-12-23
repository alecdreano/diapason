import { track } from './engine';

/**
 * Deux instruments synthétisés (Web Audio) pour le backing track : un orgue (additif, façon tirettes) et une nappe de cordes
 * (scies désaccordées filtrées). Chaque oscillateur passe par `track` : « tout couper » les arrête.
 */
const mtof = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** Oscillateurs en cours (ou programmés) : le lecteur les arrête quand on l'arrête, sans attendre la fin des accords tenus. */
export const liveOscillators = new Set<OscillatorNode>();

function start(osc: OscillatorNode, t0: number, t1: number): void {
  osc.start(t0);
  osc.stop(t1);
  track(osc, t1);
  liveOscillators.add(osc);
  osc.addEventListener('ended', () => liveOscillators.delete(osc));
}

/** Arrête tout de suite les oscillateurs encore programmés. */
export function stopSynth(): void {
  for (const o of liveOscillators) {
    try {
      o.stop();
    } catch {
      /* déjà arrêté */
    }
  }
  liveOscillators.clear();
}

/** Courbe de saturation douce (tanh) pour l'orgue « rock ». */
function driveCurve(amount: number): Float32Array<ArrayBuffer> {
  const n = 1024;
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(x * amount) / Math.tanh(amount);
  }
  return c;
}

/** Tirettes : 16', 8', 4' et 2⅔' (rapports de fréquence et poids relatifs). */
const DRAWBARS: readonly [number, number][] = [
  [0.5, 0.45],
  [1, 1],
  [2, 0.7],
  [3, 0.3],
];
const DRAWBARS_SUM = DRAWBARS.reduce((a, [, w]) => a + w, 0);

/**
 * Un accord d'orgue : début `t` (horloge du contexte), durée `dur` s. Attaque franche (8 ms) et petit « clic » de percussion
 * (3e harmonique qui s'éteint en 0,18 s), léger vibrato partagé (Leslie discret).
 */
export function playOrganChord(
  ctx: AudioContext,
  out: AudioNode,
  midis: readonly number[],
  t: number,
  dur: number,
  gain: number,
  drive = false,
): void {
  const end = t + dur + 0.07;
  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0, t);
  bus.gain.linearRampToValueAtTime(gain / DRAWBARS_SUM, t + 0.008);
  bus.gain.setValueAtTime(gain / DRAWBARS_SUM, t + dur);
  bus.gain.linearRampToValueAtTime(0, end);
  if (drive) {
    const shaper = ctx.createWaveShaper();
    shaper.curve = driveCurve(2.4);
    const trim = ctx.createGain();
    trim.gain.value = 0.45; // la saturation durcit le niveau : on le ramène à celui de l'orgue propre
    bus.connect(shaper).connect(trim).connect(out);
  } else bus.connect(out);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 6.3;
  const depth = ctx.createGain();
  depth.gain.value = 5; // cents
  lfo.connect(depth);
  start(lfo, t, end);

  for (const m of midis) {
    const f = mtof(m);
    for (const [ratio, w] of DRAWBARS) {
      const o = ctx.createOscillator();
      o.frequency.value = f * ratio;
      depth.connect(o.detune);
      const g = ctx.createGain();
      g.gain.value = w;
      o.connect(g).connect(bus);
      start(o, t, end);
    }
    // clic de percussion
    const c = ctx.createOscillator();
    c.frequency.value = f * 3;
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.5, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    c.connect(cg).connect(bus);
    start(c, t, t + 0.2);
  }
}

/**
 * Une nappe : scies désaccordées (±8 centièmes) + triangle à l'octave grave, filtrées (passe-bas 1,2 kHz), attaque lente (0,5 s)
 * et longue extinction (1,2 s). `dur` = durée tenue.
 */
export function playPadChord(ctx: AudioContext, out: AudioNode, midis: readonly number[], t: number, dur: number, gain: number): void {
  const release = 1.2;
  const end = t + dur + release;
  const bus = ctx.createGain();
  const attack = Math.min(0.5, dur * 0.5);
  bus.gain.setValueAtTime(0, t);
  bus.gain.linearRampToValueAtTime(gain, t + attack);
  bus.gain.setValueAtTime(gain, t + dur);
  bus.gain.linearRampToValueAtTime(0, end);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1200;
  lp.Q.value = 0.5;
  lp.connect(bus).connect(out);
  for (const m of midis) {
    const f = mtof(m);
    const parts: [OscillatorType, number, number, number][] = [
      ['sawtooth', f, -8, 0.3],
      ['sawtooth', f, 8, 0.3],
      ['triangle', f / 2, 0, 0.5],
    ];
    for (const [type, freq, cents, w] of parts) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      o.detune.value = cents;
      const g = ctx.createGain();
      g.gain.value = w / Math.max(1, midis.length / 2);
      o.connect(g).connect(lp);
      start(o, t, end);
    }
  }
}
