import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { clampBpm, tapTempo, tempoName, type Tick } from '@/audio/beatClock';
import { Metronome } from '@/audio/metronome';
import { trainedBpm, signatureLabel } from '@/audio/signatures';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import { MetronomeSettings, SUBDIVISIONS } from './MetronomeSettings';
import { METRO_KEY, type MetroSettings, normalizeSettings, signatureOf } from './metroSettings';
import { bpmFromWeight, weightDistance } from './pendulum';
import './metro.css';

/* Balancier : pivot en bas, bras vertical au repos, il oscille de ± SWING degrés. */
const PX = 130;
const PY = 268;
const ARM = 216;
const SWING = 24;
const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return [PX + r * Math.sin(a), PY - r * Math.cos(a)] as const;
};

export function MiniMetronome() {
  const { t } = useI18n();
  const [cfg, setCfg] = useState<MetroSettings>(() => normalizeSettings(loadJson<Partial<MetroSettings>>(METRO_KEY, {})));
  const [running, setRunning] = useState(false);
  const [active, setActive] = useState<{ beat: number; sub: number } | null>(null);
  const [step, setStep] = useState(0); // temps écoulés depuis le départ : décide de quel côté part le balancier
  const [draft, setDraft] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const taps = useRef<number[]>([]);
  const metro = useRef<Metronome | null>(null);
  const count = useRef(0);
  const bars = useRef(-1); // mesures déjà jouées (-1 : la première n'a pas encore commencé)
  const svg = useRef<SVGSVGElement>(null);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const patch = useCallback((p: Partial<MetroSettings>) => {
    setCfg((c) => {
      const next = normalizeSettings({ ...c, ...p });
      saveJson(METRO_KEY, next);
      if (metro.current?.running) metro.current.update(next);
      return next;
    });
  }, []);
  const patchRef = useRef(patch);
  patchRef.current = patch;

  if (metro.current === null) {
    metro.current = new Metronome((tick: Tick) => {
      setActive({ beat: tick.beat, sub: tick.sub });
      if (tick.sub !== 0) return;
      count.current += 1;
      setStep(count.current);
      if (tick.beat === 0) {
        // Accélération progressive : à chaque début de mesure, on regarde si un palier est atteint.
        bars.current += 1;
        const c = cfgRef.current;
        const next = trainedBpm(c.bpm, bars.current, c.trainer);
        if (next !== c.bpm) patchRef.current({ bpm: next });
      }
    });
  }
  const engine = metro.current;
  const reset = () => {
    setRunning(false);
    setActive(null);
    setStep(0);
    count.current = 0;
    bars.current = -1;
  };
  engine.onHalt = reset;

  useEffect(() => () => engine.stop(), [engine]);

  const toggle = () => {
    if (engine.running) {
      engine.stop();
      reset();
    } else {
      engine.start(cfgRef.current);
      setRunning(true);
    }
  };

  const tap = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((x) => now - x < 2000), now];
    const bpm = tapTempo(taps.current);
    if (bpm) patch({ bpm });
  };

  const commitDraft = () => {
    if (draft === null) return;
    const n = Number.parseInt(draft, 10);
    if (Number.isFinite(n)) patch({ bpm: clampBpm(n) });
    setDraft(null);
  };

  /* Poids du balancier : on le fait glisser le long de la tige, comme sur un vrai métronome. */
  const dragWeight = (e: ReactPointerEvent<SVGElement>) => {
    const el = svg.current;
    const ctm = el?.getScreenCTM();
    if (!el || !ctm) return;
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    patch({ bpm: bpmFromWeight(Math.hypot(p.x - PX, p.y - PY)) });
  };

  const n = cfg.beatsPerBar;
  const beatMs = 60000 / cfg.bpm;
  const sub = SUBDIVISIONS.find((s) => s.value === cfg.subdivision)!;
  const sig = signatureOf(cfg);
  const downbeat = running && active?.sub === 0 && active.beat === 0;
  const onBeat = running && active?.sub === 0;

  // Le clic sonne quand le balancier ARRIVE à une extrémité : à chaque temps il repart vers l'autre côté, en un temps exactement.
  const angle = running ? (step % 2 === 0 ? SWING : -SWING) : 0;
  const swingMs = running ? (step >= 1 ? beatMs : 140) : 450;

  const wd = weightDistance(cfg.bpm);
  const trackL = polar(-SWING, ARM + 18);
  const trackR = polar(SWING, ARM + 18);

  if (settingsOpen) {
    return (
      <section className={'hm-card hm-metro' + (running ? ' running' : '')} aria-label={t('home.metronome')}>
        <MetronomeSettings cfg={cfg} patch={patch} onDone={() => setSettingsOpen(false)} />
      </section>
    );
  }

  return (
    <section className={'hm-card hm-metro' + (running ? ' running' : '')} aria-label={t('home.metronome')}>
      <header className="hm-head">
        <h2>{t('home.metronome')}</h2>
      </header>

      <div className="mt-bar">
        <button
          type="button"
          className="mt-pill"
          onClick={() => setSettingsOpen(true)}
          aria-label={`${t('home.ms-open')} : ${signatureLabel(sig)}`}
          title={t('home.ms-open')}
        >
          <b>{signatureLabel(sig)}</b>
          {(cfg.subdivision > 1 || cfg.trainer.on) && (
            <span className="mt-tags" aria-hidden="true">
              {cfg.subdivision > 1 && <em>{sub.glyph}</em>}
              {cfg.trainer.on && <em>↗</em>}
            </span>
          )}
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      <div className="mt-tempo">
        <button type="button" className="mt-step" onClick={() => patch({ bpm: cfg.bpm - 5 })} aria-label={t('home.minus5')}>
          −5
        </button>
        <div className="mt-bpm">
          <input
            className="mt-bpm-input"
            inputMode="numeric"
            aria-label={t('home.bpm-label')}
            value={draft ?? String(cfg.bpm)}
            onFocus={(e) => {
              setDraft(String(cfg.bpm));
              e.currentTarget.select();
            }}
            onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
            onBlur={commitDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') {
                setDraft(null);
                e.currentTarget.blur();
              }
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                setDraft(null);
                patch({ bpm: cfg.bpm + (e.key === 'ArrowUp' ? 1 : -1) });
              }
            }}
          />
          <span className="mt-bpm-unit">{tempoName(cfg.bpm)}</span>
        </div>
        <button type="button" className="mt-step" onClick={() => patch({ bpm: cfg.bpm + 5 })} aria-label={t('home.plus5')}>
          +5
        </button>
      </div>

      <div className="mt-stage">
        <svg ref={svg} viewBox="0 0 260 300">
          {/* chemin du balancier et ses deux extrémités */}
          <path
            className="mt-track"
            d={`M${trackL[0].toFixed(1)} ${trackL[1].toFixed(1)} A${ARM + 18} ${ARM + 18} 0 0 1 ${trackR[0].toFixed(1)} ${trackR[1].toFixed(1)}`}
          />
          <circle className="mt-end" cx={trackL[0]} cy={trackL[1]} r="4" />
          <circle className="mt-end" cx={trackR[0]} cy={trackR[1]} r="4" />
          <line className="mt-base" x1={PX - 54} y1={PY + 18} x2={PX + 54} y2={PY + 18} />
          <g
            className="mt-arm"
            style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${PX}px ${PY}px`, transitionDuration: `${swingMs}ms` }}
          >
            <line className="mt-rod" x1={PX} y1={PY} x2={PX} y2={PY - ARM} />
            <circle className={'mt-tip' + (onBeat ? (downbeat ? ' down' : ' beat') : '')} cx={PX} cy={PY - ARM} r="9" />
            {/* Poids : on le fait glisser le long de la tige pour changer le tempo */}
            <g
              className={'mt-weight-g' + (grabbing ? ' grabbing' : '')}
              role="slider"
              tabIndex={0}
              aria-label={t('home.ms-weight')}
              aria-valuemin={30}
              aria-valuemax={240}
              aria-valuenow={cfg.bpm}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp' || e.key === 'ArrowRight') patch({ bpm: cfg.bpm + 1 });
                if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') patch({ bpm: cfg.bpm - 1 });
              }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setGrabbing(true);
                dragWeight(e);
              }}
              onPointerMove={(e) => {
                if (grabbing) dragWeight(e);
              }}
              onPointerUp={() => setGrabbing(false)}
              onPointerCancel={() => setGrabbing(false)}
            >
              <rect className="mt-weight-hit" x={PX - 40} y={PY - wd - 34} width="80" height="68" rx="14" />
              <rect className="mt-weight" x={PX - 16} y={PY - wd - 12} width="32" height="24" rx="7" />
              <path className="mt-grip" d={`M${PX - 7} ${PY - wd - 3}h14M${PX - 7} ${PY - wd + 3}h14`} />
            </g>
          </g>
          <circle className="mt-pivot" cx={PX} cy={PY} r="8" />
        </svg>
      </div>

      <div className="mt-dots" aria-hidden="true">
        {Array.from({ length: n }, (_, i) => (
          <i key={i} className={'l' + (cfg.accents[i] ?? 1) + (running && active?.beat === i ? ' on' : '')} />
        ))}
      </div>

      <div className="mt-actions">
        <button type="button" className="mt-tap" onClick={tap}>
          {t('home.tap')}
        </button>
        <button
          type="button"
          className={'mt-go' + (running ? ' on' : '')}
          onClick={toggle}
          aria-label={running ? t('home.metro-stop') : t('home.metro-start')}
        >
          {running ? <span className="mt-stop" /> : <span className="mt-play" />}
          {running ? t('home.metro-halt') : t('home.metro-go')}
        </button>
      </div>
    </section>
  );
}
