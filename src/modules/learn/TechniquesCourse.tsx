import * as T from '@/data/courseTechniques';
import type { CourseDef, Lesson } from './Course';
import { TECHNIQUES_EN } from './TechniquesCourse.en';
import { Callout, Figure, SymbolTable, TabPlayer, VideoLinks, GoTo } from './blocks';
import { HarmonicNodes, PickDirections } from './figures/techniques';

const LESSONS: Lesson[] = [
  {
    id: 'right-hand',
    title: 'Bien démarrer la main droite',
    goal: 'Savoir tenir le médiator, distinguer ↓ et ↑, et choisir entre « une note » et « tout l’accord ».',
    en: TECHNIQUES_EN['right-hand']!,
    body: (
      <>
        <p>
          <b>Ordre du cours.</b> On va du plus fondamental au plus particulier : d’abord la <b>main droite</b> (médiator, grattage, doigts),
          car c’est elle qui produit le son ; puis les <b>étouffés</b> (savoir faire taire les cordes) ; puis la <b>main gauche</b> qui
          ajoute de l’expression (legato, glissés, bends, vibrato) ; enfin les <b>harmoniques</b>, et un aperçu de techniques avancées. À
          chaque étape, tu as de quoi jouer et un exercice. Tu peux t’arrêter dès que tu en as assez : chaque leçon est utile seule.
        </p>
        <p>
          Avec la main droite, tu fais deux choses différentes : <b>gratter</b> (plusieurs cordes d’un coup, pour accompagner) et{' '}
          <b>picorer</b> (une note à la fois, pour une mélodie ou un riff). Les deux se font avec le médiator, et on peut aussi les faire
          aux doigts.
        </p>
        <h4>Les deux sens du médiator</h4>
        <Figure caption="Coup descendant ↓ : on part de la corde grave (6) vers l’aiguë (1). Coup montant ↑ : on revient.">
          <PickDirections />
        </Figure>
        <SymbolTable
          head={['Symbole', 'Nom', 'Geste']}
          rows={[
            ['↓', 'Coup descendant', 'Le médiator va vers le sol : il croise les cordes de la plus grave à la plus aiguë.'],
            ['↑', 'Coup montant', 'Il revient vers le plafond : il croise d’abord les aiguës.'],
          ]}
        />
        <h4>Comment le faire</h4>
        <ul>
          <li>
            Pince le médiator entre le <b>pouce et le côté de l’index</b>, la pointe dépasse de quelques millimètres. Pas besoin de serrer
            fort.
          </li>
          <li>
            Le mouvement vient du <b>poignet</b> (comme pour tourner une poignée de porte), pas de tout le bras ni des doigts.
          </li>
          <li>Pour une note seule, le médiator touche la corde en l’effleurant : juste assez pour passer, sans s’enfoncer.</li>
        </ul>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Serrer le médiator trop fort : le poignet se crispe et le son est dur.</li>
            <li>Frapper trop profondément dans les cordes : on perd en vitesse et en précision.</li>
            <li>Immobiliser le poignet et jouer avec le bras entier.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercice (2 min)</b> : sur une corde à vide, joue « ↓ ↑ » en croches régulières, très lentement, en regardant ta main. Objectif
          : le même volume pour le ↓ et pour le ↑.
        </p>
        <TabPlayer
          steps={T.ALT_OPEN}
          bpm={70}
          ariaLabel="Huit croches sur la corde de Sol à vide, en alternant coup descendant et coup montant"
          caption="Corde de Sol à vide : ↓ ↑ ↓ ↑… Les flèches sont écrites au-dessus de chaque note."
        />
        <VideoLinks items={[{ label: 'Tenir son médiator et bien gratter', query: 'comment tenir son médiator guitare débutant' }]} />
        <GoTo to="technique" />
      </>
    ),
  },
  {
    id: 'alternate',
    title: 'Le picking en allers-retours',
    goal: 'Jouer des notes à la suite en alternant ↓ ↑, régulièrement, puis découvrir l’économie de médiator.',
    en: TECHNIQUES_EN['alternate']!,
    body: (
      <>
        <p>
          L’<b>alternate picking</b> (« picking alterné ») est la base de presque tout ce qui se joue vite : on alterne ↓ ↑ ↓ ↑ sans jamais
          s’arrêter, <b>même quand on saute une corde ou un temps</b>. La main droite fait un va-et-vient continu ; ce sont seulement les
          notes qu’elle touche qui changent. Les temps forts tombent en général sur un ↓, les contretemps sur un ↑.
        </p>
        <h4>Pourquoi ça sert</h4>
        <p>
          Un mouvement continu est plus rapide, plus économe et plus régulier qu’une main qui décide à chaque note « haut ou bas ? ». La
          régularité (même durée, même volume) compte plus que la vitesse.
        </p>
        <h4>Exercice : le 1-2-3-4</h4>
        <p>Un doigt par frette (index frette 1, majeur 2, annulaire 3, auriculaire 4), sur une corde, puis retour. Tout en ↓ ↑ strict.</p>
        <TabPlayer
          steps={T.ALT_CHROMATIC}
          bpm={72}
          ariaLabel="Exercice chromatique 1-2-3-4 puis 4-3-2-1 sur la corde de La, puis sur la corde de Mi grave, en picking alterné"
          caption="Commence à 60 BPM. N’accélère que si chaque note sonne propre et égale. Le clic des exercices du module Technique t’aide à tenir la régularité."
          bars={[8]}
        />
        <h4>L’économie de médiator</h4>
        <p>
          Quand tu changes de corde, l’alternance stricte oblige parfois à « sauter par-dessus » la corde suivante. L’
          <b>économie de médiator</b> (economy picking) fait l’inverse : si le mouvement va déjà dans le bon sens, on enchaîne deux coups
          dans la même direction pour changer de corde. Ici, une gamme de Sol majeur (Ré Mi Fa♯ | Sol La Si) :
        </p>
        <TabPlayer
          steps={T.ALT_STRICT}
          bpm={80}
          ariaLabel="Gamme de Sol majeur sur deux cordes en alternance stricte"
          caption="Alternance stricte : ↓ ↑ ↓ ↑ ↓ ↑, y compris au changement de corde."
        />
        <TabPlayer
          steps={T.ECONOMY}
          bpm={80}
          ariaLabel="Même gamme avec économie de médiator : deux coups descendants de suite au passage de corde"
          caption="Économie : au changement de corde, on fait deux ↓ d’affilée (Fa♯ puis Sol), ce qui évite le saut de corde."
        />
        <Callout title="Alternance ou économie ?">
          <p>
            Pas de camp à choisir : l’alternance stricte est la base à maîtriser d’abord ; l’économie est un outil pratique ensuite. Bien
            des guitaristes mélangent les deux.
          </p>
        </Callout>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Ne jouer que des ↓ pour aller plus vite : on plafonne vite.</li>
            <li>Accélérer trop tôt : on enregistre des erreurs au lieu de les corriger.</li>
            <li>Mouvement trop grand : le médiator doit juste dépasser les cordes, pas s’en éloigner.</li>
          </ul>
        </Callout>
        <GoTo to={['technique-picking', 'technique-economy']} />
      </>
    ),
  },
  {
    id: 'strumming',
    title: 'Le grattage',
    goal: 'Enchaîner ↓ et ↑ en continu sur un accord, en laissant la main « bouger tout le temps ».',
    en: TECHNIQUES_EN['strumming']!,
    body: (
      <>
        <p>
          Gratter, c’est le même va-et-vient que l’alternate picking, mais sur plusieurs cordes à la fois. L’idée-clé : la main{' '}
          <b>ne s’arrête jamais</b>. Elle descend sur chaque temps et remonte entre les temps, qu’elle touche les cordes ou non. Un coup « à
          vide » (on passe sans toucher) est tout aussi important qu’un coup joué.
        </p>
        <TabPlayer
          steps={T.STRUM_C}
          bpm={80}
          ariaLabel="Un motif de grattage sur l’accord de Do : descendants sur toutes les cordes, montants sur les trois cordes aiguës"
          caption={
            <>
              Un motif simple sur Do. Les ↓ prennent presque toutes les cordes, les ↑ seulement les trois ou quatre cordes aiguës : le coup
              montant est naturellement plus léger.
            </>
          }
        />
        <ul>
          <li>Garde le poignet souple et le coup léger ; l’avant-bras bouge peu.</li>
          <li>Varie la force pour donner du relief : un peu plus fort sur les temps forts.</li>
          <li>Compte à voix haute « 1 et 2 et 3 et 4 et » : les ↓ tombent sur les chiffres, les ↑ sur les « et ».</li>
        </ul>
        <Callout title="Aller plus loin">
          <p>
            Les motifs de grattage, la lecture des flèches et le travail du rythme sont développés dans le cours{' '}
            <a href="#/bases/rhythm">Le rythme</a>.
          </p>
        </Callout>
        <p>
          <b>Erreurs fréquentes</b> : arrêter la main pour « replacer » un coup, gratter toutes les cordes à chaque fois (même les graves
          qui ne font pas partie de l’accord), accélérer quand c’est difficile au lieu de ralentir.
        </p>
        <GoTo to="rhythm" />
      </>
    ),
  },
  {
    id: 'fingerpicking',
    title: 'Le fingerpicking et les arpèges',
    goal: 'Jouer un accord note par note avec le pouce et les doigts, puis découvrir le principe du Travis picking.',
    en: TECHNIQUES_EN['fingerpicking']!,
    body: (
      <>
        <p>
          En <b>fingerpicking</b>, on joue avec les doigts de la main droite, qui se nomment : <b>p</b> (pouce), <b>i</b> (index), <b>m</b>{' '}
          (majeur), <b>a</b> (annulaire). Chaque doigt a « sa » corde : <b>p</b> sur les cordes graves (6, 5, 4), <b>i</b> sur la 3,{' '}
          <b>m</b> sur la 2, <b>a</b> sur la 1. Un <b>arpège</b> est un accord joué note par note, au lieu d’être gratté.
        </p>
        <TabPlayer
          steps={T.ARPEGGIO_PIMA}
          bpm={84}
          ariaLabel="Arpège p i m a m i sur l’accord de Do, répété deux fois"
          caption="Arpège sur Do : p-i-m-a-m-i, deux fois. Maintiens l’accord de Do avec la main gauche et laisse sonner."
          bars={[6]}
        />
        <h4>Le Travis picking</h4>
        <p>
          Le <b>Travis picking</b> est le style de base de la country et du folk : le pouce <b>alterne en continu deux notes de basse</b>{' '}
          (sans jamais s’arrêter) tandis que l’index et le majeur jouent la mélodie par-dessus. Le pouce est le « métronome » ; les doigts
          s’ajoutent ensuite. Voici un motif original sur Do puis Sol :
        </p>
        <TabPlayer
          steps={T.TRAVIS}
          bpm={88}
          ariaLabel="Motif de Travis picking : le pouce alterne deux basses, l’index et le majeur jouent les cordes aiguës, sur Do puis Sol"
          caption="Pouce seul d’abord : basse, basse, basse… Ajoute i et m ensuite. Mesure 1 : Do. Mesure 2 : Sol."
          bars={[8]}
        />
        <Callout title="Méthode">
          <ol>
            <li>Joue uniquement les basses du pouce (cordes 5 et 4 sur Do) jusqu’à ce que ce soit automatique.</li>
            <li>Ajoute l’index sur la corde 1, puis le majeur sur la corde 2.</li>
            <li>Ralentis le tempo à chaque changement d’accord.</li>
          </ol>
        </Callout>
        <p>
          <b>Erreurs fréquentes</b> : crisper la main (poignet qui bouge, doigts qui s’agitent), laisser le pouce s’arrêter, ne pas laisser
          sonner les notes de l’accord. <b>Exercice</b> : l’arpège ci-dessus, 5 minutes par jour, en ajoutant chaque semaine un nouvel
          accord (Sol, La mineur…).
        </p>
        <VideoLinks items={[{ label: 'Travis picking pour débutant', query: 'travis picking guitare folk débutant cours' }]} />
        <GoTo to="technique-fingerstyle" />
      </>
    ),
  },
  {
    id: 'muting',
    title: 'Les étouffés : palm mute, notes mortes',
    goal: 'Faire taire les cordes à volonté : palm mute, notes mortes, et étouffement par la main gauche.',
    en: TECHNIQUES_EN['muting']!,
    body: (
      <>
        <p>
          Savoir <b>arrêter</b> le son est aussi important que savoir le produire. Les étouffés donnent du relief et du rythme, et ils
          évitent que des cordes parasites résonnent.
        </p>
        <h4>Le palm mute (P.M.)</h4>
        <p>
          Tu poses le <b>tranchant de la paume</b> de la main droite sur les cordes, juste à côté du chevalet. Le son devient court, sourd,
          percussif. C’est un son typique du rock, du folk rythmique et du métal. Écrit « P.M. » sur la tablature.
        </p>
        <TabPlayer
          steps={T.PALM_MUTE}
          bpm={100}
          ariaLabel="Quatre croches étouffées au palm mute sur la corde de Mi grave, puis quatre croches libres"
          caption="Quatre notes étouffées, puis quatre libres. Entends la différence de durée."
          bars={[4]}
        />
        <ul>
          <li>
            Trop de pression ou main trop avancée vers le manche : le son est mat, sans hauteur. Trop loin du chevalet : pas d’étouffement.
          </li>
          <li>Déplace la main d’un millimètre à la fois jusqu’à ce que la note garde sa hauteur, mais soit courte.</li>
        </ul>
        <h4>Les notes mortes (x)</h4>
        <p>
          Une note <b>morte</b> est un « clac » sans hauteur : la main gauche effleure les cordes sans les appuyer, et la main droite
          gratte. Elle remplace le « coup de caisse claire » dans le grattage : sur les temps 2 et 4, on gratte l’accord étouffé.
        </p>
        <TabPlayer
          steps={T.DEAD_CHUCK}
          bpm={80}
          ariaLabel="Un accord de Do sur les temps 1 et 3, un coup étouffé sur les temps 2 et 4"
          caption="Accord, clac, accord, clac : on appelle ça un « chuck » ou une attaque percussive."
        />
        <h4>L’étouffement de la main gauche et de la main droite</h4>
        <ul>
          <li>
            <b>Main gauche</b> : relâcher la pression (sans lever les doigts) coupe la note instantanément. Le plat des doigts qui touche
            les cordes voisines les empêche de vibrer.
          </li>
          <li>
            <b>Main droite</b> : pose la paume ou les doigts sur les cordes que tu ne veux pas faire sonner, notamment les graves en arpège.
          </li>
        </ul>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Laisser sonner des cordes à vide qui ne font pas partie de l’accord.</li>
            <li>Poser toute la paume à plat : c’est le tranchant de la main, au niveau du chevalet, qui étouffe.</li>
          </ul>
        </Callout>
        <GoTo to="technique-muting" />
      </>
    ),
  },
  {
    id: 'legato',
    title: 'Le legato : hammer-on, pull-off, trilles',
    goal: 'Jouer deux notes avec une seule attaque, en n’utilisant que la main gauche.',
    en: TECHNIQUES_EN['legato']!,
    body: (
      <>
        <p>
          Le <b>legato</b> signifie « lié » : on ne pince que la première note, et la main gauche fait sonner les suivantes. Le son est plus
          coulant et plus doux. Deux gestes de base :
        </p>
        <SymbolTable
          rows={[
            ['h', 'Hammer-on (« marteau »)', 'Un doigt de la main gauche tombe sur une frette plus haute, sur une corde qui vibre déjà.'],
            [
              'p',
              'Pull-off (« arraché »)',
              'Un doigt quitte la frette en tirant légèrement la corde vers le bas ; la note plus grave (déjà préparée) sonne.',
            ],
          ]}
        />
        <h4>Hammer-on</h4>
        <p>Pince une corde (ici à vide), puis fais « tomber » un doigt sur la frette 2, juste derrière la frette, avec du peps.</p>
        <TabPlayer
          steps={T.HAMMER_ON}
          bpm={80}
          ariaLabel="Corde de Si à vide, puis hammer-on vers la frette 2, deux fois"
          caption="Seule la première note de chaque paire est pincée. La seconde est « tombée » par le doigt."
        />
        <h4>Pull-off</h4>
        <p>
          Avant de tirer, <b>les deux doigts doivent être posés</b> : celui qui va quitter la corde (frette 3) et, en dessous, celui qui
          tient la note finale. Quand tu libères le doigt en tirant vers le bas, la corde est déjà prête à sonner.
        </p>
        <TabPlayer
          steps={T.PULL_OFF}
          bpm={80}
          ariaLabel="Pull-off de la frette 3 vers la corde à vide, deux fois"
          caption="On pince la frette 3, puis on tire le doigt : la corde à vide sonne."
        />
        <h4>Le trille</h4>
        <p>
          Un <b>trille</b> alterne très vite entre deux notes, avec un hammer-on et un pull-off qui se répètent : on ne pince qu’une fois.
        </p>
        <TabPlayer
          steps={T.TRILL}
          bpm={80}
          ariaLabel="Trille entre les frettes 5 et 7 de la corde de Si, une seule attaque"
          caption="Une seule attaque, puis h-p-h-p-h-p. Garde le doigt de la frette 5 appuyé tout du long."
        />
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Hammer-on trop mou : la note sort faible. Frappe avec la pulpe, perpendiculairement à la corde.</li>
            <li>Pull-off qui « traîne » : pense à tirer légèrement vers le bas pour pincer la corde en partant.</li>
            <li>Notes de volume inégal : le legato demande de la force dans les doigts ; entraîne-toi quelques minutes par jour.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercice</b> : le trille entre deux frettes proches, sur chaque corde, en entendant le volume égal à chaque note.
        </p>
        <GoTo to="technique-legato" />
      </>
    ),
  },
  {
    id: 'slides',
    title: 'Les glissés',
    goal: 'Passer d’une frette à une autre sans relâcher la corde, vers le haut ou vers le bas.',
    en: TECHNIQUES_EN['slides']!,
    body: (
      <>
        <p>
          Un <b>glissé</b> (slide) consiste à déplacer le doigt sur la même corde, sans le décoller, en gardant la pression. On l’écrit{' '}
          <b>/</b> pour un glissé qui monte et <b>\</b> pour un qui descend.
        </p>
        <TabPlayer
          steps={T.SLIDES}
          bpm={70}
          ariaLabel="Glissé montant de la frette 2 à la 5 sur la corde de Sol, descendant de la 5 à la 2, puis deux glissés enchaînés sur la corde de Si"
          caption="Entends la corde « chanter » en passant par toutes les notes intermédiaires."
        />
        <ul>
          <li>Pince la première note, puis fais glisser le doigt vers la frette visée.</li>
          <li>Garde une pression ferme et constante, juste assez pour que la corde ne s’étouffe pas en route.</li>
          <li>
            Vise la frette d’arrivée : <b>arrête-toi pile derrière elle</b>, pas dessus ni plus loin.
          </li>
          <li>Le pouce de la main gauche accompagne le mouvement sans serrer.</li>
        </ul>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Lâcher la pression en glissant : la note meurt avant d’arriver.</li>
            <li>Trop appuyer : le doigt frotte et grince, le mouvement devient lent.</li>
            <li>Mal calculer la distance : regarde le manche au début, puis fie-toi aux repères de ta main.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercice</b> : choisis une corde, glisse de la frette 3 à la 5, puis de la 5 à la 8, en visant juste, les yeux sur le manche
          d’abord, puis sans regarder.
        </p>
        <GoTo to="technique-slides" />
      </>
    ),
  },
  {
    id: 'bends',
    title: 'Les bends et le vibrato',
    goal: 'Monter une note en tirant la corde, la relâcher, et lui donner de la vie avec le vibrato.',
    en: TECHNIQUES_EN['bends']!,
    body: (
      <>
        <p>
          Le <b>bend</b> (tiré) consiste à pousser la corde sur le côté pour tendre sa hauteur. Un <b>demi-ton</b> correspond à une frette
          plus haut, un <b>ton</b> à deux frettes. On l’écrit « b » (la note visée est notée ensuite), et « r » pour le <b>relâché</b>
          (release) qui ramène la note.
        </p>
        <TabPlayer
          steps={T.BENDS}
          bpm={70}
          ariaLabel="Bend d’un ton puis relâché, bend d’un demi-ton puis relâché, sur la corde de Si, frette 8"
          caption="Frette 8, bend d’un ton (comme si tu jouais la frette 10), relâché ; puis d’un demi-ton (comme la frette 9)."
        />
        <h4>Le geste</h4>
        <ul>
          <li>
            Utilise <b>plusieurs doigts</b> : si tu bendes avec l’annulaire (frette 8), appuie aussi avec l’index et le majeur sur les
            frettes en dessous. Plus de force, moins de risque de fausse note.
          </li>
          <li>
            Le mouvement vient de la <b>rotation du poignet</b> (comme tourner une clé), pas seulement des doigts.
          </li>
          <li>
            Pousse la corde <b>perpendiculairement au manche</b>, sans toucher la corde voisine : garde-lui de la place pour bouger.
          </li>
          <li>Contrôle la hauteur à l’oreille : joue la note cible normalement, puis essaie de l’atteindre en bendant.</li>
        </ul>
        <h4>Le vibrato</h4>
        <p>
          Le <b>vibrato</b> fait osciller légèrement la hauteur d’une note tenue : un petit bend répété, régulier. Sur la tablature :{' '}
          <b>~</b>. C’est la « voix » de la guitare solo.
        </p>
        <TabPlayer
          steps={T.VIBRATO}
          bpm={60}
          ariaLabel="Deux notes tenues avec vibrato, sur les cordes de Si et de Mi aigu"
          caption="Un balancement doux et régulier, ni trop large ni trop rapide."
        />
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Bend trop bas (sous-tendu) : la note sonne faux. Compare avec la vraie note.</li>
            <li>Bend « raté » par la main trop crispée : détends le pouce, relâche l’épaule.</li>
            <li>Vibrato trop rapide ou irrégulier : commence très lent, comme un balancement.</li>
          </ul>
        </Callout>
        <p>
          <b>Prudence</b> : les cordes fines (1, 2) sont plus faciles à bender ; en folk, avec des cordes plus épaisses, c’est plus
          physique. Sois patient et ne force pas jusqu’à te faire mal.
        </p>
        <GoTo to="technique-bends" />
      </>
    ),
  },
  {
    id: 'harmonics',
    title: 'Les harmoniques',
    goal: 'Produire des sons cristallins : harmoniques naturelles (frettes 12, 7, 5) et artificielles.',
    en: TECHNIQUES_EN['harmonics']!,
    body: (
      <>
        <p>
          Une <b>harmonique</b> est un son clair, flûté, obtenu en <b>effleurant</b> la corde sans l’appuyer. Le doigt empêche la corde de
          vibrer en un point précis (un « nœud »), et il ne reste que les vibrations qui passent par ce point.
        </p>
        <h4>Les harmoniques naturelles</h4>
        <Figure caption="Aux frettes 12, 7 et 5, le doigt se pose sur un nœud : au milieu de la corde, à un tiers, à un quart.">
          <HarmonicNodes />
        </Figure>
        <SymbolTable
          head={['Frette', 'Hauteur', 'Remarque']}
          rows={[
            ['12', 'Une octave au-dessus de la corde à vide', 'La plus facile et la plus sonore.'],
            ['7', 'Une octave + une quinte au-dessus', 'Aussi nette que la 12.'],
            ['5', 'Deux octaves au-dessus', 'Très aiguë ; moins facile à faire sonner.'],
          ]}
        />
        <p>
          Sur la tablature, une harmonique est entre chevrons : <b>&lt;12&gt;</b>.
        </p>
        <TabPlayer
          steps={T.HARMONICS_NATURAL}
          bpm={60}
          ariaLabel="Harmoniques de la corde de Mi grave, aux frettes 12, 7 et 5"
          caption="Frette 12 (octave), frette 7 (octave + quinte), frette 5 (deux octaves)."
        />
        <p>
          <b>Le geste</b> : pose le doigt de la main gauche <b>pile au-dessus de la barre de frette</b> (pas derrière comme pour une note
          normale), très léger. Gratte avec la main droite et <b>retire le doigt tout de suite</b> : c’est ce qui libère la vibration.
        </p>
        <TabPlayer
          steps={T.HARMONICS_ARPEGGIO}
          bpm={80}
          ariaLabel="Harmoniques à la frette 12 sur les six cordes, de la plus grave à la plus aiguë"
          caption="Les six cordes à la frette 12 : chacune sonne une octave au-dessus de sa note à vide."
        />
        <h4>Les harmoniques artificielles</h4>
        <p>
          Avec une <b>harmonique artificielle</b>, on peut produire une harmonique sur <b>n’importe quelle note</b>. La main gauche appuie
          normalement une note ; la main droite l’effleure <b>12 frettes plus haut</b> avec l’index, tandis que le pouce (ou l’annulaire)
          pince la corde. La note obtenue est une octave au-dessus de la note appuyée. Sur la tablature : « A.H. », avec le chiffre de la
          frette effleurée entre chevrons.
        </p>
        <TabPlayer
          steps={T.HARMONICS_ARTIFICIAL}
          bpm={60}
          ariaLabel="Trois harmoniques artificielles, qui sonnent chacune une octave au-dessus de la note appuyée"
          caption="Note appuyée à la frette 2 / 3 / 0 : la main droite effleure 12 frettes plus haut ; la note sonne à l’octave."
        />
        <p>
          La <b>harmonique « pincée »</b> du rock (le « cri » en solo) est un cousin : le pouce touche la corde juste après le médiator, ce
          qui fait ressortir un harmonique. Le geste demande de l’entraînement et se montre mieux qu’il ne se décrit.
        </p>
        <Callout title="Erreurs fréquentes">
          <ul>
            <li>Appuyer le doigt comme pour une note normale : la corde est étouffée et sonne mat.</li>
            <li>Rester sur la corde après l’attaque : retire le doigt tout de suite.</li>
            <li>Se tromper de position : l’harmonique de la frette 5 est très proche de la barre de frette, il faut viser juste.</li>
          </ul>
        </Callout>
        <VideoLinks
          items={[{ label: 'Harmoniques naturelles et artificielles', query: 'harmoniques guitare naturelles artificielles tuto' }]}
        />
        <GoTo to="technique-harmonics" />
      </>
    ),
  },
  {
    id: 'advanced',
    title: 'Pour aller plus loin et progression',
    goal: 'Reconnaître le sweep, le tapping et le tremolo picking, et savoir dans quel ordre travailler le reste.',
    en: TECHNIQUES_EN['advanced']!,
    body: (
      <>
        <p>
          Trois techniques <b>plus avancées</b> que tu rencontreras vite en écoutant de la guitare solo. Pas besoin de les maîtriser pour
          bien jouer : voici seulement de quoi les reconnaître et savoir par où commencer.
        </p>
        <h4>Le sweep picking</h4>
        <p>
          On « balaie » les cordes en un seul geste continu, comme un grattage, mais en jouant <b>une note par corde</b>, en général pour un
          arpège. Le médiator descend en traversant les cordes, chaque doigt de la main gauche prenant sa note à tour de rôle (un seul doigt
          à la fois), puis remonte. Voici un arpège de La mineur (La Mi La Do Mi) sur 5 cordes :
        </p>
        <TabPlayer
          steps={T.SWEEP_AM}
          bpm={60}
          ariaLabel="Arpège de La mineur sur cinq cordes, joué en balayage, montée puis descente"
          caption="↓ en montée, ↑ en redescente. À jouer très lentement d’abord : chaque note doit être étouffée par la suivante."
        />
        <p>
          <b>Conseil</b> : la main gauche doit relâcher chaque note à l’instant où la suivante sonne, sinon ça devient un accord flou.
        </p>
        <h4>Le tapping</h4>
        <p>
          La main droite vient <b>frapper</b> directement une frette avec un doigt (souvent le majeur), ce qui fait sonner la note comme un
          hammer-on. On enchaîne avec des pull-offs vers les notes de la main gauche. Ça permet de jouer des motifs trop larges ou trop
          rapides au médiator. Conseil : commence avec un son clair et sans effet, tape fermement avec la pulpe, et étouffe toujours les
          autres cordes avec la main droite.
        </p>
        <h4>Le tremolo picking</h4>
        <p>
          On répète <b>une même note très vite</b> en allers-retours serrés, pour obtenir un son continu et nerveux.
        </p>
        <TabPlayer
          steps={T.TREMOLO}
          bpm={60}
          ariaLabel="Seize doubles-croches répétées sur la même note, en alternant coup descendant et coup montant"
          caption="Un mouvement très petit, venant du poignet, relâché. Le but est la régularité, pas la force."
        />
        <Callout title="Avant de s’y mettre">
          <p>
            Ces trois techniques demandent déjà une bonne régularité de la main droite et de l’aisance à la main gauche. Si tu hésites,
            retourne à la leçon 2 : tout repose dessus.
          </p>
        </Callout>
        <h4>La progression conseillée</h4>
        <p>
          Voici un parcours raisonnable pour la guitare folk, à ton rythme (quelques minutes par jour valent mieux qu’une longue séance par
          semaine) :
        </p>
        <ol>
          <li>
            <b>Main droite d’abord</b> : le va-et-vient ↓ ↑ (leçons 1 à 3). C’est le socle du grattage <i>et</i> du picking.
          </li>
          <li>
            <b>Fingerpicking et arpèges</b> (leçon 4) : indispensables en folk.
          </li>
          <li>
            <b>Étouffés</b> (leçon 5) : ils rendent le jeu plus propre et plus musical.
          </li>
          <li>
            <b>Legato, glissés, bends, vibrato</b> (leçons 6 à 8) : l’expressivité, une technique à la fois.
          </li>
          <li>
            <b>Harmoniques</b> (leçon 9) : quand le reste est confortable ; c’est un plaisir plus qu’une nécessité.
          </li>
          <li>
            <b>Avancé</b> (leçon 10) : seulement si l’envie vient.
          </li>
        </ol>
        <Callout title="Principe général">
          <p>
            Une technique à la fois, lentement, avec le métronome. La précision d’abord, la vitesse viendra. Termine chaque séance sur un
            petit morceau qui te fait plaisir.
          </p>
        </Callout>
        <ul>
          <li>
            Pour lire les symboles (h, p, b, ~, x, &lt;12&gt;…) : <a href="#/bases/tabs">le cours Lire une tablature</a>.
          </li>
          <li>
            Pour t’entraîner avec des exercices guidés (changements d’accords, arpèges, tablatures) : le module{' '}
            <a href="#/technique">Technique</a>.
          </li>
          <li>
            Pour le rythme et les motifs de grattage : <a href="#/bases/rhythm">le cours Le rythme</a>.
          </li>
        </ul>
        <GoTo to={['technique-tremolo', 'technique-skipping', 'technique-sweep', 'technique-tapping']} />
      </>
    ),
  },
];

export const TECHNIQUES_COURSE: CourseDef = {
  id: 'techniques',
  group: 'play',
  title: 'Les techniques de guitare',
  blurb: 'Picking, grattage, arpèges, étouffés, legato, glissés, bends, harmoniques : le geste, les erreurs, un exercice.',
  lessons: LESSONS,
};
