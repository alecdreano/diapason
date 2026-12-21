/**
 * Horloge de pulsation : calcule les instants des temps, sans jamais toucher au navigateur.
 * Le métronome (et plus tard les exercices de rythme) la consultent pour planifier le son
 * à l'avance sur l'horloge audio — c'est ce qui rend la pulsation régulière.
 */
export interface ClockConfig {
  bpm: number;
  beatsPerBar: number;
  /** Divisions par temps : 1 = noires, 2 = croches, 3 = triolets, 4 = doubles croches. */
  subdivision: number;
}

export interface Tick {
  /** Instant (en secondes, sur l'horloge de référence). */
  time: number;
  /** Numéro du temps dans la mesure (0 = premier temps). */
  beat: number;
  /** Numéro de la subdivision dans le temps (0 = sur le temps). */
  sub: number;
}

export const BPM_MIN = 30;
export const BPM_MAX = 240;
export const clampBpm = (bpm: number): number => Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(bpm)));

export class BeatClock {
  private step = 0;
  private next: number;

  constructor(
    private cfg: ClockConfig,
    startTime: number,
  ) {
    this.next = startTime;
  }

  /** Change les réglages ; le tempo s'applique dès le prochain tick. */
  update(cfg: ClockConfig): void {
    this.cfg = cfg;
    this.step %= cfg.beatsPerBar * cfg.subdivision;
  }

  /** Renvoie tous les ticks dont l'instant est inférieur à `until`, et avance l'horloge. */
  collect(until: number): Tick[] {
    const out: Tick[] = [];
    while (this.next < until) {
      const { beatsPerBar, subdivision, bpm } = this.cfg;
      out.push({ time: this.next, beat: Math.floor(this.step / subdivision), sub: this.step % subdivision });
      this.step = (this.step + 1) % (beatsPerBar * subdivision);
      this.next += 60 / bpm / subdivision;
    }
    return out;
  }
}

/** Tempo moyen (BPM) d'une série de tapotements (horodatages en ms). Repart de zéro après une pause de plus de 2 s. */
export function tapTempo(taps: readonly number[]): number | null {
  const recent: number[] = [];
  for (let i = taps.length - 1; i >= 0 && recent.length < 6; i--) {
    if (recent.length > 0 && recent[0]! - taps[i]! > 2000) break;
    recent.unshift(taps[i]!);
  }
  if (recent.length < 2) return null;
  const mean = (recent[recent.length - 1]! - recent[0]!) / (recent.length - 1);
  return clampBpm(60000 / mean);
}

const TEMPO_NAMES: readonly [number, string][] = [
  [40, 'Grave'],
  [60, 'Largo'],
  [66, 'Larghetto'],
  [76, 'Adagio'],
  [108, 'Andante'],
  [120, 'Moderato'],
  [156, 'Allegro'],
  [176, 'Vivace'],
  [200, 'Presto'],
];
/** Nom italien usuel du tempo (Andante, Allegro…). */
export function tempoName(bpm: number): string {
  for (const [limit, name] of TEMPO_NAMES) if (bpm < limit) return name;
  return 'Prestissimo';
}
