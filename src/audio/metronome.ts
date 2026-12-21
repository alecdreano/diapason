import { BeatClock, type ClockConfig, type Tick } from './beatClock';
import { audioNow, onStopAll, scheduleClick, setBusy } from './engine';

export interface MetronomeConfig extends ClockConfig {
  /** Marquer le premier temps de chaque mesure. */
  accent: boolean;
  /** 0 à 1. */
  volume: number;
}

const LOOKAHEAD = 0.12; // secondes planifiées à l'avance
const INTERVAL_MS = 25;

/**
 * Métronome : planifie les clics sur l'horloge audio (précis), pas sur des minuteurs JavaScript (approximatifs).
 * `onTick` sert uniquement à l'affichage et est déclenché au moment où le clic sonne.
 */
export class Metronome {
  private clock: BeatClock | null = null;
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
    for (const tick of this.clock.collect(now + LOOKAHEAD)) {
      const { accent, volume } = this.cfg;
      const kind = tick.sub > 0 ? 'sub' : tick.beat === 0 && accent ? 'accent' : 'beat';
      if (volume > 0) scheduleClick(tick.time, kind, volume);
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
