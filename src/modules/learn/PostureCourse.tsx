import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, GoTo } from './blocks';
import { POSTURE_EN } from './PostureCourse.en';
import { BalanceTest, LeftHand, RightArm, SeatedFront, SeatedSide, StrapHeights, StrapPins, StrapSteps } from './figures/posture';

const LESSONS: Lesson[] = [
  {
    id: 'why',
    en: POSTURE_EN.why!,
    title: 'Pourquoi la posture compte',
    goal: 'Comprendre ce que change une bonne posture et retenir les règles d’or.',
    body: (
      <>
        <p>
          Une bonne posture n’est pas une question de « jolie tenue » : c’est ce qui te permet de{' '}
          <b>jouer plus longtemps, plus juste et sans avoir mal</b>. Quand le corps est tendu ou tordu, les doigts se crispent, les accords
          sonnent mal et on se fatigue vite.
        </p>
        <ul>
          <li>
            <b>Confort</b> : tu peux rester une heure sans te tordre le dos ni le poignet.
          </li>
          <li>
            <b>Précision</b> : des doigts détendus et bien placés tombent plus facilement sur la bonne case.
          </li>
          <li>
            <b>Prévention</b> : une mauvaise position répétée pendant des mois peut finir par causer des douleurs (épaule, poignet, dos).
            Les troubles liés à l’effort répété, comme les tendinites, ne sont pas rares chez les musiciens.
          </li>
        </ul>
        <Callout title="Les quatre règles d’or">
          <ol>
            <li>
              <b>Détente</b> : serrer fort ne donne pas un meilleur son. Appuie juste assez pour que la note sonne.
            </li>
            <li>
              <b>Épaules basses</b> : si elles montent vers les oreilles, c’est que quelque chose est mal réglé (hauteur, sangle, siège).
            </li>
            <li>
              <b>Dos soutenu</b> : droit sans être raide, appuyé au dossier ou stable sur le siège.
            </li>
            <li>
              <b>Pauses</b> : bouge, respire, secoue les mains, régulièrement.
            </li>
          </ol>
        </Callout>
        <p>
          Il n’existe pas <b>une</b> posture parfaite pour tous : les corps et les guitares sont différents. Ce cours donne des repères ;
          ajuste-les à ton corps, et fie-toi à une règle simple : <b>si ça tire ou ça fait mal, ce n’est pas la bonne position</b>.
        </p>
        <VideoLinks
          items={[
            { label: 'Bien se tenir à la guitare (débutant)', query: 'posture guitare débutant comment bien tenir sa guitare' },
            { label: 'Éviter les douleurs en jouant de la guitare', query: 'guitare éviter douleurs poignet épaule posture' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'seated',
    en: POSTURE_EN.seated!,
    title: 'Tenir sa guitare assis',
    goal: 'Choisir et installer une posture assise stable : folk ou classique.',
    body: (
      <>
        <p>
          Pour débuter, <b>assis</b>, sur une chaise sans accoudoirs, c’est le plus simple : les deux mains sont libres, le corps est
          stable. Les schémas montrent un guitariste <b>droitier</b> (la main gauche appuie sur les cordes, la droite gratte ou pince). Pour
          un <b>gaucher</b>, on inverse tout (ou on prend une guitare de gaucher).
        </p>
        <h4>La posture « folk » (la plus courante pour une acoustique)</h4>
        <ul>
          <li>
            La guitare repose sur la <b>cuisse droite</b>, la caisse (le « creux ») contre le ventre et la poitrine.
          </li>
          <li>
            Le manche part vers la gauche, <b>légèrement relevé</b> (pas pointé vers le sol).
          </li>
          <li>Les deux pieds restent à plat, les genoux à peu près à la hauteur des hanches.</li>
        </ul>
        <Figure caption="Posture folk, vue de face : la guitare sur la cuisse droite, le manche un peu relevé.">
          <SeatedFront />
        </Figure>
        <h4>La posture « classique »</h4>
        <p>
          Le pied <b>gauche</b> est surélevé (un repose-pied, ou un support de guitare fixé à la caisse), et la guitare repose sur la{' '}
          <b>cuisse gauche</b>. Le manche monte davantage (autour de 45°), ce qui rapproche la main gauche du corps et l’ouvre : c’est
          confortable pour des passages techniques, mais moins naturel pour gratter.
        </p>
        <Figure caption="Posture classique : cuisse gauche, pied gauche sur un repose-pied, manche plus relevé.">
          <SeatedFront classical />
        </Figure>
        <h4>Vue de profil : les repères du corps</h4>
        <Figure caption="De profil : dos droit et soutenu, épaules basses, tête dans l’axe, caisse contre le ventre.">
          <SeatedSide />
        </Figure>
        <Callout title="Astuce">
          <p>
            Pose-toi une question : <b>la guitare tient-elle presque toute seule</b> ? Elle doit être calée par ton corps (cuisse, ventre,
            avant-bras), pas retenue par ta main gauche. Si ta main gauche porte la guitare, tu auras du mal à changer d’accord.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Tenir sa guitare assis, posture folk', query: 'comment tenir sa guitare acoustique assis débutant' },
            { label: 'Posture classique et repose-pied', query: 'guitare classique posture repose-pied position assise' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'left',
    en: POSTURE_EN.left!,
    title: 'La main gauche',
    goal: 'Placer le pouce, le poignet et les doigts pour appuyer sans effort.',
    body: (
      <>
        <p>
          La main gauche (pour un droitier) change les notes. Son secret : <b>peu de force, bon placement</b>.
        </p>
        <ul>
          <li>
            <b>Pouce derrière le manche</b>, à peu près en face de l’index et du majeur, comme pour pincer doucement. Il sert d’appui, pas
            d’étau. Il ne dépasse pas au-dessus du manche (sauf choix technique particulier).
          </li>
          <li>
            <b>Poignet peu plié</b> : essaie de l’aligner avec l’avant-bras. Un poignet très cassé fatigue les tendons et rend les accords
            difficiles.
          </li>
          <li>
            <b>Doigts arqués</b> : ils tombent d’aplomb sur les cordes, avec le <b>bout du doigt</b>, pour ne pas toucher les cordes
            voisines.
          </li>
          <li>
            <b>Près de la frette</b> : appuie juste avant la barre métallique (côté caisse), pas au milieu de la case, pas sur la frette. Le
            son est plus net et il faut moins de force.
          </li>
          <li>
            <b>Coude libre</b> : il ne colle pas au corps et ne s’écarte pas non plus ; il se déplace légèrement selon les cordes que tu
            joues.
          </li>
        </ul>
        <Figure caption="La main gauche en coupe : pouce derrière, doigts arqués, bouts des doigts sur la touche.">
          <LeftHand />
        </Figure>
        <Callout title="Test de détente">
          <p>
            Joue un accord, puis <b>relâche la pression</b> sans quitter les cordes : tes doigts doivent presque flotter. Cherche la
            pression minimale qui donne un son propre, et reste-y.
          </p>
        </Callout>
        <VideoLinks
          items={[{ label: 'Position de la main gauche à la guitare', query: 'position main gauche guitare pouce doigts arqués débutant' }]}
        />
      </>
    ),
  },
  {
    id: 'right',
    en: POSTURE_EN.right!,
    title: 'La main droite et le bras',
    goal: 'Poser l’avant-bras, aligner le poignet et tenir le médiator ou les doigts.',
    body: (
      <>
        <p>
          La main droite (pour un droitier) fait vibrer les cordes. Là aussi, tout part d’un <b>bon appui</b> et d’un geste détendu.
        </p>
        <ul>
          <li>
            <b>Avant-bras posé sur le bord de la caisse</b> : le poids du bras repose sur la guitare, sans serrer. C’est lui qui la tient
            contre le ventre.
          </li>
          <li>
            <b>Poignet dans le prolongement</b> de l’avant-bras, sans se casser vers le haut ou vers le bas.
          </li>
          <li>
            <b>Main au-dessus de la rosace</b> (le trou) ou juste à côté vers le manche : c’est la zone où le son est généralement le plus
            équilibré. Plus près du chevalet, il est plus sec ; plus près du manche, plus rond.
          </li>
        </ul>
        <Figure caption="La main droite vue d’en haut : l’avant-bras s’appuie sur la caisse, le poignet est droit.">
          <RightArm />
        </Figure>
        <h4>Avec un médiator</h4>
        <p>
          Pince-le entre le <b>pouce</b> et le côté de l’<b>index</b>, avec seulement la pointe qui dépasse. Les autres doigts sont
          détendus, pas serrés en poing. Le geste vient surtout du <b>poignet</b>, pas du bras entier. Le cours « Choisir son médiator »
          détaille ce point.
        </p>
        <h4>Aux doigts (arpèges, fingerstyle)</h4>
        <p>
          Le pouce (p) s’occupe des cordes graves, l’index (i), le majeur (m) et l’annulaire (a) des cordes aiguës. Les doigts sont
          légèrement courbés, et pincent la corde en la tirant un peu vers la paume.
        </p>
        <VideoLinks
          items={[
            { label: 'Main droite : position du bras et du poignet', query: 'main droite guitare position avant-bras poignet débutant' },
            { label: 'Tenir un médiator correctement', query: 'comment tenir un médiator guitare débutant' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'strap',
    en: POSTURE_EN.strap!,
    title: 'Debout : à quoi sert une sangle',
    goal: 'Comprendre le rôle de la sangle et où elle s’attache sur une acoustique.',
    body: (
      <>
        <p>
          Quand tu es debout, la guitare n’a plus de cuisse sur laquelle s’appuyer : c’est la <b>sangle</b> qui porte son poids, et libère
          tes deux mains. Elle sert aussi à régler la hauteur à laquelle tu joues. Elle est utile même assis, pour certains guitaristes.
        </p>
        <h4>Les points d’attache d’une acoustique</h4>
        <p>
          Il faut <b>deux points d’attache</b> : un en bas de la caisse, un vers le haut.
        </p>
        <Figure caption="A : bouton à l’éclisse, en bas. En haut, B (lacet à la tête) ou C (second bouton au talon du manche).">
          <StrapPins />
        </Figure>
        <SymbolTable
          head={['Repère', 'Où', 'À savoir']}
          rows={[
            [
              'A',
              'Bouton à l’éclisse (bas de la caisse)',
              'La plupart des acoustiques en ont déjà un. Sur une électro-acoustique, la prise jack est souvent dans ce bouton.',
            ],
            [
              'B',
              'Lacet autour de la tête',
              'Solution sans outil, pour une guitare sans second bouton. Le lacet passe autour de la tête, entre le sillet et les mécaniques, sous les cordes. Choisis-le doux et propre pour ne pas abîmer le vernis.',
            ],
            ['C', 'Second bouton au talon du manche', 'Plus solide et plus propre, mais il faut percer la guitare.'],
          ]}
        />
        <Callout title="Attention : ne bricole pas">
          <p>
            Poser ou déplacer un bouton de sangle demande de <b>percer le bois</b> de la guitare. Sur un instrument qui compte, fais-le
            faire par un <b>luthier</b> ou un magasin de musique : un trou mal placé ne se rattrape pas.
          </p>
        </Callout>
        <Callout title="Sécurité : les « strap locks »">
          <p>
            Un <b>strap lock</b> est un système de verrouillage qui empêche la sangle de se détacher du bouton (une simple boucle en cuir
            peut glisser). Il se monte à la place du bouton ou dessus : encore une fois, demande de l’aide si tu hésites. Avant de t’y fier,
            tire dessus avec force, <b>guitare posée sur un lit ou un canapé</b>, pour vérifier qu’il tient.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Installer une sangle sur une guitare acoustique', query: 'comment mettre une sangle sur une guitare acoustique' },
            { label: 'Strap lock : à quoi ça sert ?', query: 'strap lock guitare comment ça marche' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'adjust',
    en: POSTURE_EN.adjust!,
    title: 'Régler la longueur de la sangle',
    goal: 'Trouver la bonne hauteur, choisir sa sangle et tester le réglage en toute sécurité.',
    body: (
      <>
        <p>
          Règle-la <b>debout, dans ta posture de jeu</b>, pas devant le miroir en regardant la guitare de loin.
        </p>
        <h4>Deux styles de hauteur</h4>
        <Figure caption="Sangle courte (guitare haute, à la ceinture) ou sangle longue (guitare basse, sur les hanches).">
          <StrapHeights />
        </Figure>
        <SymbolTable
          head={['Style', 'Hauteur', 'Pour qui']}
          rows={[
            [
              'Haute',
              'Caisse à hauteur du ventre, à la ceinture',
              'Folk, jazz, classique, débutants : le manche est proche, les doigts sont à l’aise.',
            ],
            ['Basse', 'Caisse sur les hanches', 'Style rock : visuel marqué, mais poignets plus sollicités ; à éviter pour débuter.'],
          ]}
        />
        <h4>Critères objectifs (ils comptent plus que le style)</h4>
        <ul>
          <li>
            <b>Accès au manche sans lever l’épaule gauche</b> : tu atteins la tête du manche sans monter l’épaule ni tendre le bras.
          </li>
          <li>
            <b>Poignet droit non plié</b> : la main droite arrive sur les cordes sans casser le poignet.
          </li>
          <li>
            <b>Caisse stable</b> : elle ne tourne pas, ne tombe pas quand tu bouges.
          </li>
        </ul>
        <h4>Le réglage, pas à pas</h4>
        <Figure caption="1 rallonger · 2 accrocher · 3 raccourcir par petits crans · 4 tester.">
          <StrapSteps />
        </Figure>
        <h4>Largeur et matière</h4>
        <ul>
          <li>
            Une sangle <b>plus large</b> répartit le poids sur l’épaule : c’est plus confortable pour une guitare lourde ou de longues
            séances.
          </li>
          <li>
            Le tissu, le cuir, le nylon : chacun a son toucher. Un peu de rembourrage aide, un dessous antidérapant évite que la sangle
            glisse sur l’épaule.
          </li>
        </ul>
        <h4>Sécurité : le test des mains lâchées</h4>
        <p>
          <b>Vérifie d’abord que la boucle tient</b> : tire fort sur chaque attache. Puis, debout, <b>lâche les deux mains</b> :
        </p>
        <Figure caption="La guitare doit rester à peu près en place ; si la tête plonge, rééquilibre (point d’attache, sangle).">
          <BalanceTest />
        </Figure>
        <p>
          Si la tête du manche plonge, la guitare est mal équilibrée : le point d’attache haut est peut-être trop bas ou mal placé (un lacet
          à la tête tire plus mal qu’un bouton au talon). Un second bouton au talon règle souvent le problème ; confie-le à un luthier.
        </p>
        <VideoLinks
          items={[
            { label: 'Bien régler la hauteur de sa sangle', query: 'régler la hauteur de la sangle guitare position debout' },
            { label: 'Sangle de guitare : large ou fine, quelle matière ?', query: 'comment choisir une sangle de guitare' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'checklist',
    en: POSTURE_EN.checklist!,
    title: 'Check-list, échauffement et durée',
    goal: 'Avoir une routine simple avant de jouer et savoir quand s’arrêter.',
    body: (
      <>
        <Callout title="Check-list avant de jouer (30 secondes)">
          <ol>
            <li>Siège stable, pieds à plat (ou repose-pied pour le classique).</li>
            <li>Dos soutenu, épaules basses, tête dans l’axe.</li>
            <li>Guitare calée par la cuisse, le ventre et l’avant-bras droit.</li>
            <li>Manche légèrement relevé, pouce gauche derrière.</li>
            <li>Poignets alignés avec les avant-bras.</li>
            <li>Debout : sangle réglée, boucle vérifiée, test des mains lâchées fait.</li>
          </ol>
        </Callout>
        <h4>Un échauffement doux (2 à 5 minutes)</h4>
        <ul>
          <li>Roule doucement les épaules en arrière, puis relâche-les.</li>
          <li>Ouvre et ferme les mains lentement, secoue-les.</li>
          <li>Tourne tes poignets dans les deux sens.</li>
          <li>Étire doucement chaque bras devant toi, paume vers l’avant : léger, sans forcer.</li>
          <li>Joue d’abord lentement des cordes à vide ou des notes faciles.</li>
        </ul>
        <h4>Durée des séances</h4>
        <p>
          <b>Court et régulier</b> vaut mieux que long et rare : 15 à 30 minutes par jour sont plus utiles qu’une longue séance par semaine.
          Si tu joues longtemps, fais une <b>pause d’environ 5 minutes toutes les 20 à 30 minutes</b> (ces chiffres sont des repères, pas
          une règle).
        </p>
        <Callout title="Ce qui est normal, ce qui ne l’est pas">
          <p>
            Au début, le bout des doigts de la main gauche est sensible : c’est normal. En revanche, une douleur <b>vive</b>, un
            engourdissement, des fourmillements ou une douleur qui <b>persiste</b> au repos ne sont pas à ignorer : arrête de jouer, et si
            ça dure, <b>consulte un professionnel de santé</b>. Ce cours ne remplace pas un avis médical.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Échauffement des mains avant de jouer de la guitare',
              query: 'échauffement mains guitare avant de jouer exercices doux',
            },
          ]}
        />
        <GoTo to={['chords', 'technique']} />
      </>
    ),
  },
];

export const POSTURE_COURSE: CourseDef = {
  id: 'posture',
  group: 'gear',
  title: 'Tenir sa guitare et régler la sangle',
  blurb: 'Assis, debout, bras, poignets, sangle.',
  lessons: LESSONS,
};
