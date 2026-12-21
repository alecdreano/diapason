import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './melody.css';
import { usePreferences } from '@/app/preferences';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';
import { onStopAll, playChord, playNote, stopAll } from '@/audio/engine';
import { type Score, applyResult, emptyScore } from '@/modules/home/games/recognizeLogic';
import {
  MELODY_LEVELS,
  type MelodyLevel,
  type MelodyQuestion,
  checkMelody,
  degreeNotes,
  drawMelody,
  melodyPlan,
  sanitizeLevel,
} from './melodyLogic';

const LEVEL_KEY = 'ear.melody.level';
export const MELODY_BEST_KEY = 'ear.melody.best';
const DEGREES = [1, 2, 3, 4, 5, 6, 7];

type Phase = 'idle' | 'asking' | 'answered';

/** Dictée mélodique : on entend un repère puis quelques notes, on saisit leurs degrés. Sans fin, sans bilan. */
export function MelodyGame() {
  const { fmt, level: userLevel } = usePreferences();
  const { t } = useI18n();
  const [level, setLevel] = useState<MelodyLevel>(() => Math.min(sanitizeLevel(loadJson(LEVEL_KEY, 1)), userLevel) as MelodyLevel);
  const [bests, setBests] = useState<Record<string, number>>(() => {
    const raw = loadJson<unknown>(MELODY_BEST_KEY, {});
    return raw && typeof raw === 'object' ? (raw as Record<string, number>) : {};
  });
  const [score, setScore] = useState<Score>(() => emptyScore(0));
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
  const levelRef = useRef(level);
  levelRef.current = level;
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

  const next = useCallback(
    (lv: MelodyLevel = levelRef.current) => {
      clearTimers();
      stopAll();
      const q = drawMelody(lv, questionRef.current?.key ?? null);
      setQuestion(q);
      setPhase('asking');
      setGiven(q.degrees.map(() => null));
      setActive(0);
      setResult([]);
      setAnnounce('');
      timers.current.push(window.setTimeout(() => play(q), 250));
    },
    [clearTimers, play],
  );

  useEffect(() => {
    if (phase === 'answered') nextRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const chooseLevel = (lv: MelodyLevel) => {
    if (lv === level) return;
    setLevel(lv);
    saveJson(LEVEL_KEY, lv);
    setScore(emptyScore(bests[lv] ?? 0));
    if (phase !== 'idle') next(lv);
  };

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
    const updated = applyResult(score, right);
    setScore(updated);
    if (updated.best > (bests[level] ?? 0)) {
      const b = { ...bests, [level]: updated.best };
      setBests(b);
      saveJson(MELODY_BEST_KEY, b);
    }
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
  const best = Math.max(score.best, bests[level] ?? 0);

  return (
    <section className="ear-mel" aria-label={t('ear.melody.aria')}>
      <div className="ear-mel-top">
        <div className="chips" role="group" aria-label={t('ear.melody.level')}>
          {MELODY_LEVELS.filter((lv) => lv <= userLevel).map((lv) => (
            <button key={lv} type="button" className="chip" aria-pressed={lv === level} onClick={() => chooseLevel(lv)}>
              {t(`ear.melody.level.${lv}`)}
            </button>
          ))}
        </div>
        <div className="ear-mel-scores">
          <span>
            {t('ear.melody.correct')} <b>{score.correct}</b>
          </span>
          <span>
            {t('ear.melody.streak')} <b data-hot={score.streak > 0}>{score.streak}</b>
          </span>
          <span>
            {t('ear.melody.best')} <b>{best}</b>
          </span>
        </div>
      </div>

      {phase === 'idle' || !question ? (
        <div className="ear-mel-start">
          <p className="ear-mel-prompt">{t('ear.melody.prompt')}</p>
          <button type="button" className="btn" onClick={() => next()}>
            {t('ear.melody.start')}
          </button>
        </div>
      ) : (
        <>
          <div className="ear-mel-card">
            <p className="ear-mel-prompt">
              {t('ear.melody.question')}
              {phase === 'answered' && (
                <span className="ear-mel-key">
                  {' '}
                  {t(question.mode === 'major' ? 'ear.melody.keyMajor' : 'ear.melody.keyMinor', { tonic: fmt(question.tonic) })}
                </span>
              )}
            </p>
            <div className="ear-mel-listen">
              <button
                type="button"
                className="ear-mel-play"
                data-playing={listening}
                onClick={onPlayClick}
                aria-label={listening ? t('ear.melody.stopSound') : t('ear.melody.listenAgain')}
              >
                <span aria-hidden="true">{listening ? '■' : '▶'}</span>
              </button>
              <p className="ear-mel-caption">
                {listening ? (step === -2 ? t('ear.melody.capCue') : t('ear.melody.capListening')) : t('ear.melody.capReplay')}
              </p>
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
                    {phase === 'answered' && (
                      <span className="ear-mel-fix">{result[i] ? fmt(names[d - 1]!) : `${d} · ${fmt(names[d - 1]!)}`}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {phase === 'asking' && (
            <div className="ear-mel-keys" role="group" aria-label={t('ear.melody.degrees')}>
              {DEGREES.map((d) => (
                <button key={d} type="button" className="ear-mel-key-btn" onClick={() => pick(d)}>
                  {d}
                </button>
              ))}
              <button type="button" className="ear-mel-key-btn ear-mel-erase" onClick={erase} aria-label={t('ear.melody.erase')}>
                ⌫
              </button>
            </div>
          )}

          <div className="ear-mel-actions">
            {phase === 'asking' && (
              <button type="button" className="btn" onClick={validate} disabled={!complete}>
                {t('ear.melody.check')}
              </button>
            )}
            {phase === 'answered' && (
              <button type="button" className="btn" ref={nextRef} onClick={() => next()}>
                {t('ear.melody.next')}
              </button>
            )}
          </div>
          <p className="ear-mel-status" role="status" aria-live="polite">
            {announce}
          </p>
        </>
      )}
    </section>
  );
}
