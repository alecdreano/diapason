import type { CourseDef, Lesson } from './Course';
import { CHORD_EN } from './ChordCourse.en';
import { Callout, ChordFigure, Figures, SymbolTable, GoTo } from './blocks';

const LESSONS: Lesson[] = [
  {
    id: 'diagram',
    title: 'Le diagramme d’accord',
    goal: 'Savoir ce que représente un diagramme et le lire de gauche à droite.',
    body: (
      <>
        <p>
          Un diagramme d’accord, c’est le <b>manche vu de face</b>, tenu à la verticale, comme si tu le posais devant toi, tête en haut.
        </p>
        <ul>
          <li>
            Les <b>6 lignes verticales</b> sont les cordes : la plus <b>grave</b> (Mi, la plus épaisse) à gauche, la plus <b>aiguë</b> (Mi)
            à droite.
          </li>
          <li>
            Les <b>lignes horizontales</b> sont les frettes, la première en haut. Le trait épais tout en haut, c’est le sillet.
          </li>
          <li>
            Un <b>point</b> te dit où poser un doigt : sur quelle corde, dans quelle case.
          </li>
        </ul>
        <Figures>
          <ChordFigure id="G" caption="Six cordes, trois doigts" />
          <ChordFigure id="Em" caption="Deux doigts seulement" />
        </Figures>
        <Callout title="Essaie">
          <p>Clique sur une corde du diagramme pour entendre sa note, ou sur « Écouter » pour entendre l’accord gratté.</p>
        </Callout>
      </>
    ),
  },
  {
    id: 'symbols',
    title: 'Ouvert, étouffé, appuyé',
    goal: 'Comprendre les trois choses qu’on peut trouver au-dessus et dans les cases.',
    body: (
      <>
        <p>
          Pour chaque corde, le diagramme répond à une question : <i>qu’est-ce que je fais de cette corde ?</i>
        </p>
        <SymbolTable
          head={['Symbole', 'Où', 'Ce que tu fais']}
          rows={[
            ['○', 'au-dessus de la corde', 'Corde à vide : tu la grattes sans poser de doigt.'],
            ['✕', 'au-dessus de la corde', 'Corde non jouée : tu l’évites (ou tu l’étouffes avec un doigt qui la frôle).'],
            ['●', 'dans une case', 'Tu appuies la corde juste derrière la frette, avec le doigt indiqué.'],
          ]}
        />
        <Figures>
          <ChordFigure id="D" caption="✕ sur les deux cordes graves : on ne les joue pas" />
          <ChordFigure id="A" caption="✕ sur la corde grave, ○ sur la 5ᵉ et la 1ʳᵉ" />
          <ChordFigure id="Am" caption="Une corde à vide (○) à chaque bout" />
        </Figures>
        <Callout title="Pourquoi on évite des cordes ?">
          <p>
            Parce que leur note ne fait pas partie de l’accord : elle sonnerait faux. Ré majeur contient Ré, Fa♯, La ; la corde de Mi grave
            jouée à vide gâcherait le son.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'fingers',
    title: 'Les doigts',
    goal: 'Associer chaque chiffre à un doigt de la main gauche.',
    body: (
      <>
        <p>
          Les chiffres dans les points disent <b>quel doigt</b> utiliser. Ils se comptent depuis l’index :
        </p>
        <SymbolTable
          head={['Chiffre', 'Doigt', 'Remarque']}
          rows={[
            ['1', 'Index', 'Le plus utilisé, aussi pour les barrés.'],
            ['2', 'Majeur', ''],
            ['3', 'Annulaire', ''],
            ['4', 'Auriculaire', 'Souvent paresseux au début : il s’entraîne.'],
            ['p i m a', 'Main droite', 'Pouce, index, majeur, annulaire : pour les arpèges, pas pour les diagrammes.'],
          ]}
        />
        <Figures>
          <ChordFigure id="C" caption="3 sur la corde 5, 2 sur la 4, 1 sur la 2" />
          <ChordFigure id="Em" caption="2 sur la corde 5, 3 sur la corde 4" />
        </Figures>
        <p>
          Le pouce de la main gauche reste derrière le manche, jamais en face des doigts. Les doigts arrivent <b>de haut</b>, bien arqués,
          pour ne pas toucher les cordes voisines.
        </p>
        <Callout>
          <p>
            Les doigtés proposés sont des conventions : si un autre te va mieux, garde-le. L’important est que chaque note sonne proprement.
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  {
    id: 'barre',
    title: 'Le barré',
    goal: 'Reconnaître une barre sur un diagramme et savoir ce qu’elle demande.',
    body: (
      <>
        <p>
          Quand un trait arrondi traverse le diagramme, c’est un <b>barré</b> : un seul doigt, souvent l’index, appuie{' '}
          <b>plusieurs cordes à la fois</b> sur la même frette. C’est comme un sillet mobile.
        </p>
        <Figures>
          <ChordFigure id="F" caption="L’index barre les 6 cordes à la frette 1" />
          <ChordFigure id="Cm" caption="Barré partiel : de la corde 5 à la corde 1, à la frette 3" />
        </Figures>
        <ul>
          <li>La barre couvre de la corde de gauche à la corde de droite du trait ; les autres doigts se posent ensuite.</li>
          <li>
            Appuie avec le <b>côté</b> de l’index, près de l’os, plutôt qu’à plat : c’est moins dur et plus net.
          </li>
          <li>Pas de panique si ça bourdonne au début : le barré demande des semaines de pratique.</li>
        </ul>
        <Callout title="Le grand intérêt du barré">
          <p>
            La forme se déplace sur le manche sans changer : c’est ce qui permet de jouer <i>n’importe quel</i> accord avec seulement
            quelques formes (leçon suivante).
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  {
    id: 'position',
    title: 'Plus haut sur le manche',
    goal: 'Comprendre le numéro « fr » à côté du diagramme.',
    body: (
      <>
        <p>
          Le diagramme ne montre que cinq cases. Quand un accord se joue plus haut, le diagramme se décale et un numéro indique de quelle
          frette il part : <b>« 8fr »</b> veut dire que la première case dessinée est la frette 8.
        </p>
        <Figures>
          <ChordFigure id="C8" title="Do majeur, case 8" caption="Même forme que Fa majeur, déplacée de 7 frettes" />
          <ChordFigure id="F" title="Fa majeur, case 1" caption="La forme de départ (sillet visible)" />
        </Figures>
        <p>
          Quand le trait épais du sillet disparaît, le diagramme n’est plus « à vide » : aucune corde ne sonne à vide, tout est appuyé.
          C’est pourquoi les accords barrés se déplacent : décale la forme d’une frette vers le haut, la fondamentale monte d’un demi-ton.
        </p>
        <Callout title="Pour aller plus loin">
          <p>
            Le module <b>Accords</b> montre chaque accord à toutes ses positions, ouvertes et barrées, pour les 12 fondamentales.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'notes',
    title: 'Quelles notes joue un accord ?',
    goal: 'Voir qu’un accord est un empilement de notes et retrouver lesquelles.',
    body: (
      <>
        <p>
          Un accord, c’est <b>plusieurs notes jouées ensemble</b>. Do majeur contient trois notes différentes : Do, Mi, Sol. Pourtant tu
          grattes cinq cordes : certaines notes sont doublées, à des hauteurs différentes.
        </p>
        <Figures>
          <ChordFigure id="C" labels="notes" caption="Do – Mi – Sol – Do – Mi (la fondamentale est en vermillon)" />
          <ChordFigure id="G" labels="notes" caption="Sol – Si – Ré – Sol – Ré – Sol" />
        </Figures>
        <p>
          La note qui donne son nom à l’accord est la <b>fondamentale</b> (en rouge sur les diagrammes). Les autres s’empilent par tierces
          au-dessus d’elle.
        </p>
        <Callout title="Règle utile">
          <p>
            Ta fondamentale détermine le nom ; ta <b>note la plus grave</b> détermine la basse. En général c’est la même chose — on verra le
            cas contraire avec les renversements.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'minor',
    title: 'Majeur ou mineur : la tierce',
    goal: 'Entendre et voir la seule note qui change entre un accord majeur et mineur.',
    body: (
      <>
        <p>
          Les deux familles d’accords les plus courantes ne diffèrent que par <b>une note</b> : la tierce, la deuxième note de l’accord.
          Majeure (4 demi-tons au-dessus de la fondamentale), elle donne un son <i>ouvert, lumineux</i> ; mineure (3 demi-tons), un son plus{' '}
          <i>sombre</i>.
        </p>
        <Figures>
          <ChordFigure id="A" labels="degrees" caption="La tierce (3) est sur la corde 2, à la frette 2" />
          <ChordFigure id="Am" labels="degrees" caption="Elle descend d’une frette : ♭3 sur la frette 1" />
        </Figures>
        <p>
          Sur le diagramme, les chiffres sous les cordes sont des <b>degrés</b> : <b>1</b> = fondamentale, <b>3</b> = tierce, <b>5</b> =
          quinte. Le signe <b>♭</b> veut dire « un demi-ton plus bas que dans la gamme majeure ». Compare les deux diagrammes : seule une
          corde change.
        </p>
        <Callout title="À l’oreille">
          <p>Écoute les deux accords l’un après l’autre : c’est la même couleur de base, avec une humeur différente.</p>
        </Callout>
      </>
    ),
  },
  {
    id: 'degrees',
    title: 'Les degrés et les septièmes',
    goal: 'Lire 1, 3, 5, ♭7, 7 et comprendre pourquoi on ajoute une note.',
    body: (
      <>
        <p>
          Les <b>degrés</b> comptent les notes depuis la fondamentale, en suivant les lettres de la gamme : 1 (fondamentale), 2, 3, 4, 5, 6,
          7. Un accord de base prend les degrés <b>1 – 3 – 5</b> ; on peut lui en ajouter d’autres pour le colorer.
        </p>
        <Figures>
          <ChordFigure id="C" labels="degrees" caption="Do majeur : 1 – 3 – 5" />
          <ChordFigure id="C7" labels="degrees" caption="Do7 : on ajoute ♭7 (Si♭), tension qui appelle Fa" />
          <ChordFigure id="Cmaj7" labels="degrees" caption="Do maj7 : on ajoute 7 (Si), son doux, un peu rêveur" />
        </Figures>
        <SymbolTable
          head={['Degré', 'Nom', 'Dans Do']}
          rows={[
            ['1', 'Fondamentale', 'Do'],
            ['3', 'Tierce majeure', 'Mi'],
            ['5', 'Quinte juste', 'Sol'],
            ['♭7', 'Septième mineure', 'Si♭'],
            ['7', 'Septième majeure', 'Si'],
            ['9', 'Neuvième (= 2 une octave plus haut)', 'Ré'],
          ]}
        />
        <p>
          Dans un accord de quatre notes, la quinte peut parfois manquer (comme dans ce Do7) : c’est la note la moins importante, on la
          sacrifie quand les doigts manquent de place.
        </p>
      </>
    ),
  },
  {
    id: 'inversions',
    title: 'Les renversements',
    goal: 'Lire un accord « sur » une autre basse : C/E, C/G, G/B.',
    body: (
      <>
        <p>
          Un accord peut être joué avec une <b>autre note que la fondamentale à la basse</b> (la plus grave). On dit qu’il est{' '}
          <b>renversé</b>. Les notes sont les mêmes ; seule la note du bas change, donc le caractère de l’accord aussi : il devient plus
          léger, ou plus fluide.
        </p>
        <Figures>
          <ChordFigure id="C" labels="degrees" caption="Fondamentale à la basse (position fondamentale)" />
          <ChordFigure id="CoverE" labels="degrees" caption="La tierce à la basse : 1ᵉʳ renversement" />
          <ChordFigure id="CoverG" labels="degrees" caption="La quinte à la basse : 2ᵉ renversement" />
        </Figures>
        <p>
          Le nom s’écrit <b>accord / basse</b> : « C/E » se lit « Do sur Mi » — accord de Do majeur, avec Mi à la basse. On parle d’
          <i>accords slash</i>. Sous le diagramme, le degré de la basse est souligné en rouge.
        </p>
        <Callout title="À quoi ça sert ?">
          <p>
            À faire descendre la basse <b>par degrés conjoints</b> : Do – Do/Si – La mineur, ou Sol – Sol/Si – Do. Le chant de la basse se
            tient tout seul et les enchaînements coulent. Écoute G/B entre Sol et Do.
          </p>
        </Callout>
        <Figures>
          <ChordFigure id="GoverB" labels="degrees" caption="Sol/Si : la tierce à la basse" />
          <ChordFigure id="DoverFs" labels="degrees" caption="Ré/Fa♯ : pouce autour du manche, ou index barré" />
        </Figures>
      </>
    ),
  },
  {
    id: 'names',
    title: 'Lire le nom d’un accord',
    goal: 'Décoder Am7, Cmaj7, Dsus4, G/B… sur une grille d’accords.',
    body: (
      <>
        <p>
          Un nom d’accord se lit toujours dans le même ordre : <b>fondamentale</b> d’abord, puis <b>couleur</b> (le suffixe), puis
          éventuellement
          <b> /basse</b>.
        </p>
        <SymbolTable
          head={['Suffixe', 'Se lit', 'Notes (sur Do)']}
          rows={[
            ['C', 'Do majeur', 'Do Mi Sol'],
            ['Cm', 'Do mineur', 'Do Mi♭ Sol'],
            ['C7', 'Do sept (dominante)', 'Do Mi Sol Si♭'],
            ['Cmaj7', 'Do majeur sept', 'Do Mi Sol Si'],
            ['Cm7', 'Do mineur sept', 'Do Mi♭ Sol Si♭'],
            ['Csus2 / Csus4', 'Do suspendu', 'Do Ré Sol / Do Fa Sol (la tierce est remplacée)'],
            ['Cadd9', 'Do add neuf', 'Do Mi Sol Ré'],
            ['C5', 'Do power chord', 'Do Sol (ni majeur ni mineur)'],
            ['C6', 'Do sixte', 'Do Mi Sol La'],
            ['C°', 'Do diminué', 'Do Mi♭ Sol♭'],
            ['Cm7♭5', 'Do demi-diminué', 'Do Mi♭ Sol♭ Si♭'],
            ['C/E', 'Do sur Mi', 'Do Mi Sol, basse Mi'],
          ]}
        />
        <Callout title="Écriture anglo-saxonne">
          <p>
            Sur beaucoup de grilles, les notes s’écrivent par lettres : <b>C D E F G A B</b> = Do Ré Mi Fa Sol La Si. Tu peux passer de
            l’une à l’autre dans le menu <b>Réglages</b>, en haut à droite.
          </p>
        </Callout>
        <p>
          Tu sais maintenant lire un diagramme, comprendre ce qu’il joue, et décoder les noms. La suite : s’entraîner dans <b>Accords</b> et{' '}
          <b>Technique</b>.
        </p>
        <GoTo to={['chords', 'ear-chords', 'theory-chords']} />
      </>
    ),
  },
];

export const CHORD_COURSE: CourseDef = {
  id: 'chords',
  group: 'read',
  title: 'Lire les accords',
  blurb: 'Diagrammes, doigts, barrés, degrés, renversements : tout pour lire un accord.',
  lessons: LESSONS.map((l) => ({ ...l, en: CHORD_EN[l.id] })),
};
