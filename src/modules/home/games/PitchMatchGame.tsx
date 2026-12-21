import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { onStopAll, playNote, setToneFrequency, startTone, stopAll, stopTone } from '@/audio/engine';
import { midiToFrequency } from '@/theory';
import {
  DIFFICULTIES,
  centsToFrequency,
  clamp,
  drawRound,
  formatSignedCents,
  midiToNoteName,
  quantize,
  sanitizeSettings,
  scoreRound,
  visualCycles,
  type PitchSettings,
  type RoundScore,
  type RoundSpec,
} from './pitchMatchLogic';
import './pitchMatch.css';
import { GameActions } from './GameActions';

type Phase = 'idle' | 'play' | 'result';
interface RoundResult extends RoundScore {
  midi: number;
}

const REFERENCE_MS = 1800;
const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function PitchMatchGame() {
  const { fmt } = usePreferences();
  const [settings] = useState<PitchSettings>(() => sanitizeSettings(null));
  const [phase, setPhase] = useState<Phase>('idle');
  const [round, setRound] = useState(0);
  const [spec, setSpec] = useState<RoundSpec | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [value, setValueState] = useState(0);
  const [submitted, setSubmitted] = useState(0);
  const [glide, setGlide] = useState(false);
  const [toneOn, setToneOn] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [refGone, setRefGone] = useState(false);

  const diff = DIFFICULTIES[settings.difficulty];
  const specRef = useRef<RoundSpec | null>(null);
  const valueRef = useRef(0);
  const toneRef = useRef(false);
  const phaseRef = useRef<Phase>('idle');
  const usedRef = useRef<number[]>([]);
  const timers = useRef<number[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startVal: number } | null>(null);
  phaseRef.current = phase;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const later = (fn: () => void, ms: number): void => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearTimers = (): void => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  // Sécurité son : on coupe le son continu en quittant le jeu et à la coupure générale.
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
        setToneOn(false);
      }),
    [],
  );

  const baseHz = spec ? midiToFrequency(spec.midi) : 440;
  const refAvailable = !settings.memory || !refGone;

  // --- Réglage de la hauteur --------------------------------------------------------------------------

  const setValue = useCallback((v: number): void => {
    const s = specRef.current;
    if (!s) return;
    const res = DIFFICULTIES[settingsRef.current.difficulty].resolution;
    const next = clamp(quantize(v, res), s.windowMin, s.windowMax);
    valueRef.current = next;
    setValueState(next);
    if (toneRef.current) setToneFrequency(centsToFrequency(midiToFrequency(s.midi), next));
  }, []);
  const ensureTone = (): void => {
    const s = specRef.current;
    if (!s || toneRef.current || phaseRef.current !== 'play') return;
    toneRef.current = true;
    setToneOn(true);
    startTone(centsToFrequency(midiToFrequency(s.midi), valueRef.current));
  };
  const toggleTone = (): void => {
    if (toneRef.current) {
      stopTone();
      toneRef.current = false;
      setToneOn(false);
    } else ensureTone();
  };

  const nudge = (delta: number): void => {
    ensureTone();
    setValue(valueRef.current + delta);
  };

  // Molette : écouteur non passif pour pouvoir bloquer le défilement de la page.
  const nudgeRef = useRef(nudge);
  nudgeRef.current = nudge;
  const wheelRef = useRef<(e: WheelEvent) => void>(() => {});
  wheelRef.current = (e) => {
    if (phaseRef.current !== 'play') return;
    e.preventDefault();
    const step = DIFFICULTIES[settingsRef.current.difficulty].step;
    const dir = e.deltaY === 0 ? e.deltaX : e.deltaY;
    setValue(valueRef.current - Math.sign(dir) * Math.min(3, Math.max(0.25, Math.abs(dir) / 60)) * step);
  };
  const ribbonShown = phase === 'play' || phase === 'result';
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const on = (e: WheelEvent): void => wheelRef.current(e);
    el.addEventListener('wheel', on, { passive: false });
    return () => el.removeEventListener('wheel', on);
  }, [ribbonShown]);

  // --- Déroulé ----------------------------------------------------------------------------------------

  const startRound = (index: number, used: number[]): void => {
    clearTimers();
    stopAll();
    const next = drawRound(settings, Math.random, used);
    usedRef.current = [...used, next.midi];
    specRef.current = next;
    valueRef.current = next.start;
    toneRef.current = false;
    setSpec(next);
    setValueState(next.start);
    setToneOn(false);
    setGlide(false);
    setRefGone(false);
    setRound(index);
    phaseRef.current = 'play';
    setPhase('play');
    playNote(next.midi, { gain: 0.9, cutMs: REFERENCE_MS });
    later(() => setRefGone(true), REFERENCE_MS);
    later(ensureTone, REFERENCE_MS + 250);
  };

  const startSeries = (): void => {
    setResults([]);
    startRound(0, []);
  };

  const validate = (): void => {
    const s = specRef.current;
    if (!s || phaseRef.current !== 'play') return;
    stopTone();
    toneRef.current = false;
    setToneOn(false);
    const score = scoreRound(valueRef.current, diff.tolerance);
    setResults((r) => [...r, { ...score, midi: s.midi }]);
    setSubmitted(valueRef.current);
    phaseRef.current = 'result';
    setPhase('result');
    // La poignée glisse vers la cible : on laisse un cadre au navigateur avant de changer sa position.
    later(() => setGlide(true), 60);
  };

  const next = (): void => startRound(round + 1, usedRef.current);

  // --- Ruban : pointeur et clavier ---------------------------------------------------------------------

  const span = spec ? spec.windowMax - spec.windowMin : 1;
  const pct = (v: number): number => (spec ? ((v - spec.windowMin) / span) * 100 : 0);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (phase !== 'play' || !spec || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const onHandle = !!(e.target as HTMLElement).closest('.g-pitch-handle');
    e.currentTarget.setPointerCapture(e.pointerId);
    ensureTone();
    const startVal = onHandle ? valueRef.current : spec.windowMin + ((e.clientX - rect.left) / rect.width) * span;
    dragRef.current = { startX: e.clientX, startVal };
    setDragging(true);
    setValue(startVal);
    (e.currentTarget.querySelector('.g-pitch-handle') as HTMLElement | null)?.focus({ preventScroll: true });
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    const d = dragRef.current;
    if (!d || !spec || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    // Maj = réglage fin (un dixième de la vitesse).
    setValue(d.startVal + ((e.clientX - d.startX) / rect.width) * span * (e.shiftKey ? 0.1 : 1));
  };
  const endDrag = (): void => {
    dragRef.current = null;
    setDragging(false);
  };
  const onKeyDown = (e: React.KeyboardEvent): void => {
    if (phase !== 'play') return;
    const big = e.shiftKey ? 10 : 1;
    let handled = true;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nudge(diff.step * big);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nudge(-diff.step * big);
    else if (e.key === 'PageUp') nudge(100);
    else if (e.key === 'PageDown') nudge(-100);
    else if (e.key === 'Enter') validate();
    else if (e.key === ' ') toggleTone();
    else handled = false;
    if (handled) e.preventDefault();
  };

  // --- Ondes et battements (canvas) ---------------------------------------------------------------------

  const aidActive = settings.aid && refAvailable;
  const showViz = phase === 'result' || (phase === 'play' && aidActive);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vizState = useRef({ baseHz: 440 });
  vizState.current.baseHz = baseHz;
  const redrawRef = useRef<((t: number) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !showViz) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const css = getComputedStyle(canvas);
    const color = (name: string): string => css.getPropertyValue(name).trim() || '#888';
    const col = {
      ink: color('--paper'),
      faint: color('--ink-3'),
      line: color('--line'),
      accent: color('--accent'),
      soft: color('--accent-soft'),
    };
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

    let raf = 0;

    const draw = (t: number): void => {
      ctx.clearRect(0, 0, w, h);
      const cents = valueRef.current;
      const cy = h / 2 + 8;
      const amp = h * 0.3;
      const wave = (cycles: number, stroke: string, width: number, alpha: number): void => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const y = cy - amp * Math.sin(2 * Math.PI * (cycles * (x / w) - 0.25 * cycles * t));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1;
      };
      wave(visualCycles(0), col.ink, 5, 0.16); // référence en filigrane
      wave(visualCycles(cents), col.accent, 2.25, 1); // ta onde
    };

    const frame = (now: number): void => {
      draw(now / 1000);
      raf = requestAnimationFrame(frame);
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    ro.observe(canvas);
    redrawRef.current = still ? draw : null;
    if (still) draw(0);
    else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      redrawRef.current = null;
      ro.disconnect();
    };
  }, [showViz]);

  // Mouvement réduit : le dessin statique suit la valeur.
  useEffect(() => {
    redrawRef.current?.(0);
  }, [value, baseHz]);

  // --- Rendu --------------------------------------------------------------------------------------------

  const target = spec ? midiToNoteName(spec.midi) : null;
  const targetName = target ? `${fmt(target.note)}${target.octave}` : '';
  const last = results[results.length - 1];
  const ticks = useMemo(() => {
    if (!spec) return [];
    const out: number[] = [];
    // Repères ancrés sur le bord gauche de la fenêtre, jamais sur la cible (sinon ils la trahiraient).
    for (let v = spec.windowMin; v <= spec.windowMax; v += 100) out.push(v);
    return out;
  }, [spec]);

  const summary = `Tolérance ±${diff.tolerance} cents`;

  if (phase === 'idle') {
    return (
      <div className="g-pitch">
        <div className="g-pitch-intro">
          <p className="g-pitch-lead">Écoute une note, puis retrouve-la avec ton oreille.</p>
          <button type="button" className="btn" onClick={startSeries}>
            Jouer
          </button>
        </div>
      </div>
    );
  }

  const inResult = phase === 'result';
  const handleAt = inResult ? (glide ? 0 : submitted) : value;
  const hitClass = last ? String(last.hit) : 'false';
  const lo = Math.min(submitted, 0);
  const hi = Math.max(submitted, 0);

  return (
    <div className="g-pitch">
      <div className="g-pitch-head">
        <span className="g-pitch-label">
          Manche {round + 1} · {summary}
        </span>
      </div>

      <div className="g-pitch-stage">
        <div className="g-pitch-viz">
          {showViz ? (
            <>
              <canvas ref={canvasRef} className="g-pitch-canvas" aria-hidden="true" />
              <div className="g-pitch-viz-tags" aria-hidden="true">
                <span>Référence (filigrane)</span>
                <span className="mine">Ton son</span>
              </div>
            </>
          ) : (
            <div className="g-pitch-blind">
              <strong>{settings.aid ? 'Référence effacée' : 'À l’oreille seulement'}</strong>
              <span>
                {settings.aid
                  ? 'Plus d’ondes : fie-toi à ta mémoire de la note et aux battements que tu entends.'
                  : 'Aucun repère visuel : écoute les battements ralentir quand tu te rapproches.'}
              </span>
            </div>
          )}
        </div>

        <div
          className="g-pitch-ribbon"
          ref={trackRef}
          data-locked={inResult}
          data-dragging={dragging}
          data-sounding={toneOn}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <div className="g-pitch-rail" />
          {ticks.map((v) => (
            <span key={v} className="g-pitch-tick" style={{ left: `${pct(v)}%` }} />
          ))}
          {inResult && target && (
            <>
              <span className="g-pitch-gap" style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }} />
              <span className="g-pitch-mark" data-kind="yours" style={{ left: `${pct(submitted)}%` }}>
                <span className="g-pitch-mark-dot" />
                <span className="g-pitch-mark-tag">ta réponse</span>
              </span>
              <span className="g-pitch-mark" data-kind="target" style={{ left: `${pct(0)}%` }}>
                <span className="g-pitch-mark-name">{targetName}</span>
                <span className="g-pitch-mark-dot" />
              </span>
            </>
          )}
          <div
            className="g-pitch-handle"
            data-glide={inResult && glide}
            style={{ left: `${pct(handleAt)}%` }}
            role="slider"
            tabIndex={inResult ? -1 : 0}
            aria-label="Hauteur de ton son : flèches pour ajuster, Maj pour aller plus vite, Entrée pour valider"
            aria-valuemin={0}
            aria-valuemax={Math.round(span)}
            aria-valuenow={Math.round(value - (spec?.windowMin ?? 0))}
            aria-valuetext="Position sur le ruban (la cible reste cachée)"
            aria-disabled={inResult}
            onKeyDown={onKeyDown}
          >
            <span className="g-pitch-knob" />
          </div>
        </div>

        {phase === 'play' ? (
          <GameActions primary={{ label: 'Valider', onClick: validate }} />
        ) : (
          last && (
            <div className="g-pitch-result" role="status">
              <div className="g-pitch-error">
                <span className="g-pitch-error-num" data-hit={hitClass}>
                  {last.direction === 'exact' ? 'Pile !' : formatSignedCents(last.signed)}
                </span>
                <span className="g-pitch-stars" aria-label={`${last.stars} étoile${last.stars > 1 ? 's' : ''} sur 3`}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={i < last.stars ? '' : 'off'}>
                      ★
                    </span>
                  ))}
                </span>
              </div>
              <p className="g-pitch-answer">
                La réponse juste : <b>{targetName}</b>.{' '}
                {last.direction === 'exact'
                  ? 'Tu as retrouvé la note à l’oreille.'
                  : `Ton son était un peu trop ${last.direction === 'high' ? 'aigu' : 'grave'}${last.hit ? ', mais dans la tolérance' : ''}.`}
              </p>
              <GameActions primary={{ label: 'Continuer', onClick: next, autoFocus: true }} />
            </div>
          )
        )}
      </div>
    </div>
  );
}
