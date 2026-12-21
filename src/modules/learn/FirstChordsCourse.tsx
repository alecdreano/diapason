import type { CourseDef, Lesson } from './Course';
import { Callout, ChordFigure, Figure, Figures, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { R } from '@/data/courseRhythm';
import { progressionById } from '@/data/courseFirstChords';
import { ChangeTimingFigure, FirstChordFigure, ProgressionPlayer } from './figures/first';

const LESSONS: Lesson[] = [
  {
    id: 'before',
    title: 'Avant de commencer',
    goal: 'Placer ses deux mains, accorder sa guitare et savoir lire un diagramme.',
    body: (
      <>
        <p>
          Cinq minutes de préparation évitent bien des frustrations. Un accord qui sonne mal vient souvent d’un détail de placement ou d’une
          guitare désaccordée, pas de ton « manque de talent ».
        </p>
        <h3>La main gauche (celle qui appuie)</h3>
        <ul>
          <li>
            <b>Le bout des doigts</b>, pas la pulpe à plat : les doigts sont arrondis, comme si tu tenais une petite balle.
          </li>
          <li>
            <b>Juste derrière la frette</b> (côté sillet), pas au milieu de la case et jamais sur la frette elle-même : le son est plus net
            et il faut moins de force.
          </li>
          <li>
            <b>Le pouce derrière le manche</b>, à peu près en face de l’index ou du majeur, sans qu’il dépasse au-dessus. Il sert d’appui,
            pas de pince.
          </li>
          <li>
            <b>Ongles courts</b> à la main gauche, sinon tu ne peux pas arrondir le doigt.
          </li>
        </ul>
        <h3>La main droite (celle qui gratte)</h3>
        <ul>
          <li>
            Le geste part du <b>poignet</b>, souple, comme pour secouer une goutte d’eau, pas de tout le bras.
          </li>
          <li>
            Pour l’instant, gratte <b>doucement et lentement</b>, avec le pouce ou un médiator tenu sans crispation.
          </li>
          <li>
            Pour le choix du médiator, voir <a href="#/bases/picks">le cours sur le médiator</a>.
          </li>
        </ul>
        <Callout title="Toujours accorder d’abord">
          <p>
            Un accord parfaitement posé sur une guitare désaccordée sonnera faux, et tu croiras t’être trompé. Accorde-toi à chaque séance :{' '}
            <a href="#/bases/tuning">le cours « Accorder sa guitare »</a> explique comment, et l’accordeur de l’application est dans{' '}
            <a href="#/">l’accueil</a>.
          </p>
        </Callout>
        <h3>Lire un diagramme en 30 secondes</h3>
        <p>
          Le diagramme est le manche vu de face : la corde grave à gauche, la plus aiguë à droite. Un point = un doigt à poser, ○ = corde à
          vide, ✕ = corde à ne pas jouer, et le chiffre dans le point dit quel doigt (1 index, 2 majeur, 3 annulaire, 4 auriculaire). Le
          détail est dans <a href="#/bases/chords">le cours « Lire les accords »</a>.
        </p>
        <Figures>
          <ChordFigure id="Em" caption="Deux points, six cordes jouées" />
        </Figures>
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'minors',
    title: 'Mi mineur et La mineur',
    goal: 'Poser tes deux premiers accords et vérifier que chaque corde sonne.',
    body: (
      <>
        <p>
          Mi mineur (<b>Em</b>) et La mineur (<b>Am</b>) sont les accords les plus faciles : deux ou trois doigts, tous dans les deux
          premières cases. On commence par eux.
        </p>
        <Figures>
          <ChordFigure id="Em" caption="Majeur sur la corde 5, annulaire sur la corde 4, toutes les cordes jouées" />
          <ChordFigure id="Am" caption="Index, majeur, annulaire ; la corde grave n’est pas jouée (✕)" />
        </Figures>
        <p>
          Les doigts proposés sont une habitude courante, pas une loi : pour Mi mineur, beaucoup de gens utilisent index et majeur, ce qui
          marche très bien aussi. Garde ceux qui te sont confortables, mais reste <b>toujours les mêmes</b> pour que ta main apprenne.
        </p>
        <Callout title="Le test « corde par corde »">
          <ol>
            <li>Pose l’accord, doigts bien arrondis et près des frettes.</li>
            <li>
              Joue <b>une seule corde à la fois</b>, lentement, de la grave à l’aiguë, en écoutant chaque note.
            </li>
            <li>
              Si une corde est sourde ou grésille, ne gratte pas plus fort : <b>corrige</b> (est-ce qu’un doigt la touche ? est-il assez
              près de la frette ?).
            </li>
            <li>Quand toutes les cordes sonnent, gratte l’accord d’un coup, doucement.</li>
          </ol>
        </Callout>
        <p>
          Pour Am, <b>ne joue pas la corde de Mi grave</b> : tu peux commencer ton coup de main droite à la corde suivante (La), ou
          l’effleurer sans appuyer. Pour Em, au contraire, les six cordes sonnent.
        </p>
        <p>
          Tu peux comparer ta pose à celle du module <a href="#/accords">Accords</a> : clique sur chaque corde pour entendre la note
          attendue.
        </p>
      </>
    ),
  },
  {
    id: 'three',
    title: 'Les trois accords « magiques »',
    goal: 'Connaître Mi, La et Ré majeurs et comprendre pourquoi trois accords suffisent à faire de la musique.',
    body: (
      <>
        <p>
          Voici <b>La majeur</b> (A), <b>Ré majeur</b> (D) et <b>Mi majeur</b> (E). Ensemble, ils jouent dans la tonalité de{' '}
          <b>La majeur</b>.
        </p>
        <Figures>
          <FirstChordFigure id="A" caption="Trois doigts côte à côte, case 2" />
          <FirstChordFigure id="D" caption="Seulement les 4 cordes aiguës" />
          <FirstChordFigure id="E" caption="Comme Mi mineur, plus l’index" />
        </Figures>
        <Callout title="Mi majeur est un Mi mineur avec un doigt de plus">
          <p>
            Pose Em, puis ajoute l’<b>index</b> sur la corde 3, case 1. Cette note (Sol♯ au lieu de Sol) transforme l’accord triste en
            accord joyeux : c’est la tierce, la note qui décide si un accord est majeur ou mineur.
          </p>
        </Callout>
        <h3>Pourquoi trois accords suffisent</h3>
        <p>
          Dans une tonalité, trois accords ont un rôle particulier : celui de <b>« maison »</b> (le premier, noté I), celui qui s’en éloigne
          un peu (le IV), et celui qui <b>tire fort vers la maison</b> (le V). En La majeur : La (I), Ré (IV), Mi (V). En Sol majeur : Sol,
          Do, Ré.
        </p>
        <p>
          Ces trois accords contiennent, à eux seuls, les sept notes de la gamme : ils « couvrent » toute la tonalité. C’est pourquoi un
          très grand nombre de chansons folk, blues, rock ou pop tiennent avec I, IV et V, et pourquoi tu peux déjà accompagner beaucoup de
          choses avec très peu d’accords. Pour la théorie, voir <a href="#/bases/harmony">Tonalités, degrés et capo</a>.
        </p>
        <ProgressionPlayer prog={progressionById('a-d-e')} />
        <Callout title="Si Mi majeur te résiste">
          <p>
            Reste sur A et D, qui sont plus simples, et reviens à E dans quelques jours. Tu peux aussi remplacer provisoirement D par Am ou
            Em dans les exercices, le temps de faire connaissance avec les formes.
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  {
    id: 'cgd',
    title: 'Do, Sol, Ré et la famille des cinq',
    goal: 'Ajouter C, G et D pour posséder les cinq accords ouverts les plus utiles.',
    body: (
      <>
        <p>
          Voici les trois accords de <b>Sol majeur</b> : Sol (G), Do (C), Ré (D). Avec Em et Am, ils forment ce qu’on peut appeler la{' '}
          <b>famille des cinq</b> : Em, Am, C, G, D.
        </p>
        <Figures>
          <ChordFigure id="C" caption="Trois doigts en escalier, cordes 5 à 2" />
          <ChordFigure id="G" caption="Gros accord, six cordes, doigts bien écartés" />
          <ChordFigure id="D" caption="Triangle sur les cordes aiguës" />
        </Figures>
        <p>
          Cinq accords, une seule tonalité : tous appartiennent à Sol majeur. Ils vont donc <b>naturellement ensemble</b> et se mélangent
          dans n’importe quel ordre sans faux pas.
        </p>
        <SymbolTable
          head={['Accord', 'Doigts', 'Cordes à jouer']}
          rows={[
            ['Em', 'majeur, annulaire', 'les 6'],
            ['Am', 'index, majeur, annulaire', 'les 5 aiguës (pas la 6)'],
            ['C', 'index, majeur, annulaire', 'les 5 aiguës (pas la 6)'],
            ['G', 'majeur, index, annulaire', 'les 6'],
            ['D', 'index, annulaire, majeur', 'les 4 aiguës (pas la 6 ni la 5)'],
          ]}
        />
        <Callout title="Comment les apprendre sans s’épuiser">
          <ul>
            <li>Un nouvel accord à la fois : pose-le, joue corde par corde (leçon 2), lâche, recommence. Dix fois.</li>
            <li>
              Des séances <b>courtes et régulières</b> (10 à 15 minutes par jour) valent mieux qu’une longue séance le dimanche.
            </li>
            <li>
              Pour chaque accord, retrouve-le dans la <a href="#/accords">galerie du module Accords</a>, avec les autres positions.
            </li>
          </ul>
        </Callout>
        <p>
          Si le Do est dur à cause de l’écartement, c’est normal : il demande de la souplesse que tu auras avec la pratique. Voir aussi{' '}
          <a href="#/bases/practice">comment s’entraîner efficacement</a>.
        </p>
        <GoTo to="chords" />
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changer d’accord sans s’arrêter',
    goal: 'Enchaîner deux accords sans casser le rythme, grâce à l’anticipation et aux doigts-guides.',
    body: (
      <>
        <p>
          Poser un accord, c’est la moitié du travail. <b>Changer d’accord à temps</b> est ce qui fait sonner de la musique. Le secret : le
          rythme passe avant tout. Mieux vaut un accord un peu imparfait au bon moment qu’un accord parfait en retard.
        </p>
        <h3>L’exercice « un accord par mesure »</h3>
        <ol>
          <li>Choisis deux accords (par exemple Em et Am).</li>
          <li>
            Bats une pulsation lente, 50 à 60 BPM, avec le métronome de l’application (<a href="#/">accueil</a>).
          </li>
          <li>
            Joue <b>quatre coups vers le bas sur Em</b> en comptant « 1, 2, 3, 4 », puis <b>quatre sur Am</b>, et recommence, sans jamais
            t’arrêter.
          </li>
          <li>Quand ça tient, accélère de 5 BPM. Si tu rates, ralentis : c’est la vitesse qui est en cause, pas toi.</li>
        </ol>
        <h3>Anticiper : changer pendant le dernier temps</h3>
        <p>
          N’attends pas le temps 1 pour quitter l’ancien accord. Dès le <b>temps 4</b>, tes doigts partent vers le suivant, pour arriver
          exactement au temps 1. Au début, tu peux même sacrifier le dernier coup (jouer trois coups et laisser un silence) : c’est un très
          bon moyen d’apprendre.
        </p>
        <Figure caption="Le changement se prépare pendant le 4ᵉ temps pour que l’arrivée tombe pile au 1.">
          <ChangeTimingFigure />
        </Figure>
        <h3>Les doigts-guides : ceux qui ne bougent pas</h3>
        <p>
          Entre deux accords, cherche les doigts qui <b>restent en place</b> ou qui se déplacent d’une seule corde.
        </p>
        <Figures>
          <ChordFigure id="Am" caption="Index et majeur…" />
          <ChordFigure id="C" caption="…ne bougent pas : seul l’annulaire change" />
        </Figures>
        <ul>
          <li>
            <b>Am → C</b> : l’index (corde 2, case 1) et le majeur (corde 4, case 2) restent exactement où ils sont. Seul l’annulaire passe
            de la corde 3 à la corde 5.
          </li>
          <li>
            <b>Em → Am</b> : tes deux doigts glissent chacun d’une corde vers les aiguës, comme une petite forme que tu déplaces, puis
            l’index se pose.
          </li>
        </ul>
        <h3>Poser les doigts ensemble</h3>
        <p>
          Au lieu de poser un doigt, puis un deuxième, puis un troisième, <b>pose-les tous en même temps</b> en bloc. Pour cela, avant de
          changer, <b>visualise la forme</b> de l’accord suivant, lève tous les doigts d’un coup, et pose-les ensemble. Au début, tu
          arriveras « en désordre » : continue lentement, c’est la répétition qui crée le réflexe.
        </p>
        <Callout title="Pour t’entraîner pas à pas">
          <p>
            Le module <a href="#/technique">Technique</a> propose des <b>changements d’accords guidés</b> avec un défi d’une minute pour
            compter tes changements : parfait pour mesurer ta progression d’une semaine sur l’autre.
          </p>
        </Callout>
        <GoTo to="technique" />
      </>
    ),
  },
  {
    id: 'progressions',
    title: 'Enchaînements prêts à jouer',
    goal: 'Jouer de vraies grilles d’accords avec un grattage simple.',
    body: (
      <>
        <p>
          Les grilles ci-dessous sont des <b>progressions classiques</b> : des séquences d’accords qu’on retrouve, sous des formes voisines,
          dans énormément de chansons. Ce ne sont pas des morceaux, juste des briques d’accompagnement. Chaque accord dure une mesure.
        </p>
        <h3>D’abord le grattage le plus simple</h3>
        <RhythmPlayer
          pattern={R.accentOne}
          bpm={70}
          ariaLabel="Quatre coups vers le bas par mesure, accent sur le premier"
          caption="Quatre coups vers le bas, le premier un peu plus fort. (Ici le son est celui de Sol ; ce qui compte, c’est le rythme.)"
        />
        <p>
          Quand tu es à l’aise, passe au motif suivant : bas, bas-haut, bas, bas-haut (pour aller plus loin, voir{' '}
          <a href="#/bases/rhythm">le cours Rythme</a>).
        </p>
        <RhythmPlayer
          pattern={R.mixed}
          bpm={70}
          ariaLabel="Bas, bas-haut, bas, bas-haut"
          caption="Les coups vers le haut sont plus légers."
        />
        <h3>Les grilles</h3>
        <p>Commence par la plus courte et passe à la suivante quand tu peux la jouer deux fois sans te tromper.</p>
        <ProgressionPlayer prog={progressionById('em-am')} />
        <ProgressionPlayer prog={progressionById('g-c')} />
        <ProgressionPlayer prog={progressionById('g-c-d')} />
        <ProgressionPlayer prog={progressionById('g-d-em-c')} />
        <ProgressionPlayer prog={progressionById('em-c-g-d')} />
        <Callout title="Un truc qui aide">
          <p>
            Chante ou fredonne par-dessus : une mélodie que tu connais t’aide à sentir quand l’accord doit changer. Si tu veux accompagner
            une vraie chanson, le cours <a href="#/bases/song">Accompagner une chanson</a> montre comment s’y prendre.
          </p>
        </Callout>
        <p>
          Dans le module <a href="#/accords">Accords</a>, tu peux aussi essayer les grilles dans d’autres tonalités.
        </p>
        <GoTo to="songs" />
      </>
    ),
  },
  {
    id: 'trouble',
    title: 'Quand ça fait mal ou que ça sonne mal',
    goal: 'Reconnaître les problèmes courants de débutant et savoir les corriger.',
    body: (
      <>
        <p>
          Au début, <b>presque tout le monde</b> a des accords qui bourdonnent, des cordes sourdes et le bout des doigts douloureux. C’est
          normal, ça se corrige. Voici les cas les plus fréquents.
        </p>
        <SymbolTable
          head={['Ce que tu constates', 'Cause probable', 'Que faire']}
          rows={[
            [
              'Bourdonnement (« zzz »)',
              'Le doigt est trop loin de la frette, ou sur la frette, ou pas assez appuyé',
              'Rapproche le doigt juste derrière la frette, appuie un peu plus avec le bout du doigt',
            ],
            [
              'Corde sourde (pas de note)',
              'Un doigt voisin touche la corde, ou le doigt est à plat',
              'Arrondis le doigt, ajuste l’angle du poignet si besoin ; joue corde par corde pour trouver la coupable',
            ],
            [
              'Une corde à vide est étouffée',
              'Un doigt effleure la corde à vide voisine',
              'Même correction : doigt plus arrondi, appuie avec le bout',
            ],
            [
              'Son faux malgré le bon doigté',
              'La guitare est désaccordée, ou tu appuies trop et tires la corde',
              'Réaccorde ; relâche un peu la pression',
            ],
            [
              'Doigts qui se crispent, poignet qui tire',
              'Pression excessive ou mauvaise posture',
              'Relâche, secoue la main, vérifie ta posture assise',
            ],
          ]}
        />
        <h3>Trop de pression</h3>
        <p>
          Il suffit d’appuyer <b>juste assez</b> pour que la corde touche la frette sans grésiller. Si tes jointures blanchissent, tu
          appuies trop. Test : relâche progressivement la pression tout en grattant ; juste avant que ça bourdonne, c’est la bonne force.
        </p>
        <h3>Le bout des doigts qui fait mal</h3>
        <ul>
          <li>
            C’est <b>normal</b> les premières semaines : la peau s’épaissit petit à petit (en général en deux à quatre semaines de pratique
            régulière).
          </li>
          <li>
            Joue par <b>séances courtes</b> (10 à 15 minutes), plusieurs fois par jour si possible, plutôt qu’une longue séance.
          </li>
          <li>N’essaie pas d’accélérer le durcissement avec des produits ou en te faisant mal volontairement.</li>
          <li>
            Une guitare avec les cordes très hautes ou très tendues fait plus mal : si c’est trop dur, un réglage ou un jeu de cordes plus
            souple peut aider (voir <a href="#/bases/strings">les cordes</a> et <a href="#/bases/care">l’entretien</a>).
          </li>
        </ul>
        <Callout title="Quand s’arrêter">
          <p>
            Une courbature ou une brûlure légère dans les doigts, c’est normal. Une <b>douleur vive</b>, dans une articulation, le poignet
            ou l’avant-bras, qui persiste après la séance : arrête, repose-toi, revois ta posture (
            <a href="#/bases/posture">tenir sa guitare</a>) et, si ça dure, demande l’avis d’un professionnel de santé.
          </p>
        </Callout>
        <p>
          Les <b>ongles</b> : courts à la main gauche (sinon ils glissent et empêchent d’appuyer avec le bout du doigt). À la main droite,
          ils peuvent rester un peu plus longs si tu grattes avec les doigts, mais ce n’est pas nécessaire pour commencer.
        </p>
      </>
    ),
  },
  {
    id: 'barre',
    title: 'Le premier barré : Fa majeur',
    goal: 'Savoir quand s’attaquer au barré et suivre un plan de progression sur quatre semaines.',
    body: (
      <>
        <p>
          Le <b>barré</b>, c’est l’index posé à plat sur plusieurs cordes à la fois. C’est un cap important, mais ce n’est pas par là qu’on
          commence : il demande de la force et de la précision qui viennent avec le temps.
        </p>
        <h3>Quand s’y mettre ?</h3>
        <p>
          Tu peux t’y mettre quand tes cinq accords de base (Em, Am, C, G, D) s’enchaînent <b>sans trop de pauses</b> et que ton bout des
          doigts ne te fait plus mal. En général, après quelques semaines à quelques mois de pratique régulière, selon la personne. Inutile
          de brûler les étapes : en les maîtrisant mieux avant, le barré viendra plus vite.
        </p>
        <h3>Trois étapes, de la plus facile à la plus difficile</h3>
        <Figures>
          <FirstChordFigure id="Fmaj7" caption="Étape 1 : Fa maj7, sans barré du tout" />
          <FirstChordFigure id="Fmini" caption="Étape 2 : mini-barré sur les deux cordes aiguës" />
          <ChordFigure id="F" caption="Étape 3 : Fa majeur, barré complet" />
        </Figures>
        <ol>
          <li>
            <b>Fa maj7</b> : un accord doux, sans barré, qui te donne déjà la forme du Fa. Il ne remplace pas Fa majeur (il sonne
            différemment), mais il t’en rapproche.
          </li>
          <li>
            <b>Fa mini-barré</b> : l’index couche seulement les deux cordes aiguës en case 1, les autres doigts sont comme pour Fa maj7. Tu
            joues les quatre cordes aiguës : c’est un vrai Fa majeur.
          </li>
          <li>
            <b>Fa majeur</b> : le barré complet sur six cordes, avec le grand barré qui revient dans toutes les positions du manche.
          </li>
        </ol>
        <Callout title="Comment poser l’index">
          <ul>
            <li>
              Utilise le <b>côté</b> de l’index (l’arête osseuse), pas la face plate : c’est plus ferme et moins douloureux.
            </li>
            <li>
              Le pouce est derrière le manche, plutôt vers le milieu ; la force vient d’une légère traction du bras, pas d’un écrasement.
            </li>
            <li>
              Les autres doigts doivent arriver <b>près de la frette</b> aussi, sinon ils font bourdonner les cordes.
            </li>
            <li>Joue corde par corde (leçon 2) pour trouver celle qui ne sonne pas, puis ajuste.</li>
          </ul>
        </Callout>
        <h3>Un plan sur quatre semaines</h3>
        <SymbolTable
          head={['Semaine', 'Objectif', 'Ce que tu fais']}
          rows={[
            ['1', 'Fa maj7', 'Pose Fa maj7, joue corde par corde, puis alterne avec Am ou Em, un accord par mesure à 50 BPM.'],
            [
              '2',
              'Fa mini-barré',
              'Le même exercice avec le mini-barré ; vise quatre cordes qui sonnent clair, 5 à 10 minutes par séance.',
            ],
            [
              '3',
              'Fa majeur complet',
              'Pose-le, tiens quelques secondes, relâche, recommence. Ne cherche pas la perfection, cherche le progrès.',
            ],
            ['4', 'L’enchaîner', 'Alterne Fa avec C ou G (Fa → Do est un bon changement) à tempo lent.'],
          ]}
        />
        <p>
          Si à la fin des quatre semaines ce n’est pas encore net, c’est normal : le barré demande souvent plusieurs mois. Continue un peu
          chaque jour et ne te décourage pas. Retrouve le barré et ses formes mobiles dans le module <a href="#/accords">Accords</a>, et
          entraîne-toi aux changements avec le module <a href="#/technique">Technique</a>.
        </p>
        <VideoLinks
          items={[
            { label: 'Fa majeur débutant, mini-barré', query: 'accord de fa majeur débutant guitare mini barré' },
            { label: 'Réussir son premier barré', query: 'premier barré guitare débutant exercice' },
          ]}
        />
        <GoTo to="chords" />
      </>
    ),
  },
];

export const FIRST_CHORDS_COURSE: CourseDef = {
  id: 'first',
  group: 'play',
  title: 'Tes premiers accords',
  blurb: 'Quels accords apprendre d’abord, comment les poser, les enchaîner et aborder le premier barré.',
  lessons: LESSONS,
};
