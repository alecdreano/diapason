import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './melody.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import { onStopAll, playChord, playNote, stopAll } from '@/audio/engine';
import { GameActions } from '@/modules/home/games/GameActions';
import { IntervalWheel } from '@/modules/home/games/IntervalWheel';
import { Choices, GameSettings } from '@/modules/home/games/kit/GameSettings';
import { GameTop } from '@/modules/home/games/kit/GameTop';
import { ScoreBar } from '@/modules/home/games/kit/ScoreBar';
import { useScore } from '@/modules/home/games/kit/useScore';
import {
  MELODY_LEAPS,
  MELODY_LENGTHS,
  type MelodyLevel,
  type MelodyMode,
  type MelodyQuestion,
  type MelodySettings,
  checkMelody,
  degreeNotes,
  drawMelodyFrom,
  melodyPlan,
  sanitizeMelodySettings,
  settingsFromLevel,
  specOf,
} from './melodyLogic';

const SETTINGS_KEY = 'game.melody.settings';
const DEGREES = [1, 2, 3, 4, 5, 6, 7];
const WHEEL_ITEMS = DEGREES.map((d) => ({ id: String(d), short: String(d), name: '' }));

type Phase = 'idle' | 'asking' | 'answered';

/** Dictée mélodique : on entend un repère puis quelques notes, on saisit leurs degrés sur la roue. Sans fin, sans bilan. */
export function MelodyGame() {
  const { fmt, level: userLevel } = usePreferences();
  const { t } = useI18n();
  const [settings, setSettings] = useState<MelodySettings>(() =>
    sanitizeMelodySettings(loadJson(SETTINGS_KEY, null), userLevel as MelodyLevel),
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { score, best, record, reset } = useScore('melody');
  const [phase, setPhase] = useState<Phase>('idle');
  const [question, setQuestion] = useState<MelodyQuestion | null>(null);
  const [given, setGiven] = useState<(number | null)[]>([]);
  const [active, setActive] = useState(0);
  const [result, setResult] = useState<boolean[]>([]);
  const [listening, setListening] = useState(false);
  const [step, setStep] = useState(-1);
  const [announce, setAnnounce] = useState('');

  const timers = useRef<number[]>([]);
  const questionRef = useRef<MelodyQuestion | null>(null);
  questionRef.current = question;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const nextRef = useRef<HTMLButtonElement>(null);

  const clearTimers = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
    setListening(false);
    setStep(-1);
  }, []);

  useEffect(() => {
    const off = onStopAll(clearTimers);
    return () => {
      off();
      for (const t of timers.current) window.clearTimeout(t);
    };
  }, [clearTimers]);

  const play = useCallback(
    (q: MelodyQuestion) => {
      stopAll();
      clearTimers();
      const plan = melodyPlan(q);
      plan.events.forEach((e) => {
        const delay = e.atMs / 1000;
        if (e.note === null) playChord(e.midis, { delay, gain: 0.75, strumMs: 35 });
        else playNote(e.midis[0]!, { delay });
        timers.current.push(window.setTimeout(() => setStep(e.note ?? -2), e.atMs));
      });
      timers.current.push(
        window.setTimeout(() => {
          setListening(false);
          setStep(-1);
        }, plan.durationMs),
      );
      setListening(true);
    },
    [clearTimers],
  );

  const next = useCallback(() => {
    clearTimers();
    stopAll();
    const q = drawMelodyFrom(specOf(settingsRef.current), questionRef.current?.key ?? null);
    setQuestion(q);
    setPhase('asking');
    setGiven(q.degrees.map(() => null));
    setActive(0);
    setResult([]);
    setAnnounce('');
    timers.current.push(window.setTimeout(() => play(q), 250));
  }, [clearTimers, play]);

  useEffect(() => {
    if (phase === 'answered') nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // Entrée directe : la première mélodie démarre dès l'ouverture (le geste qui a ouvert la fenêtre débloque le son).
  useEffect(() => {
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch: Partial<MelodySettings>) =>
    setSettings((cur) => {
      const next = { ...cur, ...patch };
      saveJson(SETTINGS_KEY, next);
      return next;
    });

  const pick = (degree: number) => {
    if (phase !== 'asking' || !question) return;
    const filled = given.map((g, i) => (i === active ? degree : g));
    setGiven(filled);
    const nextEmpty = filled.findIndex((g, i) => i > active && g === null);
    setActive(nextEmpty >= 0 ? nextEmpty : Math.min(active + 1, filled.length - 1));
  };
  const erase = () => {
    if (phase !== 'asking') return;
    const at = given[active] !== null ? active : Math.max(0, active - 1);
    setGiven(given.map((g, i) => (i === at ? null : g)));
    setActive(at);
  };

  const complete = question !== null && given.length > 0 && given.every((g) => g !== null);
  const validate = () => {
    if (!question || phase !== 'asking' || !complete) return;
    clearTimers();
    stopAll();
    const res = checkMelody(given, question.degrees);
    const right = res.every(Boolean);
    record(right);
    setResult(res);
    setPhase('answered');
    setAnnounce(right ? t('ear.melody.right') : t('ear.melody.wrong', { d: question.degrees.join(' ') }));
  };

  const onPlayClick = () => {
    if (!question) return;
    if (listening) stopAll();
    else play(question);
  };

  const onKeyDown = (e: globalThis.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (phase === 'asking' && /^[1-7]$/.test(e.key)) {
      e.preventDefault();
      pick(Number(e.key));
    } else if (phase === 'asking' && e.key === 'Backspace') {
      e.preventDefault();
      erase();
    } else if ((e.key === 'r' || e.key === 'R') && question) {
      e.preventDefault();
      onPlayClick();
    } else if (e.key === 'Enter' && phase === 'asking' && complete && (e.target as HTMLElement | null)?.tagName !== 'BUTTON') {
      e.preventDefault();
      validate();
    }
  };

  // Le clavier marche partout sur la page (le focus se perd quand « Commencer » disparaît).
  const keyRef = useRef(onKeyDown);
  keyRef.current = onKeyDown;
  useEffect(() => {
    const on = (e: globalThis.KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keyRef.current(e);
    };
    document.addEventListener('keydown', on);
    return () => document.removeEventListener('keydown', on);
  }, []);

  const names = useMemo(() => (question ? degreeNotes(question.tonic, question.mode) : []), [question]);

  if (settingsOpen) {
    const leapLabel = (l: number) => t(`ear.melody.leap.${l}`);
    return (
      <GameSettings
        title={t('ear.melody.settings')}
        onDone={() => {
          setSettingsOpen(false);
          next();
        }}
        onReset={reset}
        rows={[
          {
            id: 'difficulty',
            title: t('ear.melody.difficulty'),
            summary: settings.custom ? t('ear.melody.custom') : t('ear.melody.byLevel'),
            body: (
              <Choices
                label={t('ear.melody.difficulty')}
                value={settings.custom ? 'custom' : 'level'}
                onChange={(v) => update(v === 'level' ? settingsFromLevel(userLevel as MelodyLevel) : { custom: true })}
                options={[
                  { value: 'level', label: t('ear.melody.byLevel') },
                  { value: 'custom', label: t('ear.melody.custom') },
                ]}
              />
            ),
          },
          {
            id: 'length',
            title: t('ear.melody.length'),
            summary: t('ear.melody.notes', { n: settings.length }),
            body: (
              <Choices
                cols={3}
                label={t('ear.melody.length')}
                value={settings.length}
                onChange={(length) => update({ length, custom: true })}
                options={MELODY_LENGTHS.map((n) => ({ value: n, label: String(n) }))}
              />
            ),
          },
          {
            id: 'leap',
            title: t('ear.melody.leap'),
            summary: leapLabel(settings.maxLeap),
            body: (
              <Choices
                label={t('ear.melody.leap')}
                value={settings.maxLeap}
                onChange={(maxLeap) => update({ maxLeap, custom: true })}
                options={MELODY_LEAPS.map((l) => ({ value: l, label: leapLabel(l) }))}
              />
            ),
          },
          {
            id: 'mode',
            title: t('ear.melody.mode'),
            summary: t(`ear.melody.mode.${settings.mode}`),
            body: (
              <Choices
                cols={3}
                label={t('ear.melody.mode')}
                value={settings.mode}
                onChange={(mode: MelodyMode) => update({ mode, custom: true })}
                options={(['major', 'minor', 'both'] as const).map((m) => ({ value: m, label: t(`ear.melody.mode.${m}`) }))}
              />
            ),
          },
        ]}
      />
    );
  }

  return (
    <section className="ear-mel" aria-label={t('ear.melody.aria')}>
      <GameTop
        onSettings={() => {
          stopAll();
          clearTimers();
          setSettingsOpen(true);
        }}
      />
      <ScoreBar score={score} best={best} />

      {phase === 'idle' || !question ? null : (
        <>
          <div className="ear-mel-head">
            <p className="ear-mel-prompt">{t('ear.melody.question')}</p>
          </div>

          <div className="ear-mel-slots" role="group" aria-label={t('ear.melody.slots')}>
            {question.degrees.map((d, i) => {
              const state = phase === 'answered' ? (result[i] ? 'ok' : 'ko') : i === active ? 'active' : undefined;
              return (
                <button
                  key={i}
                  type="button"
                  className="ear-mel-slot"
                  data-state={state}
                  data-lit={listening && step === i}
                  disabled={phase !== 'asking'}
                  aria-label={given[i] ? t('ear.melody.slotFilled', { n: i + 1, d: given[i]! }) : t('ear.melody.slotEmpty', { n: i + 1 })}
                  onClick={() => setActive(i)}
                >
                  <span className="ear-mel-slotn">{i + 1}</span>
                  <span className="ear-mel-slotv">{given[i] ?? '?'}</span>
                  {phase === 'answered' && !result[i] && <span className="ear-mel-fix">{`${d} · ${fmt(names[d - 1]!)}`}</span>}
                </button>
              );
            })}
          </div>

          <IntervalWheel
            label={t('ear.melody.degrees')}
            items={WHEEL_ITEMS}
            stateOf={() => undefined}
            onPick={(id) => pick(Number(id))}
            disabled={phase !== 'asking'}
            center={
              phase === 'answered' ? (
                <>
                  <span className="rw-mark" data-right={result.every(Boolean)} aria-hidden="true">
                    {result.every(Boolean) ? '✓' : '✕'}
                  </span>
                  <b className="rw-answer">
                    {t(question.mode === 'major' ? 'ear.melody.keyMajor' : 'ear.melody.keyMinor', { tonic: fmt(question.tonic) })}
                  </b>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="rw-play"
                    data-playing={listening}
                    onClick={onPlayClick}
                    aria-label={listening ? t('ear.melody.stopSound') : t('ear.melody.listenAgain')}
                  >
                    <span aria-hidden="true">{listening ? '■' : '▶'}</span>
                  </button>
                  <p className="rw-caption">
                    {listening ? (step === -2 ? t('ear.melody.capCue') : t('ear.melody.capListening')) : t('ear.melody.capReplay')}
                  </p>
                </>
              )
            }
          />
          {phase === 'answered' && <p className="rw-notes">{question.degrees.map((d) => fmt(names[d - 1]!)).join(' · ')}</p>}

          <GameActions
            primary={
              phase === 'answered'
                ? { label: t('ear.melody.next'), onClick: () => next(), ref: nextRef }
                : { label: t('ear.melody.check'), onClick: validate, disabled: !complete }
            }
          >
            {phase === 'asking' && (
              <button type="button" className="btn ghost" onClick={erase} aria-label={t('ear.melody.erase')}>
                ⌫
              </button>
            )}
            {phase === 'answered' && (
              <button type="button" className="btn ghost" onClick={onPlayClick}>
                {listening ? t('ear.melody.stopSound') : t('ear.melody.listenAgain')}
              </button>
            )}
          </GameActions>
          <p className="ear-mel-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
      )}
    </section>
  );
}
