import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { playNote } from '@/audio/engine';
import { loadJson, removeKey, saveJson } from '@/app/storage';
import { usePreferences } from '@/app/preferences';
import { GameActions } from '@/modules/home/games/GameActions';
import { Choices, GameSettings, MultiChoices } from '@/modules/home/games/kit/GameSettings';
import { GameTop } from '@/modules/home/games/kit/GameTop';
import { ScoreBar } from '@/modules/home/games/kit/ScoreBar';
import { useScore } from '@/modules/home/games/kit/useScore';
import { useI18n } from '@/i18n';
import { Fretboard, useNarrow, type FretMark } from '@/ui/Fretboard';
import { type FretPosition, type StringNumber, STRING_NUMBERS, enharmonicNames, midiAt } from '@/theory';
import { type PositionStats, answerChoices, candidatePositions, pickNext, pitchClassAt, recordAnswer } from './quizLogic';

const statsKeyFor = (tuningId: string) => (tuningId === 'standard' ? 'quiz.manche.stats' : `quiz.manche.stats.${tuningId}`);
const SETTINGS_KEY = 'game.fret.settings';

interface QuizSettings {
  strings: StringNumber[];
  accidentals: boolean;
  sound: boolean;
}
function loadSettings(): QuizSettings {
  const raw = loadJson<Partial<QuizSettings> | null>(SETTINGS_KEY, null);
  const strings = Array.isArray(raw?.strings) ? STRING_NUMBERS.filter((n) => raw.strings!.includes(n)) : [];
  return {
    strings: strings.length ? strings : [...STRING_NUMBERS],
    accidentals: raw?.accidentals === true,
    sound: raw?.sound !== false,
  };
}
type Status = 'asking' | 'right' | 'wrong';

/** Zone interrogée : du sillet à la frette 12 (une octave complète). */
const ZONE_MAX = 12;
/** Sur téléphone, on n'affiche qu'une fenêtre de 5 frettes autour de la question : le manche reste grand et lisible, sans défilement. */
const SPAN = 4;
const windowFor = (fret: number): { minFret: number; maxFret: number } => {
  if (fret <= SPAN - 1) return { minFret: 0, maxFret: SPAN };
  const minFret = Math.min(fret - 1, ZONE_MAX - SPAN);
  return { minFret, maxFret: minFret + SPAN };
};

export function Quiz({ maxFret = ZONE_MAX }: { maxFret?: number }) {
  const narrow = useNarrow();
  const minFret = 0;
  const { fmt, tuning } = usePreferences();
  const { t, tr } = useI18n();
  const STATS_KEY = statsKeyFor(tuning.id);
  const [prefs, setPrefs] = useState<QuizSettings>(loadSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { strings, accidentals, sound } = prefs;
  const updatePrefs = (p: Partial<QuizSettings>) =>
    setPrefs((cur) => {
      const next = { ...cur, ...p };
      saveJson(SETTINGS_KEY, next);
      return next;
    });
  const [stats, setStats] = useState<PositionStats>(() => loadJson<PositionStats>(statsKeyFor(tuning.id), {}));
  const [target, setTarget] = useState<FretPosition | null>(null);
  const [status, setStatus] = useState<Status>('asking');
  const [chosen, setChosen] = useState<number | null>(null);
  const { score, best, record, reset } = useScore('fret');
  const nextRef = useRef<HTMLButtonElement>(null);
  const statsRef = useRef(stats);
  statsRef.current = stats;
  const targetRef = useRef(target);
  targetRef.current = target;

  const settings = useMemo(() => ({ minFret, maxFret, strings, accidentals, tuning }), [minFret, maxFret, strings, accidentals, tuning]);
  const choices = answerChoices(accidentals);
  const names = (p: number) => enharmonicNames(p).map(fmt).join(' / ');

  const next = useCallback(() => {
    const cands = candidatePositions(settings);
    setTarget(cands.length ? pickNext(cands, statsRef.current, targetRef.current) : null);
    setStatus('asking');
    setChosen(null);
  }, [settings]);

  // Nouvelle question au premier affichage et à chaque changement de réglages.
  useEffect(() => {
    next();
  }, [next]);

  const answer = (pc: number) => {
    if (!target || status !== 'asking') return;
    const right = pc === pitchClassAt(target, tuning);
    const updated = recordAnswer(stats, target, right);
    setStats(updated);
    saveJson(STATS_KEY, updated);
    setChosen(pc);
    setStatus(right ? 'right' : 'wrong');
    record(right);
    if (sound) playNote(midiAt(target.string, target.fret, tuning));
  };

  // Après une réponse, « Continuer » prend le focus : Entrée suffit pour enchaîner.
  useEffect(() => {
    if (status !== 'asking') nextRef.current?.focus({ preventScroll: true });
  }, [status]);

  const toggleString = (s: StringNumber) =>
    updatePrefs({
      strings: strings.includes(s) ? (strings.length > 1 ? strings.filter((x) => x !== s) : strings) : [...strings, s].sort(),
    });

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

  if (settingsOpen) {
    const stringsSummary =
      strings.length === STRING_NUMBERS.length
        ? t('fretboard.quiz.allStrings')
        : t('fretboard.quiz.someStrings', { list: strings.join(', ') });
    return (
      <GameSettings
        title={t('fretboard.quiz.settings')}
        onDone={() => setSettingsOpen(false)}
        onReset={() => {
          reset();
          removeKey(STATS_KEY);
          setStats({});
        }}
        rows={[
          {
            id: 'notes',
            title: t('fretboard.quiz.notes'),
            summary: accidentals ? t('fretboard.quiz.withAccidentals') : t('fretboard.quiz.naturalsOnly'),
            body: (
              <Choices
                label={t('fretboard.quiz.notes')}
                value={accidentals ? 'all' : 'naturals'}
                onChange={(v) => updatePrefs({ accidentals: v === 'all' })}
                options={[
                  { value: 'naturals', label: t('fretboard.quiz.naturalsOnly') },
                  { value: 'all', label: t('fretboard.quiz.withAccidentals') },
                ]}
              />
            ),
          },
          {
            id: 'strings',
            title: t('fretboard.quiz.strings'),
            summary: stringsSummary,
            hint: t('fretboard.quiz.hint'),
            body: (
              <MultiChoices
                label={t('fretboard.quiz.strings')}
                value={strings}
                onToggle={toggleString}
                options={STRING_NUMBERS.map((n) => ({ value: n, label: String(n) }))}
              />
            ),
          },
          {
            id: 'sound',
            title: t('fretboard.quiz.sound'),
            summary: sound ? t('fretboard.quiz.soundOn') : t('fretboard.quiz.soundOff'),
            body: (
              <Choices
                label={t('fretboard.quiz.sound')}
                value={sound ? 'yes' : 'no'}
                onChange={(v) => updatePrefs({ sound: v === 'yes' })}
                options={[
                  { value: 'yes', label: t('fretboard.quiz.soundOn') },
                  { value: 'no', label: t('fretboard.quiz.soundOff') },
                ]}
              />
            ),
          },
        ]}
      />
    );
  }

  return (
    <div className="mq">
      <GameTop onSettings={() => setSettingsOpen(true)} />
      <ScoreBar score={score} best={best} />
      <div className="mq-body" data-many={accidentals ? 'true' : undefined}>
        {target ? (
          <>
            <div className="mq-neck">
              <Fretboard
                marks={marks}
                {...(narrow
                  ? { ...windowFor(target.fret), vLen: 60 * (windowFor(target.fret).maxFret - windowFor(target.fret).minFret + 1) }
                  : { minFret, maxFret })}
                ariaLabel={t('fretboard.quiz.aria')}
              />
            </div>
            <div className="mq-dock">
              <div className="mq-answers" role="group" aria-label={t('fretboard.quiz.question')}>
                {choices.map((pc) => (
                  <button
                    key={pc}
                    type="button"
                    className="mq-answer"
                    data-state={status !== 'asking' && pc === targetPc ? 'ok' : status === 'wrong' && pc === chosen ? 'ko' : undefined}
                    disabled={status !== 'asking' && pc !== targetPc && pc !== chosen}
                    onClick={() => answer(pc)}
                  >
                    {enharmonicNames(pc).map((n, i) => (
                      <span key={i} className="mq-n">
                        {fmt(n)}
                      </span>
                    ))}
                  </button>
                ))}
              </div>
              {/* Place réservée : « Continuer » apparaît toujours au même endroit, juste sous les réponses (jamais de défilement). */}
              <div className="mq-continue" data-hidden={status === 'asking' ? 'true' : undefined} aria-hidden={status === 'asking'}>
                <GameActions primary={{ label: t('fretboard.quiz.continue'), onClick: next, ref: nextRef }} />
              </div>
            </div>
            <div className="mq-sr" role="status" aria-live="polite">
              {status === 'right' && tr('fretboard.quiz.right', { note: names(targetPc!) })}
              {status === 'wrong' &&
                tr('fretboard.quiz.wrong', {
                  note: names(targetPc!),
                  where: t('fretboard.quiz.where', {
                    string: target.string,
                    fret: target.fret === 0 ? t('fretboard.open') : t('fretboard.quiz.fret', { n: target.fret }),
                  }),
                })}
            </div>
          </>
        ) : (
          <p className="mq-empty">{t('fretboard.quiz.empty')}</p>
        )}
      </div>
    </div>
  );
}
