import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playNote } from '@/audio/engine';
import { loadJson, removeKey, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { Segmented, MultiChips } from '@/ui/Controls';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { type FretPosition, type StringNumber, STRING_NUMBERS, enharmonicNames, midiAt } from '@/theory';
import { type PositionStats, answerChoices, candidatePositions, pickNext, pitchClassAt, recordAnswer } from './quizLogic';

const statsKeyFor = (tuningId: string) => (tuningId === 'standard' ? 'quiz.manche.stats' : `quiz.manche.stats.${tuningId}`);
const BEST_KEY = 'quiz.manche.best';
type Status = 'asking' | 'right' | 'wrong';

export function Quiz({ maxFret }: { maxFret: number }) {
  const { fmt, tuning } = usePreferences();
  const STATS_KEY = statsKeyFor(tuning.id);
  const [strings, setStrings] = useState<readonly StringNumber[]>(STRING_NUMBERS);
  const [accidentals, setAccidentals] = useState(false);
  const [stats, setStats] = useState<PositionStats>(() => loadJson<PositionStats>(statsKeyFor(tuning.id), {}));
  const [target, setTarget] = useState<FretPosition | null>(null);
  const [status, setStatus] = useState<Status>('asking');
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState({ asked: 0, correct: 0, streak: 0 });
  const [best, setBest] = useState<number>(() => Math.max(0, Math.floor(loadJson<number>(BEST_KEY, 0)) || 0));
  const nextRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const targetRef = useRef(target);
  targetRef.current = target;

  const settings = useMemo(() => ({ maxFret, strings, accidentals, tuning }), [maxFret, strings, accidentals, tuning]);
  const choices = answerChoices(accidentals);
  const names = (p: number) => enharmonicNames(p).map(fmt).join(' / ');

  const next = useCallback(() => {
    window.clearTimeout(timer.current);
    const cands = candidatePositions(settings);
    setTarget(cands.length ? pickNext(cands, statsRef.current, targetRef.current) : null);
    setStatus('asking');
    setChosen(null);
  }, [settings]);

  // Nouvelle question au premier affichage et à chaque changement de réglages.
  useEffect(() => {
    next();
    return () => window.clearTimeout(timer.current);
  }, [next]);

  const answer = (pc: number) => {
    if (!target || status !== 'asking') return;
    const right = pc === pitchClassAt(target, tuning);
    const updated = recordAnswer(stats, target, right);
    setStats(updated);
    saveJson(STATS_KEY, updated);
    setChosen(pc);
    setStatus(right ? 'right' : 'wrong');
    const streak = right ? score.streak + 1 : 0;
    setScore((s) => ({ asked: s.asked + 1, correct: s.correct + (right ? 1 : 0), streak }));
    if (streak > best) {
      setBest(streak);
      saveJson(BEST_KEY, streak);
    }
    playNote(midiAt(target.string, target.fret, tuning));
    timer.current = window.setTimeout(next, right ? 900 : 2600);
  };

  // Après une erreur, le bouton « Suivant » prend le focus : Entrée suffit pour continuer.
  useEffect(() => {
    if (status === 'wrong') nextRef.current?.focus();
  }, [status]);

  const toggleString = (s: StringNumber) =>
    setStrings((cur) => (cur.includes(s) ? (cur.length > 1 ? cur.filter((x) => x !== s) : cur) : [...cur, s].sort()));

  const targetPc = target ? pitchClassAt(target, tuning) : null;
  const marks: FretMark[] = target
    ? [
        {
          ...target,
          variant: status === 'asking' ? 'hidden' : 'ok',
          label: status === 'asking' ? '?' : fmt(enharmonicNames(targetPc!)[0]!),
        },
      ]
    : [];

  return (
    <div className="tool">
      <div className="tool-head">
        <div className="field">
          <span className="eyebrow">Notes</span>
          <Segmented
            label="Notes"
            value={accidentals ? 'all' : 'naturals'}
            onChange={(v) => setAccidentals(v === 'all')}
            options={[
              { value: 'naturals', label: 'Naturelles' },
              { value: 'all', label: 'Avec dièses / bémols' },
            ]}
          />
        </div>
        <div className="field">
          <span className="eyebrow">Cordes</span>
          <MultiChips
            label="Cordes"
            value={strings}
            onToggle={toggleString}
            options={STRING_NUMBERS.map((s) => ({ value: s, label: s }))}
          />
        </div>
      </div>
      <div className="tool-body">
        <div className="mq-scores" aria-label="Score">
          <div className="mq-score">
            <span>Justes</span>
            <b>
              {score.correct}/{score.asked}
            </b>
          </div>
          <div className="mq-score">
            <span>Série</span>
            <b data-hot={score.streak > 0}>{score.streak}</b>
          </div>
          <div className="mq-score mid">
            <span>Meilleure</span>
            <b>{best}</b>
          </div>
        </div>
        {target ? (
          <>
            <Fretboard marks={marks} maxFret={maxFret} ariaLabel="Manche de guitare : une position est à identifier" />
            <div className="mq-answers" role="group" aria-label="Quelle est cette note ?">
              {choices.map((pc) => (
                <button
                  key={pc}
                  type="button"
                  className="mq-answer"
                  data-state={status !== 'asking' && pc === targetPc ? 'ok' : status === 'wrong' && pc === chosen ? 'ko' : undefined}
                  disabled={status !== 'asking' && pc !== targetPc && pc !== chosen}
                  onClick={() => answer(pc)}
                >
                  {names(pc)}
                </button>
              ))}
            </div>
            <div className="mq-feedback" role="status" aria-live="polite">
              {status === 'right' && (
                <>
                  Juste ! <b>{names(targetPc!)}</b>
                </>
              )}
              {status === 'wrong' && (
                <>
                  <span>
                    Faux : c’est <b>{names(targetPc!)}</b> (corde {target.string}, {target.fret === 0 ? 'à vide' : `frette ${target.fret}`}
                    ).
                  </span>
                  <button ref={nextRef} type="button" className="chip" onClick={next}>
                    Suivant
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <p className="mq-empty">Aucune note à deviner avec ces réglages : choisis une autre corde.</p>
        )}
        <div className="legend">
          <span className="mn-hint">Les positions que tu rates reviennent plus souvent.</span>
          <button
            type="button"
            className="chip"
            onClick={() => {
              removeKey(STATS_KEY);
              setStats({});
            }}
          >
            Remettre mes statistiques à zéro
          </button>
        </div>
      </div>
    </div>
  );
}
