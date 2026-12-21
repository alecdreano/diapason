import { playSequence } from '@/audio/engine';
import * as S from '@/data/courseSolo';
import { COURSE_CHORDS } from '@/data/courseChords';
import { usePreferences } from '@/app/preferences';
import { Fretboard, type FretMark } from '@/ui/Fretboard';
import { PlayButton } from '@/ui/PlayButton';
import {
  CHORD_TYPES,
  SCALES,
  type FretPosition,
  type Note,
  type ScaleDefinition,
  chordNotes,
  degreeLabel,
  midiAt,
  mod,
  pitchClass,
  scaleRunMidi,
  scaleTones,
} from '@/theory';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, TabPlayer, VideoLinks, GoTo } from './blocks';
import { BoxMapFigure, PhraseShapeFigure } from './figures/solo';

const PENTA = SCALES.pentatonicMinor;
const BLUES = SCALES.blues;

/** Repères du manche : notes ou degrés, fondamentale en évidence, positions « autour » en filigrane si on en donne. */
function useMarks(
  positions: readonly FretPosition[],
  scale: ScaleDefinition,
  root: Note,
  mode: 'notes' | 'degrees',
  options: { ghosts?: readonly FretPosition[]; highlight?: (pc: number) => boolean } = {},
): FretMark[] {
  const { fmt } = usePreferences();
  const tones = scaleTones(root, scale);
  const toneAt = (p: FretPosition) => tones.find((t) => pitchClass(t.note) === mod(midiAt(p.string, p.fret), 12));
  const key = (p: FretPosition) => `${p.string}:${p.fret}`;
  const inBox = new Set(positions.map(key));
  const marks: FretMark[] = [];
  for (const p of options.ghosts ?? []) {
    if (inBox.has(key(p))) continue;
    marks.push({ string: p.string, fret: p.fret, variant: 'ghost' });
  }
  for (const p of positions) {
    const t = toneAt(p);
    if (!t) continue;
    const pc = pitchClass(t.note);
    marks.push({
      string: p.string,
      fret: p.fret,
      label: mode === 'notes' ? fmt(t.note) : degreeLabel(t.interval),
      variant: options.highlight?.(pc) ? 'selected' : t.interval.semitones === 0 ? 'root' : 'note',
    });
  }
  return marks;
}

/** Le manche : la boîte 1 (ou une autre), notes ou degrés. */
function BoxFretboard({
  positions,
  scale,
  root = S.ROOT,
  mode = 'notes',
  ghosts,
  highlightBlue,
  ariaLabel,
}: {
  positions: readonly FretPosition[];
  scale: ScaleDefinition;
  root?: Note;
  mode?: 'notes' | 'degrees';
  ghosts?: readonly FretPosition[];
  highlightBlue?: boolean;
  ariaLabel: string;
}) {
  const blue = pitchClass(S.BLUE_NOTE);
  const marks = useMarks(positions, scale, root, mode, { ghosts, highlight: highlightBlue ? (pc) => pc === blue : undefined });
  return <Fretboard marks={marks} ariaLabel={ariaLabel} />;
}

/** Écoute la gamme sur une octave (de La2 à La3). */
function ScaleListen({ scale, label }: { scale: ScaleDefinition; label: string }) {
  return (
    <div className="play-row">
      <PlayButton start={() => playSequence(scaleRunMidi(midiAt(6, 5), scale), 420)} ariaLabel={label}>
        ▶ Écouter la gamme
      </PlayButton>
    </div>
  );
}

function PentaTable() {
  const { fmt } = usePreferences();
  const tones = scaleTones(S.ROOT, PENTA);
  const names = ['la tonique', 'la tierce mineure', 'la quarte', 'la quinte', 'la septième mineure'];
  return (
    <SymbolTable
      head={['Degré', 'Note en La', 'Rôle']}
      rows={tones.map((t, i) => [degreeLabel(t.interval), fmt(t.note), names[i]!] as const)}
    />
  );
}

function GridTable() {
  const { fmt } = usePreferences();
  const rows = (['Am', 'G', 'F'] as const).map((id) => {
    const c = COURSE_CHORDS[id];
    const type = CHORD_TYPES[c.type];
    return [
      fmt(c.root) + type.suffix,
      chordNotes(c.root, type)
        .map((x) => fmt(x))
        .join(' · '),
      S.safeNotes(id)
        .map((x) => fmt(x))
        .join(' · '),
    ] as const;
  });
  return <SymbolTable head={['Accord', 'Ses notes', 'Notes de la gamme qu’il contient']} rows={rows} />;
}

function Grid4() {
  const { fmt } = usePreferences();
  const name = (id: 'Am' | 'G' | 'F') => {
    const c = COURSE_CHORDS[id];
    return fmt(c.root) + CHORD_TYPES[c.type].suffix;
  };
  return (
    <TabPlayer
      steps={S.gridSteps(name)}
      bpm={72}
      bars={[1, 2, 3]}
      ariaLabel="Tablature : la grille Am, G, F, G, un accord par mesure"
      caption="La grille en boucle, un accord par mesure (le F est le barré de la frette 1). Joue-la toi-même, ou enregistre-toi."
    />
  );
}

function BluesTable() {
  const { fmt } = usePreferences();
  const runs: { from: number; to: number; d: S.BluesDegree }[] = [];
  S.BLUES_12.forEach((d, i) => {
    const last = runs.at(-1);
    if (last && last.d === d) last.to = i + 1;
    else runs.push({ from: i + 1, to: i + 1, d });
  });
  return (
    <SymbolTable
      head={['Mesures', 'Accord', 'Degré']}
      rows={runs.map((r) => [r.from === r.to ? `${r.from}` : `${r.from} à ${r.to}`, `${fmt(S.bluesRoot(r.d))}7`, r.d] as const)}
    />
  );
}

function BoxesTable() {
  const rows = S.PENTA_BOXES.map((b) => {
    const roots = S.rootPositions(S.boxPositions(b));
    return [`Boîte ${b.n}`, `frettes ${b.from} à ${b.to}`, roots.map((p) => `corde ${p.string} frette ${p.fret}`).join(' ; ')] as const;
  });
  return <SymbolTable head={['Boîte', 'Où ?', 'Où est le La (tonique) ?']} rows={rows} />;
}

function KeysTable() {
  const { fmt } = usePreferences();
  return (
    <SymbolTable
      head={['Tonalité', 'Fondamentale sur la corde 6', 'Boîte 1']}
      rows={S.KEY_SHIFTS.map((r) => {
        const f = S.rootFretOnLowE(r);
        return [`${fmt(r)} mineur`, f === 0 ? 'à vide (frette 0)' : `frette ${f}`, `frettes ${f} à ${f + 3}`] as const;
      })}
    />
  );
}

function Box2Fretboard() {
  const box1 = S.boxPositions(S.PENTA_BOXES[0]!);
  const box2 = S.boxPositions(S.PENTA_BOXES[1]!);
  return (
    <BoxFretboard
      positions={box2}
      scale={PENTA}
      mode="notes"
      ghosts={box1}
      ariaLabel="Boîte 2 de la pentatonique mineure de La (frettes 7 à 10), avec la boîte 1 en filigrane juste à côté"
    />
  );
}

const LESSONS: Lesson[] = [
  {
    id: 'what',
    title: 'Un solo, c’est quoi ?',
    goal: 'Comprendre qu’improviser, c’est choisir des notes d’une gamme au-dessus d’une suite d’accords.',
    body: (
      <>
        <p>
          Un <b>solo</b>, c’est un moment où <b>une mélodie</b> prend la parole au-dessus de l’accompagnement. <b>Improviser</b>, c’est
          l’inventer sur le moment, au lieu de la lire. Pas besoin d’être rapide ni virtuose : quelques notes bien choisies, bien placées,
          font déjà un vrai solo.
        </p>
        <p>Il y a trois ingrédients. Ce cours te donne le premier, t’apprend à utiliser le deuxième, et t’aide à soigner le troisième :</p>
        <ul>
          <li>
            <b>Une gamme</b> : la « palette » de notes dans laquelle tu pioches. Ici, la <b>pentatonique mineure</b> (cinq notes seulement).
          </li>
          <li>
            <b>Un fond harmonique</b> : une suite d’accords qui tourne en boucle (une grille), jouée par toi, un ami ou un enregistrement.
          </li>
          <li>
            <b>Un rythme</b> : quand tu joues, combien de temps, et quand tu te tais.
          </li>
        </ul>
        <p>
          Voici une première idée toute simple : <b>une question</b> (mesure 1) et <b>une réponse</b> (mesure 2). Six notes, toutes dans la
          gamme de La mineur pentatonique, et ça sonne déjà comme une petite mélodie. Les chiffres au-dessus sont les degrés (on les
          explique à la leçon suivante).
        </p>
        <TabPlayer
          steps={S.FIRST_IDEA}
          bpm={72}
          bars={S.barLines(S.FIRST_IDEA)}
          ariaLabel="Tablature : une phrase de deux mesures en La mineur pentatonique, une question puis une réponse qui descend sur la tonique"
          caption="Question : mi – sol – la. Réponse : do – ré – la grave, qui se pose sur la tonique."
        />
        <Callout title="Ce dont tu as besoin avant">
          <p>
            Savoir lire une tablature (<a href="#/bases/tabs">cours « Tablatures »</a>) et connaître le nom des notes sur le manche (
            <a href="#/bases/notes">cours « Notes et gamme majeure »</a>). Pour le reste, on part de zéro.
          </p>
        </Callout>
        <Callout title="« Je ne vais pas jouer faux ? »">
          <p>
            Avec la pentatonique, il est difficile de sonner franchement faux : c’est justement pour ça qu’on commence par elle. Mais tu
            peux sonner <b>plat</b> (trop de notes, aucun repos). Le reste du cours t’apprend à éviter ça.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'scale',
    title: 'La gamme pentatonique mineure',
    goal: 'Connaître les cinq notes, la formule et comprendre pourquoi cette gamme fonctionne si souvent.',
    body: (
      <>
        <p>
          « Penta » veut dire cinq : la <b>pentatonique mineure</b> n’a que <b>cinq notes</b> par octave. Sa formule, en degrés :{' '}
          <b>1 – ♭3 – 4 – 5 – ♭7</b>. Autrement dit : la tonique, la tierce mineure, la quarte, la quinte, la septième mineure.
        </p>
        <p>
          En <b>La mineur</b> (la tonalité du cours), ça donne :
        </p>
        <PentaTable />
        <ScaleListen scale={PENTA} label="Écouter la gamme de La mineur pentatonique" />
        <p>
          Compare avec la gamme de La mineur « complète » (naturelle), qui a sept notes : il manque ici la <b>seconde</b> (Si) et la{' '}
          <b>sixte mineure</b> (Fa). Ce sont justement les deux notes qui frottent le plus contre les accords usuels : en les retirant, il
          reste cinq notes qui se mélangent facilement.
        </p>
        <Callout title="Pourquoi elle sonne bien presque partout">
          <ul>
            <li>
              Elle ne contient <b>aucun demi-ton</b> : les écarts entre notes voisines sont de 3, 2, 2, 3 puis 2 demi-tons. Pas de notes «
              tendues » qui appellent une résolution.
            </li>
            <li>
              Elle contient la <b>tonique</b> et la <b>quinte</b>, les deux notes les plus stables.
            </li>
            <li>
              Dans une grille en La mineur (Am, G, F…), chaque note de la gamme est une note de la tonalité : à toi de choisir celles qui
              sonnent bien sur chaque accord, on s’en occupe à la leçon 5.
            </li>
          </ul>
        </Callout>
        <p>
          La formule est la même pour toute tonalité : en Mi mineur, ce serait Mi – Sol – La – Si – Ré. On ne change que la tonique, et on
          déplace la même forme (leçon 8).
        </p>
        <VideoLinks
          items={[
            {
              label: 'La gamme pentatonique mineure expliquée aux débutants',
              query: 'gamme pentatonique mineure guitare débutant expliquée',
            },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
  {
    id: 'box1',
    title: 'La boîte 1 sur le manche',
    goal: 'Jouer la pentatonique mineure de La aux frettes 5 à 8, en montée et en descente.',
    body: (
      <>
        <p>
          Sur le manche, on ne joue pas la gamme « en ligne » : on la joue dans une <b>boîte</b>, une petite zone de quatre frettes où la
          main reste en place. La plus connue s’appelle la <b>boîte 1</b>. Pour La, elle va de la <b>frette 5 à la frette 8</b>, avec{' '}
          <b>deux notes par corde</b>. Les points pleins sont des La (la tonique).
        </p>
        <BoxFretboard
          positions={S.boxPositions(S.PENTA_BOXES[0]!)}
          scale={PENTA}
          ariaLabel="Boîte 1 de la pentatonique mineure de La, frettes 5 à 8, deux notes par corde"
        />
        <h3>Les doigts</h3>
        <p>
          Place ta main face à la frette 5 : l’<b>index (1)</b> couvre la frette 5, l’<b>annulaire (3)</b> la frette 7 et l’
          <b>auriculaire (4)</b> la frette 8. Chaque corde a deux notes : <b>5 et 7</b> sur les cordes 3, 4, 5 (Sol, Ré, La), et{' '}
          <b>5 et 8</b> sur les cordes 1, 2, 6 (Mi aigu, Si, Mi grave). Une seule règle : un doigt par frette, la main ne bouge pas.
        </p>
        <h3>Monter, puis descendre</h3>
        <p>
          Écoute puis joue lentement, une note par temps. Les degrés sont écrits au-dessus : tu vois la formule 1 – ♭3 – 4 – 5 – ♭7 se
          répéter.
        </p>
        <TabPlayer
          steps={S.BOX1_UP}
          bpm={72}
          ariaLabel="Tablature : la boîte 1 de La mineur pentatonique en montée, de la corde 6 frette 5 à la corde 1 frette 8"
          caption="Montée : douze notes, de la corde de Mi grave à la corde de Mi aigu (de La2 à Do5)."
        />
        <TabPlayer
          steps={S.BOX1_DOWN}
          bpm={72}
          ariaLabel="Tablature : la boîte 1 de La mineur pentatonique en descente"
          caption="Descente : les mêmes notes à l’envers. Fais-la autant que la montée."
        />
        <Callout title="Comment t’entraîner">
          <ul>
            <li>
              Commence à <b>60 BPM</b> avec le métronome (sur <a href="#/">l’accueil</a>), une note par temps. Accélère seulement quand
              c’est propre.
            </li>
            <li>
              Dis les notes (ou les degrés) à voix haute en les jouant : c’est ce qui fait entrer la gamme dans l’oreille, pas seulement
              dans les doigts.
            </li>
            <li>
              Ferme les yeux sur la fin : l’objectif est de connaître la forme « sans regarder ». Le cours «{' '}
              <a href="#/bases/practice">S’entraîner</a> » explique comment organiser tes séances.
            </li>
          </ul>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'La boîte 1 de la pentatonique mineure à la guitare',
              query: 'pentatonique mineure boîte 1 guitare débutant La mineur',
            },
            { label: 'Doigtés de la pentatonique, exercices simples', query: 'exercices pentatonique guitare débutant doigtés' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'major',
    title: 'La pentatonique majeure, en bref',
    goal: 'Savoir que la majeure existe, et qu’elle utilise les mêmes notes que la mineure de la tonique « relative ».',
    body: (
      <>
        <p>
          La <b>pentatonique majeure</b> a aussi cinq notes, avec pour formule <b>1 – 2 – 3 – 5 – 6</b>. En La majeur : La, Si, Do♯, Mi,
          Fa♯. Elle sonne plus <b>ouverte, plus joyeuse</b>, et s’emploie sur les morceaux en tonalité majeure.
        </p>
        <Callout title="Le secret : la relative">
          <p>
            <b>Pentatonique mineure de La = pentatonique majeure de Do.</b> Les cinq notes sont exactement les mêmes (La, Do, Ré, Mi, Sol) ;
            seul le « centre » change. Regarde la boîte 1 jouée de <b>Do à Do</b> : c’est du Do majeur, avec les degrés 1 – 2 – 3 – 5 – 6 –
            1.
          </p>
        </Callout>
        <TabPlayer
          steps={S.C_TO_C_UP}
          bpm={72}
          ariaLabel="Tablature : les notes Do, Ré, Mi, Sol, La, Do dans la boîte 1, qui forment la pentatonique majeure de Do"
          caption="Mêmes doigts que la boîte 1, mais on part de Do (corde 6, frette 8) et on s’arrête sur Do : l’oreille entend du majeur."
        />
        <p>
          Pour jouer en <b>La majeur</b> (La, Si, Do♯, Mi, Fa♯), pose la même forme <b>trois frettes plus bas</b> : c’est la forme de la
          boîte 1 de Fa♯ mineur, frettes 2 à 5.
        </p>
        <BoxFretboard
          positions={S.windowPositions(SCALES.pentatonicMajor, S.ROOT, S.MAJOR_BOX.from, S.MAJOR_BOX.to)}
          scale={SCALES.pentatonicMajor}
          mode="degrees"
          ariaLabel="Pentatonique majeure de La, frettes 2 à 5, avec les degrés 1, 2, 3, 5 et 6"
        />
        <TabPlayer
          steps={S.MAJOR_A_UP}
          bpm={72}
          ariaLabel="Tablature : la pentatonique majeure de La, frettes 2 à 5, en montée"
          caption="La majeur pentatonique, de la corde 6 à la corde 1. Le premier « 6 » est Fa♯."
        />
        <p>
          Rien à retenir de plus pour l’instant : sur un morceau <b>mineur</b>, la mineure ; sur un morceau <b>majeur</b>, la majeure (ou la
          mineure avec une couleur blues, voir leçon 6). Pour savoir de quelle tonalité on parle, consulte le cours{' '}
          <a href="#/bases/harmony">Tonalités et capo</a>.
        </p>
      </>
    ),
  },
  {
    id: 'backing',
    title: 'Improviser sur une grille',
    goal: 'Jouer ses premières notes au-dessus d’accords qui tournent, en La mineur ou en blues.',
    body: (
      <>
        <p>
          On improvise toujours <b>sur quelque chose</b>. Pour commencer, prends une grille facile : <b>Am – G – F – G</b>, un accord par
          mesure, en boucle. Tous ces accords appartiennent à La mineur : la pentatonique de La mineur « passe » donc partout.
        </p>
        <Grid4 />
        <h3>Trouver un fond sonore</h3>
        <ul>
          <li>
            <b>Enregistre-toi</b> avec ton téléphone en jouant les accords, puis joue par-dessus à l’écoute. C’est la méthode la plus simple
            (le cours « <a href="#/bases/recording">Enregistrer</a> » explique comment faire).
          </li>
          <li>
            <b>Joue avec quelqu’un</b> : l’un tient la grille, l’autre improvise, puis on échange.
          </li>
          <li>
            <b>Aide-toi d’un métronome</b> pour garder le tempo (sur <a href="#/">l’accueil</a>) : sans rythme régulier, tout flotte. Pour
            l’accompagnement, le module <a href="#/rythme">Rythme</a> propose des motifs à jouer sur les accords (voir aussi le cours «{' '}
            <a href="#/bases/song">Accompagner une chanson</a> »).
          </li>
          <li>
            Il n’y a <b>pas de piste audio fournie</b> dans l’application : une grille que tu joues toi-même, même lentement, vaut mieux
            qu’un fond que tu ne comprends pas.
          </li>
        </ul>
        <h3>Où se poser ?</h3>
        <p>
          Sur chaque accord, certaines notes de la gamme sont aussi des notes de l’accord : ce sont des <b>cibles sûres</b> pour terminer
          une phrase. Le calcul, accord par accord :
        </p>
        <GridTable />
        <p>
          Au début, vise <b>la tonique La</b> sur Am. C’est le « chez soi » : tu y reviens souvent, surtout à la fin d’une phrase. Sur G, le
          Sol et le Ré sonnent bien ; sur F, le La et le Do.
        </p>
        <h3>Et le blues en 12 mesures ?</h3>
        <p>
          C’est la grille classique de l’improvisation. Elle est faite de trois accords de septième, sur les degrés I, IV et V ( La7, Ré7 et
          Mi7 en La) :
        </p>
        <BluesTable />
        <p>
          Tu peux jouer la pentatonique mineure de La <b>sur toute la grille</b>, même sur des accords « majeurs » : le petit frottement
          entre le Do de la gamme (tierce mineure) et le Do♯ de l’accord La7 (tierce majeure) est justement la couleur du blues.
        </p>
        <Callout title="Un exercice pour démarrer">
          <p>
            Sur Am – G – F – G, joue <b>une seule note par mesure</b> (une cible sûre de la table ci-dessus), sur le premier temps. Quand
            c’est facile, ajoute une deuxième note, puis une phrase de trois notes. Ton oreille décide du reste.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Improviser sur une grille en La mineur', query: 'improviser guitare grille La mineur Am G F G débutant' },
            { label: 'Le blues en 12 mesures à la guitare', query: 'blues 12 mesures guitare débutant grille La' },
          ]}
        />
        <GoTo to="rhythm" />
      </>
    ),
  },
  {
    id: 'blues',
    title: 'La note bleue et le blues',
    goal: 'Ajouter la « blue note » (♭5) à la boîte 1 et l’entendre sonner.',
    body: (
      <>
        <p>
          Pour donner un parfum de <b>blues</b>, on ajoute une sixième note à la pentatonique : la <b>note bleue</b>, la quinte diminuée
          (♭5). En La, c’est le <b>Mi♭</b>, une case entre le Ré et le Mi. La gamme obtenue s’appelle la <b>gamme blues</b> :{' '}
          <b>1 – ♭3 – 4 – ♭5 – 5 – ♭7</b>.
        </p>
        <BoxFretboard
          positions={S.windowPositions(BLUES, S.ROOT, S.PENTA_BOXES[0]!.from, S.PENTA_BOXES[0]!.to)}
          scale={BLUES}
          mode="degrees"
          highlightBlue
          ariaLabel="Gamme blues de La, frettes 5 à 8 : la boîte 1 plus la note bleue ♭5, en couleur, sur les cordes 5 (frette 6) et 3 (frette 8)"
        />
        <p>
          Dans la boîte 1, la note bleue s’ajoute <b>sur la corde de La (frette 6)</b> et <b>sur la corde de Sol (frette 8)</b>. Écoute la
          montée complète :
        </p>
        <TabPlayer
          steps={S.BLUES_UP}
          bpm={80}
          ariaLabel="Tablature : la boîte 1 de la gamme blues de La en montée, avec la note bleue Mi bémol (♭5)"
          caption="Quatorze notes. Les « ♭5 » sont les notes bleues : elles sonnent « tendues » et c’est voulu."
        />
        <Callout title="Comment l’utiliser">
          <ul>
            <li>
              La note bleue est une <b>note de passage</b> : on glisse <i>à travers</i> elle (Ré → Mi♭ → Mi, ou l’inverse), on s’y arrête
              peu. Si tu t’y poses longtemps, ça sonne « faux » : c’est normal, elle crée une tension.
            </li>
            <li>
              On l’obtient en jouant la frette, ou en tirant la corde (<i>bend</i>), en glissant ou avec un hammer-on : ces techniques sont
              détaillées dans le cours « <a href="#/bases/techniques">Techniques de guitare</a> ».
            </li>
            <li>
              Elle sonne bien sur le <b>blues</b> (leçon 5) ; sur une grille très douce, elle peut paraître déplacée.
            </li>
          </ul>
        </Callout>
        <p>
          Voici un petit trait de blues sur deux mesures : on monte de Ré à Mi avec des hammer-on (<b>h</b>) en passant par la note bleue,
          puis on redescend en pull-off (<b>p</b>) et on se pose sur le La.
        </p>
        <TabPlayer
          steps={S.BLUES_LICK}
          bpm={76}
          bars={S.barLines(S.BLUES_LICK)}
          ariaLabel="Tablature : un trait de blues en La, avec hammer-on et pull-off à travers la note bleue, finissant sur la tonique"
          caption="« h » : on frappe la note avec le doigt sans pincer. « p » : on retire le doigt en tirant la corde vers le bas. Termine sur le La, comme à la maison."
        />
        <VideoLinks
          items={[
            { label: 'La note bleue (blue note) expliquée', query: 'gamme blues blue note guitare débutant La mineur' },
            { label: 'Premiers plans blues à la guitare', query: 'plans blues débutant guitare pentatonique note bleue' },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
  {
    id: 'phrasing',
    title: 'Phraser : parler plutôt que courir',
    goal: 'Construire des phrases courtes, avec un motif répété, des silences, et une fin sur la tonique.',
    body: (
      <>
        <p>
          Connaître les notes ne suffit pas : un solo ressemble à une <b>phrase parlée</b>. Il y a des mots courts, des pauses, des
          répétitions, une fin. Cinq habitudes qui changent tout :
        </p>
        <ol>
          <li>
            <b>Phrases courtes.</b> Deux à cinq notes, pas vingt. Trop de notes d’affilée, c’est une gamme, pas une phrase.
          </li>
          <li>
            <b>Un motif, qu’on répète.</b> Reprends la même idée, puis change-la légèrement : c’est ce qui la rend mémorable.
          </li>
          <li>
            <b>Jouer avec le rythme.</b> Mélange notes courtes et longues, joue parfois à contretemps. Le cours{' '}
            <a href="#/bases/rhythm">Le rythme</a> t’aide à compter, et le module <a href="#/rythme">Rythme</a> te laisse tester des motifs.
          </li>
          <li>
            <b>Laisser des silences.</b> Le silence fait partie de la musique : il laisse respirer, et fait attendre la suite.
          </li>
          <li>
            <b>Finir sur la tonique.</b> Terminer sur le La (sur Am) donne l’impression d’une phrase « fermée ». Finir ailleurs la laisse
            ouverte, ce qui peut être voulu : ce sera ta question.
          </li>
        </ol>
        <p>Voici une phrase de quatre mesures qui les applique toutes : un motif de trois notes, répété, varié, puis une réponse.</p>
        <TabPlayer
          steps={S.PHRASE}
          bpm={80}
          bars={S.barLines(S.PHRASE)}
          ariaLabel="Tablature : une phrase de quatre mesures en La mineur pentatonique, avec un motif répété, des silences, une variation et une fin sur la tonique"
          caption="Mesures 1 et 2 : le motif. Mesure 3 : la dernière note monte. Mesure 4 : la réponse, qui descend et finit sur La, longuement."
        />
        <Figure caption="La silhouette de la phrase : les notes (barres) et les silences (zones claires). Les La sont en rouge : la phrase finit sur le plus grave.">
          <PhraseShapeFigure steps={S.PHRASE} />
        </Figure>
        <Callout title="Un truc qui marche">
          <p>
            <b>Chante la phrase avant de la jouer</b> (même faux, même doucement). Si tu peux la chanter, ta main saura la jouer. Si tu ne
            peux que la jouer en courant, elle est probablement trop compliquée.
          </p>
        </Callout>
        <p>
          Pour t’exercer : prends la grille Am – G – F – G et invente <b>une phrase par mesure</b>, avec au moins un silence. Enregistre-toi
          et réécoute : ce que tu entends en dehors du jeu, c’est ton meilleur professeur. Pour varier tes « couleurs », tu peux ajouter des
          bends, des glissés et du legato (cours « <a href="#/bases/techniques">Techniques de guitare</a> »).
        </p>
        <VideoLinks
          items={[
            { label: 'Le phrasé en improvisation', query: 'phrasé improvisation guitare débutant phrases courtes silences' },
            { label: 'Question-réponse en solo', query: 'question réponse improvisation guitare pentatonique' },
          ]}
        />
        <GoTo to={['technique-bends', 'ear-melody']} />
      </>
    ),
  },
  {
    id: 'boxes',
    title: 'Les autres boîtes et se déplacer',
    goal: 'Savoir que la gamme couvre tout le manche en cinq boîtes qui s’enchaînent, et pouvoir la jouer dans une autre tonalité.',
    body: (
      <>
        <p>
          La boîte 1 couvre <b>quatre frettes</b>. Pour jouer sur tout le manche, on enchaîne <b>cinq boîtes</b> : chacune commence un peu
          plus haut, et se recouvre avec la suivante. Après la boîte 5, on retrouve la boîte 1, douze frettes plus haut.
        </p>
        <Figure caption="Les cinq boîtes de La mineur pentatonique. Les points marquent la note La : elle te sert de repère pour retrouver chaque boîte.">
          <BoxMapFigure />
        </Figure>
        <BoxesTable />
        <p>
          Voici la <b>boîte 2</b> (frettes 7 à 10), avec la boîte 1 en filigrane : elles partagent des notes, et on passe de l’une à l’autre
          en glissant le long d’une corde.
        </p>
        <Box2Fretboard />
        <Callout title="Une à la fois">
          <p>
            Ne cherche pas à les apprendre toutes d’un coup : la boîte 1 bien sue, puis la 2, puis relie-les. Tu peux aussi explorer toutes
            les boîtes, en notes ou en degrés, dans le module <a href="#/gammes">Gammes</a> (choisis « Pentatonique mineure » et une zone du
            manche).
          </p>
        </Callout>
        <h3>Changer de tonalité</h3>
        <p>
          Une boîte est une <b>forme</b> : pour changer de tonalité, tu la <b>glisses</b> le long du manche, de façon que la tonique (cordes
          6 et 1) tombe sur la bonne note. Pour la boîte 1, la frette de la tonique sur la corde de Mi grave donne tout :
        </p>
        <KeysTable />
        <p>
          Avec un <b>capo</b>, tu fais la même chose sans changer de forme (cours « <a href="#/bases/harmony">Tonalités et capo</a> »). Pour
          connaître les notes de chaque frette, reprends le cours « <a href="#/bases/notes">Notes et gamme majeure</a> ».
        </p>
        <h3>Et ensuite ?</h3>
        <ul>
          <li>Apprends une boîte par semaine, chaque fois en la jouant sur une grille.</li>
          <li>
            Écoute des solos que tu aimes et essaie d’en retrouver les notes à l’oreille (module <a href="#/oreille">Oreille</a> pour t’y
            entraîner).
          </li>
          <li>
            Ajoute des techniques : bends, glissés, legato (cours « <a href="#/bases/techniques">Techniques</a> »).
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'Les 5 positions de la pentatonique', query: 'les 5 positions pentatonique mineure guitare débutant' },
            { label: 'Relier les boîtes de la pentatonique', query: 'relier les positions pentatonique guitare manche' },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
];

export const SOLO_COURSE: CourseDef = {
  id: 'solo',
  group: 'play',
  title: 'La pentatonique et les premiers solos',
  blurb: 'Une gamme de cinq notes, une boîte, la note bleue, et de quoi improviser dès maintenant sur une grille.',
  lessons: LESSONS,
};
