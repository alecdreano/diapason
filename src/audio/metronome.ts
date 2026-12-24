import { BeatClock, type ClockConfig, type Tick } from './beatClock';
import { peekContext } from './context';
import { type ClickKind, type ClickTimbre, audioNow, onStopAll, scheduleClick, setBusy } from './engine';

export interface MetronomeConfig extends ClockConfig {
  /** Marquer le premier temps de chaque mesure. */
  accent: boolean;
  /** 0 à 1. */
  volume: number;
  /** Force de chaque temps de la mesure (3 fort, 2 moyen, 1 faible, 0 muet). Sans cette liste : fort sur le premier temps si `accent`, faible ailleurs. */
  accents?: readonly number[];
  /** Timbre du clic (classique par défaut). */
  timbre?: ClickTimbre;
}

const LOOKAHEAD = 0.12; // secondes planifiées à l'avance
const INTERVAL_MS = 25;

/**
 * Métronome : planifie les clics sur l'horloge audio (précis), pas sur des minuteurs JavaScript (approximatifs).
 * `onTick` sert uniquement à l'affichage et est déclenché au moment où le clic sonne.
 */
export class Metronome {
  private clock: BeatClock | null = null;
  private ctx: AudioContext | null = null;
  private timer: number | undefined;
  private visuals = new Set<number>();
  private cfg: MetronomeConfig | null = null;
  private offStopAll: (() => void) | null = null;
  /** Appelé quand la coupure générale arrête le métronome (pour remettre l'interface à zéro). */
  onHalt?: () => void;

  /** `onSchedule` est appelé pour chaque tick planifié, avec l'instant audio « maintenant » : sert à planifier d'autres sons (accords) sur la même horloge. */
  constructor(
    private onTick: (t: Tick) => void,
    private onSchedule?: (t: Tick, now: number) => void,
  ) {}

  get running(): boolean {
    return this.clock !== null;
  }

  start(cfg: MetronomeConfig): void {
    this.stop();
    this.cfg = cfg;
    this.clock = new BeatClock(cfg, audioNow() + 0.06);
    this.ctx = peekContext();
    setBusy(this, true);
    this.offStopAll = onStopAll(() => {
      if (!this.clock) return;
      this.stop();
      this.onHalt?.();
    });
    this.pump();
    this.timer = window.setInterval(() => this.pump(), INTERVAL_MS);
  }

  update(cfg: MetronomeConfig): void {
    this.cfg = cfg;
    this.clock?.update(cfg);
  }

  stop(): void {
    window.clearInterval(this.timer);
    this.visuals.forEach((id) => window.clearTimeout(id));
    this.visuals.clear();
    this.clock = null;
    this.offStopAll?.();
    this.offStopAll = null;
    setBusy(this, false);
  }

  private pump(): void {
    if (!this.clock || !this.cfg) return;
    const now = audioNow();
    const ctx = peekContext();
    if (ctx !== this.ctx) {
      // Contexte audio remplacé : son horloge repart de zéro, la pulsation reprend sur la nouvelle.
      this.ctx = ctx;
      this.clock = new BeatClock(this.cfg, now + 0.06);
      this.visuals.forEach((id) => window.clearTimeout(id));
      this.visuals.clear();
    }
    for (const tick of this.clock.collect(now + LOOKAHEAD)) {
      const { accent, volume, accents, timbre } = this.cfg;
      const level = accents?.[tick.beat] ?? (tick.beat === 0 && accent ? 3 : 1);
      const kind: ClickKind = tick.sub > 0 ? 'sub' : level >= 3 ? 'accent' : level === 2 ? 'medium' : 'beat';
      // Un temps muet ne sonne pas (ses subdivisions, elles, sonnent) ; l'affichage, lui, suit toujours.
      if (volume > 0 && (tick.sub > 0 || level > 0)) scheduleClick(tick.time, kind, volume, false, timbre);
      this.onSchedule?.(tick, now);
      const id = window.setTimeout(
        () => {
          this.visuals.delete(id);
          this.onTick(tick);
        },
        Math.max(0, (tick.time - now) * 1000),
      );
      this.visuals.add(id);
    }
  }
}
