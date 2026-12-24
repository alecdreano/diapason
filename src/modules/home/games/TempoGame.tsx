import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CLICK_TIMBRES, type ClickTimbre, stopAll } from '@/audio/engine';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import type { Locale } from '@/i18n';
import { Metronome } from '@/audio/metronome';
import { tempoName } from '@/audio/beatClock';
import {
  GUESS_MAX,
  GUESS_MIN,
  appendTap,
  clampGuess,
  deviationPct,
  TEMPO_RANGES,
  pickTempo,
  type RangeId,
  steadinessOf,
  tapDeviations,
  tapEstimate,
  tapPoints,
  tempoPoints,
  verdictOf,
  type Verdict,
} from './tempoLogic';
import './tempo.css';
import { Choices, GameSettings } from './kit/GameSettings';
import { GameTop } from './kit/GameTop';
import { ScoreBar } from './kit/ScoreBar';
import { useScore } from './kit/useScore';

type Mode = 'guess' | 'tap' | 'repro';
type Phase = 'idle' | 'play' | 'result';

interface Result {
  points: number;
  verdict: Verdict;
  pct: number;
  /** Tempo donné (devine) ou mesuré (tape, reproduis) ; null si trop peu de taps. */
  value: number | null;
  cv?: number;
  devs?: number[];
}

const MODES: { id: Mode }[] = [{ id: 'guess' }, { id: 'tap' }, { id: 'repro' }];
const ICONS: Record<Mode, ReactNode> = {
  guess: (
    <svg viewBox="0 0 96 64" aria-hidden="true">
      <path d="M8 32 H20 L28 12 L40 52 L50 22 L58 40 L64 32 H88" />
    </svg>
  ),
  tap: (
    <svg viewBox="0 0 96 64" aria-hidden="true">
      <circle cx="48" cy="32" r="12" />
      <circle cx="48" cy="32" r="24" className="s" />
      <circle cx="48" cy="32" r="30" className="s f" />
    </svg>
  ),
  repro: (
    <svg viewBox="0 0 96 64" aria-hidden="true">
      <circle cx="16" cy="32" r="6" className="s" />
      <circle cx="38" cy="32" r="6" className="s" />
      <circle cx="60" cy="32" r="6" />
      <circle cx="82" cy="32" r="6" />
    </svg>
  ),
};
/** Nombre de taps de chaque manche : toujours 8. */
const TAPS_NEEDED = 8;
const FRIEZE_TAPS = 14;
const FRIEZE_MAX_MS = 120;

const num = (locale: Locale, n: number, digits = 1) => (locale === 'fr' ? n.toFixed(digits).replace('.', ',') : n.toFixed(digits));
const signed = (locale: Locale, n: number, digits = 1) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${num(locale, Math.abs(n), digits)}`;

/** Anneau de précision qui se dessine au résultat. */
function AccuracyRing({ points, verdict }: { points: number | null; verdict: Verdict | null }) {
  const R = 118;
  const C = 2 * Math.PI * R;
  const [drawn, setDrawn] = useState(0);
  useEffect(() => {
    if (points === null) {
      setDrawn(0);
      return;
    }
    const id = requestAnimationFrame(() => setDrawn(points));
    return () => cancelAnimationFrame(id);
  }, [points]);
  return (
    <svg className="g-tempo-ring" viewBox="0 0 260 260" aria-hidden="true">
      <circle className="g-tempo-ring-track" cx="130" cy="130" r={R} />
      <circle
        className={`g-tempo-ring-arc ${verdict ?? ''}`}
        cx="130"
        cy="130"
        r={R}
        strokeDasharray={C}
        strokeDashoffset={C * (1 - drawn / 100)}
        transform="rotate(-90 130 130)"
      />
    </svg>
  );
}

/** Anneau de temps : se remplit pendant que tu tapes. */
function TimeRing({ ratio }: { ratio: number }) {
  const R = 118;
  const C = 2 * Math.PI * R;
  return (
    <svg className="g-tempo-ring" viewBox="0 0 260 260" aria-hidden="true">
      <circle className="g-tempo-ring-track" cx="130" cy="130" r={R} />
      <circle
        className="g-tempo-ring-arc time"
        cx="130"
        cy="130"
        r={R}
        strokeDasharray={C}
        strokeDashoffset={C * (1 - Math.min(1, ratio))}
        transform="rotate(-90 130 130)"
      />
    </svg>
  );
}

/** Frise : écart de chaque tap à la grille idéale (au-dessus = en avance, en dessous = en retard). */
function Frieze({ devs }: { devs: number[] }) {
  const { t } = useI18n();
  const W = 420;
  const H = 110;
  const mid = H / 2;
  const shown = devs.slice(-FRIEZE_TAPS);
  const step = W / (FRIEZE_TAPS + 1);
  const scale = (mid - 10) / FRIEZE_MAX_MS;
  return (
    <svg className="g-tempo-frieze" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t('home-tempo.frieze')}>
      <line className="g-tempo-grid" x1="0" x2={W} y1={mid} y2={mid} />
      <line className="g-tempo-band" x1="0" x2={W} y1={mid - 30 * scale} y2={mid - 30 * scale} />
      <line className="g-tempo-band" x1="0" x2={W} y1={mid + 30 * scale} y2={mid + 30 * scale} />
      <text className="g-tempo-axis" x="4" y="12">
        {t('home-tempo.early')}
      </text>
      <text className="g-tempo-axis" x="4" y={H - 4}>
        {t('home-tempo.late')}
      </text>
      {shown.map((d, i) => {
        const x = step * (i + 1 + FRIEZE_TAPS - shown.length);
        const yy = mid + Math.max(-FRIEZE_MAX_MS, Math.min(FRIEZE_MAX_MS, d)) * scale;
        return (
          <g key={devs.length - shown.length + i}>
            <line className="g-tempo-stem" x1={x} x2={x} y1={mid} y2={yy} />
            <circle className={`g-tempo-dot ${Math.abs(d) <= 30 ? 'ok' : ''}`} cx={x} cy={yy} r="5" />
          </g>
        );
      })}
    </svg>
  );
}

interface TempoSettings {
  range: RangeId;
  timbre: ClickTimbre;
}
const SETTINGS_KEY = 'game.tempo.settings';
const RANGE_IDS = Object.keys(TEMPO_RANGES) as RangeId[];
function loadSettings(): TempoSettings {
  const raw = loadJson<Partial<TempoSettings> | null>(SETTINGS_KEY, null);
  return {
    range: raw && RANGE_IDS.includes(raw.range as RangeId) ? (raw.range as RangeId) : 'all',
    timbre: raw && CLICK_TIMBRES.includes(raw.timbre as ClickTimbre) ? (raw.timbre as ClickTimbre) : 'classic',
  };
}

/** `sub` : exercice à lancer directement (raccourci de l'accueil, adresse #/jouer/tempo/<exercice>) ; sans lui, l'écran de choix. */
export function TempoGame({ sub }: { sub?: string } = {}) {
  const { t, tr, locale } = useI18n();
  const start = MODES.some((m) => m.id === sub) ? (sub as Mode) : undefined;
  const [mode, setMode] = useState<Mode>(start ?? 'guess');
  const [phase, setPhase] = useState<Phase>('idle');
  const [chosen, setChosen] = useState(!!start);
  const [target, setTarget] = useState(100);
  const [result, setResult] = useState<Result | null>(null);
  const [text, setText] = useState('');
  const [taps, setTaps] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [settings, setSettings] = useState<TempoSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { score, best, record, reset } = useScore('tempo');
  const update = (p: Partial<TempoSettings>) =>
    setSettings((cur) => {
      const next = { ...cur, ...p };
      saveJson(SETTINGS_KEY, next);
      return next;
    });

  const metroRef = useRef<Metronome | null>(null);
  const prevTempo = useRef<number | null>(null);
  const countLimit = useRef(0);
  const countRef = useRef(0);
  const finished = useRef(false);

  const getMetro = useCallback(() => {
    if (!metroRef.current) {
      const m = new Metronome(() => {
        countRef.current += 1;
        setBeat(countRef.current);
        setPulse((n) => n + 1);
        if (countLimit.current > 0 && countRef.current >= countLimit.current) {
          m.stop();
          setPlaying(false);
        }
      });
      m.onHalt = () => setPlaying(false);
      metroRef.current = m;
    }
    return metroRef.current;
  }, []);

  const stopClicks = useCallback(() => {
    metroRef.current?.stop();
    setPlaying(false);
  }, []);

  /** `beats` > 0 : le métronome s'arrête après ce nombre de temps. */
  const startClicks = useCallback(
    (bpm: number, beats = 0) => {
      stopAll();
      countRef.current = 0;
      countLimit.current = beats;
      setBeat(0);
      getMetro().start({ bpm, beatsPerBar: 4, subdivision: 1, accent: false, volume: 0.85, timbre: settings.timbre });
      setPlaying(true);
    },
    [getMetro, settings.timbre],
  );

  useEffect(() => () => metroRef.current?.stop(), []);

  const beginRound = useCallback(
    (m: Mode) => {
      const tgt = pickTempo(settings.range, prevTempo.current);
      prevTempo.current = tgt;
      finished.current = false;
      setTarget(tgt);
      setResult(null);
      setText('');
      setTaps([]);
      setPhase('play');
      if (m === 'guess') startClicks(tgt);
      else if (m === 'repro') startClicks(tgt, 4);
      else stopClicks();
    },
    [startClicks, stopClicks, settings.range],
  );

  // Ouvert par un raccourci : la première manche démarre tout de suite (le clic sur le raccourci débloque le son).
  useEffect(() => {
    if (start) beginRound(start);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leave = () => {
    stop();
    setChosen(false);
  };
  const stop = () => {
    stopClicks();
    stopAll();
    setPhase('idle');
    setResult(null);
  };

  const finish = (r: Result) => {
    if (finished.current) return;
    finished.current = true;
    stopClicks();
    setResult(r);
    setPhase('result');
    record(r.value !== null && r.verdict !== 'far');
  };

  /* ---- Devine ---- */
  const guessValue = text.trim() === '' ? null : clampGuess(Number(text));
  const validGuess = guessValue !== null && Number.isFinite(guessValue);
  const submitGuess = () => {
    if (!validGuess) return;
    const pct = deviationPct(guessValue, target);
    finish({ points: tempoPoints(pct), verdict: verdictOf(pct), pct, value: guessValue });
  };

  /* ---- Tape / Reproduis ---- */
  const estimate = useMemo(() => tapEstimate(taps), [taps]);
  const devs = useMemo(() => (phase !== 'idle' && mode !== 'guess' ? tapDeviations(taps, target) : []), [taps, target, phase, mode]);

  const submitTaps = useCallback(
    (list: number[]) => {
      const e = tapEstimate(list);
      if (!e || list.length < TAPS_NEEDED) {
        finish({ points: 0, verdict: 'far', pct: 100, value: null });
        return;
      }
      const pct = deviationPct(e.bpm, target);
      finish({
        points: tapPoints(e.bpm, target, e.cv),
        verdict: verdictOf(pct),
        pct,
        value: e.bpm,
        cv: e.cv,
        devs: tapDeviations(list, target),
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [target],
  );

  const canTap = phase === 'play' && (mode === 'tap' || (mode === 'repro' && !playing));
  const onTap = () => {
    if (!canTap) return;
    const now = performance.now();
    setTaps((list) => appendTap(list, now));
    setPulse((n) => n + 1);
  };

  // La manche se termine au huitième tap, ni plus ni moins.
  useEffect(() => {
    if (phase === 'play' && mode !== 'guess' && taps.length >= TAPS_NEEDED) submitTaps(taps.slice(0, TAPS_NEEDED));
  }, [taps, phase, mode, submitTaps]);

  useEffect(() => {
    if (!canTap) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        onTap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const showBpm = mode !== 'guess' || phase === 'result';

  if (settingsOpen) {
    return (
      <GameSettings
        title={t('game-kit.settings')}
        onDone={() => setSettingsOpen(false)}
        onReset={reset}
        rows={[
          {
            id: 'range',
            title: t('home-tempo.range'),
            summary: t(`home-tempo.range-${settings.range}`),
            body: (
              <Choices
                label={t('home-tempo.range')}
                value={settings.range}
                onChange={(range) => update({ range })}
                options={RANGE_IDS.map((r) => ({ value: r, label: t(`home-tempo.range-${r}`) }))}
              />
            ),
          },
          {
            id: 'timbre',
            title: t('home-tempo.timbre'),
            summary: t(`home.sound-${settings.timbre}`),
            body: (
              <Choices
                label={t('home-tempo.timbre')}
                value={settings.timbre}
                onChange={(timbre) => update({ timbre })}
                options={CLICK_TIMBRES.map((c) => ({ value: c, label: t(`home.sound-${c}`) }))}
              />
            ),
          },
        ]}
      />
    );
  }

  if (!chosen) {
    return (
      <div className="g-tempo g-tempo-funnel">
        <h3 className="g-tempo-fq">{t('home-tempo.which')}</h3>
        <div className="g-tempo-opts">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="g-tempo-opt"
              onClick={() => {
                setChosen(true);
                setMode(m.id);
                beginRound(m.id);
              }}
            >
              <span className="g-tempo-opt-icon">{ICONS[m.id]}</span>
              <span className="g-tempo-opt-text">
                <b>{t(`home-tempo.mode-${m.id}`)}</b>
                <span className="g-tempo-opt-blurb">{t(`home-tempo.blurb-${m.id}`)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="g-tempo">
      <GameTop
        mode={t(`home-tempo.mode-${mode}`)}
        backLabel={t('home-tempo.change-mode')}
        onBack={leave}
        onSettings={() => {
          stop();
          setSettingsOpen(true);
        }}
      />
      <ScoreBar score={score} best={best} />

      <div className="g-tempo-body">
        <div className={`g-tempo-stage ${phase === 'result' ? 'solved' : ''}`}>
          {phase === 'result' && result ? (
            <AccuracyRing points={result.value === null ? 0 : result.points} verdict={result.verdict} />
          ) : (
            <TimeRing ratio={mode !== 'guess' && phase === 'play' ? taps.length / TAPS_NEEDED : 0} />
          )}
          <button
            type="button"
            className={`g-tempo-disc ${canTap ? 'tappable' : ''}`}
            onPointerDown={(e) => {
              e.preventDefault();
              onTap();
            }}
            disabled={!canTap}
            aria-label={canTap ? t('home-tempo.tap-zone') : t('home-tempo.tempo')}
          >
            {playing || canTap ? <i key={pulse} className="g-tempo-wave" /> : null}
            {phase === 'idle' ? (
              <span className="g-tempo-note">♩</span>
            ) : showBpm ? (
              <>
                <span className="g-tempo-bpm">
                  {result?.value !== undefined && phase === 'result' && mode !== 'guess' ? (result.value ?? '–') : target}
                </span>
                <span className="g-tempo-unit">{t('home-tempo.bpm')}</span>
                <span className="g-tempo-name">{tempoName(target)}</span>
              </>
            ) : (
              <span className="g-tempo-q">?</span>
            )}
          </button>
          {mode === 'repro' && phase === 'play' && playing && (
            <div className="g-tempo-count" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={beat >= n ? 'on' : ''} />
              ))}
            </div>
          )}
        </div>

        <form
          className="g-tempo-dock"
          onSubmit={(e) => {
            e.preventDefault();
            if (phase === 'play' && mode === 'guess') submitGuess();
          }}
        >
          <div className="g-tempo-info">
            {phase === 'idle' && <p className="g-tempo-hint">{t(`home-tempo.hint-${mode}`)}</p>}

            {phase === 'play' && mode === 'guess' && (
              <>
                <label className="g-tempo-field">
                  <span className="g-tempo-ask">{t('home-tempo.enter')}</span>
                  <span className="g-tempo-input">
                    <input
                      inputMode="numeric"
                      autoFocus
                      placeholder="?"
                      value={text}
                      aria-label={t('home-tempo.guess-label')}
                      onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 3))}
                    />
                    <span>{t('home-tempo.bpm')}</span>
                  </span>
                </label>
                <p className="g-tempo-hint">{t('home-tempo.between', { min: GUESS_MIN, max: GUESS_MAX })}</p>
              </>
            )}

            {phase === 'play' && mode !== 'guess' && (
              <>
                <p className="g-tempo-hint">
                  {taps.length === 0
                    ? mode === 'repro' && playing
                      ? t('home-tempo.listen4')
                      : t('home-tempo.tap-start')
                    : `${estimate ? num(locale, estimate.bpm) + ' ' + t('home-tempo.bpm') : '…'} · ${taps.length}/${TAPS_NEEDED}`}
                </p>
                {taps.length > 1 && <Frieze devs={devs} />}
              </>
            )}

            {phase === 'result' && result && (
              <div className="g-tempo-result" role="status">
                <span className={`g-tempo-verdict ${result.verdict}`}>
                  {result.value === null ? t('home-tempo.too-few') : t(`home-tempo.verdict-${result.verdict}`)}
                </span>
                {result.value !== null && (
                  <p className="g-tempo-detail">
                    {mode === 'guess' ? (
                      tr('home-tempo.detail-guess', {
                        value: <b>{result.value}</b>,
                        target: (
                          <b>
                            {target} {t('home-tempo.bpm')}
                          </b>
                        ),
                        pct: signed(locale, ((result.value - target) / target) * 100),
                      })
                    ) : (
                      <>
                        {tr('home-tempo.detail-tap', {
                          value: (
                            <b>
                              {num(locale, result.value)} {t('home-tempo.bpm')}
                            </b>
                          ),
                          target: <b>{target}</b>,
                          pct: signed(locale, result.pct * Math.sign(result.value - target)),
                        })}
                        {result.cv !== undefined && <> · {t(`home-tempo.steady-${steadinessOf(result.cv)}`)}</>}
                      </>
                    )}
                  </p>
                )}
                {result.devs && result.devs.length > 1 && <Frieze devs={result.devs} />}
              </div>
            )}
          </div>

          {/* Zone des boutons : toujours à la même place, vide quand il n'y a rien à faire */}
          <div className="g-tempo-act">
            {phase === 'idle' && (
              <button type="button" className="btn g-actions-primary" onClick={() => beginRound(mode)}>
                {t('home-tempo.play')}
              </button>
            )}
            {phase === 'play' && mode === 'guess' && (
              <button type="submit" className="btn g-actions-primary" disabled={!validGuess}>
                {t('home-tempo.send')}
              </button>
            )}
            {phase === 'result' && result && (
              <>
                {mode !== 'tap' && (
                  <button type="button" className="btn ghost" onClick={() => (playing ? stopClicks() : startClicks(target))}>
                    {playing ? t('home-tempo.cut') : t('home-tempo.listen')}
                  </button>
                )}
                <button type="button" className="btn g-actions-primary" autoFocus onClick={() => beginRound(mode)}>
                  {t('home-tempo.next')}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
