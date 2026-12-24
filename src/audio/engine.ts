import { getOutput, invalidate, noteSound, onContextReplaced, peekContext, setHold } from './context';
import { logAudio } from './log';
import { getVoice, sampleNotes, type Voice } from './voice';

/**
 * Moteur audio : une seule interface (`playNote`, `playChord`, `playSequence`) pour tous les modules.
 * Le timbre se choisit dans `voice.ts` (notes enregistrées de guitare, une banque par son). Une note demandée
 * pendant le chargement de la banque attend qu'elle soit prête (jamais d'autre son à sa place). Tous les modules
 * passent par ici : le choix vaut partout.
 */
/** Notes enregistrées par son (MIDI → tampon) et gain qui ramène chaque note à un niveau comparable. */
const banks = new Map<Voice, Map<number, { buffer: AudioBuffer; gain: number }>>();
const loading = new Map<Voice, Promise<boolean>>();

/** Sources audio programmées ou en cours : de quoi tout couper d'un coup. */
const active = new Set<AudioScheduledSourceNode>();
/** Instant (horloge audio, s) où le dernier son programmé se termine. */
let soundEnd = 0;
const stopListeners = new Set<() => void>();
let tone: { osc: OscillatorNode; gain: GainNode; frequency: number } | null = null;

/** Activités qui ne passent pas par `active` (métronome en marche…) : elles comptent comme « du son en cours ». */
const busy = new Set<object>();
const activityListeners = new Set<() => void>();
const notifyActivity = (): void => activityListeners.forEach((f) => f());
setHold(() => tone !== null || busy.size > 0);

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

export function track(node: AudioScheduledSourceNode, endTime: number): void {
  active.add(node);
  soundEnd = Math.max(soundEnd, endTime);
  noteSound(endTime - (peekContext()?.currentTime ?? endTime));
  node.addEventListener('ended', () => {
    active.delete(node);
    notifyActivity();
  });
  notifyActivity();
}

/** Coupe immédiatement tout ce qui sonne ou qui est programmé (extraits, accords, métronome pédagogique, note de référence). */
export function stopAll(): void {
  generation++;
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
export function onVoiceLoaded(cb: () => void): () => void {
  loadListeners.add(cb);
  return () => loadListeners.delete(cb);
}

export function onStopAll(cb: () => void): () => void {
  stopListeners.add(cb);
  return () => stopListeners.delete(cb);
}

/** Durée restante (ms) des sons déjà programmés. */
export const remainingMs = (): number => {
  const ctx = peekContext();
  return ctx ? Math.max(0, (soundEnd - ctx.currentTime) * 1000) : 0;
};

/** Contexte remplacé : les sources de l'ancien ne finiront jamais, le son continu reprend sur le nouveau. */
onContextReplaced(() => {
  active.clear();
  soundEnd = 0;
  const lost = tone;
  tone = null;
  if (lost) startTone(lost.frequency);
  else notifyActivity();
});

/** Une panne pendant la programmation d'un son ne doit pas être définitive : on la note et on repart d'un contexte neuf. */
function guard(what: string, play: () => void): void {
  try {
    play();
  } catch (e) {
    logAudio('erreur', `${what} : ${(e as Error).name}`);
    invalidate(`erreur ${what}`);
  }
}

/** Délai maximal d'un téléchargement : une requête qui ne répond jamais laisserait le son muet jusqu'à la fermeture de l'app. */
const FETCH_TIMEOUT_MS = 15_000;
export async function fetchSound(url: string): Promise<ArrayBuffer | null> {
  const abort = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      abort.abort();
      logAudio('téléchargement trop long', url);
      resolve(null);
    }, FETCH_TIMEOUT_MS);
  });
  const load = async (): Promise<ArrayBuffer | null> => {
    const res = await fetch(url, { signal: abort.signal });
    return res.ok ? res.arrayBuffer() : null;
  };
  try {
    return await Promise.race([load().catch(() => null), late]);
  } finally {
    clearTimeout(timer);
  }
}

/** Octets des fichiers d'un son : téléchargés une seule fois, dès le démarrage pour le son courant (pas besoin de contexte audio). */
const raw = new Map<Voice, Promise<(ArrayBuffer | null)[]>>();
const loadListeners = new Set<() => void>();

function fetchBytes(voice: Voice): Promise<(ArrayBuffer | null)[]> {
  let job = raw.get(voice);
  if (!job) {
    job = Promise.all(sampleNotes(voice).map((midi) => fetchSound(`sounds/${voice}/${midi}.mp3`)));
    // Échec total (hors-ligne la première fois) : on pourra réessayer au prochain choix.
    void job.then((all) => {
      if (all.every((x) => x === null)) raw.delete(voice);
    });
    raw.set(voice, job);
  }
  return job;
}

/** Téléchargement anticipé du son courant, sans contexte audio (appelé au démarrage de l'app). */
export function prefetchVoice(voice: Voice = getVoice()): void {
  void fetchBytes(voice);
  // Décodage dès maintenant (contexte hors-ligne) : à l'arrivée du premier geste, le son est déjà prêt.
  void loadBank(null, voice).then((ok) => {
    if (ok) loadedDone.add(voice);
  });
}

/** Charge (une seule fois par son) les notes enregistrées. Renvoie faux si aucune note n'a pu être chargée (hors-ligne). */
/**
 * Décodeur indépendant du contexte de lecture : sur Safari, `decodeAudioData` d'un contexte « suspended » (pas encore débloqué par
 * un geste) n'avance pas, donc rien ne se chargeait avant le premier clic. Un contexte hors-ligne décode tout de suite, et ses
 * tampons se jouent dans n'importe quel contexte.
 */
let decoder: BaseAudioContext | null = null;
function getDecoder(fallback: () => BaseAudioContext): BaseAudioContext {
  if (!decoder) {
    try {
      const W = window as unknown as {
        OfflineAudioContext?: typeof OfflineAudioContext;
        webkitOfflineAudioContext?: typeof OfflineAudioContext;
      };
      const Ctor = W.OfflineAudioContext ?? W.webkitOfflineAudioContext;
      decoder = Ctor ? new Ctor(1, 1, 44100) : fallback();
    } catch {
      decoder = fallback();
    }
  }
  return decoder;
}

function loadBank(c: AudioContext | null, voice: Voice): Promise<boolean> {
  const notes = sampleNotes(voice);
  const known = loading.get(voice);
  if (known) return known;
  const bank = new Map<number, { buffer: AudioBuffer; gain: number }>();
  banks.set(voice, bank);
  const job = fetchBytes(voice)
    .then((all) =>
      Promise.all(
        all.map(async (bytes, i) => {
          if (!bytes) return;
          try {
            const buffer = await decodeBytes(c, bytes.slice(0));
            let peak = 0;
            for (let ch = 0; ch < buffer.numberOfChannels; ch++)
              for (const v of buffer.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
            bank.set(notes[i]!, { buffer, gain: peak > 0 ? 0.9 / peak : 1 });
          } catch {
            /* note illisible : la voisine la remplacera */
          }
        }),
      ),
    )
    .then(() => {
      const ok = bank.size > 0;
      if (!ok) loading.delete(voice);
      loadListeners.forEach((f) => f());
      return ok;
    });
  loading.set(voice, job);
  return job;
}

export function decodeBytes(c: AudioContext | null, bytes: ArrayBuffer): Promise<AudioBuffer> {
  const d = getDecoder(() => c ?? getOutput().ctx);
  // Forme à rappels : les vieux Safari n'ont pas la version à promesse.
  return new Promise((resolve, reject) => {
    const r = d.decodeAudioData(bytes, resolve, reject) as Promise<AudioBuffer> | undefined;
    if (r && typeof r.then === 'function') r.then(resolve, reject);
  });
}

/** Nombre de notes décodées d'un son (diagnostic). */
export const bankSize = (voice: Voice): number => banks.get(voice)?.size ?? 0;

/** Vrai quand les notes du son sont prêtes à jouer. */
export const isVoiceReady = (voice: Voice): boolean => (banks.get(voice)?.size ?? 0) > 0 && loadedDone.has(voice);
const loadedDone = new Set<Voice>();

/** Charge un son (et le garde) ; la promesse se résout quand il est prêt, avec faux si le chargement a échoué. */
export async function loadVoice(voice: Voice): Promise<boolean> {
  const ok = await loadBank(null, voice);
  if (ok) loadedDone.add(voice);
  return ok;
}

/** Note enregistrée la plus proche (transposée au besoin par la vitesse de lecture) : la banque couvre Mi2 à Mi6. */
function sampleFor(voice: Voice, midi: number): { buffer: AudioBuffer; gain: number; rate: number } | null {
  const bank = banks.get(voice);
  if (!bank || bank.size === 0) return null;
  let best = -1;
  for (const m of bank.keys()) if (best < 0 || Math.abs(m - midi) < Math.abs(best - midi)) best = m;
  const hit = bank.get(best)!;
  return { ...hit, rate: Math.pow(2, (midi - best) / 12) };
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
  /** Son à utiliser à la place du son choisi dans les Réglages (ex. le piano d'Alex's mode ; il doit déjà être chargé). */
  voice?: Voice;
  /** Destination (ex. un bus avec réverbération) au lieu de la sortie générale. */
  out?: AudioNode;
}

/** Incrémenté à chaque coupure générale : les notes qui attendaient un chargement ne doivent plus jouer. */
let generation = 0;

/** Joue une note (numéro MIDI). Si le son choisi n'est pas encore chargé, la note attend qu'il le soit. */
export function playNote(midi: number, opts: PlayOptions = {}): void {
  guard('note', () => {
    const { ctx: c } = getOutput();
    const voice = opts.voice ?? getVoice();
    if (loadedDone.has(voice)) {
      startNote(c, midi, opts);
      return;
    }
    const gen = generation;
    const asked = Date.now();
    void loadVoice(voice).then((ok) => {
      if (!ok || gen !== generation || (opts.voice ?? getVoice()) !== voice) return;
      // On garde le décalage voulu par rapport à l'instant où la note a été demandée (moins le temps déjà passé, à l'horloge
      // du téléphone : le contexte audio a pu être remplacé entre-temps).
      const delay = Math.max(0, (opts.delay ?? 0) - (Date.now() - asked) / 1000);
      guard('note', () => startNote(getOutput().ctx, midi, { ...opts, delay }));
    });
  });
}

function startNote(c: AudioContext, midi: number, { delay = 0, gain = 1, cutMs, curve, voice, out: dest }: PlayOptions): void {
  // Une destination restée sur un ancien contexte ferait échouer la connexion : on revient à la sortie générale.
  const out = dest && (!dest.context || dest.context === c) ? dest : getOutput().master;
  const sample = sampleFor(voice ?? getVoice(), midi);
  if (!sample) return;
  const src = c.createBufferSource();
  src.buffer = sample.buffer;
  gain *= sample.gain;
  const g = c.createGain();
  g.gain.value = gain;
  const t0 = c.currentTime + delay;
  if (cutMs !== undefined) {
    g.gain.setValueAtTime(gain, t0 + cutMs / 1000);
    g.gain.linearRampToValueAtTime(0, t0 + cutMs / 1000 + 0.03);
  }
  src.playbackRate.value = sample.rate;
  if (curve && curve.length > 0) {
    src.playbackRate.setValueAtTime(sample.rate, t0);
    for (const p of curve) src.playbackRate.linearRampToValueAtTime(sample.rate * Math.pow(2, p.semitones / 12), t0 + p.atMs / 1000);
  }
  src.connect(g).connect(out);
  src.addEventListener('ended', () => g.disconnect?.());
  src.start(t0);
  const dur = src.buffer.duration / sample.rate;
  const len = cutMs !== undefined ? Math.min(dur, cutMs / 1000 + 0.05) : dur;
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

export type ClickKind = 'accent' | 'medium' | 'beat' | 'sub';
/** Timbre du clic : classique (carré), doux (sinus), bois (« toc »), charleston (bruit filtré). */
export type ClickTimbre = 'classic' | 'soft' | 'wood' | 'hat';
export const CLICK_TIMBRES: readonly ClickTimbre[] = ['classic', 'soft', 'wood', 'hat'];

/** Hauteur de base du clic selon son niveau (Hz) et force relative. */
const CLICK_PITCH: Record<ClickKind, number> = { accent: 1760, medium: 1397, beat: 1175, sub: 880 };
const CLICK_PEAK: Record<ClickKind, number> = { accent: 0.5, medium: 0.44, beat: 0.38, sub: 0.2 };

let noise: AudioBuffer | null = null;
const noiseBuffer = (c: AudioContext): AudioBuffer => {
  if (noise && noise.sampleRate === c.sampleRate) return noise;
  const len = Math.floor(c.sampleRate * 0.08);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noise = buf;
  return buf;
};

/** Programme un « clic » de métronome à l'instant `time` (horloge audio, en secondes). */
export function scheduleClick(time: number, kind: ClickKind, volume = 1, cuttable = false, timbre: ClickTimbre = 'classic'): void {
  guard('clic', () => click(time, kind, volume, cuttable, timbre));
}

function click(time: number, kind: ClickKind, volume: number, cuttable: boolean, timbre: ClickTimbre): void {
  const { ctx: c, master: out } = getOutput();
  noteSound(time - c.currentTime + 0.2);
  const g = c.createGain();
  const peak = Math.max(CLICK_PEAK[kind] * volume, 0.0002);
  const f = CLICK_PITCH[kind];
  g.gain.setValueAtTime(0.0001, time);
  g.connect(out);

  if (timbre === 'hat') {
    // Charleston : un souffle bref filtré dans les aigus ; le niveau change la brillance.
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c);
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = f * 5;
    hp.Q.value = 0.9;
    g.gain.exponentialRampToValueAtTime(peak * 1.3, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    src.connect(hp).connect(g);
    src.start(time);
    src.stop(time + 0.07);
    if (cuttable) track(src, time + 0.07);
    return;
  }

  const osc = c.createOscillator();
  if (timbre === 'soft') {
    osc.type = 'sine';
    osc.frequency.value = f / 2;
    g.gain.exponentialRampToValueAtTime(peak * 1.1, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);
  } else if (timbre === 'wood') {
    // « Toc » : triangle dont la hauteur chute vite.
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 0.8, time);
    osc.frequency.exponentialRampToValueAtTime(f * 0.35, time + 0.03);
    g.gain.exponentialRampToValueAtTime(peak * 1.2, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.07);
  } else {
    osc.type = 'square';
    osc.frequency.value = f;
    g.gain.exponentialRampToValueAtTime(peak, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
  }
  osc.connect(g);
  osc.start(time);
  osc.stop(time + 0.12);
  if (cuttable) track(osc, time + 0.12);
}

/** Heure courante de l'horloge audio (secondes). */
export const audioNow = (): number => getOutput().ctx.currentTime;

/** Son continu (note de référence pour accorder à l'oreille). */
export function startTone(frequency: number): void {
  stopTone();
  const { ctx: c, master: out } = getOutput();
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'triangle';
  osc.frequency.value = frequency;
  g.gain.setValueAtTime(0.0001, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.3, c.currentTime + 0.04);
  osc.connect(g).connect(out);
  osc.start();
  tone = { osc, gain: g, frequency };
  notifyActivity();
}

/** Change la hauteur du son continu en cours, sans clic (glissement de 30 ms). Sans effet s'il n'y a pas de son continu. */
export function setToneFrequency(frequency: number): void {
  const ctx = peekContext();
  if (!tone || !ctx) return;
  tone.frequency = frequency;
  tone.osc.frequency.cancelScheduledValues(ctx.currentTime);
  tone.osc.frequency.setTargetAtTime(frequency, ctx.currentTime, 0.015);
}

export function stopTone(): void {
  const ctx = peekContext();
  if (!tone || !ctx) return;
  const { osc, gain } = tone;
  tone = null;
  try {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    osc.stop(ctx.currentTime + 0.1);
  } catch {
    /* contexte mort */
  }
  noteSound(0.1);
  notifyActivity();
}

/** Son pur programmé (démonstration des battements) : `start` et `seconds` sur l'horloge de `audioNow()`, coupé par `stopAll`. */
export function scheduleSine(frequency: number, start: number, seconds: number, peak: number): void {
  guard('son pur', () => {
    const { ctx: c, master: out } = getOutput();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    g.gain.setValueAtTime(0, start);
    // divisé par le gain général pour garder le niveau voulu
    g.gain.linearRampToValueAtTime(peak / out.gain.value, start + 0.05);
    g.gain.setValueAtTime(peak / out.gain.value, start + seconds - 0.05);
    g.gain.linearRampToValueAtTime(0, start + seconds);
    osc.connect(g).connect(out);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
    track(osc, start + seconds);
  });
}

/** Bip d'oscillateur d'une demi-seconde (page Diagnostic) : teste la sortie sans passer par les notes enregistrées. */
export function playBeep(): void {
  guard('bip', () => {
    const { ctx: c, master: out } = getOutput();
    const osc = c.createOscillator();
    const g = c.createGain();
    g.gain.value = 0.25;
    osc.connect(g).connect(out);
    osc.start();
    osc.stop(c.currentTime + 0.5);
    track(osc, c.currentTime + 0.5);
  });
}

/** Accès au contexte audio partagé (lecteurs, micro). */
export const getAudioContext = (): AudioContext => getOutput().ctx;
