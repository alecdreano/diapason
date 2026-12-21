import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { CapoFigure, FunctionsFigure } from './figures/harmony';
import './figures/harmony.css';
import { onStopAll, playChord } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, FUNCTION_NAME, type ChordTypeId, type Note, chordSymbol, note, progressionChords } from '@/theory';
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
      const t = i * beats * beatS;
      for (let b = 0; b < beats; b += 2) playChord(c.midis, { delay: t + b * beatS, gain: b === 0 ? 0.85 : 0.65 });
      timers.current.push(window.setTimeout(() => setActive(i), t * 1000));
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
            {c.shape !== c.sounding && <span className="hm-shape">forme : {sym(c.shape, c.type)}</span>}
          </div>
        ))}
      </div>
      <div className="play-row">
        <PlayButton start={play}>▶ Écouter</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {bpm} BPM, doigtés les plus simples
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
  return (
    <SymbolTable
      head={['Degré', `Accord en ${fmt(keyRoot)} majeur`, 'Rôle']}
      rows={majorFamily(keyRoot).map((c) => [c.roman, sym(c.root, c.type), FUNCTION_NAME[c.fn]] as const)}
    />
  );
}

/** Tableau de transposition : une grille dans plusieurs tonalités. */
function TransposeTable({ id }: { id: string }) {
  const { fmt, sym } = useSymbol();
  const prog = progression(id);
  const rows = TRANSPOSE_KEYS.map((k) => ({ k, chords: progressionChords(k, prog) }));
  return (
    <div className="symtable-wrap">
      <table className="symtable">
        <thead>
          <tr>
            <th>Tonalité</th>
            {rows[0]!.chords.map((c, i) => (
              <th key={i}>{c.roman}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ k, chords }) => (
            <tr key={k.letter + ':' + k.accidental}>
              <td className="sym">{fmt(k)} majeur</td>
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
  return (
    <SymbolTable
      head={['Capo', `Formes à jouer pour sonner en ${fmt(keyRoot)}`, 'Accords ouverts ?']}
      rows={capoFor(keyRoot, 'major').map(
        (o) => [o.capo === 0 ? 'sans' : `case ${o.capo}`, fmt(o.shapeKey) + ' majeur', o.easy ? 'oui' : 'non, barrés'] as const,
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
  const line = (cs: readonly PlayedChord[]) => cs.map((c) => sym(c.sounding, c.type)).join(' – ');
  return (
    <>
      <ChordsPlayer
        chords={ex.flatSeven}
        caption={`${line(ex.flatSeven)} : le ♭VII est le septième accord de la tonalité mineure du même nom, emprunté.`}
      />
      <ChordsPlayer
        chords={ex.vOfV}
        caption={`${line(ex.vOfV)} : le deuxième accord tire vers le troisième, comme le troisième tire vers le premier.`}
      />
    </>
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'family',
    title: 'Une tonalité, c’est une famille',
    goal: 'Comprendre pourquoi certains accords « vont bien » ensemble.',
    body: (
      <>
        <p>
          Quand un morceau est « en <K n={DO} /> majeur », ça veut dire que presque toutes ses notes viennent de la gamme de <K n={DO} />{' '}
          majeur : <ScaleNames /> (revois la <a href="#/bases/notes">gamme majeure dans le cours Notes</a>). Les accords du morceau sont
          construits avec ces mêmes notes. Ce sont les <b>membres d’une même famille</b> : ils se connaissent, ils sonnent bien ensemble.
        </p>
        <p>
          La famille de <K n={DO} /> majeur compte sept accords, un par note de la gamme. Pour <K n={DO} /> majeur, les voici :
        </p>
        <KeyRow keyRoot={DO} />
        <Callout title="Pourquoi c’est utile ?">
          <ul>
            <li>
              Tu sais <b>quels accords essayer</b> pour accompagner un air : ceux de la famille.
            </li>
            <li>
              Tu <b>devines l’accord suivant</b> : dans un morceau en <K n={DO} />, un <Ch root={DO} /> ou un <Ch root={SOL} /> a beaucoup
              plus de chances de venir qu’un accord étranger.
            </li>
            <li>
              Tu peux <b>changer de tonalité</b> sans tout réapprendre (leçon 5).
            </li>
          </ul>
        </Callout>
        <p>
          Cette famille existe pour chaque tonalité. La section <a href="#/tonalites">Tonalités et capo</a> des Accords les affiche toutes,
          avec les grilles classiques.
        </p>
        <GoTo to="keys" />
      </>
    ),
  },
  {
    id: 'degrees',
    title: 'Les degrés et les chiffres romains',
    goal: 'Lire « I ii iii IV V vi vii° » et savoir le retrouver dans n’importe quelle tonalité.',
    body: (
      <>
        <p>
          Chaque accord de la famille porte le <b>numéro de la note</b> sur laquelle il est construit : son <b>degré</b>. On l’écrit en
          chiffres romains, avec une règle simple :
        </p>
        <ul>
          <li>
            <b>majuscule</b> (I, IV, V) : accord <b>majeur</b> ;
          </li>
          <li>
            <b>minuscule</b> (ii, iii, vi) : accord <b>mineur</b> ;
          </li>
          <li>
            <b>°</b> (vii°) : accord <b>diminué</b>, un accord tendu qu’on joue peu en folk.
          </li>
        </ul>
        <p>
          La suite est toujours la même, quelle que soit la tonalité : <b>I ii iii IV V vi vii°</b>. Voici deux familles côte à côte.
        </p>
        <KeyRow keyRoot={DO} />
        <KeyRow keyRoot={SOL} />
        <p>
          Regarde bien : les chiffres romains sont <b>identiques</b>, seuls les noms d’accords changent. Le I est la note qui donne son nom
          à la tonalité ; le V est cinq notes plus haut (<K n={DO} /> → <K n={SOL} />, <K n={SOL} /> → <K n={RE} />
          ).
        </p>
        <Callout title="Astuce">
          <p>
            Retiens d’abord les trois accords <b>majeurs</b> (I, IV, V) et les trois <b>mineurs</b> (ii, iii, vi). Avec les seuls I, IV, V
            et vi, tu accompagnes déjà un énorme répertoire.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'functions',
    title: 'Les fonctions : maison, départ, tension',
    goal: 'Entendre ce que fait chaque accord : se reposer, partir, créer une tension.',
    body: (
      <>
        <p>Dans la famille, tous les accords n’ont pas le même rôle. On en distingue trois :</p>
        <ul>
          <li>
            <b>La tonique (I)</b> : la maison. Un morceau y commence souvent et s’y pose à la fin. On s’y sent « arrivé ».
          </li>
          <li>
            <b>La sous-dominante (IV)</b> : le départ. On quitte la maison, ça s’ouvre, sans urgence.
          </li>
          <li>
            <b>La dominante (V)</b> : la tension. Elle « veut » retomber sur la tonique, comme une phrase qui attend sa fin.
          </li>
        </ul>
        <Figure caption="Le trajet classique : la maison, le départ, la tension, puis la résolution.">
          <FunctionsFigure />
        </Figure>
        <p>
          Écoute <b>I – IV – V – I</b> en <K n={DO} /> majeur.
        </p>
        <ProgPlayer keyRoot={DO} id="three" caption="Le dernier accord a l’air d’une fin : c’est la résolution." />
        <p>
          Maintenant la même chose, mais on s’arrête sur le <b>V</b> :
        </p>
        <ChordsPlayer
          chords={progressionMidis(DO, 'three').slice(0, 3)}
          caption="On reste en suspens : l’oreille attend le retour sur la tonique."
        />
        <Callout title="Remarque">
          <p>
            Les autres accords s’y rattachent : le vi et le iii ressemblent à la tonique (maison), le ii à la sous-dominante. C’est ce que
            la section <a href="#/tonalites">Tonalités et capo</a> des Accords affiche dans la colonne « Rôle ».
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'progressions',
    title: 'Les grilles les plus courantes',
    goal: 'Reconnaître les enchaînements de base et les jouer dans la tonalité de ton choix.',
    body: (
      <>
        <p>
          Une <b>grille</b> est une suite d’accords, souvent de 4 mesures, qui revient en boucle. Ce sont des <b>structures</b>, pas des
          morceaux : beaucoup de chansons très différentes se bâtissent sur la même. Les voici en <K n={DO} /> majeur, avec les doigtés les
          plus simples (un accord par mesure).
        </p>
        <h4>I – V – vi – IV</h4>
        <ProgPlayer keyRoot={DO} id="pop" caption={progression('pop').note} />
        <h4>I – vi – IV – V</h4>
        <ProgPlayer keyRoot={DO} id="fifties" caption={progression('fifties').note} />
        <h4>ii – V – I</h4>
        <ProgPlayer
          keyRoot={DO}
          id="iivi"
          caption="Trois accords : sous-dominante, tension, résolution. Ici, le I est tenu deux mesures."
        />
        <h4>Le blues en 12 mesures</h4>
        <p>
          Un cycle de <b>12 mesures</b> sur trois accords. Dans le tableau ci-dessous (en <K n={LA} />, tout en accords de septième),
          retrouve : <b>4 mesures de I</b>, <b>2 de IV</b>, <b>2 de I</b>, puis <b>V, IV, I, V</b>.
        </p>
        <ProgPlayer
          keyRoot={LA}
          id="blues"
          beats={2}
          bpm={120}
          columns={4}
          caption="Lis de gauche à droite et de haut en bas. Le dernier V relance la boucle."
        />
        <Callout title="Essaie">
          <p>
            Choisis une grille, une tonalité (celle dont les accords te sont familiers : <K n={DO} />, <K n={SOL} />, <K n={LA} />
            ), et joue un accord par mesure en comptant 1-2-3-4. Pour varier les rythmes, va voir le{' '}
            <a href="#/bases/rhythm">cours Rythme</a>.
          </p>
        </Callout>
        <GoTo to="ear-progressions" />
      </>
    ),
  },
  {
    id: 'transpose',
    title: 'Transposer',
    goal: 'Changer de tonalité en gardant les degrés, par exemple pour chanter plus haut ou plus bas.',
    body: (
      <>
        <p>
          <b>Transposer</b>, c’est rejouer la même musique plus haut ou plus bas. La grille reste la même <i>en degrés</i> ; seuls les noms
          d’accords changent. Voici I – V – vi – IV dans cinq tonalités :
        </p>
        <TransposeTable id="pop" />
        <p>
          Pour transposer un morceau, <b>écris-le en degrés</b>, puis recopie-le dans la nouvelle tonalité grâce au tableau de la famille
          (leçon 2). Par exemple, I – V – vi – IV en <K n={DO} /> donne <Ch root={DO} />, <Ch root={SOL} />, <Ch root={LA} type="minor" />{' '}
          et <Ch root={FA} />, mais en <K n={SOL} /> : <Ch root={SOL} />, <Ch root={RE} />, <Ch root={MI} type="minor" /> et{' '}
          <Ch root={DO} />.
        </p>
        <h4>Transposer pour ta voix</h4>
        <p>
          Si une chanson est trop grave ou trop aiguë pour toi, change de tonalité. Plus haut ? Choisis une tonalité plus haute. Plus bas ?
          Une plus basse. Souvent un ou deux demi-tons suffisent. Écoute la même grille en <K n={DO} /> puis en <K n={RE} /> (un ton plus
          haut) :
        </p>
        <ProgPlayer
          keyRoot={DO}
          id="pop"
          caption={
            <>
              I – V – vi – IV en <K n={DO} />.
            </>
          }
        />
        <ProgPlayer keyRoot={RE} id="pop" caption="La même chose, un ton plus haut." />
        <Callout title="Si les accords deviennent difficiles">
          <p>
            Dans certaines tonalités, les accords demandent des barrés. Le <b>capodastre</b> (leçon suivante) te permet de monter la
            tonalité tout en gardant des formes faciles.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'capo',
    title: 'Le capodastre',
    goal: 'Savoir poser un capo, en choisir un et trouver quelles formes jouer.',
    body: (
      <>
        <p>
          Le <b>capodastre</b> (le « capo ») est une pince qui appuie toutes les cordes sur une même frette. Il joue le rôle d’un{' '}
          <b>sillet mobile</b> : la guitare entière monte d’autant de demi-tons.
        </p>
        <Photo id="capo" caption="Un capo à pince." />
        <Figure caption="Capo en case 2 : toutes les cordes « à vide » sonnent deux demi-tons plus haut.">
          <CapoFigure />
        </Figure>
        <h4>À quoi ça sert ?</h4>
        <ul>
          <li>
            <b>Changer la hauteur</b> d’un morceau (pour la voix) en gardant les mêmes formes d’accords.
          </li>
          <li>
            <b>Éviter les barrés</b> : on joue des accords ouverts, mais ils sonnent plus haut.
          </li>
          <li>Obtenir un son plus clair et plus brillant, avec les cordes à vide plus courtes.</li>
        </ul>
        <h4>La formule</h4>
        <Callout>
          <p>
            <b>Numéro de la frette du capo = nombre de demi-tons dont on monte.</b> Capo en case 2 = 2 demi-tons (un ton) plus haut.
          </p>
          <p>
            Pour trouver les formes à jouer : <b>tonalité voulue − capo (en demi-tons) = tonalité des formes</b>.
          </p>
        </Callout>
        <p>
          Exemple : tu veux sonner en <K n={CAPO_EXAMPLE.sounding} /> majeur. Avec un capo en case {CAPO_EXAMPLE.capo}, tu joues les formes
          de <K n={SOL} /> majeur (deux demi-tons plus bas que <K n={LA} />
          ). Compare I – IV – V – I sans capo, puis avec :
        </p>
        <ProgPlayer
          keyRoot={SOL}
          id="three"
          caption={
            <>
              Formes de <K n={SOL} />, sans capo.
            </>
          }
        />
        <ProgPlayer
          keyRoot={CAPO_EXAMPLE.sounding}
          id="three"
          capo={CAPO_EXAMPLE.capo}
          caption="Mêmes doigts, capo en case 2 : ça sonne deux demi-tons plus haut (les accords affichés sont ceux qui sonnent)."
        />
        <p>Pour sonner en La, voici tous les capos possibles :</p>
        <CapoTable keyRoot={LA} />
        <h4>Comment le poser</h4>
        <ol>
          <li>
            Place-le <b>juste derrière la frette</b> visée, c’est-à-dire tout contre le métal, côté sillet (comme un doigt qui appuie), pas
            au milieu de la case.
          </li>
          <li>
            Garde-le bien <b>droit</b>, perpendiculaire aux cordes.
          </li>
          <li>
            Serre <b>juste assez</b> pour que toutes les cordes sonnent sans grésiller. Trop serré, les notes montent (la guitare sonne
            faux).
          </li>
          <li>
            <b>Accorde ensuite</b> la guitare, capo posé (le capo la désaccorde souvent un peu).
          </li>
        </ol>
        <h4>Choisir un capo</h4>
        <ul>
          <li>
            <b>À pince</b> : le plus courant, rapide à déplacer d’une main.
          </li>
          <li>
            <b>À vis ou à molette</b> : on règle précisément la pression, mais c’est plus lent à changer.
          </li>
          <li>
            <b>À élastique ou à sangle</b> : simples et légers, souvent moins précis.
          </li>
          <li>
            Prends-en un dont la <b>garniture est souple</b> (caoutchouc, silicone, feutre) pour qu’il ne laisse pas de <b>marques</b> sur
            le manche, et adapté au profil du manche (guitare folk, classique…).
          </li>
        </ul>
        <p>En général, on dépasse rarement la case 7 : plus haut, les cases sont serrées et le son devient très fin.</p>
        <VideoLinks items={[{ label: 'Poser un capo sur une guitare folk', query: 'comment poser un capodastre guitare folk débutant' }]} />
        <GoTo to="keys" />
      </>
    ),
  },
  {
    id: 'find-key',
    title: 'Lire une grille et trouver la tonalité',
    goal: 'Déduire la tonalité d’un morceau à partir de ses accords.',
    body: (
      <>
        <p>Tu as une grille d’accords sous les yeux et tu veux savoir dans quelle tonalité elle est ? Trois indices :</p>
        <ol>
          <li>
            <b>Le dernier accord</b> est très souvent la tonique : la maison où le morceau se pose.
          </li>
          <li>
            <b>Le premier accord</b> l’est aussi souvent.
          </li>
          <li>
            <b>Les accords qui reviennent</b> : cherche la famille (leçon 2) qui contient <i>tous</i> les accords de la grille.
          </li>
        </ol>
        <Callout title="Essaie">
          <p>
            Grille : <Ch root={SOL} /> – <Ch root={MI} type="minor" /> – <Ch root={DO} /> – <Ch root={RE} /> – <Ch root={SOL} />. Quelle
            tonalité ?
          </p>
          <details>
            <summary>Voir la réponse</summary>
            <p>
              Elle commence et finit sur <K n={SOL} />, et tous les accords sont dans la famille de <K n={SOL} /> majeur : ce sont les
              degrés I, vi, IV, V, I.
            </p>
          </details>
        </Callout>
        <h4>Attention aux cousins mineurs</h4>
        <p>
          Chaque tonalité majeure a une <b>relative mineure</b> qui utilise exactement les mêmes accords : <K n={DO} /> majeur et{' '}
          <K n={LA} /> mineur, par exemple. Pour trancher, demande-toi quel accord fait « maison » à l’oreille, et sur lequel le morceau
          finit. Si c’est <Ch root={LA} type="minor" />, tu es en <K n={LA} /> mineur ; si c’est <Ch root={DO} />, en <K n={DO} /> majeur.
        </p>
      </>
    ),
  },
  {
    id: 'borrowed',
    title: 'Aller plus loin : les accords empruntés',
    goal: 'Repérer deux accords « hors famille » très courants, sans entrer dans le détail.',
    body: (
      <>
        <p>
          Parfois un morceau emprunte un accord à l’extérieur de sa famille, pour colorer l’harmonie. Deux exemples fréquents, en{' '}
          <K n={DO} /> majeur :
        </p>
        <ul>
          <li>
            <b>Le ♭VII</b>, ici <Ch root={borrowedChords(DO).flatSeven.root} /> : il vient de la tonalité mineure du même nom. Son effet :
            un parfum rock, un peu rebelle.
          </li>
          <li>
            <b>Le V/V</b> (« cinq de cinq »), ici <Ch root={borrowedChords(DO).vOfV.root} type={borrowedChords(DO).vOfV.type} /> : c’est la
            dominante de la dominante. Il contient une note étrangère à la gamme (<K n={note(3, 1)} />) et tire vers le V.
          </li>
        </ul>
        <BorrowedPlayers />
        <Callout>
          <p>
            Pas besoin de maîtriser ça pour avancer : si un accord d’une grille n’appartient pas à la famille, il y a de bonnes chances que
            ce soit un emprunt. Garde cette idée en tête et continue à jouer.
          </p>
        </Callout>
        <p>
          Pour repartir sur les bases des notes : <a href="#/bases/notes">le cours Notes</a>. Pour explorer les tonalités, les grilles et le
          capo dans l’appli : <a href="#/tonalites">Tonalités et capo</a>.
        </p>
      </>
    ),
  },
];

export const HARMONY_COURSE: CourseDef = {
  id: 'harmony',
  group: 'read',
  title: 'Tonalités, degrés et capo',
  blurb: 'Pourquoi certains accords vont ensemble, les grilles, transposer et le capodastre.',
  lessons: LESSONS,
};
