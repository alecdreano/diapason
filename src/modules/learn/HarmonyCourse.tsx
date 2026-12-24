import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { CapoFigure, FunctionsFigure } from './figures/harmony';
import './figures/harmony.css';
import { onStopAll, playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { functionNameL, progressionNoteL } from '@/i18n/names';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, type ChordTypeId, type Note, chordSymbol, note, progressionChords } from '@/theory';
import {
  CAPO_EXAMPLE,
  DO,
  FA,
  LA,
  MI,
  RE,
  SOL,
  TRANSPOSE_KEYS,
  type PlayedChord,
  borrowedChords,
  borrowedExamples,
  capoFor,
  majorFamily,
  progression,
  progressionMidis,
} from '@/data/courseHarmony';

function ScaleNames() {
  const { fmt } = usePreferences();
  return (
    <>
      {majorFamily(DO)
        .map((c) => fmt(c.root))
        .join(', ')}
    </>
  );
}

function useSymbol() {
  const { notation, fmt } = usePreferences();
  return {
    fmt,
    sym: (root: Note, type: ChordTypeId) => chordSymbol(root, CHORD_TYPES[type], notation),
  };
}

/** Accords d'une grille (ou d'un exemple) : cases avec chiffre romain, bouton d'écoute, case active en surbrillance. */
function ChordsPlayer({
  chords,
  bpm = 100,
  beats = 4,
  columns = Math.min(chords.length, 4),
  caption,
}: {
  chords: readonly PlayedChord[];
  bpm?: number;
  beats?: number;
  columns?: number;
  caption?: ReactNode;
}) {
  const { sym } = useSymbol();
  const { t } = useI18n();
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const clear = () => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
    };
    const off = onStopAll(() => {
      clear();
      setActive(null);
    });
    return () => {
      off();
      clear();
    };
  }, []);
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const beatS = 60 / bpm;
    chords.forEach((c, i) => {
      const at = i * beats * beatS;
      for (let b = 0; b < beats; b += 2) playChord(c.midis, { delay: at + b * beatS, gain: b === 0 ? 0.85 : 0.65 });
      timers.current.push(window.setTimeout(() => setActive(i), at * 1000));
    });
    timers.current.push(window.setTimeout(() => setActive(null), chords.length * beats * beatS * 1000 + 300));
  };
  return (
    <figure className="ltab">
      <div className="hm-grid" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {chords.map((c, i) => (
          <div key={i} className={'hm-cell' + (active === i ? ' on' : '')}>
            <span className="hm-roman">{c.roman}</span>
            <span className="hm-chord">{sym(c.sounding, c.type)}</span>
            {c.shape !== c.sounding && <span className="hm-shape">{t('learn-harmony.player.shape', { chord: sym(c.shape, c.type) })}</span>}
          </div>
        ))}
      </div>
      <div className="play-row">
        <PlayButton start={play}>{t('learn.listen')}</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {t('learn-harmony.player.note', { bpm })}
        </span>
      </div>
      {caption && <figcaption className="legend-text">{caption}</figcaption>}
    </figure>
  );
}

function ProgPlayer({
  keyRoot,
  id,
  capo = 0,
  ...rest
}: {
  keyRoot: Note;
  id: string;
  capo?: number;
  bpm?: number;
  beats?: number;
  columns?: number;
  caption?: ReactNode;
}) {
  return <ChordsPlayer chords={progressionMidis(keyRoot, id, capo)} {...rest} />;
}

/** Tableau d'accords à 3 colonnes (degré, accord, rôle) pour une tonalité. */
function KeyRow({ keyRoot }: { keyRoot: Note }) {
  const { fmt, sym } = useSymbol();
  const { t, locale } = useI18n();
  return (
    <SymbolTable
      head={[
        t('learn-harmony.key.head.degree'),
        t('learn-harmony.key.head.chord', { key: fmt(keyRoot) }),
        t('learn-harmony.key.head.role'),
      ]}
      rows={majorFamily(keyRoot).map((c) => [c.roman, sym(c.root, c.type), functionNameL(locale, c.fn)] as const)}
    />
  );
}

/** Tableau de transposition : une grille dans plusieurs tonalités. */
function TransposeTable({ id }: { id: string }) {
  const { fmt, sym } = useSymbol();
  const { t } = useI18n();
  const prog = progression(id);
  const rows = TRANSPOSE_KEYS.map((k) => ({ k, chords: progressionChords(k, prog) }));
  return (
    <div className="symtable-wrap">
      <table className="symtable symtable-grid">
        <thead>
          <tr>
            <th>{t('learn-harmony.transpose.head.key')}</th>
            {rows[0]!.chords.map((c, i) => (
              <th key={i}>{c.roman}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ k, chords }) => (
            <tr key={k.letter + ':' + k.accidental}>
              <td className="sym">{t('learn-harmony.transpose.row.key', { key: fmt(k) })}</td>
              {chords.map((c, i) => (
                <td key={i}>{sym(c.root, c.type)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CapoTable({ keyRoot }: { keyRoot: Note }) {
  const { fmt } = useSymbol();
  const { t } = useI18n();
  const k = (s: string, vars?: Record<string, string | number>) => t(`learn-harmony.capo.table.${s}`, vars);
  return (
    <SymbolTable
      head={[k('head.1'), k('head.2', { key: fmt(keyRoot) }), k('head.3')]}
      rows={capoFor(keyRoot, 'major').map(
        (o) =>
          [o.capo === 0 ? k('none') : k('fret', { n: o.capo }), k('shape', { key: fmt(o.shapeKey) }), o.easy ? k('yes') : k('no')] as const,
      )}
    />
  );
}

/** Nom de note selon la notation choisie (Do ou C). */
function K({ n }: { n: Note }) {
  return <>{usePreferences().fmt(n)}</>;
}

/** Symbole d'accord selon la notation choisie. */
function Ch({ root, type = 'major' }: { root: Note; type?: ChordTypeId }) {
  const { sym } = useSymbol();
  return <b>{sym(root, type)}</b>;
}

function BorrowedPlayers() {
  const ex = borrowedExamples(DO);
  const { sym } = useSymbol();
  const { t } = useI18n();
  const line = (cs: readonly PlayedChord[]) => cs.map((c) => sym(c.sounding, c.type)).join(' – ');
  return (
    <>
      <ChordsPlayer chords={ex.flatSeven} caption={t('learn-harmony.borrowed.cap-1', { line: line(ex.flatSeven) })} />
      <ChordsPlayer chords={ex.vOfV} caption={t('learn-harmony.borrowed.cap-2', { line: line(ex.vOfV) })} />
    </>
  );
}

const link = (href: string) => (c: ReactNode) => <a href={href}>{c}</a>;

/** Noms de notes et accords utilisés comme variables des textes (notation au choix de l'utilisateur). */
function useVars() {
  return {
    do: <K n={DO} />,
    sol: <K n={SOL} />,
    re: <K n={RE} />,
    la: <K n={LA} />,
    c: <Ch root={DO} />,
    g: <Ch root={SOL} />,
    d: <Ch root={RE} />,
    f: <Ch root={FA} />,
    am: <Ch root={LA} type="minor" />,
    em: <Ch root={MI} type="minor" />,
  };
}

function FamilyLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{tr('learn-harmony.family.1', { ...v, names: <ScaleNames />, a: link('#/bases/notes') })}</p>
      <p>{tr('learn-harmony.family.2', v)}</p>
      <KeyRow keyRoot={DO} />
      <Callout title={t('learn-harmony.family.why.title')}>
        <ul>
          <li>{tr('learn-harmony.family.why.1')}</li>
          <li>{tr('learn-harmony.family.why.2', v)}</li>
          <li>{tr('learn-harmony.family.why.3')}</li>
        </ul>
      </Callout>
      <p>{tr('learn-harmony.family.outro', { a: link('#/tonalites') })}</p>
      <GoTo to="keys" />
    </>
  );
}

function DegreesLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{tr('learn-harmony.degrees.1')}</p>
      <ul>
        <li>{tr('learn-harmony.degrees.major')}</li>
        <li>{tr('learn-harmony.degrees.minor')}</li>
        <li>{tr('learn-harmony.degrees.dim')}</li>
      </ul>
      <p>{tr('learn-harmony.degrees.2')}</p>
      <KeyRow keyRoot={DO} />
      <KeyRow keyRoot={SOL} />
      <p>{tr('learn-harmony.degrees.3', v)}</p>
      <Callout title={t('learn-harmony.degrees.tip.title')}>
        <p>{tr('learn-harmony.degrees.tip')}</p>
      </Callout>
    </>
  );
}

function FunctionsLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{t('learn-harmony.functions.intro')}</p>
      <ul>
        <li>{tr('learn-harmony.functions.tonic')}</li>
        <li>{tr('learn-harmony.functions.sub')}</li>
        <li>{tr('learn-harmony.functions.dom')}</li>
      </ul>
      <Figure caption={t('learn-harmony.functions.fig.cap')}>
        <FunctionsFigure />
      </Figure>
      <p>{tr('learn-harmony.functions.listen', v)}</p>
      <ProgPlayer keyRoot={DO} id="three" caption={t('learn-harmony.functions.cap-1')} />
      <p>{tr('learn-harmony.functions.stop')}</p>
      <ChordsPlayer chords={progressionMidis(DO, 'three').slice(0, 3)} caption={t('learn-harmony.functions.cap-2')} />
      <Callout title={t('learn-harmony.functions.note.title')}>
        <p>{tr('learn-harmony.functions.note', { a: link('#/tonalites') })}</p>
      </Callout>
    </>
  );
}

function ProgressionsLesson() {
  const { tr, t, locale } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{tr('learn-harmony.prog.intro', v)}</p>
      <h4>I – V – vi – IV</h4>
      <ProgPlayer keyRoot={DO} id="pop" caption={progressionNoteL(locale, progression('pop'))} />
      <h4>I – vi – IV – V</h4>
      <ProgPlayer keyRoot={DO} id="fifties" caption={progressionNoteL(locale, progression('fifties'))} />
      <h4>ii – V – I</h4>
      <ProgPlayer keyRoot={DO} id="iivi" caption={t('learn-harmony.prog.iivi.cap')} />
      <h4>{t('learn-harmony.prog.blues.h')}</h4>
      <p>{tr('learn-harmony.prog.blues.text', v)}</p>
      <ProgPlayer keyRoot={LA} id="blues" beats={2} bpm={120} columns={4} caption={t('learn-harmony.prog.blues.cap')} />
      <Callout title={t('learn-harmony.prog.try.title')}>
        <p>{tr('learn-harmony.prog.try', { ...v, a: link('#/bases/rhythm') })}</p>
      </Callout>
      <GoTo to="ear-progressions" />
    </>
  );
}

function TransposeLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{tr('learn-harmony.transpose.1')}</p>
      <TransposeTable id="pop" />
      <p>{tr('learn-harmony.transpose.2', v)}</p>
      <h4>{t('learn-harmony.transpose.voice.h')}</h4>
      <p>{tr('learn-harmony.transpose.voice', v)}</p>
      <ProgPlayer keyRoot={DO} id="pop" caption={tr('learn-harmony.transpose.cap-1', v)} />
      <ProgPlayer keyRoot={RE} id="pop" caption={t('learn-harmony.transpose.cap-2')} />
      <Callout title={t('learn-harmony.transpose.hard.title')}>
        <p>{tr('learn-harmony.transpose.hard')}</p>
      </Callout>
    </>
  );
}

function CapoLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{tr('learn-harmony.capo.intro')}</p>
      <Photo id="capo" caption={t('learn-harmony.capo.photo')} />
      <Figure caption={t('learn-harmony.capo.fig.cap')}>
        <CapoFigure />
      </Figure>
      <h4>{t('learn-harmony.capo.use.h')}</h4>
      <ul>
        <li>{tr('learn-harmony.capo.use.1')}</li>
        <li>{tr('learn-harmony.capo.use.2')}</li>
        <li>{t('learn-harmony.capo.use.3')}</li>
      </ul>
      <h4>{t('learn-harmony.capo.formula.h')}</h4>
      <Callout>
        <p>{tr('learn-harmony.capo.formula.1')}</p>
        <p>{tr('learn-harmony.capo.formula.2')}</p>
      </Callout>
      <p>{tr('learn-harmony.capo.example', { ...v, key: <K n={CAPO_EXAMPLE.sounding} />, capo: CAPO_EXAMPLE.capo })}</p>
      <ProgPlayer keyRoot={SOL} id="three" caption={tr('learn-harmony.capo.cap-1', v)} />
      <ProgPlayer keyRoot={CAPO_EXAMPLE.sounding} id="three" capo={CAPO_EXAMPLE.capo} caption={t('learn-harmony.capo.cap-2')} />
      <p>{tr('learn-harmony.capo.all', v)}</p>
      <CapoTable keyRoot={LA} />
      <h4>{t('learn-harmony.capo.place.h')}</h4>
      <ol>
        <li>{tr('learn-harmony.capo.place.1')}</li>
        <li>{tr('learn-harmony.capo.place.2')}</li>
        <li>{tr('learn-harmony.capo.place.3')}</li>
        <li>{tr('learn-harmony.capo.place.4')}</li>
      </ol>
      <h4>{t('learn-harmony.capo.choose.h')}</h4>
      <ul>
        <li>{tr('learn-harmony.capo.choose.1')}</li>
        <li>{tr('learn-harmony.capo.choose.2')}</li>
        <li>{tr('learn-harmony.capo.choose.3')}</li>
        <li>{tr('learn-harmony.capo.choose.4')}</li>
      </ul>
      <p>{t('learn-harmony.capo.limit')}</p>
      <VideoLinks items={[{ label: t('learn-harmony.capo.video.label'), query: t('learn-harmony.capo.video.query') }]} />
      <GoTo to={['keys', 'theory-degrees']} />
    </>
  );
}

function FindKeyLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  return (
    <>
      <p>{t('learn-harmony.find.intro')}</p>
      <ol>
        <li>{tr('learn-harmony.find.1')}</li>
        <li>{tr('learn-harmony.find.2')}</li>
        <li>{tr('learn-harmony.find.3')}</li>
      </ol>
      <Callout title={t('learn-harmony.find.try.title')}>
        <p>{tr('learn-harmony.find.try', v)}</p>
        <details>
          <summary>{t('learn-harmony.find.answer.summary')}</summary>
          <p>{tr('learn-harmony.find.answer', v)}</p>
        </details>
      </Callout>
      <h4>{t('learn-harmony.find.cousins.h')}</h4>
      <p>{tr('learn-harmony.find.cousins', v)}</p>
    </>
  );
}

function BorrowedLesson() {
  const { tr, t } = useI18n();
  const v = useVars();
  const b = borrowedChords(DO);
  return (
    <>
      <p>{tr('learn-harmony.borrowed.intro', v)}</p>
      <ul>
        <li>{tr('learn-harmony.borrowed.b7', { chord: <Ch root={b.flatSeven.root} /> })}</li>
        <li>{tr('learn-harmony.borrowed.v5', { chord: <Ch root={b.vOfV.root} type={b.vOfV.type} />, fsharp: <K n={note(3, 1)} /> })}</li>
      </ul>
      <BorrowedPlayers />
      <Callout>
        <p>{t('learn-harmony.borrowed.note')}</p>
      </Callout>
      <p>{tr('learn-harmony.borrowed.outro', { a1: link('#/bases/notes'), a2: link('#/tonalites') })}</p>
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'family',
    title: 'Une tonalité, c’est une famille',
    goal: 'Comprendre pourquoi certains accords « vont bien » ensemble.',
    en: { title: 'A key is a family', goal: 'Understand why some chords “go well” together.' },
    body: <FamilyLesson />,
  },
  {
    id: 'degrees',
    title: 'Les degrés et les chiffres romains',
    goal: 'Lire « I ii iii IV V vi vii° » et savoir le retrouver dans n’importe quelle tonalité.',
    en: { title: 'Degrees and Roman numerals', goal: 'Read “I ii iii IV V vi vii°” and find it again in any key.' },
    body: <DegreesLesson />,
  },
  {
    id: 'functions',
    title: 'Les fonctions : maison, départ, tension',
    goal: 'Entendre ce que fait chaque accord : se reposer, partir, créer une tension.',
    en: {
      title: 'Functions: home, setting off, tension',
      goal: 'Hear what each chord does: rest, move away, create tension.',
    },
    body: <FunctionsLesson />,
  },
  {
    id: 'progressions',
    title: 'Les grilles les plus courantes',
    goal: 'Reconnaître les enchaînements de base et les jouer dans la tonalité de ton choix.',
    en: { title: 'The most common progressions', goal: 'Recognise the basic chord sequences and play them in the key of your choice.' },
    body: <ProgressionsLesson />,
  },
  {
    id: 'transpose',
    title: 'Transposer',
    goal: 'Changer de tonalité en gardant les degrés, par exemple pour chanter plus haut ou plus bas.',
    en: { title: 'Transposing', goal: 'Change key while keeping the degrees, for example to sing higher or lower.' },
    body: <TransposeLesson />,
  },
  {
    id: 'capo',
    title: 'Le capodastre',
    goal: 'Savoir poser un capo, en choisir un et trouver quelles formes jouer.',
    en: { title: 'The capo', goal: 'Know how to put on a capo, choose one and work out which shapes to play.' },
    body: <CapoLesson />,
  },
  {
    id: 'find-key',
    title: 'Lire une grille et trouver la tonalité',
    goal: 'Déduire la tonalité d’un morceau à partir de ses accords.',
    en: { title: 'Reading a chart and finding the key', goal: 'Work out a song’s key from its chords.' },
    body: <FindKeyLesson />,
  },
  {
    id: 'borrowed',
    title: 'Aller plus loin : les accords empruntés',
    goal: 'Repérer deux accords « hors famille » très courants, sans entrer dans le détail.',
    en: { title: 'Going further: borrowed chords', goal: 'Spot two very common “outside the family” chords, without going into detail.' },
    body: <BorrowedLesson />,
  },
];

export const HARMONY_COURSE: CourseDef = {
  id: 'harmony',
  group: 'read',
  title: 'Tonalités, degrés et capo',
  blurb: 'Pourquoi certains accords vont ensemble, les grilles, transposer et le capodastre.',
  lessons: LESSONS,
};
