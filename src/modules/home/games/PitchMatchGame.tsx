import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import { onStopAll, setToneFrequency, startTone, stopAll, stopTone } from '@/audio/engine';
import {
  GAP_MS,
  LISTEN_MS,
  ROUNDS,
  bestKey,
  clamp,
  dragDelta,
  feedbackFor,
  formatHz,
  formatScore,
  formatSignedCents,
  drawSeries,
  isBetter,
  nearestNote,
  pitchToHz,
  scoreRound,
  seriesScore,
  tierFor,
  wavelengthFor,
  windowOf,
  type RoundScore,
  type RoundSpec,
} from './pitchMatchLogic';
import './pitchMatch.css';

type Phase = 'idle' | 'listen' | 'adjust' | 'result' | 'final';
interface RoundResult extends RoundScore {
  answer: number;
  target: number;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Fréquence que dessine l'onde : tout est piloté par des refs pour ne pas re-rendre à chaque image. */
interface Viz {
  hz: number;
  targetHz: number | null;
  /** 0 (éteint) à 1 (pleine lumière). */
  energy: number;
}

export function PitchMatchGame() {
  const { fmt, level } = usePreferences();
  const { t, locale } = useI18n();
  const win = windowOf(level);

  const [phase, setPhase] = useState<Phase>('idle');
  const [specs, setSpecs] = useState<RoundSpec[]>([]);
  const [round, setRound] = useState(0);
  const [listenIdx, setListenIdx] = useState(0);
  const [value, setValueState] = useState(0);
  const [touched, setTouched] = useState(false);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [heard, setHeard] = useState<'target' | 'yours' | null>(null);
  const [best, setBest] = useState<number | undefined>(() => loadJson<number | undefined>(bestKey(level), undefined));
  const [record, setRecord] = useState(false);

  const phaseRef = useRef<Phase>('idle');
  const specsRef = useRef<RoundSpec[]>([]);
  const valueRef = useRef(0);
  const toneRef = useRef(false);
  const timers = useRef<number[]>([]);
  const dragRef = useRef<{ y: number; t: number } | null>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const viz = useRef<Viz>({ hz: 220, targetHz: null, energy: 0.1 });
  phaseRef.current = phase;

  const later = (fn: () => void, ms: number): void => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = (): void => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  // Sécurité son : on coupe tout en quittant le jeu et à la coupure générale.
  useEffect(
    () => () => {
      stopTone();
      clearTimers();
    },
    [],
  );
  useEffect(
    () =>
      onStopAll(() => {
        toneRef.current = false;
        setHeard(null);
        viz.current.energy = phaseRef.current === 'adjust' ? 0.25 : viz.current.energy;
      }),
    [],
  );

  // --- Sons -------------------------------------------------------------------------------------------------

  const sing = (pitch: number): void => {
    toneRef.current = true;
    viz.current.hz = pitchToHz(pitch);
    startTone(viz.current.hz);
  };
  const hush = (): void => {
    stopTone();
    toneRef.current = false;
  };

  // --- Déroulé ----------------------------------------------------------------------------------------------

  const listenTo = (i: number, list: RoundSpec[]): void => {
    setListenIdx(i);
    setPhase('listen');
    phaseRef.current = 'listen';
    viz.current.targetHz = null;
    viz.current.energy = 1;
    sing(list[i]!.target);
    later(() => {
      hush();
      viz.current.energy = 0.12;
    }, LISTEN_MS);
    later(() => (i + 1 < list.length ? listenTo(i + 1, list) : startAdjust(0, list)), LISTEN_MS + GAP_MS);
  };

  const startAdjust = (i: number, list: RoundSpec[]): void => {
    hush();
    setRound(i);
    valueRef.current = list[i]!.start;
    setValueState(list[i]!.start);
    setTouched(false);
    setHeard(null);
    viz.current.hz = pitchToHz(list[i]!.start);
    viz.current.targetHz = null;
    viz.current.energy = 0.14;
    phaseRef.current = 'adjust';
    setPhase('adjust');
  };

  const startSeries = (): void => {
    clearTimers();
    stopAll();
    const list = drawSeries(level);
    specsRef.current = list;
    setSpecs(list);
    setResults([]);
    setRecord(false);
    setBest(loadJson<number | undefined>(bestKey(level), undefined));
    listenTo(0, list);
  };

  const setValue = (v: number): void => {
    const next = clamp(v, win.min, win.max);
    valueRef.current = next;
    setValueState(next);
    viz.current.hz = pitchToHz(next);
    if (toneRef.current) setToneFrequency(viz.current.hz);
  };
  const touch = (): void => {
    if (phaseRef.current !== 'adjust') return;
    if (!toneRef.current) sing(valueRef.current);
    viz.current.energy = 1;
    setTouched(true);
  };

  const validate = (): void => {
    if (phaseRef.current !== 'adjust') return;
    const spec = specsRef.current[round]!;
    hush();
    const score = scoreRound(valueRef.current, spec.target, level);
    setResults((r) => [...r, { ...score, answer: valueRef.current, target: spec.target }]);
    viz.current.targetHz = pitchToHz(spec.target);
    viz.current.energy = 1;
    setHeard(null);
    phaseRef.current = 'result';
    setPhase('result');
  };

  const next = (): void => {
    hush();
    if (round + 1 < ROUNDS) {
      startAdjust(round + 1, specsRef.current);
      return;
    }
    const total = seriesScore(results.map((r) => r.score));
    const prev = loadJson<number | undefined>(bestKey(level), undefined);
    if (isBetter(total, prev)) {
      saveJson(bestKey(level), total);
      setRecord(prev !== undefined);
    }
    viz.current.targetHz = null;
    viz.current.energy = 0.5;
    phaseRef.current = 'final';
    setPhase('final');
  };

  /** Comparer à l'oreille : la cible ou ta réponse, 1,6 s ; un second appui coupe. */
  const audition = (which: 'target' | 'yours'): void => {
    const r = results[round];
    if (!r) return;
    clearTimers();
    if (heard === which) {
      hush();
      setHeard(null);
      return;
    }
    hush();
    sing(which === 'target' ? r.target : r.answer);
    setHeard(which);
    later(() => {
      hush();
      setHeard(null);
    }, 1600);
  };

  // --- Geste : glisser n'importe où, vitesse = précision -----------------------------------------------------

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (phase !== 'adjust') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    dragRef.current = { y: e.clientY, t: e.timeStamp };
    touch();
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    const d = dragRef.current;
    if (!d || phase !== 'adjust') return;
    setValue(valueRef.current + dragDelta(e.clientY - d.y, e.timeStamp - d.t));
    dragRef.current = { y: e.clientY, t: e.timeStamp };
  };
  const endDrag = (): void => {
    dragRef.current = null;
  };
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (phase !== 'adjust') return;
    const step = e.shiftKey ? 1 : e.altKey ? 0.01 : 0.1;
    let handled = true;
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      touch();
      setValue(valueRef.current + step);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      touch();
      setValue(valueRef.current - step);
    } else if (e.key === 'Enter') validate();
    else if (e.key === ' ') {
      if (toneRef.current) {
        hush();
        viz.current.energy = 0.25;
      } else touch();
    } else handled = false;
    if (handled) e.preventDefault();
  };

  // Molette : écouteur non passif (sinon la page défile).
  const wheelRef = useRef<(e: WheelEvent) => void>(() => {});
  wheelRef.current = (e) => {
    if (phaseRef.current !== 'adjust') return;
    e.preventDefault();
    touch();
    setValue(valueRef.current - (Math.sign(e.deltaY) * Math.min(60, Math.abs(e.deltaY))) / 300);
  };
  useEffect(() => {
    const el = padRef.current;
    if (!el) return;
    const on = (e: WheelEvent): void => wheelRef.current(e);
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, []);

  // --- Rubans (canvas) ---------------------------------------------------------------------------------------

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redraw = useRef<(() => void) | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const css = getComputedStyle(canvas);
    const read = (name: string, fallback: string): string => css.getPropertyValue(name).trim() || fallback;
    const cream = read('--paper', '#f1ede4');
    const accent = read('--g-accent', '#ff6a4d');
    const still = prefersReducedMotion();
    let w = 0;
    let h = 0;
    const resize = (): void => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const LINES = 12;
    let phaseShift = 0;
    let last = 0;
    let energy = viz.current.energy;
    const ribbon = (hz: number, e: number, t: number, color: string, mix: boolean, alpha: number): void => {
      const lambda = wavelengthFor(hz, h);
      const cx = w / 2;
      const base = Math.min(w * 0.3, 120) * (0.35 + 0.65 * e);
      for (let k = 0; k < LINES; k++) {
        const kk = k / (LINES - 1);
        ctx.beginPath();
        for (let y = 0; y <= h; y += 4) {
          const env = Math.pow(Math.sin((Math.PI * y) / h), 0.5);
          const slow = 0.55 + 0.45 * Math.sin((2 * Math.PI * y) / (h * 0.8) + t * 0.35);
          const amp = base * env * slow * (0.45 + 0.55 * kk);
          const x = cx + amp * Math.sin((2 * Math.PI * y) / lambda + t + kk * 0.9);
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = mix ? (kk > 0.5 ? accent : color) : color;
        ctx.globalAlpha = alpha * (0.25 + 0.75 * e) * (0.4 + 0.6 * (1 - Math.abs(kk - 0.5) * 1.2));
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const draw = (): void => {
      ctx.clearRect(0, 0, w, h);
      const v = viz.current;
      if (v.targetHz !== null) ribbon(v.targetHz, energy * 0.8, phaseShift * 0.7, cream, false, 0.32);
      ribbon(v.hz, energy, phaseShift, cream, true, 0.9);
    };
    let raf = 0;
    const frame = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      energy += (viz.current.energy - energy) * Math.min(1, dt * 5);
      phaseShift += dt * (1.2 + 2.2 * energy);
      draw();
      raf = requestAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw();
    });
    ro.observe(canvas);
    if (still) {
      energy = Math.max(0.6, viz.current.energy);
      redraw.current = () => {
        energy = Math.max(0.6, viz.current.energy);
        draw();
      };
      draw();
    } else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      redraw.current = null;
      ro.disconnect();
    };
  }, []);
  useEffect(() => {
    redraw.current?.();
  }, [value, phase]);

  // --- Rendu ------------------------------------------------------------------------------------------------

  const hz = (pitch: number): string => formatHz(pitchToHz(pitch), locale);
  const spec = specs[round];
  const last = results[round];
  const verdict = (score: number): string => t(`home-pitch.v-${tierFor(score)}-${Math.round(score) % 2}`);
  const finalScore = seriesScore(results.map((r) => r.score));

  const note = last && spec ? nearestNote(last.target) : null;
  const noteName = note ? `${fmt(note.note)}${note.octave}` : '';

  return (
    <div className="g-pitch-scene" data-phase={phase}>
      <canvas ref={canvasRef} className="g-pitch-canvas" aria-hidden="true" />

      {/* Zone de geste : tout l'écran, sous les commandes. */}
      <div
        ref={padRef}
        className="g-pitch-pad"
        data-live={phase === 'adjust'}
        role={phase === 'adjust' ? 'slider' : undefined}
        tabIndex={phase === 'adjust' ? 0 : -1}
        aria-label={t('home-pitch.slider')}
        aria-valuemin={Math.round(win.min * 100)}
        aria-valuemax={Math.round(win.max * 100)}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={`${hz(value)} ${t('home-pitch.hz')}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      />

      {phase === 'idle' && (
        <div className="g-pitch-ui g-pitch-intro">
          <p className="g-pitch-kicker">{t('home-pitch.lead-how')}</p>
          <p className="g-pitch-lead">{t('home-pitch.lead')}</p>
          <p className="g-pitch-sub">
            {t(`home-pitch.range-${level}`)}
            {best !== undefined && <> · {t('home-pitch.best', { n: formatScore(best, locale) })}</>}
          </p>
          <button type="button" className="g-pitch-cta" onClick={startSeries}>
            {t('home-pitch.play')}
          </button>
        </div>
      )}

      {phase === 'listen' && (
        <div className="g-pitch-ui" role="status">
          <div className="g-pitch-top">
            <span className="g-pitch-count">{t('home-pitch.listen-count', { n: listenIdx + 1, total: ROUNDS })}</span>
            <span className="g-pitch-prompt">{t('home-pitch.listen')}</span>
          </div>
          <div className="g-pitch-bottom">
            <div className="g-pitch-line">
              <span className="g-pitch-hz">{hz(specs[listenIdx]!.target)}</span>
              <span className="g-pitch-unit">{t('home-pitch.hz')}</span>
            </div>
            <div className="g-pitch-progress" aria-hidden="true">
              <span key={listenIdx} style={{ animationDuration: `${LISTEN_MS}ms` }} />
            </div>
          </div>
        </div>
      )}

      {(phase === 'adjust' || phase === 'result') && (
        <div className="g-pitch-ui">
          <div className="g-pitch-top">
            <span className="g-pitch-count">{t('home-pitch.round-count', { n: round + 1, total: ROUNDS })}</span>
            {phase === 'adjust' ? (
              <span className="g-pitch-prompt" data-quiet={touched}>
                {touched ? t('home-pitch.recreate', { n: round + 1 }) : t('home-pitch.drag-hint')}
              </span>
            ) : (
              last && (
                <div className="g-pitch-score" data-fb={feedbackFor(last.score)} role="status">
                  <span className="g-pitch-score-num">{formatScore(last.score, locale)}</span>
                  <span className="g-pitch-prompt">{verdict(last.score)}</span>
                </div>
              )
            )}
          </div>

          <div className="g-pitch-bottom">
            {/* La ligne « cible » garde sa place pendant le réglage (rien ne saute au résultat). */}
            <div className="g-pitch-line g-pitch-target" data-shown={phase === 'result'}>
              <span className="g-pitch-tag">{t('home-pitch.target')}</span>
              <span className="g-pitch-hz">{last && spec ? hz(last.target) : '0,00'}</span>
              <span className="g-pitch-unit">{t('home-pitch.hz')}</span>
              <button
                type="button"
                className="g-pitch-ear"
                data-on={heard === 'target'}
                tabIndex={phase === 'result' ? 0 : -1}
                aria-label={t('home-pitch.hear-target')}
                onClick={() => audition('target')}
              >
                <PlayIcon on={heard === 'target'} />
              </button>
            </div>
            <div className="g-pitch-row">
              <div className="g-pitch-line" data-dim={phase === 'adjust' && !touched}>
                <span className="g-pitch-hz">{hz(phase === 'result' && last ? last.answer : value)}</span>
                <span className="g-pitch-unit">{t('home-pitch.hz')}</span>
                {phase === 'result' && (
                  <button
                    type="button"
                    className="g-pitch-ear"
                    data-on={heard === 'yours'}
                    aria-label={t('home-pitch.hear-yours')}
                    onClick={() => audition('yours')}
                  >
                    <PlayIcon on={heard === 'yours'} />
                  </button>
                )}
              </div>
              {phase === 'adjust' ? (
                <button type="button" className="g-pitch-go" aria-label={t('home-pitch.confirm')} onClick={validate}>
                  <Arrow />
                </button>
              ) : (
                <button
                  type="button"
                  className="g-pitch-go"
                  aria-label={round + 1 < ROUNDS ? t('home-pitch.next') : t('home-pitch.see-total')}
                  onClick={next}
                  autoFocus
                >
                  <Arrow />
                </button>
              )}
            </div>
            <p className="g-pitch-detail" data-shown={phase === 'result'}>
              {last && note
                ? `${formatSignedCents(last.signed, locale)} · ${
                    last.error < 0.5 ? '' : last.signed > 0 ? t('home-pitch.too-high') : t('home-pitch.too-low')
                  } · ${t('home-pitch.nearest', { note: noteName })}`
                : ' '}
            </p>
          </div>
        </div>
      )}

      {phase === 'final' && (
        <div className="g-pitch-ui" role="status">
          <div className="g-pitch-top">
            <span className="g-pitch-count">{t('home-pitch.final-title')}</span>
            <div className="g-pitch-score" data-fb={feedbackFor(finalScore)}>
              <span className="g-pitch-score-num">{formatScore(finalScore, locale)}</span>
              <span className="g-pitch-prompt">{t(`home-pitch.f-${tierFor(finalScore)}`)}</span>
            </div>
          </div>
          <div className="g-pitch-bottom">
            <p className="g-pitch-record" data-new={record}>
              {record
                ? t('home-pitch.final-best')
                : best !== undefined
                  ? t('home-pitch.final-prev', { n: formatScore(Math.max(best, finalScore), locale) })
                  : ''}
            </p>
            <ol className="g-pitch-rounds" aria-label={t('home-pitch.rounds')}>
              {results.map((r, i) => (
                <li key={i} data-fb={feedbackFor(r.score)}>
                  <span>{i + 1}</span>
                  <span className="g-pitch-rounds-err">{formatSignedCents(r.signed, locale)}</span>
                  <b>{formatScore(r.score, locale)}</b>
                </li>
              ))}
            </ol>
            <button type="button" className="g-pitch-cta" onClick={startSeries} autoFocus>
              {t('home-pitch.again')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function PlayIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {on ? <path d="M8 6h3v12H8zM14 6h3v12h-3z" /> : <path d="M8 5l11 7-11 7z" />}
    </svg>
  );
}
