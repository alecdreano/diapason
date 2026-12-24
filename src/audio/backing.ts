import { type ResolvedBar, type StyleDef, type StyleId, bassFor, slotAt, stepSeconds } from '@/data/backing';
import { BASS_GAIN, KEYS_GAIN, KEYS_VOICE, PAD_LAYER_GAIN, STYLE_SOUNDS } from '@/data/backingSounds';
import { getAudioContext, isVoiceReady, loadVoice, onStopAll, playNote, setBusy } from './engine';
import { isKitReady, loadKit, playHit } from './kit';
import { playOrganChord, playPadChord, stopSynth } from './synth';
import type { Voice } from './voice';

/**
 * Lecteur de backing track : batterie acoustique et petites percussions, basse (contrebasse ou électriques) et claviers (piano, Rhodes,
 * Wurlitzer, Pianet) **enregistrés** (échantillons libres), plus un orgue et une nappe synthétisés. Le choix des instruments dépend du
 * style (`data/backingSounds.ts`).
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

/** Banques de notes enregistrées dont un style a besoin (basse et, s'il n'est pas synthétisé, clavier). */
export function voicesFor(styleId: StyleId): Voice[] {
  const s = STYLE_SOUNDS[styleId];
  const keys = KEYS_VOICE[s.keys];
  const layer = s.pad ? KEYS_VOICE.piano : null;
  return [s.bass, ...(keys ? [keys] : []), ...(layer && layer !== keys ? [layer] : [])];
}

/** Lance (sans attendre) le chargement des sons d'un style, pour que la lecture démarre sans trou. */
export function preloadBacking(styleId: StyleId): void {
  void loadKit();
  for (const v of voicesFor(styleId)) void loadVoice(v);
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
  let drumTone: BiquadFilterNode | null = null;
  let comp: DynamicsCompressorNode | null = null;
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
      const id = window.setTimeout(
        () => {
          uiTimers.delete(id);
          if (running) opts.onPosition(b, si);
        },
        Math.max(0, (t - ctx.currentTime) * 1000),
      );
      uiTimers.add(id);
    }

    const sound = STYLE_SOUNDS[style.id];
    if (mix.drums && isKitReady()) {
      const drums = drumTone ?? out; // batterie feutrée (passe-bas) pour les styles doux
      const hits = [
        ['kick', style.kick],
        ['snare', style.snare],
        ['hat', style.hat],
        ['rim', style.rim],
        ['ride', style.ride],
        ['clap', style.clap],
        ['shaker', style.shaker],
      ] as const;
      for (const [hit, pattern] of hits) if (pattern?.[step]) playHit(ctx, drums, hit, pattern[step]!, t);
    }
    if (mix.bass) {
      for (const h of style.bass) {
        if (h.step !== step) continue;
        // « approach » vise l'accord suivant : déjà calculé dans le plan (resolveGrid)
        playNote(bassFor(slot, h.kind), {
          voice: sound.bass,
          out,
          delay: t - ctx.currentTime,
          gain: BASS_GAIN[sound.bass] * h.vel,
          cutMs: h.len * secs * 950,
        });
      }
    }
    if (mix.keys) {
      const soft = style.timbre === 'pad';
      const level = KEYS_GAIN[sound.keys];
      for (const h of style.keys) {
        if (h.step !== step) continue;
        const hold = h.len * secs;
        const delay = t - ctx.currentTime;
        const voice = KEYS_VOICE[sound.keys];
        if (voice) {
          const ring = hold + (soft ? 0.9 : 0.25); // le clavier prolonge un peu la note, comme la pédale
          slot.keys.forEach((m, i) =>
            playNote(m, { voice, out, delay: delay + i * 0.006, gain: (soft ? level.soft : level.hit) * h.vel, cutMs: ring * 1000 }),
          );
        } else if (sound.keys === 'organ')
          playOrganChord(ctx, out, slot.keys, t, hold, (soft ? level.soft : level.hit) * h.vel, sound.drive);
        else playPadChord(ctx, out, slot.keys, t, hold, level.soft * h.vel);
        if (sound.pad && soft) playPadChord(ctx, out, slot.keys, t, hold, PAD_LAYER_GAIN * h.vel);
      }
    }
  }

  /** Branche la chaîne de mixage sur `ctx` (au démarrage, et après un remplacement du contexte audio). */
  function connect(ctx: AudioContext): void {
    // Bus : le mélange passe par un compresseur doux (la « colle » d'un enregistrement) pour que batterie, basse et piano ne saturent pas.
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 14;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.006;
    comp.release.value = 0.18;
    comp.connect(ctx.destination);
    bus = ctx.createGain();
    bus.gain.value = 0.8;
    bus.connect(comp);
    drumTone = ctx.createBiquadFilter();
    drumTone.type = 'lowpass';
    drumTone.frequency.value = 20000;
    drumTone.Q.value = 0.5;
    drumTone.connect(bus);
    nextTime = ctx.currentTime + 0.08;
    lastSlot = -1;
  }

  function tick(): void {
    const ctx = getAudioContext();
    if (!bus) return;
    if (bus.context && bus.context !== ctx) connect(ctx);
    const plan = opts.getPlan();
    // Les sons enregistrés doivent être prêts : on attend (en reportant le premier temps), on ne joue jamais un autre timbre.
    const needed = voicesFor(plan.style.id);
    for (const v of needed) if (!isVoiceReady(v)) void loadVoice(v);
    if (!isKitReady()) void loadKit();
    if (!isKitReady() || !needed.every(isVoiceReady)) {
      nextTime = ctx.currentTime + 0.08;
      return;
    }
    // Ton de la batterie : suit le style en direct.
    const cutoff = STYLE_SOUNDS[plan.style.id].drumLowpass ?? 20000;
    drumTone?.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.05);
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
    const nodes = [bus, drumTone, comp];
    bus = null;
    drumTone = null;
    comp = null;
    if (b) {
      const ctx = getAudioContext();
      try {
        b.gain.cancelScheduledValues(ctx.currentTime);
        b.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
      } catch {
        /* contexte mort */
      }
      window.setTimeout(() => nodes.forEach((n) => n?.disconnect()), 250);
    }
    stopSynth(); // orgue et nappes tenus : on ne les laisse pas s'éteindre seuls
    setBusy(owner, false);
    opts.onStop();
  }

  return {
    start() {
      if (running) return;
      connect(getAudioContext());
      running = true;
      bar = 0;
      step = 0;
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
