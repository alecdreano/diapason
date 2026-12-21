import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { PlayButton } from '@/ui/PlayButton';
import { type StatMap, recordStat } from '@/app/adaptive';
import { loadJson, saveJson } from '@/app/storage';
import { useI18n } from '@/i18n';

export interface Choice {
  id: string;
  label: ReactNode;
}

interface Props<Q> {
  statsKey: string;
  /** Change quand les réglages changent : une nouvelle question est alors tirée. */
  resetKey: string;
  choices: readonly Choice[];
  makeQuestion: (stats: StatMap, previousAnswer: string | null) => Q;
  answerOf: (q: Q) => string;
  /** Joue la question (appelé à l'apparition et au clic sur « Réécouter »). */
  play: (q: Q) => void;
  /** Contenu affiché sous les réponses une fois la réponse donnée. */
  reveal: (q: Q, correct: boolean) => ReactNode;
  /** Éléments d'aide affichés pendant la question (indice, badge…). */
  hint?: (q: Q) => ReactNode;
}

type Status = 'asking' | 'right' | 'wrong';

/** Boucle d'entraînement d'oreille : on écoute, on répond, on corrige. Générique sur le type de question. */
export function ListeningQuiz<Q>({ statsKey, resetKey, choices, makeQuestion, answerOf, play, reveal, hint }: Props<Q>) {
  const { t } = useI18n();
  const [stats, setStats] = useState<StatMap>(() => loadJson<StatMap>(statsKey, {}));
  const [question, setQuestion] = useState<Q | null>(null);
  const [status, setStatus] = useState<Status>('asking');
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState({ asked: 0, correct: 0, streak: 0 });
  const timer = useRef<number | undefined>(undefined);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const questionRef = useRef(question);
  questionRef.current = question;
  const playRef = useRef(play);
  playRef.current = play;
  const makeRef = useRef(makeQuestion);
  makeRef.current = makeQuestion;
  const answerRef = useRef(answerOf);
  answerRef.current = answerOf;

  const next = useCallback(() => {
    window.clearTimeout(timer.current);
    const prev = questionRef.current ? answerRef.current(questionRef.current) : null;
    let q: Q | null = null;
    try {
      q = makeRef.current(statsRef.current, prev);
    } catch {
      q = null;
    }
    setQuestion(q);
    setStatus('asking');
    setChosen(null);
    if (q) window.setTimeout(() => playRef.current(q!), 120);
  }, []);

  useEffect(() => {
    questionRef.current = null;
    next();
    return () => window.clearTimeout(timer.current);
  }, [resetKey, next]);

  const answer = (id: string) => {
    if (!question || status !== 'asking') return;
    const right = id === answerOf(question);
    const updated = recordStat(stats, answerOf(question), right);
    setStats(updated);
    saveJson(statsKey, updated);
    setChosen(id);
    setStatus(right ? 'right' : 'wrong');
    setScore((s) => ({ asked: s.asked + 1, correct: s.correct + (right ? 1 : 0), streak: right ? s.streak + 1 : 0 }));
    if (right) timer.current = window.setTimeout(next, 1700);
  };

  if (!question) {
    return <p className="lede">{t('ear.quiz.empty')}</p>;
  }
  const correctId = answerOf(question);

  return (
    <div className="listen">
      <div className="scoreline">
        <div className="score">
          <b>
            {score.correct}/{score.asked}
          </b>
          <span>{t('ear.quiz.correct')}</span>
        </div>
        <div className="score">
          <b>{score.streak}</b>
          <span>{t('ear.quiz.streak')}</span>
        </div>
      </div>
      <div className="listen-main">
        <PlayButton start={() => play(question)}>{t('ear.quiz.listenAgain')}</PlayButton>
        {hint?.(question)}
      </div>
      <div className="answers" role="group" aria-label={t('ear.quiz.answers')}>
        {choices.map((c) => {
          const state = status === 'asking' ? undefined : c.id === correctId ? 'ok' : c.id === chosen ? 'ko' : 'dim';
          return (
            <button
              key={c.id}
              type="button"
              className="answer"
              data-state={state}
              disabled={status !== 'asking'}
              onClick={() => answer(c.id)}
            >
              {c.label}
            </button>
          );
        })}
      </div>
      {status !== 'asking' && (
        <div className="reveal" aria-live="polite">
          <div>{reveal(question, status === 'right')}</div>
          {status === 'wrong' && (
            <button type="button" className="btn" onClick={next}>
              {t('ear.quiz.next')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
