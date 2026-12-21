import { type ReactNode, useEffect, useRef, useState } from 'react';
import { audioNow, onStopAll, playChord, scheduleClick } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { COURSE_CHORDS, type CourseChordId } from '@/data/courseChords';
import { R } from '@/data/courseRhythm';
import {
  BEATS_PER_BAR,
  REPERTOIRE_TEMPLATES,
  SONG_FORM,
  SONG_GRID,
  SONG_RHYTHMS,
  VERSE_BARS,
  type GridBar,
  gridDurationMs,
  resolveBars,
  scheduleGrid,
} from '@/data/courseSong';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, voicingMidi } from '@/theory';
import type { CourseDef, Lesson } from './Course';
import { Callout, ChordFigure, Figure, Figures, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { ChangeTimeline, GridAnatomy, SongStructure } from './figures/song';

/** Grille d'accords lisible et jouable : une case par mesure, la mesure en cours est surlignée. */
function GridPlayer({ name, bars, bpm }: { name: string; bars: readonly GridBar[]; bpm: number }) {
  const { fmt } = usePreferences();
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const off = onStopAll(() => {
      timers.current.forEach(window.clearTimeout);
      timers.current = [];
      setActive(null);
    });
    return () => {
      off();
      timers.current.forEach(window.clearTimeout);
    };
  }, []);
  const resolved = resolveBars(bars);
  const label = (id: CourseChordId) => `${fmt(COURSE_CHORDS[id].root)}${CHORD_TYPES[COURSE_CHORDS[id].type].suffix}`;
  const play = () => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    const t0 = audioNow() + 0.05;
    const beatMs = 60000 / bpm;
    const events = scheduleGrid(bars, bpm);
    for (const e of events) {
      const midis = voicingMidi(COURSE_CHORDS[e.id].voicing);
      for (let b = 0; b < e.beats; b++) {
        const ms = e.timeMs + b * beatMs;
        playChord(midis, { delay: 0.05 + ms / 1000, gain: b === 0 ? 0.9 : 0.6 });
      }
    }
    const total = resolved.length * BEATS_PER_BAR;
    for (let b = 0; b < total; b++) scheduleClick(t0 + (b * beatMs) / 1000, b % BEATS_PER_BAR === 0 ? 'accent' : 'beat', 0.4, true);
    resolved.forEach((_, i) => timers.current.push(window.setTimeout(() => setActive(i), 50 + i * BEATS_PER_BAR * beatMs)));
    timers.current.push(window.setTimeout(() => setActive(null), 50 + gridDurationMs(bars, bpm) + 200));
  };
  return (
    <figure className="sgrid">
      <p className="sgrid-name">{name}</p>
      <div
        className="sgrid-bars"
        role="img"
        aria-label={`${name} : ${resolved.map((b) => b.chords.map((c) => label(c.id)).join(' puis ')).join(' ; ')}`}
      >
        {resolved.map((b, i) => (
          <div key={i} className={'sgrid-bar' + (b.repeated ? ' pct' : '') + (active === i ? ' on' : '')}>
            {b.repeated
              ? '%'
              : b.chords.map((c, k) => (
                  <span key={k}>
                    {k > 0 && <span className="split">/ </span>}
                    {label(c.id)}
                  </span>
                ))}
          </div>
        ))}
      </div>
      <div className="play-row" style={{ marginTop: 'var(--s-2)' }}>
        <PlayButton start={play}>▶ Écouter la grille</PlayButton>
        <span className="legend-text" style={{ alignSelf: 'center' }}>
          {bpm} BPM, un coup par temps
        </span>
      </div>
    </figure>
  );
}

const Next = ({ to, children }: { to: string; children: ReactNode }) => <a href={`#/bases/${to}`}>{children}</a>;

const LESSONS: Lesson[] = [
  {
    id: 'anatomy',
    title: 'De quoi se compose une chanson',
    goal: 'Reconnaître les sections d’une chanson et son plan.',
    body: (
      <>
        <p>
          Une chanson, c’est un plan. Les mêmes morceaux reviennent dans un certain ordre, et savoir l’identifier t’évite d’apprendre la
          chanson mesure par mesure : tu apprends <b>quelques blocs</b>, puis tu les enchaînes.
        </p>
        <Figure caption="Un plan très courant. Les couplets partagent la même musique, le refrain revient à l’identique.">
          <SongStructure />
        </Figure>
        <SymbolTable
          head={['Section', 'Rôle', 'À l’oreille']}
          rows={[
            ['Intro', 'Installer l’ambiance et le tempo', 'Souvent sans chant, parfois le motif du refrain'],
            ['Couplet', 'Raconter : la musique revient, les paroles changent', 'Plus calme, plus bas'],
            ['Refrain', 'Le cœur de la chanson, celui qu’on retient et qu’on chante en chœur', 'Plus fort, plus haut, mêmes paroles'],
            ['Pont', 'Changer d’air une fois, pour relancer avant le dernier refrain', 'Autres accords, autre énergie'],
            ['Fin', 'Conclure : ralentir, répéter ou s’arrêter net', 'Dernier accord tenu'],
          ]}
        />
        <Callout title="Le réflexe">
          <p>
            Écoute une chanson en notant seulement le <b>plan</b> : « intro, couplet, refrain, couplet, refrain, fin ». Tu viens de diviser
            le travail par trois, car les deux couplets sont la même musique.
          </p>
        </Callout>
        <p>
          Pour la suite du cours, nous allons utiliser une chanson d’exemple, composée pour l’occasion : une intro, un couplet, un refrain
          et une fin.
        </p>
        <VideoLinks
          items={[
            { label: 'Structure d’une chanson : couplet, refrain, pont', query: 'structure d’une chanson couplet refrain pont expliqué' },
            {
              label: 'Repérer les parties d’une chanson en écoutant',
              query: 'repérer couplet refrain pont en écoutant une chanson guitare',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'chart',
    title: 'Lire une grille d’accords',
    goal: 'Lire une grille : accords par mesure, « % », barres de reprise.',
    body: (
      <>
        <p>
          Une <b>grille d’accords</b> est l’aide-mémoire du guitariste accompagnateur : <b>une case par mesure</b>, le nom de l’accord
          dedans. Pas de paroles ni de notes : juste ce que tu dois jouer et quand changer.
        </p>
        <Figure caption="Une grille de quatre mesures. Les noms sont écrits en Do Ré Mi ; en lettres, Sol = G, Do = C, Ré = D, Lam = Am.">
          <GridAnatomy />
        </Figure>
        <ul>
          <li>
            <b>Un accord dans une case</b> : tu le joues pendant toute la mesure, soit 4 temps en 4/4.
          </li>
          <li>
            <b>Deux accords dans une case</b> : ils se partagent la mesure, 2 temps chacun.
          </li>
          <li>
            <b>« % »</b> : refais la mesure précédente. C’est tout.
          </li>
          <li>
            <b>Barres de reprise</b> (deux points collés à une barre épaisse) : on rejoue le passage encadré.
          </li>
        </ul>
        <p>
          Voici le couplet de notre chanson d’exemple, <b>composée pour ce cours</b>. Les accords sont ceux de la tonalité de Sol majeur.
          Écoute-la en suivant des yeux la case qui s’allume.
        </p>
        <GridPlayer name="Couplet (8 mesures)" bars={VERSE_BARS} bpm={72} />
        <Figures>
          <ChordFigure id="G" />
          <ChordFigure id="Em" />
          <ChordFigure id="C" />
          <ChordFigure id="Am" />
          <ChordFigure id="D" />
        </Figures>
        <p>Et le refrain, qui utilise presque les mêmes accords dans un autre ordre :</p>
        <GridPlayer name="Refrain (8 mesures)" bars={SONG_GRID.find((s) => s.id === 'chorus')!.bars} bpm={72} />
        <Callout title="Lire dans l’ordre du morceau">
          <p>
            Le plan complet de la chanson d’exemple est : {SONG_FORM.map((id) => SONG_GRID.find((s) => s.id === id)!.name).join(' → ')}. Tu
            lis chaque section une fois, mais tu la <b>rejoues</b> quand le plan la fait revenir.
          </p>
        </Callout>
        <p>
          Besoin de revoir comment lire un diagramme ? Le cours <Next to="chords">Lire les accords</Next> t’explique tout. L’explorateur{' '}
          <a href="#/accords">d’accords</a> contient aussi une grille aléatoire pour s’entraîner.
        </p>
      </>
    ),
  },
  {
    id: 'rhythm',
    title: 'Choisir un rythme et jouer avec les nuances',
    goal: 'Adapter son grattage au tempo et à l’énergie de la chanson.',
    body: (
      <>
        <p>
          Il n’y a pas un « bon » rythme par chanson : il y a un rythme <b>qui tient</b> au tempo choisi. Pour trouver le tien, pars de la
          vitesse.
        </p>
        <SymbolTable
          head={['Chanson', 'Rythme de départ', 'Pourquoi']}
          rows={[
            ['Lente (une balade)', 'Noires ou blanches douces', 'Peu de coups : l’accord résonne et laisse la voix respirer'],
            ['Moyenne', 'Croches avec un coup manquant', 'Assez de mouvement, sans que la main s’emballe'],
            ['Rapide', 'Croches régulières', 'La main droite bat en continu : tu t’y accroches'],
          ]}
        />
        <p>Du plus calme au plus énergique, avec le même tempo :</p>
        <RhythmPlayer
          pattern={R.quarters}
          bpm={72}
          ariaLabel="Quatre coups descendants par mesure, sur deux mesures"
          caption="Noires : un coup par temps. Le plus simple, et très efficace pour une chanson lente."
        />
        <RhythmPlayer
          pattern={SONG_RHYTHMS.verse}
          bpm={72}
          ariaLabel="Un rythme de couplet : trois coups descendants et un petit aller-retour"
          caption="Un rythme de couplet : peu de coups, une petite note de mouvement au temps 3."
        />
        <RhythmPlayer
          pattern={R.folk}
          bpm={72}
          ariaLabel="Le rythme folk à croches, avec accent sur le temps 1"
          caption="Le rythme folk : le plus utilisé pour un refrain qui avance."
        />
        <h3>La dynamique : la même chanson, plus ou moins forte</h3>
        <p>
          La <b>dynamique</b>, c’est le volume. Règle simple : <b>couplets plus doux, refrain plus fort</b>. Rien ne change dans les accords
          ; tu joues juste plus près des cordes graves, plus ample, et avec un geste plus large au refrain.
        </p>
        <RhythmPlayer
          pattern={SONG_RHYTHMS.chorus}
          bpm={72}
          ariaLabel="Un rythme de refrain : croches continues, accent sur les temps 1 et 3"
          caption="Un refrain plein : croches continues. L’accent est sur les temps 1 et 3 (mesure 4/4)."
        />
        <ul>
          <li>
            <b>Doux</b> : gratte avec moins d’amplitude, ne touche que les cordes graves ou le haut de l’accord, ou pose le bord de la main
            droite près du chevalet.
          </li>
          <li>
            <b>Fort</b> : geste plus ample, toutes les cordes, bras plus libre.
          </li>
        </ul>
        <Callout title="Astuce">
          <p>
            Une chanson avec la même force du début à la fin paraît plate. Une petite différence entre couplet et refrain suffit déjà. Tout
            le détail des rythmes est dans le cours <Next to="rhythm">Rythme</Next>.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Choisir un rythme de grattage pour accompagner',
              query: 'quel rythme de grattage choisir pour accompagner une chanson guitare',
            },
            { label: 'Jouer plus doux, jouer plus fort : la dynamique', query: 'dynamique guitare folk couplet doux refrain fort' },
          ]}
        />
        <GoTo to="rhythm" />
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changer d’accord à temps',
    goal: 'Ne pas casser le rythme au moment du changement.',
    body: (
      <>
        <p>
          Le plus gros défi de l’accompagnement n’est pas de connaître les accords : c’est de les <b>enchaîner sans arrêter le rythme</b>.
          Quatre règles font l’essentiel.
        </p>
        <Figure caption="Le changement a lieu pendant le dernier temps ; le nouvel accord tombe sur le premier temps de la mesure suivante.">
          <ChangeTimeline />
        </Figure>
        <ol>
          <li>
            <b>Prévoir.</b> Regarde l’accord suivant <i>avant</i> la fin de la mesure, pas quand il est déjà là.
          </li>
          <li>
            <b>Bouger pendant le dernier temps.</b> Tes doigts ont tout le temps 4 pour se déplacer : lâche l’ancien accord, vise le
            nouveau.
          </li>
          <li>
            <b>Continuer à gratter.</b> Même si le doigté n’est pas prêt, la main droite ne s’arrête <b>jamais</b>. Un accord un peu faux
            qui tombe en rythme sonne mieux qu’un accord parfait en retard.
          </li>
          <li>
            <b>Un accord de secours.</b> Si tu n’y arrives pas, joue une version plus simple en attendant : seulement les trois cordes
            aiguës, ou une version sans barré.
          </li>
        </ol>
        <p>
          Exemple : le Fa barré (<b>F</b>) bloque beaucoup de débutants. En attendant, joue-le seulement sur les <b>quatre cordes aiguës</b>
          , avec l’index en travers des deux plus fines.
        </p>
        <Figures>
          <ChordFigure id="F" title="F (barré complet)" caption="la version complète, à viser plus tard" />
        </Figures>
        <Callout title="Pour s’entraîner">
          <p>
            Prends deux accords (Sol et Do) et joue 4 mesures de chaque <b>sans t’arrêter</b>, très lentement. Quand c’est fluide, passe à 2
            mesures, puis à 1. Le module <a href="#/technique">Technique</a> propose des changements d’accords guidés avec un défi d’une
            minute.
          </p>
        </Callout>
        <p>
          Pour la méthode générale, voir <Next to="first">Premiers accords</Next> et <Next to="practice">S’entraîner</Next>.
        </p>
        <VideoLinks
          items={[
            { label: 'Changer d’accord sans s’arrêter', query: 'changer d’accord guitare sans s’arrêter débutant exercice' },
            { label: 'Accords de secours simplifiés pour débutant', query: 'accords simplifiés guitare débutant version facile barré' },
          ]}
        />
        <GoTo to="technique" />
      </>
    ),
  },
  {
    id: 'sing',
    title: 'Chanter en jouant',
    goal: 'Coordonner la voix et la guitare, et trouver une tonalité confortable.',
    body: (
      <>
        <p>
          Chanter en jouant paraît naturel, mais c’est le moment où les débutants s’effondrent : chaque tâche demande de l’attention, et il
          faut les faire en même temps. La solution est de <b>construire en étapes</b>, comme un échafaudage.
        </p>
        <ol>
          <li>
            <b>La voix seule.</b> Chante la mélodie en battant la pulsation du pied. Si tu ne sais pas la chanter sans guitare, tu ne la
            chanteras pas avec.
          </li>
          <li>
            <b>La main droite seule, en automatique.</b> Joue la grille et son rythme jusqu’à ce que ta main n’ait plus besoin de toi : tu
            peux parler en jouant.
          </li>
          <li>
            <b>Ensemble.</b> Commence très lentement, une seule phrase. Puis allonge.
          </li>
        </ol>
        <Callout title="Le piège classique">
          <p>
            La voix suit sa propre logique rythmique : elle ne chante pas « un coup par grattage ». Parfois elle tombe entre deux coups,
            parfois elle se tait pendant que la main gratte. Ne cherche pas à les synchroniser coup par coup : garde la pulsation (le pied)
            comme <b>repère commun</b> aux deux.
          </p>
        </Callout>
        <h3>Trouver sa tonalité</h3>
        <p>
          Une chanson peut être jouée plus haut ou plus bas sans rien perdre : c’est la <b>tonalité</b>. Si ta voix force dans les aigus ou
          s’éteint dans les graves, change de tonalité. Deux solutions :
        </p>
        <ul>
          <li>
            <b>Transposer</b> tous les accords (plus long, mais tu peux jouer en Sol, Do, Ré : ce sont les accords les plus faciles).
          </li>
          <li>
            <b>Mettre un capodastre</b> : tu gardes les mêmes formes d’accords mais tout sonne plus haut. Avec les formes de Sol, un capo en
            case 2 te fait chanter en La ; case 3, en Si♭.
          </li>
        </ul>
        <p>
          Le cours <Next to="harmony">Tonalités, degrés et capo</Next> détaille la méthode, et{' '}
          <a href="#/accords">l’explorateur d’accords</a> calcule les accords et le capo à ta place.
        </p>
        <VideoLinks
          items={[
            { label: 'Chanter et jouer de la guitare en même temps', query: 'chanter et jouer de la guitare en même temps débutant' },
            { label: 'Choisir sa tonalité avec un capodastre', query: 'capodastre choisir la tonalité pour sa voix guitare' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'learn',
    title: 'Apprendre un morceau pas à pas',
    goal: 'Suivre une méthode claire et trouver des accords à l’oreille.',
    body: (
      <>
        <p>
          Apprendre un morceau, ce n’est pas le jouer en boucle en espérant que ça rentre. Voici une méthode qui marche à tous les coups.
        </p>
        <ol>
          <li>
            <b>Écoute-le</b> plusieurs fois, sans jouer. Chante-le dans ta tête.
          </li>
          <li>
            <b>Repère la tonalité</b> et les accords, dans une grille trouvée ou notée de ta main.
          </li>
          <li>
            <b>Note le plan</b> : intro, couplet, refrain, etc.
          </li>
          <li>
            <b>Apprends section par section</b>, pas du début à la fin d’un trait.
          </li>
          <li>
            <b>Travaille en boucle</b> les passages difficiles : 2 ou 4 mesures, en boucle.
          </li>
          <li>
            <b>Ralentis</b> : un tempo où tu ne te trompes pas, puis tu accélères par paliers.
          </li>
          <li>
            <b>Enregistre-toi</b> avec ton téléphone : c’est le meilleur miroir, il montre ce que tu n’entends pas en jouant.
          </li>
        </ol>
        <Callout title="Ta checklist avant de dire « je la sais »">
          <ul>
            <li>Je connais le plan de la chanson par cœur.</li>
            <li>Je joue chaque section sans regarder la grille.</li>
            <li>Je change d’accord sans m’arrêter à chaque mesure.</li>
            <li>Je finis la chanson d’un bout à l’autre sans m’interrompre.</li>
            <li>Je peux la chanter en même temps, au moins un couplet.</li>
          </ul>
        </Callout>
        <h3>Trouver les accords à l’oreille</h3>
        <p>Tu n’as pas toujours la grille. Dans la plupart des chansons simples, trois indices suffisent :</p>
        <ul>
          <li>
            <b>Le dernier accord</b> de la chanson est presque toujours <b>l’accord de la tonalité</b> (le « chez soi »). Le premier aussi,
            souvent.
          </li>
          <li>
            <b>La note de basse</b> : chante la note la plus grave de chaque changement, puis trouve-la sur la corde grave. C’est la
            fondamentale de l’accord, dans la majorité des cas.
          </li>
          <li>
            <b>Majeur ou mineur ?</b> Un accord majeur sonne ouvert, lumineux ; un mineur sonne plus sombre. Essaie les deux.
          </li>
        </ul>
        <p>
          Dans une tonalité, tu n’as que quelques accords possibles (voir <Next to="harmony">Harmonie</Next>) : cela réduit énormément la
          recherche. Pour entraîner ton oreille, le module <a href="#/oreille">Oreille</a> t’aide à reconnaître intervalles et qualités
          d’accords.
        </p>
        <VideoLinks
          items={[
            { label: 'Apprendre une chanson à la guitare efficacement', query: 'apprendre une chanson à la guitare méthode efficace' },
            {
              label: 'Trouver les accords d’une chanson à l’oreille',
              query: 'trouver les accords d’une chanson à l’oreille guitare débutant',
            },
            { label: 'Ralentir un morceau pour l’apprendre', query: 'ralentir un morceau pour l’apprendre à la guitare' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'perform',
    title: 'Jouer pour les autres',
    goal: 'Se préparer à jouer devant du monde, et tenir jusqu’au bout.',
    body: (
      <>
        <p>
          Jouer pour les autres, c’est autre chose que jouer seul. Même une chanson parfaitement sue peut dérailler devant du monde, et
          c’est normal : le trac, c’est la preuve que ça compte pour toi.
        </p>
        <h3>Le trac</h3>
        <ul>
          <li>Joue d’abord pour une personne, puis deux, avant un groupe.</li>
          <li>Respire lentement avant de commencer, et compte 4 temps dans ta tête.</li>
          <li>
            Choisis un tempo <b>plus lent</b> que d’habitude. La nervosité accélère.
          </li>
          <li>
            Choisis une chanson que tu <b>maîtrises à 120 %</b> : les doigts tremblent un peu.
          </li>
        </ul>
        <h3>La règle d’or : finir la chanson</h3>
        <Callout title="Quoi qu’il arrive, tu continues">
          <p>
            Tu te trompes d’accord ? Tu <b>continues</b>. Tu oublies une parole ? Tu <b>fredonnes</b> ou tu grattes seulement. Personne n’a
            entendu l’erreur ; les gens ne se souviendront que du fait que tu t’es arrêté. Retrouve l’accord au prochain 1 et la chanson
            reprend.
          </p>
        </Callout>
        <h3>Un petit répertoire de trois chansons</h3>
        <p>
          Pas besoin de cent chansons. Trois, bien rodées, suffisent pour une soirée : une <b>lente</b>, une <b>moyenne</b>, une
          <b> plus rythmée</b>. Voici des gabarits à remplir avec tes propres chansons :
        </p>
        <SymbolTable
          head={['Type', 'Accords possibles', 'Rythme conseillé']}
          rows={REPERTOIRE_TEMPLATES.map((t) => [t.name, t.chords.map((c) => COURSE_CHORDS[c].id).join(' · '), t.rhythm] as const)}
        />
        <h3>Jouer avec un autre guitariste ou un chanteur</h3>
        <ul>
          <li>
            <b>Mets-vous d’accord sur le plan, le tempo et la tonalité</b> avant de commencer. Dis « un, deux, trois, quatre » à voix haute
            pour partir ensemble.
          </li>
          <li>
            <b>Avec un chanteur</b> : joue plus doucement et laisse-lui la place. Sois prêt à monter ou descendre d’un ton (capo).
          </li>
          <li>
            <b>À deux guitares</b> : l’un tient l’accompagnement, l’autre joue un motif ou des arpèges, ou bien gratte avec un rythme
            différent. Évitez de jouer exactement la même chose.
          </li>
          <li>Regardez-vous : un signe de tête suffit pour annoncer la fin.</li>
        </ul>
        <p>
          Pour t’exercer à garder la pulsation, le métronome de <a href="#/">l’accueil</a> t’accompagne. Pour la routine de travail,
          retrouve <Next to="practice">S’entraîner</Next> ; pour les premiers accords, <Next to="first">Premiers accords</Next>.
        </p>
        <VideoLinks
          items={[
            { label: 'Gérer le trac quand on joue de la guitare devant les autres', query: 'gérer le trac jouer guitare devant des gens' },
            {
              label: 'Jouer de la guitare au feu de camp : conseils',
              query: 'jouer de la guitare au feu de camp conseils chansons faciles',
            },
            { label: 'Accompagner un chanteur à la guitare', query: 'accompagner un chanteur à la guitare conseils' },
          ]}
        />
        <GoTo to={['songs', 'home']} />
      </>
    ),
  },
];

export const SONG_COURSE: CourseDef = {
  id: 'song',
  group: 'play',
  title: 'Accompagner une chanson',
  blurb: 'Lire une grille, choisir un rythme, chanter en jouant, apprendre un morceau.',
  lessons: LESSONS,
};
