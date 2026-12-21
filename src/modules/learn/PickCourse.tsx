import * as P from '@/data/coursePicks';
import { R } from '@/data/courseRhythm';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, RhythmPlayer, SymbolTable, TabPlayer, VideoLinks, Photo, GoTo } from './blocks';
import { PICK_EN } from './PickCourse.en';
import { PickAngle, PickGripFront, PickMotion, PickShapes, PickThickness } from './figures/picks';

const LESSONS: Lesson[] = [
  {
    id: 'why',
    en: PICK_EN.why!,
    title: 'À quoi sert un médiator ?',
    goal: 'Savoir ce que le médiator change au son, et quand on peut s’en passer.',
    body: (
      <>
        <p>
          Le <b>médiator</b> (ou « pick ») est une petite pièce plate, en général en plastique, que l’on pince pour faire vibrer les cordes.
          Il remplace les ongles et la pulpe des doigts de la main droite (pour un droitier).
        </p>
        <SymbolTable
          head={['', 'Médiator', 'Doigts']}
          rows={[
            ['Son', 'Plus net, plus brillant, attaque marquée', 'Plus rond, plus chaud, plus nuancé'],
            ['Vitesse', 'Notes rapides et régulières faciles (coups alternés)', 'Demande de la coordination (alterner i et m)'],
            ['Grattage', 'Très à l’aise : un coup clair sur toutes les cordes', 'Possible (pouce ou ongles), moins franc'],
            ['Plusieurs cordes à la fois', 'Seulement en grattant ou en arpège rapide', 'Arpèges, basse + mélodie : très à l’aise'],
          ]}
        />
        <Callout title="Il n’y a pas de bon ou de mauvais choix">
          <p>
            Beaucoup de guitaristes utilisent les deux selon le morceau, et certaines techniques combinent même médiator et doigts (le «
            hybrid picking », leçon 6). Pour <b>gratter des accords</b> et <b>jouer des mélodies rapides</b>, le médiator est le plus simple
            pour débuter. Pour les <b>arpèges</b> et le fingerpicking, les doigts sont plus naturels.
          </p>
        </Callout>
        <p>
          Dans ce cours : les formats et matières (leçons 2 et 3), la prise en main (4), le geste (5), les techniques (6) et l’entretien
          avec une petite routine (7). Pour une vue d’ensemble de toutes les techniques de guitare, passe par le{' '}
          <a href="#/bases/techniques">cours des techniques</a>.
        </p>
      </>
    ),
  },
  {
    id: 'shapes',
    en: PICK_EN.shapes!,
    title: 'Les formats',
    goal: 'Reconnaître les formes de médiators les plus courantes et savoir à quoi elles servent.',
    body: (
      <>
        <p>
          Tous les médiators font à peu près la même chose, mais la <b>forme</b> change la prise en main et la précision. Ce sont des ordres
          de grandeur : chaque fabricant a ses variantes.
        </p>
        <Photo id="picks" caption="Des médiators de toutes formes, couleurs et épaisseurs." />
        <Figure caption="Cinq formes courantes (échelle indicative : un médiator standard fait en général environ 3 cm de haut).">
          <PickShapes />
        </Figure>
        <SymbolTable
          head={['Forme', 'Pour qui ?', 'Ce qu’elle apporte']}
          rows={[
            [
              'Standard',
              'Presque tout le monde',
              'La forme classique (souvent appelée « 351 ») : polyvalente, facile à trouver, idéale pour débuter.',
            ],
            ['Jazz', 'Solos, notes précises', 'Plus petit, pointe fine : contrôle et vitesse, moins de prise pour gratter.'],
            ['Triangle', 'Gratteurs, débutants', 'Trois pointes : on le tourne quand une pointe s’use ; prise souvent plus large.'],
            ['Goutte', 'Polyvalent', 'Une pointe marquée et une prise confortable ; proche du standard.'],
            ['Grand format', 'Mains moyennes ou grandes, basse', 'Plus de surface à pincer, moins de risque de le laisser tomber.'],
          ]}
        />
        <Callout title="Conseil">
          <p>
            Pour commencer, prends un <b>standard</b>. Quand tu auras une idée de ce que tu aimes (grattage ou notes seules), tu pourras
            essayer d’autres formes : elles coûtent peu et c’est la seule façon de savoir ce qui te convient.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'thickness',
    en: PICK_EN.thickness!,
    title: 'Épaisseur, matière et choix',
    goal: 'Choisir un médiator selon ton style et savoir comment l’essayer.',
    body: (
      <>
        <p>
          L’<b>épaisseur</b> change plus le jeu que la forme. Elle se mesure en millimètres (en général de moins de 0,5 mm à plus de 2 mm ;
          les fabricants utilisent aussi des mots : « fin », « moyen », « épais »).
        </p>
        <Figure caption="Un médiator fin plie sous la corde ; un épais reste droit et transmet toute la force au son.">
          <PickThickness />
        </Figure>
        <SymbolTable
          head={['Épaisseur', 'Ordre de grandeur', 'Pour quoi faire ?']}
          rows={[
            ['Fin', 'moins de 0,6 mm environ', 'Grattage d’accords, folk : souple, léger, claquant.'],
            ['Moyen', 'autour de 0,6 à 0,9 mm', 'Le bon compromis pour commencer, gratter et jouer des notes.'],
            ['Épais', 'plus d’1 mm environ', 'Notes seules, mélodies, solos : précis, mais peu de souplesse pour gratter.'],
          ]}
        />
        <h4>Les matières</h4>
        <ul>
          <li>
            <b>Celluloïd</b> : la matière historique, un peu glissante au début, se raye et s’use assez vite ; son d’attaque chaud.
          </li>
          <li>
            <b>Nylon</b> : souple et durable, bruit de frottement caractéristique sur les cordes ; très courant et peu cher.
          </li>
          <li>
            <b>Plastiques modernes</b> (polymères techniques, par exemple de type « Tortex » ou « Ultem ») : résistent mieux à l’usure et
            ont un son plus franc, parfois plus brillant. Souvent plus chers.
          </li>
          <li>
            <b>Autres</b> : pierre, métal, bois ou os existent mais c’est à réserver à la curiosité (ils usent les cordes plus vite).
          </li>
        </ul>
        <h4>Grip et texture</h4>
        <p>
          Certains médiators ont une <b>surface rugueuse</b>, des points ou un revêtement qui accroche mieux le doigt : pratique si tes
          doigts transpirent ou si tu le laisses tomber souvent.
        </p>
        <Callout title="Comment essayer">
          <ol>
            <li>Achète un petit lot varié (plusieurs épaisseurs, même forme) : c’est peu coûteux.</li>
            <li>Joue le même morceau avec chacun, 2 ou 3 minutes.</li>
            <li>
              Note celui qui donne le meilleur son <i>et</i> le plus de confort : pas forcément le même.
            </li>
          </ol>
          <p>
            Règle simple : <b>grattage folk = fin à moyen</b> ; <b>notes seules et solos = plus épais</b>.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'grip',
    en: PICK_EN.grip!,
    title: 'Comment le tenir',
    goal: 'Prendre le médiator sans le crisper, avec la bonne quantité de pointe visible.',
    body: (
      <>
        <p>
          Il n’existe pas une seule bonne prise, mais celle-ci est la plus répandue : la <b>pince pouce–index</b>.
        </p>
        <ol>
          <li>Ferme légèrement la main, comme pour tenir une pièce de monnaie.</li>
          <li>
            Pose le médiator sur le <b>côté de l’index</b> (la phalange du milieu), pointe vers l’extérieur.
          </li>
          <li>
            Pose la <b>pulpe du pouce</b> par-dessus et pince doucement.
          </li>
          <li>Les autres doigts restent souples, sans toucher la caisse en force.</li>
        </ol>
        <Figure caption="Prise vue de face. Le médiator dépasse de quelques millimètres seulement.">
          <PickGripFront />
        </Figure>
        <h4>Combien doit dépasser ?</h4>
        <p>
          Très peu : en général <b>quelques millimètres</b> (3 à 5). Plus il dépasse, plus il plie et plus le geste est flou ; trop peu, et
          tes doigts frottent les cordes.
        </p>
        <h4>L’angle de la pointe</h4>
        <Figure caption="Vue de côté. Une très légère inclinaison fait glisser le médiator sur la corde plutôt que de la bloquer.">
          <PickAngle />
        </Figure>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>
              <b>Serrer trop fort</b> : le bras se crispe, le geste se raidit. Pince juste assez pour ne pas qu’il s’échappe.
            </li>
            <li>
              <b>Trop de médiator qui dépasse</b> : il plie, le son devient imprécis.
            </li>
            <li>
              <b>Le tenir bien à plat</b> sur la corde : bruit de frottement et accroche.
            </li>
            <li>
              <b>Bloquer le poignet</b> : le geste vient alors de tout le bras et la vitesse chute.
            </li>
          </ul>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Comment tenir un médiator', query: 'comment tenir un médiator guitare débutant' },
            { label: 'Prise du médiator et angle', query: 'tenue du médiator angle de la pointe guitare cours' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'motion',
    en: PICK_EN.motion!,
    title: 'Comment s’en servir',
    goal: 'Comprendre le geste : amplitude, grattage, attaque de la corde.',
    body: (
      <>
        <h4>Poignet ou coude ?</h4>
        <Figure caption="Le poignet pour les gestes petits et rapides ; le coude pour les grands grattages.">
          <PickMotion />
        </Figure>
        <p>
          Pour la plupart des gestes, le mouvement part du <b>poignet</b>, avec le bras relâché. Quand le geste est plus large (grattage
          énergique), l’avant-bras entre aussi en jeu. Un geste qui part uniquement du coude fatigue vite.
        </p>
        <h4>Gratter : ↓ et ↑</h4>
        <p>
          Gratter, c’est faire passer le médiator sur plusieurs cordes. Dans les rythmes, on écrit <b>↓</b> (coup vers le sol, du grave vers
          l’aigu) et <b>↑</b> (coup vers le haut, de l’aigu vers le grave). Le bras garde un mouvement <b>continu</b>, comme un balancier,
          même quand on ne touche pas les cordes.
        </p>
        <RhythmPlayer
          pattern={R.eighths}
          bpm={70}
          ariaLabel="Motif de croches : coups descendants sur le temps, montants entre les temps"
          caption="Le geste ne s’arrête jamais : ↓ sur le temps, ↑ entre les temps."
        />
        <h4>Rester près des cordes</h4>
        <p>
          Plus le médiator s’éloigne des cordes, plus il doit parcourir de chemin et plus tu perds en vitesse et en précision. Garde des
          mouvements <b>économes</b> : le médiator ne dépasse que très peu le plan des cordes, ce qui évite aussi de gratter dans le vide.
        </p>
        <h4>L’attaque de la corde</h4>
        <ul>
          <li>
            <b>À plat</b> : le médiator frotte la corde, d’où un bruit de « scratch » et un son moins net.
          </li>
          <li>
            <b>Légèrement incliné</b> : la pointe glisse sur la corde, l’attaque est franche. C’est le réglage de départ.
          </li>
          <li>
            <b>Très incliné</b> : son plus feutré, plus de risque d’accrocher la corde ; utile pour certains effets.
          </li>
        </ul>
        <Callout title="Astuce">
          <p>
            Fais le geste lentement, devant un miroir ou en vidéo, <b>sans guitare</b> d’abord. Si l’épaule remonte ou que le poing se
            serre, ralentis.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Geste de la main droite au médiator', query: 'geste main droite médiator poignet guitare débutant' },
            { label: 'Gratter avec un médiator', query: 'gratter avec un médiator guitare folk cours' },
          ]}
        />
        <GoTo to="technique-picking" />
      </>
    ),
  },
  {
    id: 'techniques',
    en: PICK_EN.techniques!,
    title: 'Les techniques de picking',
    goal: 'Découvrir les grandes manières de jouer des notes au médiator et les essayer sur une tablature.',
    body: (
      <>
        <p>
          Au-dessus de chaque note des tablatures ci-dessous : <b>↓</b> = coup vers le bas, <b>↑</b> = coup vers le haut. Chaque exemple est
          jouable : lance le bouton, puis refais le geste à vide avant de le tenter sur ta guitare.
        </p>
        <h4>1. Tout en descendant</h4>
        <p>
          Chaque note est jouée par un coup descendant. C’est le plus simple pour débuter, et le son est puissant. En revanche, la vitesse
          est limitée : au-delà d’un certain tempo, le geste devient fatigant.
        </p>
        <TabPlayer
          steps={P.ALL_DOWN}
          bpm={70}
          ariaLabel="Tablature sur la corde de La, quatre notes, toutes jouées vers le bas"
          caption="Quatre noires, ↓ ↓ ↓ ↓."
        />
        <h4>2. Coups alternés (alternate picking)</h4>
        <p>
          <b>↓ sur le temps, ↑ entre les deux.</b> Le bras fait un mouvement régulier, comme pour gratter : c’est la méthode de base de la
          plupart des guitaristes à médiator, et celle qui permet d’aller le plus vite.
        </p>
        <TabPlayer
          steps={P.ALTERNATE}
          bpm={60}
          ariaLabel="Tablature en croches sur la corde de La : coups descendants et montants en alternance"
          caption="Huit croches alternées ↓ ↑. Compte « 1 et 2 et… » : ↓ sur les chiffres, ↑ sur les « et »."
        />
        <h4>3. Aller-retour sur cordes voisines</h4>
        <p>
          Quand on change de corde, le geste reste le même : on continue d’alterner. Le plus dur, c’est de ne pas accrocher la corde
          suivante.
        </p>
        <TabPlayer
          steps={P.TWO_STRINGS}
          bpm={60}
          ariaLabel="Tablature sur les cordes de Sol et de Si, coups alternés"
          caption="La, Do, Ré, Mi, puis le retour. Toujours ↓ ↑ ↓ ↑."
        />
        <h4>4. Économie de médiator (economy picking)</h4>
        <p>
          Principe : quand on change de corde <b>dans le sens du geste</b>, on garde la même direction au lieu d’alterner. Un coup
          descendant va vers les cordes aiguës (de la 6 vers la 1) : pour passer de la corde 3 à la 2, puis à la 1, on enchaîne donc ↓ ↓ ↓,
          et on revient en ↑ ↑ ↑. Résultat : moins de mouvements. On l’utilise surtout pour les arpèges rapides.
        </p>
        <TabPlayer
          steps={P.ECONOMY}
          bpm={70}
          ariaLabel="Arpège de La mineur sur trois cordes : trois coups descendants, puis trois montants"
          caption="Arpège de La mineur : ↓ ↓ ↓ en allant vers les cordes aiguës, ↑ ↑ ↑ au retour."
        />
        <h4>5. Hybrid picking : médiator + doigts</h4>
        <p>
          Le médiator joue une note grave, les doigts libres (majeur <b>m</b>, annulaire <b>a</b>) jouent les cordes aiguës. Pratique pour
          mélanger basse et accord, façon country ou folk.
        </p>
        <TabPlayer
          steps={P.HYBRID}
          bpm={70}
          ariaLabel="Tablature de Do en hybrid picking : basse au médiator, cordes aiguës aux doigts m et a"
          caption="Basse au médiator (↓), deux cordes aiguës ensemble avec m et a."
        />
        <h4>6. Tremolo picking</h4>
        <p>
          Très rapides coups alternés sur une même note, pour obtenir un son « tenu » et vibrant. Le geste est petit, venant du poignet, et
          doit rester relâché.
        </p>
        <TabPlayer
          steps={P.TREMOLO}
          bpm={60}
          ariaLabel="Tablature de tremolo picking : huit doubles croches alternées sur la corde de Mi aigu à vide"
          caption="Huit doubles croches ↓ ↑ sur le Mi aigu."
        />
        <Callout title="Aller plus loin : le grattage du médiator (pick scrape)">
          <p>
            En frottant le bord du médiator le long d’une corde grave (surtout filée), on obtient un raclement, très utilisé en rock. Ce
            n’est pas une technique « mélodique » mais un effet sonore, à utiliser avec parcimonie.
          </p>
          <TabPlayer
            steps={P.SCRAPE}
            bpm={60}
            ariaLabel="Exemple de pick scrape : raclement étouffé, puis note à vide, deux fois"
            caption="Le « x » figure un raclement étouffé (ici simulé par une note sourde)."
          />
          <p>
            Même famille : les <b>harmoniques de médiator</b> (« pinch harmonics »), où le pouce effleure la corde juste après le médiator.
            Technique avancée, au-delà du cadre d’un premier cours.
          </p>
        </Callout>
        <p>
          Pour une vue d’ensemble des techniques de guitare (legato, glissés, bends, étouffés…), voir le{' '}
          <a href="#/bases/techniques">cours des techniques</a> ; pour t’entraîner pas à pas, passe par le module{' '}
          <a href="#/technique">Technique</a>.
        </p>
        <VideoLinks
          items={[
            { label: 'Alternate picking (coups alternés)', query: 'alternate picking coups alternés guitare cours' },
            { label: 'Economy picking', query: 'economy picking guitare expliqué' },
            { label: 'Hybrid picking', query: 'hybrid picking guitare débutant' },
            { label: 'Tremolo picking', query: 'tremolo picking guitare technique' },
          ]}
        />
        <GoTo to="technique" />
      </>
    ),
  },
  {
    id: 'care',
    en: PICK_EN.care!,
    title: 'Entretien, astuces et routine',
    goal: 'Prendre soin de ses médiators et s’entraîner efficacement 5 minutes par jour.',
    body: (
      <>
        <h4>Usure</h4>
        <ul>
          <li>La pointe s’arrondit ou se rainure avec le temps : le son devient moins net. Change de médiator ou de pointe (triangle).</li>
          <li>Un médiator trop usé peut aussi user ou « grincer » sur tes cordes.</li>
          <li>Si tes mains transpirent, un médiator à grip évite qu’il glisse.</li>
        </ul>
        <h4>Astuces pratiques</h4>
        <ul>
          <li>
            Aies <b>toujours plusieurs médiators</b> : un dans la poche, un dans l’étui, un dans la trousse.
          </li>
          <li>
            Garde-en un <b>dans l’étui de la guitare</b> ; il existe aussi de petits porte-médiators qui se collent sur la caisse.
          </li>
          <li>Un petit boîtier ou un porte-clés évite de les perdre dans les poches.</li>
          <li>Pour une même chanson, choisis une seule épaisseur : tu te concentres sur le jeu, pas sur le matériel.</li>
        </ul>
        <Callout title="Routine de 5 minutes">
          <ol>
            <li>
              <b>1 min</b> : prise en main à vide, détendue, pointe qui dépasse de quelques mm.
            </li>
            <li>
              <b>2 min</b> : coups alternés sur une corde, lents, avec le métronome.
            </li>
            <li>
              <b>1 min</b> : même exercice sur deux cordes voisines.
            </li>
            <li>
              <b>1 min</b> : grattage ↓ ↑ sur un accord, bras relâché.
            </li>
          </ol>
        </Callout>
        <TabPlayer
          steps={P.SIXTEENTHS}
          bpm={50}
          ariaLabel="Exercice en doubles croches alternées sur la corde de La"
          caption="Pour la 2e minute : tempo lent (50 BPM), puis monte de 4 BPM quand c’est facile. Regarde le métronome."
        />
        <p>
          Règle d’or : <b>d’abord propre, ensuite vite</b>. La vitesse vient d’un geste régulier et relâché, pas d’un effort.
        </p>
        <VideoLinks
          items={[
            { label: 'Exercices de médiator pour débutants', query: 'exercices médiator guitare débutant routine' },
            { label: 'Choisir son médiator', query: 'choisir son médiator guitare épaisseur forme' },
          ]}
        />
      </>
    ),
  },
];

export const PICK_COURSE: CourseDef = {
  id: 'picks',
  group: 'play',
  title: 'Le médiator',
  blurb: 'Formats, épaisseurs, comment le tenir et s’en servir.',
  lessons: LESSONS,
};
