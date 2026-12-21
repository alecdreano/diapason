import { useEffect, useRef, useState } from 'react';
import { onStopAll, playNote } from '@/audio/engine';
import { PlayButton } from '@/ui/PlayButton';
import { usePreferences } from '@/app/preferences';
import {
  INTERVAL_BY_SEMITONES,
  NAMING_EXAMPLES,
  SELECTOR_ROOT,
  SELECTOR_START,
  SHAPE_EXAMPLES,
  TRIAD_AM,
  TRIAD_C,
  intervalPosition,
  intervalSteps,
  targetNote,
  triadSteps,
} from '@/data/courseIntervals';
import { INTERVAL_LESSONS } from '@/data/intervalLessons';
import { TabStaff } from '@/modules/technique/TabStaff';
import { intervalName, intervalNameFr } from '@/theory';
import type { CourseDef, Lesson } from './Course';
import { Callout, SymbolTable, TabPlayer, GoTo } from './blocks';

const MELODIC_GAP_MS = 600;
const HARMONIC_AT_MS = 1500;

/** Joue deux notes d'abord l'une après l'autre (mélodique), puis ensemble (harmonique). Renvoie l'instant de chaque colonne (ms). */
function playInterval(a: number, b: number): number[] {
  playNote(a);
  playNote(b, { delay: MELODIC_GAP_MS / 1000 });
  playNote(a, { delay: HARMONIC_AT_MS / 1000 });
  playNote(b, { delay: HARMONIC_AT_MS / 1000 });
  return [0, MELODIC_GAP_MS, HARMONIC_AT_MS];
}

/** Sélecteur : une note de départ fixe (Ré grave à vide) et un intervalle de 0 à 12 demi-tons. */
function IntervalSelector() {
  const { fmt } = usePreferences();
  const [semi, setSemi] = useState(7);
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const pos = intervalPosition(SELECTOR_START, semi)!;
  const a = { string: pos.start.string, fret: pos.start.fret };
  const b = { string: pos.target.string, fret: pos.target.fret };
  const columns = [[a], [b], [a, b]];
  const iv = INTERVAL_BY_SEMITONES[semi]!;
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    const at = playInterval(pos.startMidi, pos.targetMidi);
    timers.current = at.map((t, i) => window.setTimeout(() => setActive(i), t));
    timers.current.push(window.setTimeout(() => setActive(null), HARMONIC_AT_MS + 900));
  };
  return (
    <figure className="ltab">
      <div className="chips" role="group" aria-label="Nombre de demi-tons">
        {INTERVAL_BY_SEMITONES.map((_, s) => (
          <button key={s} type="button" className="chip sq" aria-pressed={s === semi} onClick={() => setSemi(s)}>
            {s}
          </button>
        ))}
      </div>
      <p style={{ marginTop: 'var(--s-2)' }}>
        <b>
          {semi} demi-ton{semi > 1 ? 's' : ''}
        </b>{' '}
        : {fmt(SELECTOR_ROOT)} → {fmt(targetNote(SELECTOR_ROOT, semi))} = <b>{intervalNameFr(iv)}</b>{' '}
        <span className="legend-text">
          ({intervalName(iv)}, frette {pos.target.fret})
        </span>
      </p>
      <TabStaff
        columns={columns}
        bars={[2]}
        footer={['1re', '2e', 'ensemble']}
        active={active}
        ariaLabel={`Tablature : ${intervalNameFr(iv)} depuis le Ré grave à vide, frette ${pos.target.fret} de la même corde`}
      />
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>▶ Écouter (une note après l’autre, puis ensemble)</PlayButton>
      </div>
    </figure>
  );
}

/** Rangée de boutons : chaque bouton joue l'intervalle depuis le Ré grave à vide. */
function ListenRow({ semis }: { semis: readonly number[] }) {
  return (
    <div className="chips" role="group" aria-label="Écouter des intervalles">
      {semis.map((s) => {
        const pos = intervalPosition(SELECTOR_START, s)!;
        return (
          <PlayButton key={s} className="chip" start={() => void playInterval(pos.startMidi, pos.targetMidi)}>
            ▶ {intervalNameFr(pos.interval)}
          </PlayButton>
        );
      })}
    </div>
  );
}

function ShapeExamples() {
  return (
    <div className="lfigs">
      {SHAPE_EXAMPLES.map((ex) => {
        const pos = intervalPosition(ex.start, ex.semitones, { string: ex.string })!;
        const steps = [...intervalSteps(pos, 'melodic'), ...intervalSteps(pos, 'harmonic')];
        return (
          <TabPlayer
            key={ex.id}
            steps={steps}
            bpm={70}
            bars={[2]}
            ariaLabel={`Tablature : ${ex.label}`}
            caption={
              <>
                <b>{ex.label}</b> ({intervalName(pos.interval)}).
              </>
            }
          />
        );
      })}
    </div>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'what',
    title: 'Qu’est-ce qu’un intervalle ?',
    goal: 'Savoir ce qu’est un intervalle et distinguer « l’un après l’autre » de « ensemble ».',
    body: (
      <>
        <p>
          Un <b>intervalle</b>, c’est <b>la distance entre deux notes</b>. Comme on mesure une distance en mètres, on la mesure en
          <b> demi-tons</b> (leçon suivante). Toute la musique est faite d’intervalles : une mélodie en enchaîne, un accord en empile.
        </p>
        <p>Deux façons de les faire entendre :</p>
        <ul>
          <li>
            <b>Mélodique</b> : les deux notes sont jouées <b>l’une après l’autre</b>, comme les premières notes d’un air.
          </li>
          <li>
            <b>Harmonique</b> : les deux notes sonnent <b>en même temps</b>, comme deux cordes grattées ensemble.
          </li>
        </ul>
        <TabPlayer
          steps={intervalSteps(intervalPosition(SELECTOR_START, 7)!, 'melodic').concat(
            intervalSteps(intervalPosition(SELECTOR_START, 7)!, 'harmonic'),
          )}
          bpm={70}
          bars={[2]}
          ariaLabel="Tablature : Ré grave à vide puis La, frette 7 de la même corde, d’abord l’une après l’autre puis ensemble"
          caption="Le même intervalle, mélodique (deux colonnes) puis harmonique (une colonne à deux notes)."
        />
        <Callout title="Pourquoi s’y intéresser ?">
          <p>
            Reconnaître et nommer les intervalles, c’est comprendre <b>pourquoi</b> un accord sonne triste ou joyeux, comment se construit
            une gamme, et pouvoir retrouver un air à l’oreille. Et c’est moins compliqué qu’il n’y paraît.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'semitones',
    title: 'Demi-ton et ton, sur le manche',
    goal: 'Mesurer une distance en demi-tons grâce aux frettes, et connaître Mi–Fa et Si–Do.',
    body: (
      <>
        <p>
          Le <b>demi-ton</b> est la plus petite distance de la musique occidentale. Sur la guitare, c’est très concret :{' '}
          <b>une frette = un demi-ton</b>. Deux frettes = un <b>ton</b> (deux demi-tons).
        </p>
        <TabPlayer
          steps={[0, 1, 2, 3, 4].map((f) => ({ notes: [{ string: 4, fret: f }], beats: 1 }))}
          bpm={80}
          ariaLabel="Tablature : la corde de Ré, de la frette 0 à la frette 4, un demi-ton à chaque pas"
          caption="Sur la corde de Ré : chaque frette monte d’un demi-ton."
        />
        <p>
          Sur le clavier d’un piano, certaines notes sont voisines sans touche noire entre elles. Ce sont les deux seuls endroits où deux
          notes <b>naturelles</b> (sans dièse ni bémol) sont séparées d’<b>un seul demi-ton</b> :
        </p>
        <ul>
          <li>
            <b>Mi → Fa</b>
          </li>
          <li>
            <b>Si → Do</b>
          </li>
        </ul>
        <p>Partout ailleurs, il faut un ton entier pour passer d’une note naturelle à la suivante :</p>
        <SymbolTable
          head={['Notes', 'Distance', 'Sur le manche']}
          rows={[
            ['Do → Ré', 'ton (2 demi-tons)', '2 frettes'],
            ['Ré → Mi', 'ton', '2 frettes'],
            ['Mi → Fa', 'demi-ton', '1 frette'],
            ['Fa → Sol', 'ton', '2 frettes'],
            ['Sol → La', 'ton', '2 frettes'],
            ['La → Si', 'ton', '2 frettes'],
            ['Si → Do', 'demi-ton', '1 frette'],
          ]}
        />
        <TabPlayer
          steps={[
            { notes: [{ string: 1, fret: 0 }] },
            { notes: [{ string: 1, fret: 1 }] },
            { notes: [{ string: 2, fret: 0 }] },
            { notes: [{ string: 2, fret: 1 }] },
          ]}
          bpm={70}
          bars={[2]}
          footer={['Mi', 'Fa', 'Si', 'Do']}
          ariaLabel="Tablature : Mi à vide puis Fa, frette 1 de la corde 1 ; Si à vide puis Do, frette 1 de la corde 2"
          caption="Mi → Fa sur la corde 1, Si → Do sur la corde 2 : à chaque fois une seule frette."
        />
        <Callout title="Astuce">
          <p>
            Une note altérée se glisse entre deux notes séparées d’un ton : Do♯ (ou Ré♭) est entre Do et Ré. Entre Mi et Fa (comme entre Si
            et Do), il n’y a pas de note intermédiaire sur le manche : une seule frette les sépare.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'name',
    title: 'Le nom : on compte les degrés',
    goal: 'Trouver le numéro d’un intervalle (seconde, tierce, quarte…) en comptant les lettres.',
    body: (
      <>
        <p>
          Le <b>nom</b> d’un intervalle vient du <b>nombre de notes (lettres) qu’on traverse</b>, en comptant la note de départ comme 1. De
          Do à Mi : Do (1), Ré (2), Mi (3) → c’est une <b>tierce</b>.
        </p>
        <SymbolTable
          head={['Degré', 'Nom', 'Exemple depuis Do']}
          rows={[
            ['1', 'Unisson', 'Do → Do'],
            ['2', 'Seconde', 'Do → Ré'],
            ['3', 'Tierce', 'Do → Mi'],
            ['4', 'Quarte', 'Do → Fa'],
            ['5', 'Quinte', 'Do → Sol'],
            ['6', 'Sixte', 'Do → La'],
            ['7', 'Septième', 'Do → Si'],
            ['8', 'Octave', 'Do → Do (plus aigu)'],
          ]}
        />
        <p>
          Attention : on compte <b>les lettres</b>, pas les demi-tons ni les frettes. Do → Mi et Do → Mi♭ sont{' '}
          <b>toutes deux des tierces</b> (Do, Ré, Mi), même si elles n’ont pas la même distance. C’est la leçon suivante qui fait la
          différence.
        </p>
        <NamingTable />
        <Callout title="Astuce">
          <p>
            Pour compter, récite l’alphabet musical : Do Ré Mi Fa Sol La Si Do. « Do → Sol » ? Do-1, Ré-2, Mi-3, Fa-4, Sol-5 : une quinte.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'quality',
    title: 'La qualité : juste, majeur, mineur…',
    goal: 'Compléter le nom avec la qualité (de 0 à 12 demi-tons) et l’entendre.',
    body: (
      <>
        <p>
          Le numéro ne suffit pas : une tierce peut être plus ou moins large. La <b>qualité</b> précise le nombre exact de demi-tons.
        </p>
        <SymbolTable
          head={['Qualité', 'Abréviation', 'Règle']}
          rows={[
            [
              'Juste',
              'P (ou J)',
              'Seulement pour l’unisson, la quarte, la quinte et l’octave. Ce sont les intervalles « de référence » les plus stables.',
            ],
            ['Majeur', 'M', 'Pour les secondes, tierces, sixtes et septièmes : la version « large » (celle de la gamme majeure).'],
            ['Mineur', 'm', 'Un demi-ton de moins que le majeur.'],
            ['Augmenté', 'A', 'Un demi-ton de plus qu’un intervalle juste ou majeur.'],
            ['Diminué', 'd', 'Un demi-ton de moins qu’un intervalle juste ou mineur.'],
          ]}
        />
        <p>
          Essaie par toi-même : la note de départ est le <b>Ré grave à vide</b>. Choisis un nombre de demi-tons, regarde la frette
          correspondante sur la même corde, puis écoute l’intervalle d’abord <b>en mélodique</b>, puis <b>en harmonique</b>.
        </p>
        <IntervalSelector />
        <Callout title="À retenir">
          <p>
            6 demi-tons, c’est pile la moitié de l’octave : on l’appelle le <b>triton</b>. Selon le contexte, il s’écrit quarte augmentée ou
            quinte diminuée (même son, deux noms). Le sélecteur l’indique en quarte augmentée.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'fretboard',
    title: 'Les intervalles sur le manche',
    goal: 'Retrouver un intervalle par sa forme, sans compter les demi-tons.',
    body: (
      <>
        <p>
          Comme les formes d’accords, les intervalles ont des <b>formes</b> sur le manche qu’on apprend à reconnaître d’un coup d’œil.
        </p>
        <ul>
          <li>
            <b>Sur une même corde</b> : on compte les frettes (1 frette = 1 demi-ton).
          </li>
          <li>
            <b>Cordes voisines</b> : les cordes à vide sont espacées de <b>5 demi-tons</b> (quarte juste), sauf <b>Sol → Si</b> qui n’en
            compte que <b>4</b> (tierce majeure). Deux cordes voisines à la même frette forment donc une quarte juste ; entre Sol et Si, une
            tierce majeure.
          </li>
          <li>
            <b>Quinte</b> : corde voisine, <b>deux frettes plus haut</b> (7 = 5 + 2), ou sur la même corde 7 frettes plus loin (sans
            traverser la paire Sol–Si, voir plus bas).
          </li>
          <li>
            <b>Octave</b> : deux cordes plus loin, <b>deux frettes plus haut</b> (par ex. Mi grave à vide → Mi de la corde de Ré, frette 2)
            ; là encore, si on traverse Sol–Si, on ajoute une frette.
          </li>
        </ul>
        <ShapeExamples />
        <Callout title="L’exception Sol → Si">
          <p>
            L’accordage standard (Mi La Ré Sol Si Mi) est en quartes… sauf entre la corde de Sol et la corde de Si. Cette différence d’une
            frette « décale » toutes les formes dès qu’elles traversent ces deux cordes : une même forme change d’un demi-ton quand on la
            déplace de ce côté-là.
          </p>
        </Callout>
        <GoTo to="fretboard" />
      </>
    ),
  },
  {
    id: 'chords',
    title: 'Intervalles et accords',
    goal: 'Comprendre un accord comme une pile de tierces, et pourquoi il est majeur ou mineur.',
    body: (
      <>
        <p>
          Un accord de base (une <b>triade</b>) empile <b>deux tierces</b> : fondamentale, tierce, quinte. Ce qui distingue le majeur du
          mineur, c’est l’<b>ordre</b> de ces deux tierces.
        </p>
        <SymbolTable
          head={['Accord', 'Empilement', 'Distance totale']}
          rows={[
            ['Majeur (ex. Do–Mi–Sol)', 'tierce majeure (4) + tierce mineure (3)', 'quinte juste (7)'],
            ['Mineur (ex. La–Do–Mi)', 'tierce mineure (3) + tierce majeure (4)', 'quinte juste (7)'],
          ]}
        />
        <p>
          Les deux accords ont la même quinte juste ; seule la <b>tierce</b> (la note du milieu) change : c’est elle qui donne le caractère
          joyeux ou triste.
        </p>
        <TabPlayer
          steps={triadSteps(TRIAD_C)}
          bpm={70}
          footer={['Do', 'Mi', 'Sol', 'Do maj.']}
          ariaLabel="Tablature : Do, Mi, Sol en arpège puis en accord plaqué"
          caption="Do majeur : Do → Mi (tierce majeure), Mi → Sol (tierce mineure)."
        />
        <TabPlayer
          steps={triadSteps(TRIAD_AM)}
          bpm={70}
          footer={['La', 'Do', 'Mi', 'La min.']}
          ariaLabel="Tablature : La, Do, Mi en arpège puis en accord plaqué"
          caption="La mineur : La → Do (tierce mineure), Do → Mi (tierce majeure)."
        />
        <Callout title="Lien avec le cours « Les accords »">
          <p>
            Dans le cours sur les accords, les chiffres « 1 3 5 » d’un accord désignent ces intervalles depuis la fondamentale : une
            <b> tierce</b> et une <b>quinte</b>. Un accord <b>7</b> ajoute une septième mineure ; <b>maj7</b> une septième majeure ; un
            accord <b>sus4</b> remplace la tierce par une quarte juste ; un <b>power chord</b> ne garde que la quinte.
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  {
    id: 'character',
    title: 'Consonance et dissonance',
    goal: 'Associer à chaque intervalle son caractère : stable, doux, tendu.',
    body: (
      <>
        <p>
          Certains intervalles sonnent <b>stables</b> (<b>consonances</b>), d’autres <b>tendus</b>, comme s’ils voulaient aller quelque part
          (<b>dissonances</b>). Aucun n’est « faux » : la tension, c’est ce qui fait avancer la musique.
        </p>
        <ul>
          <li>
            <b>Consonances parfaites</b> : unisson, quinte juste, octave. Très stables, presque « vides ».
          </li>
          <li>
            <b>Consonances douces</b> : tierces et sixtes, majeures ou mineures. Chaleureuses, elles font la couleur des accords.
          </li>
          <li>
            <b>Dissonances</b> : secondes, septièmes et triton. Tendues, elles « appellent » une résolution.
          </li>
          <li>
            <b>La quarte juste</b> est entre les deux : stable à l’intérieur d’un accord (sus4), mais plus suspendue.
          </li>
        </ul>
        <p>Écoute-les depuis le Ré grave à vide :</p>
        <ListenRow semis={[7, 12, 4, 3, 9, 5, 1, 2, 10, 11, 6]} />
        <SymbolTable
          head={['Intervalle', 'Distance', 'Caractère']}
          rows={INTERVAL_LESSONS.filter((l) => l.interval.semitones > 0).map((l) => [l.short, l.name, l.character] as const)}
        />
      </>
    ),
  },
  {
    id: 'ear',
    title: 'Les reconnaître à l’oreille',
    goal: 'Retrouver un intervalle grâce à un morceau-repère, puis s’entraîner.',
    body: (
      <>
        <p>
          Astuce de tous les musiciens : associer chaque intervalle à <b>un air connu</b> qui commence par lui. Il ne s’agit pas du morceau
          entier, seulement de <b>deux notes consécutives</b>. Chante ces deux notes, puis compare.
        </p>
        <SymbolTable
          head={['Intervalle', 'Nom', 'Morceaux-repères']}
          rows={INTERVAL_LESSONS.map(
            (l) =>
              [
                l.short,
                l.name,
                l.examples.map((e) => `${e.title} (${e.direction === 'up' ? 'montant' : 'descendant'})`).join(' ; '),
              ] as const,
          )}
        />
        <Callout title="Prudence">
          <p>
            Ces repères sont cités de mémoire : vérifie-les en les chantant, et si l’un ne te parle pas, choisis-en un autre. Ce qui compte,
            c’est l’intervalle entre deux notes, pas la tonalité du morceau. Pour progresser, rien ne vaut la pratique : entraîne-toi dans
            le module <a href="#/oreille">Oreille</a>.
          </p>
        </Callout>
        <GoTo to="ear-intervals" />
      </>
    ),
  },
];

function NamingTable() {
  const { fmt } = usePreferences();
  return (
    <SymbolTable
      head={['De → vers', 'On compte', 'Nom']}
      rows={NAMING_EXAMPLES.map((e) => {
        const iv = { degree: e.degree, semitones: e.semitones };
        return [`${fmt(e.from)} → ${fmt(e.to)}`, `${e.degree} lettres`, intervalNameFr(iv)] as const;
      })}
    />
  );
}

export const INTERVAL_COURSE: CourseDef = {
  id: 'intervals',
  group: 'read',
  title: 'Les intervalles',
  blurb: 'Demi-tons, noms, qualités, formes sur le manche, lien avec les accords.',
  lessons: LESSONS,
};
