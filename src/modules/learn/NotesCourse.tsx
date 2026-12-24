import { type ReactNode, useState } from 'react';
import { playNote, playSequence } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { PlayButton } from '@/ui/PlayButton';
import {
  A_MINOR_MIDI,
  CHROMATIC_MIDI,
  CIRCLE_OF_FIFTHS,
  C_MAJOR_MIDI,
  C_MINOR_MIDI,
  KEY_TABLE_ROOTS,
  MAJOR_FORMULA,
  MINOR_FORMULA,
  NATURALS,
  NATURALS_MIDI,
  OCTAVE_MIDI,
  cMajorTab,
  keySignature,
  naturalsTab,
  noteMidi,
  relativeMinor,
} from '@/data/courseNotes';
import { COMMON_ROOTS, SCALES, formatNote, note, parseNote, scaleRunMidi, scaleTones } from '@/theory';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, TabPlayer, VideoLinks, GoTo } from './blocks';
import { CircleOfFifthsFigure, LowStringsFigure, OneStringFigure, PianoFigure } from './figures/notes';

/** Une note citée dans le texte (écrite en notation anglaise ici, affichée selon la préférence de l'utilisateur). */
function N({ n }: { n: string }) {
  const { fmt } = usePreferences();
  return <b>{fmt(parseNote(n))}</b>;
}

/** Une liste de notes séparées par des espaces (« C D E »), affichée selon la préférence. */
function NL({ list, sep = ' ' }: { list: string; sep?: string }) {
  const { fmt } = usePreferences();
  return (
    <b>
      {list
        .split(' ')
        .map((x) => fmt(parseNote(x)))
        .join(sep)}
    </b>
  );
}

type Translate = ReturnType<typeof useI18n>['tp'];
/** « 1 dièse », « 2 bémols » ou « aucune altération ». */
const accText = (tp: Translate, t: (k: string) => string, k: { sharps: number; flats: number }): string =>
  k.sharps ? tp('learn-notes.sig.sharps', k.sharps) : k.flats ? tp('learn-notes.sig.flats', k.flats) : t('learn-notes.sig.none');

const link = (href: string) => (c: ReactNode) => <a href={href}>{c}</a>;

/** Variables des textes : notes en gras (`nC`), notes sans gras (`pC`), listes de notes (`lCDE`), selon la notation choisie. */
const NOTE_KEYS: Record<string, string> = {
  C: 'C',
  D: 'D',
  E: 'E',
  F: 'F',
  G: 'G',
  A: 'A',
  B: 'B',
  Fs: 'F#',
  Gb: 'Gb',
  Bb: 'Bb',
  Es: 'E#',
  Cb: 'Cb',
  Cs: 'C#',
};
const LIST_KEYS: Record<string, [string, string]> = {
  lCDEFGAB: ['C D E F G A B', ' '],
  lCDEFGABC: ['C D E F G A B C', ' '],
  lEADGBE: ['E A D G B E', ' '],
  lEF: ['E F', '–'],
  lBC: ['B C', '–'],
  lEFGABCDE: ['E F G A B C D E', ' – '],
  lABCDEFGA: ['A B C D E F G A', ' – '],
  lGABCDE: ['G A B C D E', ' – '],
  lCDEFG: ['C D E F G', ' – '],
  lFCGDAEB: ['F C G D A E B', ' – '],
  lBEADGCF: ['B E A D G C F', ' – '],
  lEbAbBb: ['Eb Ab Bb', ', '],
};
function useNoteVars(): Record<string, ReactNode> {
  const { fmt } = usePreferences();
  const v: Record<string, ReactNode> = {};
  for (const [k, n] of Object.entries(NOTE_KEYS)) {
    v['n' + k] = <N n={n} />;
    v['p' + k] = fmt(parseNote(n));
  }
  for (const [k, [list, sep]] of Object.entries(LIST_KEYS)) v[k] = <NL list={list} sep={sep} />;
  return v;
}
/** Les sept notes, chacune jouable, puis la suite complète. */
function NaturalNotesPlayer() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <div className="note-row">
      {NATURALS.map((n, i) => (
        <PlayButton
          key={i}
          className="btn ghost"
          start={() => playNote(NATURALS_MIDI[i]!)}
          ariaLabel={t('learn-notes.seven.listen-note', { note: fmt(n) })}
        >
          {fmt(n)}
        </PlayButton>
      ))}
      <PlayButton start={() => playSequence(OCTAVE_MIDI, 420)}>{t('learn-notes.seven.all')}</PlayButton>
    </div>
  );
}

/** Fa♯ et Sol♭ : deux noms, un seul son. */
function SameKeyPlayer() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const fs = parseNote('F#');
  const gb = parseNote('Gb');
  return (
    <div className="note-row">
      <PlayButton
        className="btn ghost"
        start={() => playNote(noteMidi(fs, 4))}
        ariaLabel={t('learn-notes.seven.listen-note', { note: fmt(fs) })}
      >
        {fmt(fs)}
      </PlayButton>
      <PlayButton
        className="btn ghost"
        start={() => playNote(noteMidi(gb, 4))}
        ariaLabel={t('learn-notes.seven.listen-note', { note: fmt(gb) })}
      >
        {fmt(gb)}
      </PlayButton>
      <PlayButton start={() => playSequence([noteMidi(fs, 4), noteMidi(gb, 4)], 700)}>{t('learn-notes.acc.one-after-other')}</PlayButton>
    </div>
  );
}

function NaturalsTab({ string }: { string: 5 | 6 }) {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  return (
    <TabPlayer
      steps={naturalsTab(string, fmt)}
      bpm={80}
      ariaLabel={t('learn-notes.low.tab-aria', { string })}
      caption={t(string === 6 ? 'learn-notes.low.tab-cap-6' : 'learn-notes.low.tab-cap-5')}
    />
  );
}

function CMajorTab() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const v = useNoteVars();
  return (
    <TabPlayer
      steps={cMajorTab(fmt)}
      bpm={84}
      ariaLabel={t('learn-notes.major.tab-aria', { pC: v.pC as string })}
      caption={t('learn-notes.major.tab-cap', { pC: v.pC as string })}
    />
  );
}

/** Choisis une tonalité : la gamme majeure s'affiche, les notes altérées ressortent. */
function KeyExplorer() {
  const { fmt } = usePreferences();
  const { t, tp, tr } = useI18n();
  const [pc, setPc] = useState(7); // Sol par défaut
  const root = COMMON_ROOTS[pc]!;
  const tones = scaleTones(root, SCALES.major);
  const sig = keySignature(root);
  return (
    <div className="kx">
      <div className="chips" role="group" aria-label={t('learn-notes.keys.pick')}>
        {COMMON_ROOTS.map((r, i) => (
          <button key={i} type="button" className="chip" aria-pressed={i === pc} onClick={() => setPc(i)}>
            {fmt(r)}
          </button>
        ))}
      </div>
      <div className="kx-scale">
        {tones.map((tone, i) => (
          <div key={i} className={'kx-note' + (tone.note.accidental !== 0 ? ' alt' : '')}>
            {fmt(tone.note)}
            <small>
              {MAJOR_FORMULA[i - 1] ? t('learn-notes.keys.after', { step: MAJOR_FORMULA[i - 1]! }) : t('learn-notes.keys.start')}
            </small>
          </div>
        ))}
      </div>
      <p>
        {tr('learn-notes.keys.summary', {
          key: fmt(root),
          detail: accText(tp, t, sig) + (sig.altered.length > 0 ? ` (${sig.altered.map((a) => fmt(a)).join(', ')})` : ''),
        })}
      </p>
      <PlayButton start={() => playSequence(scaleRunMidi(48 + pc, SCALES.major), 400)}>
        {t('learn-notes.keys.listen', { key: fmt(root) })}
      </PlayButton>
    </div>
  );
}

function KeyTable() {
  const { fmt } = usePreferences();
  const { t, tp } = useI18n();
  return (
    <SymbolTable
      head={[t('learn-notes.keys.table.1'), t('learn-notes.keys.table.2'), t('learn-notes.keys.table.3')]}
      rows={KEY_TABLE_ROOTS.map((r) => {
        const k = keySignature(r);
        return [fmt(r), accText(tp, t, k), k.altered.length ? k.altered.map((a) => fmt(a)).join(', ') : '—'] as const;
      })}
    />
  );
}

function RelativeTable() {
  const { fmt } = usePreferences();
  const { t, tp } = useI18n();
  const sorted = [0, 1, 2, 3, 4, 11, 10].map((i) => CIRCLE_OF_FIFTHS[i]!);
  return (
    <SymbolTable
      head={[t('learn-notes.minor.table.1'), t('learn-notes.minor.table.2'), t('learn-notes.minor.table.3')]}
      rows={sorted.map(
        (k) =>
          [
            t('learn-notes.minor.table.major', { key: fmt(k.major) }),
            t('learn-notes.minor.table.minor', { key: fmt(relativeMinor(k.major)) }),
            accText(tp, t, k),
          ] as const,
      )}
    />
  );
}

function CompareScales() {
  const { fmt } = usePreferences();
  const { t } = useI18n();
  const c = note(0);
  const a = note(5);
  return (
    <div className="note-row">
      <PlayButton start={() => playSequence(C_MAJOR_MIDI, 420)}>{t('learn-notes.minor.play-major', { key: fmt(c) })}</PlayButton>
      <PlayButton start={() => playSequence(A_MINOR_MIDI, 420)}>{t('learn-notes.minor.play-minor', { key: fmt(a) })}</PlayButton>
      <PlayButton start={() => playSequence(C_MINOR_MIDI, 420)}>{t('learn-notes.minor.play-minor', { key: fmt(c) })}</PlayButton>
    </div>
  );
}

const formula = (f: readonly string[]) => f.join(' – ');

function SevenLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.seven.1', v)}</p>
      <SymbolTable
        head={[t('learn-notes.seven.head.1'), t('learn-notes.seven.head.2'), t('learn-notes.seven.head.3')]}
        rows={NATURALS.map((n, i) => [formatNote(n, 'fr'), formatNote(n, 'en'), i === 5 ? t('learn-notes.seven.remark-a') : ''])}
      />
      <p>{tr('learn-notes.seven.2', v)}</p>
      <p>{t('learn-notes.seven.listen')}</p>
      <NaturalNotesPlayer />
      <Callout title={t('learn-notes.seven.guitar.title')}>
        <p>{tr('learn-notes.seven.guitar', { ...v, a1: link('#/bases/tabs'), a2: link('#/bases/tuning') })}</p>
      </Callout>
    </>
  );
}

function StepsLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.steps.1')}</p>
      <Figure caption={tr('learn-notes.steps.cap', v)}>
        <PianoFigure steps />
      </Figure>
      <p>{tr('learn-notes.steps.2', v)}</p>
      <p>{tr('learn-notes.steps.3', v)}</p>
      <div className="note-row">
        <PlayButton start={() => playSequence(CHROMATIC_MIDI, 280)}>{t('learn-notes.steps.play')}</PlayButton>
      </div>
      <Callout title={t('learn-notes.steps.tip.title')}>
        <p>{tr('learn-notes.steps.tip', { a: link('#/bases/intervals') })}</p>
      </Callout>
    </>
  );
}

function AccidentalsLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{t('learn-notes.acc.1')}</p>
      <SymbolTable
        rows={[
          ['♯', t('learn-notes.acc.sharp.name'), tr('learn-notes.acc.sharp', v)],
          ['♭', t('learn-notes.acc.flat.name'), tr('learn-notes.acc.flat', v)],
          ['♮', t('learn-notes.acc.natural.name'), t('learn-notes.acc.natural')],
        ]}
      />
      <Figure caption={t('learn-notes.acc.fig.cap')}>
        <PianoFigure blackLabels />
      </Figure>
      <p>{tr('learn-notes.acc.2', v)}</p>
      <SameKeyPlayer />
      <p>{tr('learn-notes.acc.3', v)}</p>
      <Callout title={t('learn-notes.acc.good.title')}>
        <ul>
          <li>{tr('learn-notes.acc.good.1', v)}</li>
          <li>{t('learn-notes.acc.good.2')}</li>
        </ul>
      </Callout>
      <GoTo to="fretboard" />
    </>
  );
}

function LowStringsLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.low.1')}</p>
      <Figure caption={t('learn-notes.low.fig.cap')}>
        <LowStringsFigure />
      </Figure>
      <p>{t('learn-notes.low.points')}</p>
      <ul>
        <li>{tr('learn-notes.low.e', v)}</li>
        <li>{tr('learn-notes.low.a', v)}</li>
        <li>{tr('learn-notes.low.fifth', { ...v, a: link('#/bases/tuning') })}</li>
      </ul>
      <NaturalsTab string={6} />
      <NaturalsTab string={5} />
      <Callout title={t('learn-notes.low.memo.title')}>
        <p>{tr('learn-notes.low.memo', { a: link('#/manche') })}</p>
      </Callout>
      <GoTo to="fretboard" />
    </>
  );
}

function MajorScaleLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.major.1', v)}</p>
      <p>{tr('learn-notes.major.2')}</p>
      <Callout title={t('learn-notes.major.formula.title')}>
        <p>
          <b>{formula(MAJOR_FORMULA)}</b>
        </p>
        <p>{t('learn-notes.major.formula.note')}</p>
      </Callout>
      <p>{tr('learn-notes.major.3', v)}</p>
      <Figure caption={t('learn-notes.major.fig.cap', { pC: v.pC as string })}>
        <OneStringFigure />
      </Figure>
      <p>{tr('learn-notes.major.4')}</p>
      <CMajorTab />
      <Callout title={t('learn-notes.major.more.title')}>
        <p>{tr('learn-notes.major.more', { a1: link('#/gammes'), a2: link('#/bases/intervals') })}</p>
      </Callout>
      <VideoLinks
        items={[
          { label: t('learn-notes.major.video.1.label'), query: t('learn-notes.major.video.1.query') },
          { label: t('learn-notes.major.video.2.label'), query: t('learn-notes.major.video.2.query') },
        ]}
      />
      <GoTo to="scales" />
    </>
  );
}

function OtherKeysLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.keys.1', { ...v, formula: formula(MAJOR_FORMULA) })}</p>
      <ul>
        <li>{tr('learn-notes.keys.2', v)}</li>
        <li>{tr('learn-notes.keys.3', v)}</li>
        <li>{tr('learn-notes.keys.4', v)}</li>
      </ul>
      <p>{tr('learn-notes.keys.5', v)}</p>
      <p>{t('learn-notes.keys.6')}</p>
      <KeyExplorer />
      <p>{t('learn-notes.keys.7')}</p>
      <KeyTable />
      <Callout title={t('learn-notes.keys.spelling.title')}>
        <p>{tr('learn-notes.keys.spelling', v)}</p>
      </Callout>
      <p>{tr('learn-notes.keys.outro', { a: link('#/bases/harmony') })}</p>
    </>
  );
}

function CircleLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.circle.1', v)}</p>
      <Figure caption={t('learn-notes.circle.fig.cap')}>
        <CircleOfFifthsFigure />
      </Figure>
      <p>{t('learn-notes.circle.rule')}</p>
      <ul>
        <li>{tr('learn-notes.circle.sharps', v)}</li>
        <li>{tr('learn-notes.circle.flats', v)}</li>
        <li>{tr('learn-notes.circle.bottom', v)}</li>
      </ul>
      <Callout title={t('learn-notes.circle.guitar.title')}>
        <p>{tr('learn-notes.circle.guitar', { ...v, a: link('#/tonalites') })}</p>
      </Callout>
      <GoTo to="keys" />
    </>
  );
}

function MinorLesson() {
  const { t, tr } = useI18n();
  const v = useNoteVars();
  return (
    <>
      <p>{tr('learn-notes.minor.1')}</p>
      <Callout title={t('learn-notes.minor.formula.title')}>
        <p>
          <b>{formula(MINOR_FORMULA)}</b>
        </p>
        <p>{t('learn-notes.minor.formula.note')}</p>
      </Callout>
      <p>{tr('learn-notes.minor.2', v)}</p>
      <RelativeTable />
      <p>{tr('learn-notes.minor.3')}</p>
      <Figure caption={t('learn-notes.minor.fig.cap')}>
        <CircleOfFifthsFigure minors />
      </Figure>
      <p>{tr('learn-notes.minor.4', v)}</p>
      <CompareScales />
      <Callout title={t('learn-notes.minor.warn.title')}>
        <p>{tr('learn-notes.minor.warn', v)}</p>
      </Callout>
      <p>{tr('learn-notes.minor.outro', { a1: link('#/gammes'), a2: link('#/bases/harmony') })}</p>
      <GoTo to={['scales', 'ear-scales']} />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'seven',
    title: 'Les sept notes',
    goal: 'Connaître les sept notes de base, leurs deux écritures (Do Ré Mi / C D E) et le principe de l’octave.',
    en: {
      title: 'The seven notes',
      goal: 'Know the seven basic notes, their two spellings (Do Re Mi / C D E) and the principle of the octave.',
    },
    body: <SevenLesson />,
  },
  {
    id: 'steps',
    title: 'Demi-tons et tons',
    goal: 'Mesurer la distance entre deux notes en demi-tons et en tons, et comprendre pourquoi il y a 12 notes.',
    en: {
      title: 'Semitones and tones',
      goal: 'Measure the distance between two notes in semitones and tones, and see why there are 12 notes.',
    },
    body: <StepsLesson />,
  },
  {
    id: 'accidentals',
    title: 'Dièses, bémols et bécarres',
    goal: 'Lire et nommer les notes « intermédiaires » : ♯, ♭, ♮, et savoir que Fa♯ et Sol♭ sont la même touche.',
    en: {
      title: 'Sharps, flats and naturals',
      goal: 'Read and name the “in-between” notes: ♯, ♭, ♮, and know that F♯ and G♭ are the same key.',
    },
    body: <AccidentalsLesson />,
  },
  {
    id: 'low-strings',
    title: 'Les notes sur les cordes graves',
    goal: 'Repérer les notes naturelles sur les cordes de Mi grave et de La, jusqu’à la douzième frette.',
    en: { title: 'Notes on the low strings', goal: 'Find the natural notes on the low E and A strings, up to the twelfth fret.' },
    body: <LowStringsLesson />,
  },
  {
    id: 'major-scale',
    title: 'La gamme majeure',
    goal: 'Construire une gamme majeure avec sa formule (T T ½ T T T ½) et la jouer sur le manche.',
    en: { title: 'The major scale', goal: 'Build a major scale with its formula (T T ½ T T T ½) and play it on the neck.' },
    body: <MajorScaleLesson />,
  },
  {
    id: 'other-keys',
    title: 'La gamme majeure dans d’autres tonalités',
    goal: 'Construire une gamme majeure sur n’importe quelle note et comprendre d’où viennent les dièses et les bémols.',
    en: {
      title: 'The major scale in other keys',
      goal: 'Build a major scale on any note and understand where sharps and flats come from.',
    },
    body: <OtherKeysLesson />,
  },
  {
    id: 'circle',
    title: 'Le cycle des quintes',
    goal: 'Utiliser le cycle des quintes pour retrouver l’armure d’une tonalité majeure.',
    en: { title: 'The circle of fifths', goal: 'Use the circle of fifths to work out the key signature of a major key.' },
    body: <CircleLesson />,
  },
  {
    id: 'minor',
    title: 'La gamme mineure et sa relative',
    goal: 'Reconnaître la gamme mineure naturelle, sa formule, sa relative majeure et son ambiance.',
    en: {
      title: 'The minor scale and its relative',
      goal: 'Recognise the natural minor scale, its formula, its relative major and its mood.',
    },
    body: <MinorLesson />,
  },
];

export const NOTES_COURSE: CourseDef = {
  id: 'notes',
  group: 'read',
  title: 'Les notes et la gamme majeure',
  blurb: 'Do Ré Mi, dièses et bémols, tons et demi-tons, la gamme majeure et le cycle des quintes.',
  lessons: LESSONS,
};
