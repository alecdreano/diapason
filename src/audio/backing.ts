import { type ResolvedBar, type StyleDef, bassFor, slotAt, stepSeconds } from '@/data/backing';
import { getAudioContext, isVoiceReady, loadVoice, onStopAll, playNote, setBusy } from './engine';
import { isKitReady, loadKit, playHit } from './kit';
import type { Voice } from './voice';

/**
 * Lecteur de backing track : batterie acoustique, contrebasse ou basse électrique et piano, tous **enregistrés** (échantillons libres).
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

/** Basse de chaque style : contrebasse pour les styles acoustiques, basse électrique au doigt pour les autres. */
const UPRIGHT_STYLES = new Set(['jazz', 'bossa', 'blues', 'country', 'ballad', 'lofi']);
const bassVoiceFor = (styleId: string): Voice => (UPRIGHT_STYLES.has(styleId) ? 'upright' : 'ebass');
const PIANO: Voice = 'concert';

/** Lance (sans attendre) le chargement de tous les sons du backing, pour que la lecture démarre sans trou. */
export function preloadBacking(): void {
  void loadKit();
  for (const v of [PIANO, 'upright', 'ebass'] as const) void loadVoice(v);
}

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
  const uiTimers = new Set<number>();
  let off: (() => void) | null = null;
  let bar = 0;
  let step = 0;
  let nextTime = 0;
  let lastSlot = -1;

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

    if (mix.drums && isKitReady()) {
      if (style.kick[step]) playHit(ctx, out, 'kick', style.kick[step]!, t);
      if (style.snare[step]) playHit(ctx, out, 'snare', style.snare[step]!, t);
      if (style.hat[step]) playHit(ctx, out, 'hat', style.hat[step]!, t);
      if (style.rim?.[step]) playHit(ctx, out, 'rim', style.rim[step]!, t);
      if (style.ride?.[step]) playHit(ctx, out, 'ride', style.ride[step]!, t);
    }
    if (mix.bass) {
      const voice = bassVoiceFor(style.id);
      for (const h of style.bass) {
        if (h.step !== step) continue;
        // « approach » vise l'accord suivant : déjà calculé dans le plan (resolveGrid)
        playNote(bassFor(slot, h.kind), { voice, out, delay: t - ctx.currentTime, gain: 0.75 * h.vel, cutMs: h.len * secs * 950 });
      }
    }
    if (mix.keys) {
      const soft = style.timbre === 'pad';
      for (const h of style.keys) {
        if (h.step !== step) continue;
        const ring = h.len * secs + (soft ? 0.9 : 0.25); // le piano prolonge un peu la note, comme la pédale
        slot.keys.forEach((m, i) =>
          playNote(m, { voice: PIANO, out, delay: t - ctx.currentTime + i * 0.006, gain: (soft ? 0.2 : 0.28) * h.vel, cutMs: ring * 1000 }),
        );
      }
    }
  }

  function tick(): void {
    const ctx = getAudioContext();
    if (!bus) return;
    const plan = opts.getPlan();
    // Les sons enregistrés doivent être prêts : on attend (en reportant le premier temps), on ne joue jamais un autre timbre.
    const needed = [PIANO, bassVoiceFor(plan.style.id)] as const;
    for (const v of needed) if (!isVoiceReady(v)) void loadVoice(v);
    if (!isKitReady()) void loadKit();
    if (!isKitReady() || !needed.every(isVoiceReady)) {
      nextTime = ctx.currentTime + 0.08;
      return;
    }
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
      window.setTimeout(() => b.disconnect(), 250);
    }
    setBusy(owner, false);
    opts.onStop();
  }

  return {
    start() {
      if (running) return;
      const ctx = getAudioContext();
      // Bus : le mélange passe par un compresseur doux (la « colle » d'un enregistrement) pour que batterie, basse et piano ne saturent pas.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 14;
      comp.ratio.value = 3.5;
      comp.attack.value = 0.006;
      comp.release.value = 0.18;
      comp.connect(ctx.destination);
      bus = ctx.createGain();
      bus.gain.value = 0.8;
      bus.connect(comp);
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
