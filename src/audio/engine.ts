import { midiToFrequency } from '@/theory';
import { folkPluck } from './folk';
import { getVoice, type Voice } from './voice';

/**
 * Moteur audio : une seule interface (`playNote`, `playChord`, `playSequence`) pour tous les modules.
 * Le timbre se choisit dans `voice.ts` (notes enregistrées de guitare, une banque par son). Tant que la banque
 * n'est pas chargée, la synthèse « folk » joue à sa place. Tous les modules passent par ici : le choix vaut partout.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<string, AudioBuffer>();
/** Notes enregistrées par son (MIDI → tampon) et gain qui ramène chaque note à un niveau comparable. */
const banks = new Map<Voice, Map<number, { buffer: AudioBuffer; gain: number }>>();
const SAMPLE_RANGE = { lo: 40, hi: 88 } as const;
const loading = new Map<Voice, Promise<void>>();

/** Sources audio programmées ou en cours : de quoi tout couper d'un coup. */
const active = new Set<AudioScheduledSourceNode>();
/** Instant (horloge audio, s) où le dernier son programmé se termine. */
let soundEnd = 0;
const stopListeners = new Set<() => void>();
let tone: { osc: OscillatorNode; gain: GainNode } | null = null;

/** Activités qui ne passent pas par `active` (métronome en marche…) : elles comptent comme « du son en cours ». */
const busy = new Set<object>();
const activityListeners = new Set<() => void>();
const notifyActivity = (): void => activityListeners.forEach((f) => f());

/** Vrai si quelque chose sonne ou est programmé : sources audio, son continu, métronome. */
export const isSounding = (): boolean => active.size > 0 || tone !== null || busy.size > 0;

/** Abonnement aux changements de `isSounding` (pour l'indicateur de son). */
export function onActivity(cb: () => void): () => void {
  activityListeners.add(cb);
  return () => activityListeners.delete(cb);
}

/** Déclare (ou retire) une activité sonore de longue durée, comme un métronome qui tourne. */
export function setBusy(owner: object, on: boolean): void {
  if (on === busy.has(owner)) return;
  if (on) busy.add(owner);
  else busy.delete(owner);
  notifyActivity();
}

function track(node: AudioScheduledSourceNode, endTime: number): void {
  active.add(node);
  soundEnd = Math.max(soundEnd, endTime);
  node.addEventListener('ended', () => {
    active.delete(node);
    notifyActivity();
  });
  notifyActivity();
}

/** Coupe immédiatement tout ce qui sonne ou qui est programmé (extraits, accords, métronome pédagogique, note de référence). */
export function stopAll(): void {
  for (const n of active) {
    try {
      n.stop();
    } catch {
      /* déjà arrêtée */
    }
  }
  active.clear();
  soundEnd = 0;
  stopTone();
  for (const f of [...stopListeners]) f();
  notifyActivity();
}

/** Abonnement à la coupure générale (pour remettre à zéro les surbrillances et les boutons). */
export function onStopAll(cb: () => void): () => void {
  stopListeners.add(cb);
  return () => stopListeners.delete(cb);
}

/** Durée restante (ms) des sons déjà programmés. */
export const remainingMs = (): number => (ctx ? Math.max(0, (soundEnd - ctx.currentTime) * 1000) : 0);

function ensureContext(): { ctx: AudioContext; master: GainNode } {
  if (!ctx || !master) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.8;
    master.connect(ctx.destination);
  }
  // Les navigateurs exigent un geste utilisateur : on réveille le contexte à chaque lecture.
  if (ctx.state === 'suspended') void ctx.resume();
  return { ctx, master };
}

/** Charge (une seule fois par son) les notes enregistrées ; en attendant, la synthèse les remplace. */
function loadBank(c: AudioContext, voice: Voice): Promise<void> {
  const known = loading.get(voice);
  if (known) return known;
  const bank = new Map<number, { buffer: AudioBuffer; gain: number }>();
  banks.set(voice, bank);
  const job = Promise.all(
    Array.from({ length: SAMPLE_RANGE.hi - SAMPLE_RANGE.lo + 1 }, async (_, i) => {
      const midi = SAMPLE_RANGE.lo + i;
      try {
        const res = await fetch(`sounds/${voice}/${midi}.mp3`);
        if (!res.ok) return;
        const buffer = await c.decodeAudioData(await res.arrayBuffer());
        let peak = 0;
        for (let ch = 0; ch < buffer.numberOfChannels; ch++) for (const v of buffer.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
        bank.set(midi, { buffer, gain: peak > 0 ? 0.9 / peak : 1 });
      } catch {
        /* note indisponible : la synthèse prend le relais */
      }
    }),
  ).then(() => undefined);
  loading.set(voice, job);
  return job;
}

/** Préchargement du son courant (appelé quand on le choisit). */
export function preloadVoice(): void {
  void loadBank(ensureContext().ctx, getVoice());
}

function bufferFor(c: AudioContext, midi: number): { buffer: AudioBuffer; gain: number } {
  const voice = getVoice();
  void loadBank(c, voice);
  const hit = banks.get(voice)?.get(midi);
  if (hit) return hit;
  // Note pas (encore) chargée : synthèse folk de secours.
  const key = `folk:${midi}`;
  const cached = buffers.get(key);
  if (cached) return { buffer: cached, gain: 1 };
  const data = folkPluck({ frequency: midiToFrequency(midi), sampleRate: c.sampleRate });
  const buf = c.createBuffer(1, data.length, c.sampleRate);
  buf.copyToChannel(data, 0);
  buffers.set(key, buf);
  return { buffer: buf, gain: 1 };
}

/** Point d'une courbe de hauteur : à `atMs` après le début de la note, la hauteur est décalée de `semitones` (continu, comme un vrai bend). */
export interface PitchPoint {
  atMs: number;
  semitones: number;
}

export interface PlayOptions {
  /** Délai avant le début, en secondes. */
  delay?: number;
  gain?: number;
  /** Étouffe la note après ce nombre de millisecondes (note étouffée, palm mute). */
  cutMs?: number;
  /** Courbe de hauteur (glissé, tiré, vibrato) : interpolée linéairement entre les points. */
  curve?: readonly PitchPoint[];
}

/** Joue une note (numéro MIDI). */
export function playNote(midi: number, { delay = 0, gain = 1, cutMs, curve }: PlayOptions = {}): void {
  const { ctx: c, master: out } = ensureContext();
  const src = c.createBufferSource();
  const voice = bufferFor(c, midi);
  src.buffer = voice.buffer;
  gain *= voice.gain;
  const g = c.createGain();
  g.gain.value = gain;
  const t0 = c.currentTime + delay;
  if (cutMs !== undefined) {
    g.gain.setValueAtTime(gain, t0 + cutMs / 1000);
    g.gain.linearRampToValueAtTime(0, t0 + cutMs / 1000 + 0.03);
  }
  if (curve && curve.length > 0) {
    src.playbackRate.setValueAtTime(1, t0);
    for (const p of curve) src.playbackRate.linearRampToValueAtTime(Math.pow(2, p.semitones / 12), t0 + p.atMs / 1000);
  }
  src.connect(g).connect(out);
  src.start(t0);
  const len = cutMs !== undefined ? Math.min(src.buffer.duration, cutMs / 1000 + 0.05) : src.buffer.duration;
  track(src, t0 + len);
}

/** Joue plusieurs notes en les décalant légèrement, comme un coup de médiator (vers le bas par défaut). */
export function playChord(
  midis: readonly number[],
  {
    strumMs = 28,
    direction = 'down',
    delay = 0,
    gain = 0.8,
  }: { strumMs?: number; direction?: 'down' | 'up'; delay?: number; gain?: number } = {},
): void {
  const sorted = [...midis].sort((a, b) => (direction === 'down' ? a - b : b - a));
  sorted.forEach((m, i) => playNote(m, { delay: delay + (i * strumMs) / 1000, gain }));
}

/** Joue des notes l'une après l'autre (gamme, intervalle, arpège). */
export function playSequence(midis: readonly number[], stepMs = 380): void {
  midis.forEach((m, i) => playNote(m, { delay: (i * stepMs) / 1000 }));
}

export type ClickKind = 'accent' | 'beat' | 'sub';

/** Programme un « clic » de métronome à l'instant `time` (horloge audio, en secondes). */
export function scheduleClick(time: number, kind: ClickKind, volume = 1, cuttable = false): void {
  const { ctx: c, master: out } = ensureContext();
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'square';
  osc.frequency.value = kind === 'accent' ? 1760 : kind === 'beat' ? 1175 : 880;
  const peak = (kind === 'accent' ? 0.5 : kind === 'beat' ? 0.38 : 0.2) * volume;
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), time + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
  osc.connect(g).connect(out);
  osc.start(time);
  osc.stop(time + 0.06);
  if (cuttable) track(osc, time + 0.06);
}

/** Heure courante de l'horloge audio (secondes). */
export const audioNow = (): number => ensureContext().ctx.currentTime;

/** Son continu (note de référence pour accorder à l'oreille). */
export function startTone(frequency: number): void {
  stopTone();
  const { ctx: c, master: out } = ensureContext();
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'triangle';
  osc.frequency.value = frequency;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.3, c.currentTime + 0.04);
  osc.connect(g).connect(out);
  osc.start();
  tone = { osc, gain: g };
  notifyActivity();
}

/** Change la hauteur du son continu en cours, sans clic (glissement de 30 ms). Sans effet s'il n'y a pas de son continu. */
export function setToneFrequency(frequency: number): void {
  if (!tone || !ctx) return;
  tone.osc.frequency.cancelScheduledValues(ctx.currentTime);
  tone.osc.frequency.setTargetAtTime(frequency, ctx.currentTime, 0.015);
}

export function stopTone(): void {
  if (!tone || !ctx) return;
  const { osc, gain } = tone;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
  osc.stop(ctx.currentTime + 0.1);
  tone = null;
  notifyActivity();
}

/** Accès au contexte audio partagé (pour l'accordeur au micro). */
export const getAudioContext = (): AudioContext => ensureContext().ctx;
