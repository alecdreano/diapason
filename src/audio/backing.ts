import { type ResolvedBar, type StyleDef, bassFor, slotAt, stepSeconds } from '@/data/backing';
import { getAudioContext, onStopAll, setBusy } from './engine';

/**
 * Lecteur de backing track : batterie, basse et clavier **synthétisés** (aucun échantillon), doux et discrets.
 * Ordonnancement par anticipation (comme le métronome) : toutes les 25 ms on programme les pas des 150 ms à venir
 * sur l'horloge audio. Le plan (tempo, grille, style, mixage) est relu à chaque tick, donc tout se change en direct.
 */
export interface BackingPlan {
  style: StyleDef;
  bars: readonly ResolvedBar[];
  bpm: number;
  mix: { drums: boolean; bass: boolean; keys: boolean };
}

export interface BackingPlayer {
  start(): void;
  stop(): void;
  readonly running: boolean;
}

const LOOKAHEAD = 0.15;
const TICK_MS = 25;

let noise: AudioBuffer | null = null;
function noiseBuffer(ctx: AudioContext): AudioBuffer {
  if (!noise || noise.sampleRate !== ctx.sampleRate) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noise;
}

const freq = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);

/**
 * Crée un lecteur. `getPlan` est relu à chaque tick ; `onPosition(bar, slot)` est appelé (au bon moment, à ±25 ms)
 * quand un nouvel accord commence ; `onStop` quand la lecture s'arrête (y compris par `stopAll`).
 */
export function createBackingPlayer(opts: {
  getPlan: () => BackingPlan;
  onPosition: (bar: number, slot: number) => void;
  onStop: () => void;
}): BackingPlayer {
  const owner = {};
  let running = false;
  let timer: number | undefined;
  let bus: GainNode | null = null;
  const sources = new Set<AudioScheduledSourceNode>();
  const uiTimers = new Set<number>();
  let off: (() => void) | null = null;
  let bar = 0;
  let step = 0;
  let nextTime = 0;
  let lastSlot = -1;

  const src = <T extends AudioScheduledSourceNode>(node: T, end: number): T => {
    sources.add(node);
    node.addEventListener('ended', () => sources.delete(node));
    node.stop(end);
    return node;
  };

  // ───── instruments ─────
  function kick(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.7 * v, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g).connect(out);
    o.start(t);
    src(o, t + 0.3);
  }
  function noiseHit(ctx: AudioContext, out: AudioNode, t: number, v: number, type: BiquadFilterType, f: number, q: number, len: number): void {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = f;
    flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(flt).connect(g).connect(out);
    n.start(t, Math.random() * 0.5);
    src(n, t + len + 0.02);
  }
  function snare(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    noiseHit(ctx, out, t, 0.35 * v, 'bandpass', 2200, 0.8, 0.16);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(200, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.08);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.25 * v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g).connect(out);
    o.start(t);
    src(o, t + 0.12);
  }
  function rim(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = 1750;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    o.connect(g).connect(out);
    o.start(t);
    src(o, t + 0.05);
  }
  function ride(ctx: AudioContext, out: AudioNode, t: number, v: number): void {
    noiseHit(ctx, out, t, 0.12 * v, 'highpass', 6000, 0.7, 0.4);
    for (const f of [3100, 4700]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.03 * v, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(out);
      o.start(t);
      src(o, t + 0.32);
    }
  }

  function bass(ctx: AudioContext, out: AudioNode, t: number, midi: number, len: number, v: number): void {
    const f = freq(midi);
    const g = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const end = t + len;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.55 * v, t + 0.012);
    g.gain.setTargetAtTime(0.0001, t + Math.max(0.03, len * 0.75), len * 0.1 + 0.03);
    lp.connect(g).connect(out);
    // fondamentale douce + octave faible : audible aussi sur un haut-parleur de téléphone
    for (const [mul, type, gain] of [[1, 'triangle', 1], [2, 'sine', 0.3]] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f * mul;
      const og = ctx.createGain();
      og.gain.value = gain;
      o.connect(og).connect(lp);
      o.start(t);
      src(o, end + 0.2);
    }
  }

  function keys(ctx: AudioContext, out: AudioNode, t: number, midis: readonly number[], len: number, v: number, timbre: 'pad' | 'epiano'): void {
    const end = t + len;
    for (const m of midis) {
      const f = freq(m);
      const g = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.connect(g).connect(out);
      if (timbre === 'pad') {
        lp.frequency.value = 1300;
        const a = Math.min(0.35, len * 0.3);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.09 * v, t + a);
        g.gain.setValueAtTime(0.09 * v, Math.max(t + a, end - 0.05));
        g.gain.exponentialRampToValueAtTime(0.0001, end + 0.45);
        for (const det of [-5, 5]) {
          const o = ctx.createOscillator();
          o.type = 'triangle';
          o.frequency.value = f;
          o.detune.value = det;
          o.connect(lp);
          o.start(t);
          src(o, end + 0.5);
        }
      } else {
        // piano électrique doux : sinus + harmonique 2 qui s'éteint vite, déclin naturel
        lp.frequency.value = 2400;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.13 * v, t + 0.008);
        g.gain.setTargetAtTime(0.0001, t + 0.02, Math.max(0.15, Math.min(len, 1.6) * 0.45));
        const o1 = ctx.createOscillator();
        o1.frequency.value = f;
        o1.connect(lp);
        const o2 = ctx.createOscillator();
        o2.frequency.value = f * 2;
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.35, t);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o2.connect(g2).connect(lp);
        for (const o of [o1, o2]) {
          o.start(t);
          src(o, Math.max(end, t + 0.4) + 1.2);
        }
      }
    }
  }

  // ───── ordonnancement ─────
  function scheduleStep(ctx: AudioContext, out: AudioNode, plan: BackingPlan, t: number): void {
    const { style, mix } = plan;
    const bars = plan.bars;
    if (bars.length === 0) return;
    if (bar >= bars.length) bar = 0;
    const slots = bars[bar]!;
    const si = slotAt(slots.length, step, style.steps);
    const slot = slots[si]!;
    const secs = stepSeconds(plan.bpm, style.steps);

    if (si !== lastSlot) {
      lastSlot = si;
      const b = bar;
      const id = window.setTimeout(() => {
        uiTimers.delete(id);
        if (running) opts.onPosition(b, si);
      }, Math.max(0, (t - ctx.currentTime) * 1000));
      uiTimers.add(id);
    }

    if (mix.drums) {
      if (style.kick[step]) kick(ctx, out, t, style.kick[step]!);
      if (style.snare[step]) snare(ctx, out, t, style.snare[step]!);
      if (style.hat[step]) noiseHit(ctx, out, t, 0.1 * style.hat[step]!, 'highpass', 7500, 0.7, 0.05);
      if (style.rim?.[step]) rim(ctx, out, t, style.rim[step]!);
      if (style.ride?.[step]) ride(ctx, out, t, style.ride[step]!);
    }
    if (mix.bass) {
      for (const h of style.bass) {
        if (h.step !== step) continue;
        // « approach » vise l'accord suivant : déjà calculé dans le plan (resolveGrid)
        bass(ctx, out, t, bassFor(slot, h.kind), h.len * secs * 0.95, h.vel);
      }
    }
    if (mix.keys) {
      for (const h of style.keys) if (h.step === step) keys(ctx, out, t, slot.keys, h.len * secs, h.vel, style.timbre);
    }
  }

  function tick(): void {
    const ctx = getAudioContext();
    if (!bus) return;
    const plan = opts.getPlan();
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.02; // onglet endormi : on ne rattrape pas
      scheduleStep(ctx, bus, plan, nextTime);
      nextTime += stepSeconds(plan.bpm, plan.style.steps);
      step++;
      if (step >= plan.style.steps) {
        step = 0;
        bar = (bar + 1) % Math.max(1, plan.bars.length);
        lastSlot = -1;
      }
    }
  }

  function stop(): void {
    if (!running) return;
    running = false;
    window.clearInterval(timer);
    uiTimers.forEach((id) => window.clearTimeout(id));
    uiTimers.clear();
    off?.();
    off = null;
    const b = bus;
    bus = null;
    if (b) {
      const ctx = getAudioContext();
      b.gain.cancelScheduledValues(ctx.currentTime);
      b.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      const live = [...sources];
      window.setTimeout(() => {
        for (const s of live) {
          try {
            s.stop();
          } catch {
            /* déjà arrêtée */
          }
        }
        b.disconnect();
      }, 250);
    }
    setBusy(owner, false);
    opts.onStop();
  }

  return {
    start() {
      if (running) return;
      const ctx = getAudioContext();
      if (ctx.state === 'suspended') void ctx.resume();
      bus = ctx.createGain();
      bus.gain.value = 0.9;
      bus.connect(ctx.destination);
      running = true;
      bar = 0;
      step = 0;
      lastSlot = -1;
      nextTime = ctx.currentTime + 0.08;
      setBusy(owner, true);
      off = onStopAll(stop);
      tick();
      timer = window.setInterval(tick, TICK_MS);
    },
    stop,
    get running() {
      return running;
    },
  };
}
