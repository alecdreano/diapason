import { getOutput, noteSound } from './context';
import { decodeBytes, fetchSound, track } from './engine';

/**
 * Batterie acoustique enregistrée (Virtuosity Drums, CC0 ; fichiers `public/sounds/drums/<coup>-<couche>-<a|b|c|d>.mp3`) et petites
 * percussions : claquement de mains (body_percussion, CC0) et shaker (Dim Cabasa, CC BY 4.0).
 * Chaque coup existe en plusieurs nuances (couches) et en plusieurs prises (a, b…) qu'on alterne, pour éviter l'effet « mitraillette ».
 */
export type Hit = 'kick' | 'snare' | 'rim' | 'hat' | 'ride' | 'clap' | 'shaker';

/** Nombre de couches de nuance et de prises par coup, et niveau relatif dans le mixage. */
const KIT: Record<Hit, { layers: number; takes: number; level: number }> = {
  kick: { layers: 4, takes: 2, level: 0.95 },
  snare: { layers: 4, takes: 2, level: 0.8 },
  rim: { layers: 3, takes: 1, level: 0.7 },
  hat: { layers: 4, takes: 2, level: 0.9 },
  ride: { layers: 3, takes: 2, level: 0.85 },
  clap: { layers: 2, takes: 2, level: 0.55 },
  // une seule couche enregistrée : l'intensité règle le volume
  shaker: { layers: 1, takes: 4, level: 0.5 },
};

/** Fichiers de chaque coup (relatifs à `public/sounds/drums/`, sans l'extension) : pour les tests et le chargement. */
export const KIT_FILES: readonly string[] = (Object.entries(KIT) as [Hit, (typeof KIT)[Hit]][]).flatMap(([hit, d]) =>
  Array.from({ length: d.layers * d.takes }, (_, i) => `${hit}-${Math.floor(i / d.takes) + 1}-${'abcd'[i % d.takes]}`),
);

const buffers = new Map<string, AudioBuffer>();
let loading: Promise<boolean> | null = null;

const fileName = (hit: Hit, layer: number, take: number): string => `${hit}-${layer + 1}-${'abcd'[take]}`;

/** Télécharge et décode la batterie (une seule fois). Renvoie faux si rien n'a pu être chargé. */
export function loadKit(): Promise<boolean> {
  if (loading) return loading;
  loading = Promise.all(
    KIT_FILES.map(async (name) => {
      try {
        const bytes = await fetchSound(`sounds/drums/${name}.mp3`);
        if (bytes) buffers.set(name, await decodeBytes(null, bytes));
      } catch {
        /* coup manquant : on l'ignore */
      }
    }),
  ).then(() => {
    const ok = buffers.size > 0;
    if (!ok) loading = null; // hors-ligne la première fois : on réessaiera
    return ok;
  });
  return loading;
}

export const isKitReady = (): boolean => buffers.size > 0;

const turn: Partial<Record<Hit, number>> = {};

/** Joue un coup à l'instant `t` (horloge du contexte) avec l'intensité `vel` (0 à 1) ; la nuance choisit la couche enregistrée. */
export function playHit(ctx: AudioContext, out: AudioNode, hit: Hit, vel: number, t: number): AudioBufferSourceNode | undefined {
  const d = KIT[hit];
  const v = Math.min(1, Math.max(0, vel));
  const layer = Math.min(d.layers - 1, Math.floor(v * d.layers));
  const take = (turn[hit] = ((turn[hit] ?? -1) + 1) % d.takes);
  const buffer = buffers.get(fileName(hit, layer, take)) ?? buffers.get(fileName(hit, layer, 0));
  if (!buffer) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.value = d.level * (d.layers === 1 ? 0.35 + 0.65 * v : 1);
  src.connect(g).connect(out);
  src.start(t);
  return src;
}

/** Coup sur la sortie générale, pour les modules hors de `src/audio/` : le contexte est redemandé à chaque coup (il est jetable). */
export function playHitOnMaster(hit: Hit, vel: number, t: number): void {
  const { ctx, master } = getOutput();
  noteSound(t - ctx.currentTime + 1);
  const src = playHit(ctx, master, hit, vel, t);
  if (src) track(src, t + (src.buffer?.duration ?? 1)); // « Arrêter » et « tout couper » retirent aussi les coups programmés
}
