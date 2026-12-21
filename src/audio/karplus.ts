/**
 * Synthèse de corde pincée par l'algorithme de Karplus-Strong.
 * Fonction pure (aucune dépendance au navigateur) : elle produit un tableau d'échantillons,
 * ce qui permet de la tester en Node et de la jouer ensuite via la Web Audio API.
 *
 * Réglages pensés pour une guitare folk (cordes acier) : attaque brillante, sons graves
 * qui durent plus longtemps que les aigus. Ce n'est PAS un son acoustique réaliste.
 */
export interface PluckOptions {
  frequency: number;
  sampleRate: number;
  /** Durée du rendu en secondes (la note s'éteint naturellement avant). */
  duration?: number;
  /** Temps d'extinction (−60 dB) en secondes ; par défaut dépend de la hauteur. */
  decaySeconds?: number;
  /** 0 = sourd, 1 = très brillant. */
  brightness?: number;
  seed?: number;
  /** Position du pincement le long de la corde (0 à 0,5) : retire les harmoniques de rang multiple de 1/position, comme un médiator près de la rosace. Absent = pas de filtrage. */
  pickPosition?: number;
}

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

export function pluck(opts: PluckOptions): Float32Array<ArrayBuffer> {
  const { frequency, sampleRate } = opts;
  if (!(frequency > 0) || !(sampleRate > 0)) throw new Error("Fréquence ou taux d'échantillonnage invalide");
  const duration = opts.duration ?? 3.2;
  const brightness = opts.brightness ?? 0.55;
  // Les graves résonnent plus longtemps que les aigus.
  const decaySeconds = opts.decaySeconds ?? Math.max(1.2, Math.min(4.5, 4.5 - (frequency - 80) / 250));
  const total = Math.floor(duration * sampleRate);

  // Délai total visé = période P. La boucle compte N échantillons ; le filtre moyenneur
  // (qui lit l'échantillon d'il y a N et celui d'il y a N−1) retire 0,5 échantillon ;
  // un filtre passe-tout apporte le reste (d) pour que la justesse soit exacte.
  const period = sampleRate / frequency;
  const N = Math.floor(period);
  const d = period - N + 0.5; // dans [0,5 ; 1,5[
  const c = (1 - d) / (1 + d);
  // Perte par aller-retour pour obtenir −60 dB au bout de decaySeconds.
  const loopGain = Math.pow(10, (-3 * period) / (sampleRate * decaySeconds));

  // Excitation : bruit lissé (le lissage règle la brillance de l'attaque).
  const rand = mulberry32(opts.seed ?? Math.round(frequency * 1000));
  const ring = new Float32Array(N);
  const smooth = 1 - brightness * 0.9;
  let prev = 0;
  for (let i = 0; i < N; i++) {
    const noise = rand() * 2 - 1;
    prev = prev * smooth + noise * (1 - smooth);
    ring[i] = prev;
  }
  if (opts.pickPosition !== undefined && opts.pickPosition > 0) {
    const k = Math.max(1, Math.round(opts.pickPosition * N));
    const src = ring.slice();
    for (let i = 0; i < N; i++) ring[i] = (src[i] ?? 0) - (src[(i - k + N) % N] ?? 0);
  }
  const mean = ring.reduce((a, b) => a + b, 0) / N;
  for (let i = 0; i < N; i++) ring[i] = (ring[i] ?? 0) - mean;

  const out = new Float32Array(total);
  let idx = 0;
  let xPrev = 0;
  let yPrev = 0;
  for (let n = 0; n < total; n++) {
    const cur = ring[idx] ?? 0;
    const next = ring[(idx + 1) % N] ?? 0;
    out[n] = cur;
    const x = loopGain * 0.5 * (cur + next);
    const y = c * x + xPrev - c * yPrev;
    xPrev = x;
    yPrev = y;
    ring[idx] = y;
    idx = (idx + 1) % N;
  }

  // Normalisation et fondu final pour éviter tout clic.
  let peak = 0;
  for (const s of out) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.9 / peak : 1;
  const fade = Math.floor(0.08 * sampleRate);
  for (let n = 0; n < total; n++) {
    const tail = total - n;
    out[n] = (out[n] ?? 0) * gain * (tail < fade ? tail / fade : 1);
  }
  return out;
}
