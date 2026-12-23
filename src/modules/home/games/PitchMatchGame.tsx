import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { onStopAll, setToneFrequency, startTone, stopAll, stopTone } from '@/audio/engine';
import {
  GAP_MS,
  LISTEN_MS,
  clamp,
  dragDelta,
  feedbackFor,
  formatHz,
  formatScore,
  formatSignedCents,
  drawRound,
  nearestNote,
  pitchToHz,
  scoreRound,
  tierFor,
  wavesFor,
  windowOf,
  type RoundScore,
  type RoundSpec,
} from './pitchMatchLogic';
import { useEmbed } from './kit/embed';
import './pitchMatch.css';

type Phase = 'idle' | 'listen' | 'adjust' | 'result';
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
  const embed = useEmbed();
  const { fmt, level } = usePreferences();
  const { t, locale } = useI18n();
  const win = windowOf(level);

  const [phase, setPhase] = useState<Phase>('idle');
  const [spec, setSpec] = useState<RoundSpec | null>(null);
  const [value, setValueState] = useState(0);
  const [touched, setTouched] = useState(false);
  const [last, setLast] = useState<RoundResult | null>(null);
  const phaseRef = useRef<Phase>('idle');
  const specRef = useRef<RoundSpec | null>(null);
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

  const startAdjust = (sp: RoundSpec): void => {
    hush();
    valueRef.current = sp.start;
    setValueState(sp.start);
    setTouched(false);
    viz.current.hz = pitchToHz(sp.start);
    viz.current.targetHz = null;
    viz.current.energy = 0.14;
    phaseRef.current = 'adjust';
    setPhase('adjust');
  };

  /** Une manche : on entend le son, puis on le retrouve. Les manches s'enchaînent sans fin. */
  const startRound = (previous?: number): void => {
    clearTimers();
    stopAll();
    const sp = drawRound(level, Math.random, previous);
    specRef.current = sp;
    setSpec(sp);
    setLast(null);
    phaseRef.current = 'listen';
    setPhase('listen');
    viz.current.targetHz = null;
    viz.current.energy = 1;
    sing(sp.target);
    later(() => {
      hush();
      viz.current.energy = 0.12;
    }, LISTEN_MS);
    later(() => startAdjust(sp), LISTEN_MS + GAP_MS);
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
    const sp = specRef.current;
    if (!sp || phaseRef.current !== 'adjust') return;
    hush();
    const score = scoreRound(valueRef.current, sp.target, level);
    setLast({ ...score, answer: valueRef.current, target: sp.target });
    viz.current.targetHz = pitchToHz(sp.target);
    viz.current.energy = 1;
    phaseRef.current = 'result';
    setPhase('result');
    embed?.report(true); // séance guidée : compte la manche (jeu inchangé hors séance)
  };

  const next = (): void => startRound(specRef.current?.target);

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
    const ink = read('--ink', '#16150f');
    const accent = read('--accent', '#e4472b');
    const faint = read('--line', '#cfc9bb');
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

    let phaseShift = 0;
    let last = 0;
    let energy = viz.current.energy;
    /** Une corde tendue d'un bord à l'autre : onde stationnaire, plus de ventres quand le son monte, traînée de mouvement diffuse. */
    const trace = (c: number, amp: number, swing: number, harmonic: number): void => {
      const cy = h * 0.4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        const env = Math.pow(Math.sin(Math.PI * u), 0.9);
        const y = cy + amp * env * swing * (Math.sin(2 * Math.PI * c * u) + harmonic * Math.sin(4 * Math.PI * c * u + 1.1 * swing));
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    };
    const string = (hz: number, e: number, t: number, color: string, soft: boolean): void => {
      const c = wavesFor(hz);
      const amp = Math.min(h * 0.17, 130) * (0.12 + 0.88 * e);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = color;
      if (soft) {
        // Traînée : le souvenir du mouvement, de plus en plus pâle.
        for (let k = 9; k >= 1; k--) {
          trace(c, amp, Math.cos(t - k * 0.13), 0.22);
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.3 / (1 + k * 0.55);
          ctx.stroke();
        }
        // Halo : plusieurs traits larges et très transparents, empilés.
        for (const [width, alpha] of [
          [22, 0.04],
          [13, 0.07],
          [7, 0.12],
        ] as const) {
          trace(c, amp, Math.cos(t), 0.22);
          ctx.lineWidth = width;
          ctx.globalAlpha = alpha * (0.4 + 0.6 * e);
          ctx.stroke();
        }
        trace(c, amp, Math.cos(t), 0.22);
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.95;
        ctx.shadowColor = color;
        ctx.shadowBlur = 14;
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else {
        for (let k = 3; k >= 0; k--) {
          trace(c, amp, Math.cos(t - k * 0.16), 0);
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = k === 0 ? 0.5 : 0.12 / k;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    const draw = (): void => {
      ctx.clearRect(0, 0, w, h);
      const v = viz.current;
      const cy = h * 0.4;
      if (v.targetHz !== null) string(v.targetHz, energy * 0.9, phaseShift * 0.8, ink, false);
      string(v.hz, energy, phaseShift, accent, true);
      // Les extrémités se fondent dans le papier.
      ctx.globalCompositeOperation = 'destination-out';
      for (const [x0, x1] of [
        [0, w * 0.18],
        [w, w * 0.82],
      ] as const) {
        const g = ctx.createLinearGradient(x0, 0, x1, 0);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), h);
      }
      ctx.globalCompositeOperation = 'source-over';
      // La corde au repos : un fil très fin.
      ctx.strokeStyle = faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, cy);
      ctx.lineTo(w * 0.92, cy);
      ctx.stroke();
    };
    let raf = 0;
    const frame = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      energy += (viz.current.energy - energy) * Math.min(1, dt * 5);
      phaseShift += dt * (4 + 14 * energy);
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
  const verdict = (score: number): string => t(`home-pitch.v-${tierFor(score)}-${Math.round(score) % 2}`);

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
        {...(phase === 'adjust'
          ? {
              'aria-label': t('home-pitch.slider'),
              'aria-valuemin': Math.round(win.min * 100),
              'aria-valuemax': Math.round(win.max * 100),
              'aria-valuenow': Math.round(value * 100),
              'aria-valuetext': `${hz(value)} ${t('home-pitch.hz')}`,
            }
          : { 'aria-hidden': true })}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      />

      {phase === 'idle' && (
        <div className="g-pitch-ui g-pitch-intro">
          <p className="g-pitch-lead">{t('home-pitch.lead')}</p>
          <button type="button" className="g-pitch-cta" onClick={() => startRound()}>
            {t('home-pitch.play')}
          </button>
        </div>
      )}

      {phase === 'listen' && (
        <div className="g-pitch-ui" role="status">
          <div className="g-pitch-bottom">
            <div className="g-pitch-progress" aria-hidden="true">
              <span key={spec?.target} style={{ animationDuration: `${LISTEN_MS}ms` }} />
            </div>
          </div>
        </div>
      )}

      {(phase === 'adjust' || phase === 'result') && (
        <div className="g-pitch-ui">
          <div className="g-pitch-top">
            {phase === 'adjust' ? (
              <span className="g-pitch-prompt" data-quiet={touched}>
                {touched ? '' : t('home-pitch.drag-hint')}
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
            </div>
            <div className="g-pitch-row">
              <div className="g-pitch-line" data-dim={phase === 'adjust' && !touched}>
                <span className="g-pitch-hz">{hz(phase === 'result' && last ? last.answer : value)}</span>
                <span className="g-pitch-unit">{t('home-pitch.hz')}</span>
              </div>
              {phase === 'adjust' ? (
                <button type="button" className="g-pitch-go" aria-label={t('home-pitch.confirm')} onClick={validate}>
                  <Arrow />
                </button>
              ) : (
                <button type="button" className="g-pitch-go" aria-label={t('home-pitch.next')} onClick={next} autoFocus>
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
