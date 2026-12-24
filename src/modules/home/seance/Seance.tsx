import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import {
  type RecordResult,
  type SessionKind,
  type StepSpec,
  buildSession,
  dayKey,
  isExercise,
  liveStreak,
  phaseOf,
  progressOf,
  recordSession,
  roundsFor,
  seanceTestMode,
  stepHue,
} from '@/app/seanceLogic';
import { CELEBRATION_CHORD, PLUCK_GAP_MS } from '@/app/celebrationLogic';
import { playChord, stopAll } from '@/audio/engine';
import { href } from '@/app/router';
import { useI18n } from '@/i18n';
import { EmbedContext } from '@/modules/home/games/kit/embed';
import { Burst, EarArt, FlameIcon, GuitarArt, Notes } from './art';
import { FootContext, StepView, stepHint, stepTitleKey } from './SeanceSteps';
import { loadStreak, saveStreak, useStreak } from './useStreak';
import './seance.css';

type Phase =
  | { k: 'choose' }
  | { k: 'tune'; kind: SessionKind }
  | { k: 'run'; kind: SessionKind; steps: StepSpec[]; index: number }
  | { k: 'done'; kind: SessionKind; result: RecordResult; test: boolean };

const leave = () => {
  stopAll();
  window.location.hash = href('/');
};

/** Page de la séance guidée (`#/seance`) : plein écran, hors de la fenêtre habituelle. Choix, enchaînement d'étapes (les exercices de l'accueil, sans scores ni réglages), puis la fin (qui seule compte pour la série). */
export function Seance() {
  const { t } = useI18n();
  const { level } = usePreferences();
  const [phase, setPhase] = useState<Phase>({ k: 'choose' });
  const [rounds, setRounds] = useState(0); // manches jouées dans l'étape en cours
  const [started, setStarted] = useState(false); // impro lancée dans l'étape en cours
  const [foot, setFoot] = useState<HTMLElement | null>(null);
  const test = useRef(seanceTestMode(window.location.search, window.location.hash)).current;

  // Échap quitte la séance (sauf si une fenêtre est ouverte par-dessus).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) leave();
    };
    window.addEventListener('keydown', on);
    return () => {
      window.removeEventListener('keydown', on);
      stopAll();
    };
  }, []);

  const embed = useMemo(() => ({ report: () => setRounds((n) => n + 1) }), []);
  const start = (kind: SessionKind, tune: boolean) => {
    setRounds(0);
    setStarted(false);
    setPhase({ k: 'run', kind, steps: buildSession({ kind, level, tune, test }), index: 0 });
  };
  const choose = (kind: SessionKind) => (kind === 'ear' ? start(kind, false) : setPhase({ k: 'tune', kind }));

  const finish = (kind: SessionKind) => {
    stopAll();
    const current = loadStreak();
    // Mode test : on ne touche pas à la vraie série.
    const result = test ? { state: current, counted: false, newBest: false } : recordSession(current, dayKey(new Date()));
    if (result.counted) saveStreak(result.state);
    setPhase({ k: 'done', kind, result, test });
  };

  const close = (
    <button type="button" className="sn-close" onClick={leave} aria-label={t('ui.close')}>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      >
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );

  let body: ReactNode;
  if (phase.k === 'choose') {
    body = <Choose test={test} onPick={choose} />;
  } else if (phase.k === 'tune') {
    body = (
      <Panel>
        <h1 className="sn-hero">{t('seance.tune-title')}</h1>
        <div className="sn-yesno">
          <button type="button" className="btn primary sn-choice-btn" onClick={() => start(phase.kind, true)}>
            {t('seance.tune-yes')}
          </button>
          <button type="button" className="btn sn-choice-btn" onClick={() => start(phase.kind, false)}>
            {t('seance.tune-no')}
          </button>
        </div>
      </Panel>
    );
  } else if (phase.k === 'done') {
    body = <Done phase={phase} onAgain={() => setPhase({ k: 'choose' })} />;
  } else {
    const { steps, index, kind } = phase;
    const spec = steps[index]!;
    const go = (to: number) => {
      stopAll();
      setRounds(0);
      setStarted(false);
      setPhase({ ...phase, index: to });
    };
    const advance = () => (index + 1 < steps.length ? go(index + 1) : finish(kind));
    const { n, m } = progressOf(steps, index);
    const limit = roundsFor(spec);
    const reached = limit !== null && rounds >= limit;
    const bridge = spec.id === 'bridge';
    const hint = stepHint(spec);
    // Étapes sans fin propre : un bouton « Suivant » en bas (celles à manches l'ont une fois les manches jouées).
    const showNext =
      !bridge && spec.id !== 'chord-intro' && spec.id !== 'scales' && (spec.id === 'improv' ? started : limit === null || reached);
    const onScene = spec.id === 'alex' ? ' on-scene' : ''; // texte et boutons posés sur la scène sombre
    body = (
      <div className="sn" data-step={spec.id}>
        <header className={'sn-top' + onScene}>
          <button
            type="button"
            className="btn ghost sn-prev"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            aria-label={t('seance.prev')}
          >
            ←
          </button>
          <div
            className="sn-bar"
            role="progressbar"
            aria-label={t('seance.progress-aria')}
            aria-valuemin={0}
            aria-valuemax={m}
            aria-valuenow={bridge ? n : n - 1}
          >
            {steps.filter(isExercise).map((_, i) => (
              <span key={i} className={i < n - 1 || (bridge && i < n) ? 'done' : i === n - 1 && !bridge ? 'cur' : ''} />
            ))}
          </div>
          <button type="button" className="btn ghost sn-skip" onClick={advance} aria-label={t('seance.skip-aria')}>
            {t('seance.skip')}
          </button>
          {close}
        </header>
        {!bridge && (
          <div className={'sn-title-row' + onScene}>
            {!bridge && (
              <span className="sn-phase">
                {t(`seance.phase-${phaseOf(spec)}`)} · {t('seance.progress', { n, m })}
              </span>
            )}
            <h2 className="sn-step">{t(stepTitleKey(spec))}</h2>
            {limit !== null && (
              <span className="sn-rounds" aria-live="polite">
                {t('seance.round', { n: Math.min(rounds, limit), m: limit })}
              </span>
            )}
          </div>
        )}
        {hint && <p className={'sn-hint' + onScene}>{t(hint)}</p>}
        <FootContext.Provider value={foot}>
          <EmbedContext.Provider value={embed}>
            <div className="sn-body sn-embed hl-content" data-step={spec.id} data-done={reached || undefined} key={index}>
              {bridge ? (
                <Panel>
                  <Celebrate />
                  <h1 className="sn-hero">{t('seance.bridge-title')}</h1>
                  <p className="muted">{t('seance.bridge-text')}</p>
                  <button type="button" className="btn primary sn-choice-btn" onClick={advance}>
                    {t('seance.bridge-go')}
                  </button>
                </Panel>
              ) : (
                <StepView spec={spec} next={advance} onStarted={() => setStarted(true)} />
              )}
            </div>
          </EmbedContext.Provider>
        </FootContext.Provider>
        {!bridge && (
          <footer className={'sn-foot' + onScene} ref={setFoot}>
            {showNext && (
              <button type="button" className="btn primary sn-next" onClick={advance}>
                {t('seance.next')}
              </button>
            )}
          </footer>
        )}
      </div>
    );
  }

  const hue = phase.k === 'run' ? stepHue(phase.steps[phase.index]!) : phase.k === 'done' ? 45 : 14;
  return (
    <div className="sn-page" aria-label={t('seance.title')} role="region" style={{ ['--sn-h' as string]: hue }}>
      <div className="sn-sky" aria-hidden="true">
        <span className="sn-blob a" />
        <span className="sn-blob b" />
      </div>
      {phase.k !== 'run' && <div className="sn-corner">{close}</div>}
      {body}
    </div>
  );
}

/** Fête : l'arpège de célébration de l'app (une fois) et l'animation. */
function Celebrate({ variant = 'staff' }: { variant?: 'staff' | 'notes' }) {
  useEffect(() => {
    playChord([...CELEBRATION_CHORD], { strumMs: PLUCK_GAP_MS });
  }, []);
  return variant === 'notes' ? <Notes /> : <Burst />;
}

function Panel({ children }: { children: ReactNode }) {
  return <div className="sn-panel">{children}</div>;
}

function Kind({ label, art, onClick, wide = false }: { label: string; art: ReactNode; onClick: () => void; wide?: boolean }) {
  return (
    <button type="button" className={'sn-kind' + (wide ? ' wide' : '')} onClick={onClick}>
      <span className="sn-kind-art">{art}</span>
      <b>{label}</b>
    </button>
  );
}

function Choose({ test, onPick }: { test: boolean; onPick: (k: SessionKind) => void }) {
  const { t, tp } = useI18n();
  const { state, today } = useStreak();
  const streak = liveStreak(state, today);
  return (
    <Panel>
      <h1 className="sn-hero">{t('seance.choose-title')}</h1>
      <p className="sn-lead">{t('seance.choose-lead')}</p>
      {streak > 0 && (
        <ul className="sn-chips">
          <li className="sn-chip" data-hot={streak > 0 || undefined}>
            <FlameIcon />
            <b>{streak}</b> {tp('seance.launch-streak', streak)}
          </li>
        </ul>
      )}
      {test && <p className="sn-test">{t('seance.test-badge')}</p>}
      <div className="sn-kinds">
        <Kind label={t('seance.practice')} art={<GuitarArt />} onClick={() => onPick('practice')} />
        <Kind label={t('seance.ear')} art={<EarArt />} onClick={() => onPick('ear')} />
        <Kind
          wide
          label={t('seance.both')}
          art={
            <>
              <GuitarArt />
              <EarArt />
            </>
          }
          onClick={() => onPick('both')}
        />
      </div>
    </Panel>
  );
}

function Done({ phase, onAgain }: { phase: Extract<Phase, { k: 'done' }>; onAgain: () => void }) {
  const { t, tp } = useI18n();
  const { result, kind, test } = phase;
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <Panel>
      <Celebrate variant={kind === 'practice' ? 'staff' : 'notes'} />
      <h1 className="sn-hero" ref={ref} tabIndex={-1}>
        {t('seance.done-title')}
      </h1>
      <p>{t(`seance.done-${kind}`)}</p>
      {test ? (
        <p className="sn-test">{t('seance.done-test')}</p>
      ) : result.counted ? (
        <p className="sn-streakline" role="status">
          {t('seance.done-streak')} <b>{tp('seance.days', result.state.current)}</b>
          {result.newBest && <span className="sn-new"> · {t('seance.done-new')}</span>}
        </p>
      ) : (
        <p className="muted">{t('seance.done-already')}</p>
      )}
      <div className="sn-choices">
        <a className="btn primary sn-choice-btn" href={href('/')} onClick={() => stopAll()}>
          {t('seance.done-close')}
        </a>
        <button type="button" className="btn sn-choice-btn" onClick={onAgain}>
          {t('seance.done-again')}
        </button>
      </div>
    </Panel>
  );
}
