import { useState } from 'react';
import { playChord, playNote, stopAll } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { THIRD_ROOTS } from '@/data/theorie/minorChord';
import { useI18n } from '@/i18n';
import { PlayButton } from '@/ui/PlayButton';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { CHORD_TYPES, type FretPosition, type Note, chordNotes, midiAt, pitchClass, positionsOfNote, spellMidi } from '@/theory';
import { EAR_PASS, EAR_ROUNDS, type EarRound, type Quality, isMinorThird, makeEarRounds, minorThirdOf } from './quizLogic';

/** Accord plaqué autour du Mi2–Ré♯3, quelle que soit la fondamentale. */
export function chordMidis(root: Note, quality: Quality): number[] {
  const base = 40 + ((pitchClass(root) - 4 + 12) % 12);
  const [r, third, fifth] = CHORD_TYPES[quality].intervals.map((iv) => base + iv.semitones);
  return [r!, fifth!, r! + 12, third! + 12, fifth! + 12];
}

/** Reconnaître majeur ou mineur, à l'oreille. */
export function EarQuiz() {
  const { t } = useI18n();
  const [rounds, setRounds] = useState<EarRound[] | null>(null);
  const [n, setN] = useState(0);
  const [answer, setAnswer] = useState<Quality | null>(null);
  const [score, setScore] = useState(0);
  const play = (r: EarRound) => {
    stopAll();
    playChord(chordMidis(r.root, r.quality));
  };
  const start = () => {
    const next = makeEarRounds();
    setRounds(next);
    setN(0);
    setScore(0);
    setAnswer(null);
    play(next[0]!);
  };
  if (!rounds) {
    return (
      <div className="th-quiz">
        <button type="button" className="btn th-big" onClick={start}>
          {t('theorie.ear.start')}
        </button>
      </div>
    );
  }
  if (n >= rounds.length) {
    return (
      <div className="th-quiz">
        <p className="th-verdict" role="status" data-ok={score >= EAR_PASS}>
          {t(score >= EAR_PASS ? 'theorie.ear.passed' : 'theorie.ear.failed', { score, total: EAR_ROUNDS })}
        </p>
        <button type="button" className="btn ghost" onClick={start}>
          {t('theorie.ear.retry')}
        </button>
      </div>
    );
  }
  const round = rounds[n]!;
  const choose = (q: Quality) => {
    if (answer) return;
    setAnswer(q);
    if (q === round.quality) setScore((s) => s + 1);
  };
  return (
    <div className="th-quiz">
      <p className="legend-text">{t('theorie.ear.question', { n: n + 1, total: rounds.length })}</p>
      <PlayButton className="btn ghost" start={() => playChord(chordMidis(round.root, round.quality))}>
        {t('theorie.ear.replay')}
      </PlayButton>
      <div className="th-answers">
        {(['major', 'minor'] as const).map((q) => (
          <button
            key={q}
            type="button"
            className="btn ghost th-big"
            data-state={!answer ? undefined : q === round.quality ? 'ok' : q === answer ? 'ko' : undefined}
            aria-disabled={answer !== null}
            onClick={() => choose(q)}
          >
            {t(`theorie.ear.${q}`)}
          </button>
        ))}
      </div>
      <p className="th-verdict" role="status" data-ok={answer === round.quality}>
        {answer && t(answer === round.quality ? 'theorie.ear.right' : `theorie.ear.wrong-${round.quality}`)}
      </p>
      {answer && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            const next = rounds[n + 1];
            setN(n + 1);
            setAnswer(null);
            if (next) play(next);
          }}
        >
          {t('theorie.ear.next')}
        </button>
      )}
    </div>
  );
}

const NECK_LAST = 5;

/** Trouver la tierce mineure d'une fondamentale sur le manche (toute position juste est acceptée). */
export function NeckQuiz() {
  const { t } = useI18n();
  const { fmt } = usePreferences();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<FretPosition | null>(null);
  const root = THIRD_ROOTS[n]!;
  const found = picked !== null && isMinorThird(picked, root);
  const last = n === THIRD_ROOTS.length - 1;
  const note = picked ? (found ? minorThirdOf(root) : spellMidi(midiAt(picked.string, picked.fret))) : null;
  const marks: FretMark[] = positionsOfNote(root, NECK_LAST).map((p) => ({ ...p, label: fmt(root), variant: 'root', degree: 1 }));
  if (picked && note) marks.push({ ...picked, label: fmt(note), variant: found ? 'ok' : 'ko' });
  return (
    <div className="th-quiz">
      <p className="th-ask">{t('theorie.neck.text', { root: fmt(root) })}</p>
      <p className="legend-text">{t('theorie.neck.hint')}</p>
      <div className="th-neck">
        <Fretboard
          marks={marks}
          maxFret={NECK_LAST}
          vLen={330}
          onPositionClick={(p) => {
            if (found) return;
            stopAll();
            playNote(midiAt(p.string, p.fret));
            setPicked(p);
          }}
          ariaLabel={t('theorie.neck.aria', { root: fmt(root) })}
        />
      </div>
      <p className="th-verdict" role="status" data-ok={found}>
        {note && t(found ? 'theorie.neck.right' : 'theorie.neck.wrong', { note: fmt(note) })}
        {found && last && ` ${t('theorie.neck.done')}`}
      </p>
      {found && (
        <div className="play-row">
          <PlayButton className="btn ghost" start={() => playChord(chordMidis(root, 'minor'))}>
            {chordNotes(root, CHORD_TYPES.minor).map(fmt).join(' · ')} ▶
          </PlayButton>
          {!last && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setN(n + 1);
                setPicked(null);
              }}
            >
              {t('theorie.neck.next')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
