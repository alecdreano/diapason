import { useEffect, useState } from 'react';
import { playChord, playNote, stopAll } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import type { Card } from '@/data/theorie/types';
import { useI18n } from '@/i18n';
import { intervalNameL } from '@/i18n/names';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import { type FretPosition, INTERVALS, midiAt, parseNote, spellMidi, transpose } from '@/theory';
import { playMidis, rootMarks, useText } from './cards';
import {
  type EarRound,
  PASS,
  ROUNDS,
  buildChoices,
  chordMidis,
  isTarget,
  makeEarRounds,
  midisOf,
  progression,
  rootMidi,
  sameSet,
} from './logic';

type Of<K extends Card['kind']> = Extract<Card, { kind: K }>;
interface Props<K extends Card['kind']> {
  card: Of<K>;
  onPass: () => void;
}

/** Reconnaître à l'oreille : intervalle, accord, gamme ou degré. */
export function EarQuiz({ card, onPass }: Props<'ear'>) {
  const { t } = useI18n();
  const tx = useText();
  const [rounds, setRounds] = useState<EarRound[] | null>(null);
  const [n, setN] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const sound = ({ option, root }: EarRound) => {
    if (card.mode !== 'degree') return playMidis(midisOf(root, option.iv), card.mode);
    // « Quel degré ? » : l'accord de repos (I), puis celui à reconnaître, dans une même tonalité.
    const key = `${'CDEFGAB'[root.letter]}`;
    const [home, target] = progression(key, [{ degree: 0 }, { degree: option.degree! }], 'en');
    playChord(home!.midis);
    playChord(target!.midis, { delay: 1.3 });
  };
  const start = () => {
    stopAll();
    const next = makeEarRounds(card.options);
    setRounds(next);
    setN(0);
    setScore(0);
    setAnswer(null);
    sound(next[0]!);
  };
  const done = rounds !== null && n >= rounds.length;
  useEffect(() => {
    if (done && score >= PASS) onPass();
  }, [done, score, onPass]);
  if (!rounds || done) {
    return (
      <div className="th-quiz">
        {done && (
          <p className="th-verdict" role="status" data-ok={score >= PASS}>
            {t(score >= PASS ? 'theorie.quiz.passed' : 'theorie.quiz.failed', { score, total: ROUNDS })}
          </p>
        )}
        <button type="button" className={done ? 'btn ghost' : 'btn th-big'} onClick={start}>
          {t(done ? 'theorie.quiz.retry' : 'theorie.quiz.start')}
        </button>
      </div>
    );
  }
  const round = rounds[n]!;
  const good = answer === round.option.id;
  return (
    <div className="th-quiz">
      <p className="legend-text">{t('theorie.quiz.question', { n: n + 1, total: rounds.length })}</p>
      <PlayButton className="btn ghost" start={() => sound(round)}>
        {t('theorie.quiz.replay')}
      </PlayButton>
      <div className="th-answers">
        {card.options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="btn ghost th-big"
            data-state={!answer ? undefined : o.id === round.option.id ? 'ok' : o.id === answer ? 'ko' : undefined}
            aria-disabled={answer !== null}
            onClick={() => {
              if (answer) return;
              setAnswer(o.id);
              if (o.id === round.option.id) setScore((s) => s + 1);
            }}
          >
            {tx(o.label)}
          </button>
        ))}
      </div>
      <p className="th-verdict" role="status" data-ok={good}>
        {answer && (good ? t('theorie.quiz.right') : t('theorie.quiz.wrong', { answer: tx(round.option.label) }))}
      </p>
      {answer && (
        <button
          type="button"
          className="btn"
          onClick={() => {
            const next = rounds[n + 1];
            stopAll();
            setN(n + 1);
            setAnswer(null);
            if (next) sound(next);
          }}
        >
          {t('theorie.quiz.continue')}
        </button>
      )}
    </div>
  );
}

const NECK_LAST = 5;

/** Trouver une note sur le manche (toute position juste est acceptée). */
export function FindQuiz({ card, onPass }: Props<'find'>) {
  const { t, tp, locale } = useI18n();
  const { fmt } = usePreferences();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<FretPosition | null>(null);
  const target = card.targets[n]!;
  const root = parseNote(target.root);
  const wanted = transpose(root, INTERVALS[target.iv]);
  const found = picked !== null && isTarget(picked, root, target.iv);
  const last = n === card.targets.length - 1;
  const note = picked ? (found ? wanted : spellMidi(midiAt(picked.string, picked.fret))) : null;
  const marks: FretMark[] = rootMarks(root, NECK_LAST, fmt(root));
  if (picked && note) {
    const rest = marks.filter((m) => m.string !== picked.string || m.fret !== picked.fret);
    marks.length = 0;
    marks.push(...rest, { ...picked, label: fmt(note), variant: found ? 'ok' : 'ko' });
  }
  useEffect(() => {
    if (found && last) onPass();
  }, [found, last, onPass]);
  const name = intervalNameL(locale, INTERVALS[target.iv]);
  return (
    <div className="th-quiz">
      <p className="th-ask">{t('theorie.find.ask', { name: name.toLocaleLowerCase(locale), root: fmt(root) })}</p>
      <p className="legend-text">
        {/* Au-delà de 5 demi-tons, la note ne tient plus sur la même corde du manche affiché. */}
        {tp(INTERVALS[target.iv].semitones <= NECK_LAST ? 'theorie.find.hint' : 'theorie.find.hint-far', INTERVALS[target.iv].semitones)}
      </p>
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
        {note && t(found ? 'theorie.find.right' : 'theorie.find.wrong', { note: fmt(note) })}
        {found && last && ` ${t('theorie.find.done')}`}
      </p>
      {found && (
        <div className="play-row th-center">
          <PlayButton
            className="btn ghost"
            start={() => playMidis([rootMidi(root), rootMidi(root) + INTERVALS[target.iv].semitones], 'both')}
          >
            {fmt(root)} + {fmt(wanted)} ▶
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
              {t('theorie.find.next')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Choisir toutes les notes d'un accord, d'une gamme ou d'un intervalle. */
export function BuildQuiz({ card, onPass }: Props<'build'>) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const tx = useText();
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<ReadonlySet<number>>(() => new Set());
  const [checked, setChecked] = useState(false);
  const target = card.targets[n]!;
  const root = parseNote(target.root);
  const { notes, answer } = buildChoices(root, target.iv);
  const good = checked && sameSet(picked, answer);
  // Une gamme se monte note après note ; un accord (même avec une 9e) se plaque.
  const mode = target.iv.length >= 5 && !target.iv.some((i) => INTERVALS[i].semitones > 12) ? 'scale' : 'chord';
  const last = n === card.targets.length - 1;
  useEffect(() => {
    if (good && last) onPass();
  }, [good, last, onPass]);
  return (
    <div className="th-quiz">
      <p className="th-ask">{tx(target.name)}</p>
      <div className="th-notes" role="group" aria-label={tx(target.name)}>
        {notes.map((note, i) => {
          const pc = (((i + rootMidi(root)) % 12) + 12) % 12;
          const on = picked.has(pc);
          return (
            <button
              key={pc}
              type="button"
              className="chip"
              aria-pressed={on}
              data-state={checked && on ? (answer.has(pc) ? 'ok' : 'ko') : undefined}
              onClick={() => {
                playNote(rootMidi(root) + i);
                if (good) return; // réécouter après la réussite ne défait rien
                setChecked(false);
                setPicked((p) => {
                  const next = new Set(p);
                  if (!next.delete(pc)) next.add(pc);
                  return next;
                });
              }}
            >
              {fmt(note)}
            </button>
          );
        })}
      </div>
      <p className="th-verdict" role="status" data-ok={good}>
        {checked && t(good ? 'theorie.build.right' : 'theorie.build.wrong', { n: answer.size })}
        {good && last && ` ${t('theorie.find.done')}`}
      </p>
      <div className="play-row th-center">
        {!good && (
          <button
            type="button"
            className="btn"
            disabled={picked.size === 0}
            onClick={() => {
              setChecked(true);
              if (sameSet(picked, answer)) playMidis(midisOf(root, target.iv), mode);
            }}
          >
            {t('theorie.build.check')}
          </button>
        )}
        {good && (
          <PlayButton className="btn ghost" start={() => playMidis(midisOf(root, target.iv), mode)}>
            {t('theorie.listen')}
          </PlayButton>
        )}
        {good && !last && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setN(n + 1);
              setPicked(new Set());
              setChecked(false);
            }}
          >
            {t('theorie.quiz.continue')}
          </button>
        )}
      </div>
    </div>
  );
}

/** À faire sur sa guitare : quelques gestes, un chrono facultatif, et l'on se juge soi-même. */
export function Practice({ card, onPass }: Props<'practice'>) {
  const { t } = useI18n();
  const tx = useText();
  const [left, setLeft] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  useEffect(() => {
    if (left === 0) playChord(chordMidis(parseNote('C'), 'major'));
  }, [left]);
  return (
    <div className="th-quiz">
      <ol className="th-tips">
        {card.steps.map((s, i) => (
          <li key={i}>{tx(s)}</li>
        ))}
      </ol>
      {card.seconds !== undefined && (
        <button type="button" className="btn ghost" onClick={() => setLeft(left === null || left === 0 ? card.seconds! : null)}>
          {left === null || left === 0 ? t('theorie.practice.chrono', { n: card.seconds }) : t('theorie.practice.left', { n: left })}
        </button>
      )}
      <p className="th-goal">{tx(card.goal)}</p>
      <button
        type="button"
        className={done ? 'btn ghost' : 'btn'}
        aria-pressed={done}
        onClick={() => {
          setDone(true);
          onPass();
        }}
      >
        {t(done ? 'theorie.practice.done' : 'theorie.practice.ok')}
      </button>
    </div>
  );
}
