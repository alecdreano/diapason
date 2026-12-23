import { decodeBytes } from './engine';

/**
 * Batterie acoustique enregistrée (Virtuosity Drums, CC0 ; fichiers `public/sounds/drums/<coup>-<couche>-<a|b>.mp3`).
 * Chaque coup existe en plusieurs nuances (couches) et en deux prises (a/b) qu'on alterne, pour éviter l'effet « mitraillette ».
 */
export type Hit = 'kick' | 'snare' | 'rim' | 'hat' | 'ride';

/** Nombre de couches de nuance et de prises par coup, et niveau relatif dans le mixage. */
const KIT: Record<Hit, { layers: number; takes: number; level: number }> = {
  kick: { layers: 4, takes: 2, level: 0.95 },
  snare: { layers: 4, takes: 2, level: 0.8 },
  rim: { layers: 3, takes: 1, level: 0.7 },
  hat: { layers: 4, takes: 2, level: 0.9 },
  ride: { layers: 3, takes: 2, level: 0.85 },
};

const buffers = new Map<string, AudioBuffer>();
let loading: Promise<boolean> | null = null;

const fileName = (hit: Hit, layer: number, take: number): string => `${hit}-${layer + 1}-${'ab'[take]}`;

/** Télécharge et décode la batterie (une seule fois). Renvoie faux si rien n'a pu être chargé. */
export function loadKit(): Promise<boolean> {
  if (loading) return loading;
  const names: string[] = [];
  for (const [hit, d] of Object.entries(KIT) as [Hit, (typeof KIT)[Hit]][])
    for (let l = 0; l < d.layers; l++) for (let t = 0; t < d.takes; t++) names.push(fileName(hit, l, t));
  loading = Promise.all(
    names.map(async (name) => {
      try {
        const res = await fetch(`sounds/drums/${name}.mp3`);
        if (!res.ok) return;
        buffers.set(name, await decodeBytes(null, await res.arrayBuffer()));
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
export function playHit(ctx: AudioContext, out: AudioNode, hit: Hit, vel: number, t: number): void {
  const d = KIT[hit];
  const v = Math.min(1, Math.max(0, vel));
  const layer = Math.min(d.layers - 1, Math.floor(v * d.layers));
  const take = (turn[hit] = ((turn[hit] ?? -1) + 1) % d.takes);
  const buffer = buffers.get(fileName(hit, layer, take)) ?? buffers.get(fileName(hit, layer, 0));
  if (!buffer) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const g = ctx.createGain();
  g.gain.value = d.level;
  src.connect(g).connect(out);
  src.start(t);
}
