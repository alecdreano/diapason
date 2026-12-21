/**
 * Son de guitare folk (cordes acier) synthétisé : cordes pincées (Karplus-Strong) enrichies de ce qui
 * fait le timbre d'une acoustique — deux polarisations de la corde qui battent légèrement, pincement près
 * de la rosace, clic du médiator, puis résonances de la caisse. Fonction pure, testable en Node.
 * C'est une approximation : seule l'oreille juge du résultat.
 */
import { pluck } from './karplus';

export interface FolkOptions {
  frequency: number;
  sampleRate: number;
  duration?: number;
  /** Désactive les résonances de la caisse (pour les tests et la comparaison). */
  body?: boolean;
}

type Biquad = readonly [b0: number, b1: number, b2: number, a1: number, a2: number];

/** Filtre en cloche (formules « Audio EQ Cookbook ») : renforce ou creuse une zone autour de f0. */
function peaking(f0: number, gainDb: number, q: number, sr: number): Biquad {
  const A = Math.pow(10, gainDb / 40);
  const w = (2 * Math.PI * f0) / sr;
  const alpha = Math.sin(w) / (2 * q);
  const cos = Math.cos(w);
  const a0 = 1 + alpha / A;
  return [(1 + alpha * A) / a0, (-2 * cos) / a0, (1 - alpha * A) / a0, (-2 * cos) / a0, (1 - alpha / A) / a0];
}

function applyBiquad(x: Float32Array, [b0, b1, b2, a1, a2]: Biquad): void {
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  for (let n = 0; n < x.length; n++) {
    const xn = x[n] ?? 0;
    const y = b0 * xn + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = xn;
    y2 = y1;
    y1 = y;
    x[n] = y;
  }
}

/** Résonances d'une dreadnought : air de la caisse (~100 Hz), table (~200 Hz), dos (~290 Hz), creux médium, présence. */
const BODY = [
  { f: 100, gain: 7, q: 4 },
  { f: 200, gain: 5, q: 3.5 },
  { f: 290, gain: 3, q: 3 },
  { f: 480, gain: -3, q: 1.4 },
  { f: 2400, gain: 3, q: 0.9 },
] as const;

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function folkPluck({ frequency, sampleRate, duration = 3.6, body = true }: FolkOptions): Float32Array<ArrayBuffer> {
  if (!(frequency > 0) || !(sampleRate > 0)) throw new Error("Fréquence ou taux d'échantillonnage invalide");
  // Les graves durent plus longtemps que les aigus (un peu moins que la synthèse « classique » : une acoustique s'éteint plus vite).
  const decay = Math.max(1, Math.min(3.8, 3.8 - (frequency - 80) / 280));
  const cents = (c: number) => frequency * Math.pow(2, c / 1200);
  // Deux polarisations : la seconde est un peu plus désaccordée et s'éteint plus vite — d'où la « vie » de la note.
  const a = pluck({ frequency: cents(0.8), sampleRate, duration, decaySeconds: decay, brightness: 0.8, pickPosition: 0.14, seed: Math.round(frequency * 1000) });
  const b = pluck({ frequency: cents(-0.8), sampleRate, duration, decaySeconds: decay * 0.55, brightness: 0.7, pickPosition: 0.14, seed: Math.round(frequency * 1000) + 7 });
  const out = new Float32Array(a.length);
  for (let i = 0; i < out.length; i++) out[i] = (a[i] ?? 0) + 0.55 * (b[i] ?? 0);

  // Clic du médiator : quelques millisecondes de bruit dérivé (passe-haut), très bref.
  const rand = mulberry32(Math.round(frequency * 31));
  const clickLen = Math.floor(0.006 * sampleRate);
  let prev = 0;
  for (let i = 0; i < clickLen; i++) {
    const n = rand() * 2 - 1;
    const hp = n - prev;
    prev = n;
    out[i] = (out[i] ?? 0) + hp * 0.22 * (1 - i / clickLen);
  }

  if (body) for (const r of BODY) applyBiquad(out, peaking(r.f, r.gain, r.q, sampleRate));

  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.9 / peak : 1;
  const fade = Math.floor(0.08 * sampleRate);
  for (let n = 0; n < out.length; n++) {
    const tail = out.length - n;
    out[n] = (out[n] ?? 0) * gain * (tail < fade ? tail / fade : 1);
  }
  return out;
}
