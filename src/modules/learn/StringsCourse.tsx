import { gaugeLabel, milsToMm, setsOf } from '@/data/courseStrings';
import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { ClassicalKnotFigure, GaugeFigure, PinBridgeFigure, PostWindingFigure, StringSectionsFigure } from './figures/strings';

const mm = (mils: number) => milsToMm(mils).toFixed(2).replace('.', ',');

const GaugeRows = ({ family }: { family: 'acoustic' | 'electric' }) => (
  <SymbolTable
    head={['Jeu', 'Cordes 1 → 6 (millièmes de pouce)', 'En bref']}
    rows={setsOf(family).map((s) => [
      s.name,
      `${gaugeLabel(s)}  (${s.mils.join(' · ')})`,
      `1re corde ≈ ${mm(s.mils[0])} mm, 6e ≈ ${mm(s.mils[5])} mm`,
    ])}
  />
);

const LESSONS: Lesson[] = [
  {
    id: 'families',
    title: 'Les familles de cordes',
    goal: 'Distinguer nylon, acier acoustique et acier électrique, et savoir ce que chaque matière change.',
    body: (
      <>
        <p>
          Une corde de guitare, ce n’est pas « une corde ». La <b>matière</b> décide du son, du toucher, de la durée de vie, et surtout de
          la <b>guitare sur laquelle on peut la monter</b>.
        </p>
        <Figure caption="Les aiguës sont des fils pleins ; les graves sont « filées » : un fil fin enroulé autour d’une âme. Sur une filée plate, le fil est aplati.">
          <StringSectionsFigure />
        </Figure>
        <SymbolTable
          head={['Famille', 'Pour quelle guitare', 'Son et toucher']}
          rows={[
            [
              'Nylon',
              'Classique (et flamenco)',
              'Son rond, doux ; toucher souple, doux pour les doigts. Aiguës en nylon, graves filées (cuivre ou argenté) sur une âme en nylon.',
            ],
            [
              'Acier — bronze 80/20',
              'Acoustique (folk)',
              'Très brillant et cristallin au début, mais il se ternit assez vite. Alliage de cuivre et de zinc, réputé « scintillant ».',
            ],
            [
              'Acier — phosphore-bronze',
              'Acoustique (folk)',
              'Plus chaud et plus rond ; en général plus durable que le 80/20. Le choix le plus répandu pour débuter.',
            ],
            [
              'Acier « traité » ou enrobé',
              'Acoustique ou électrique',
              'Une fine pellicule protège la corde : elle reste « neuve » plus longtemps, au prix d’un toucher un peu plus lisse et d’un prix plus élevé.',
            ],
            [
              'Acier — nickel',
              'Électrique',
              'Son équilibré, plutôt chaud ; la référence par défaut. Les graves sont filées en acier nickelé.',
            ],
            [
              'Acier — inox',
              'Électrique',
              'Plus brillant, plus résistant à la rouille ; peut paraître un peu plus « sec » au toucher et user les frettes un peu plus vite.',
            ],
          ]}
        />
        <p>
          <b>Tirants plats (« flatwound »)</b> : en une ligne, ce sont des cordes filées avec un fil plat, très lisses, au son rond et mat
          (jazz), avec moins de brillance et de sustain. Rares en débutant.
        </p>
        <p>
          <b>La durée de vie</b> dépend surtout du jeu (sueur, fréquence) : les cordes enrobées durent le plus, le bronze 80/20 et le nickel
          nu le moins.
        </p>
        <Callout title="Ne mets jamais de cordes en acier sur une guitare classique">
          <p>
            Une guitare classique est construite pour des cordes en <b>nylon</b>, bien moins tendues : en tout, un jeu d’acier tire souvent{' '}
            <b>à peu près deux fois plus fort</b>. Le chevalet, la table et le manche (sans tige de renfort réglable) risquent de se{' '}
            <b>déformer, de se décoller ou de casser</b>. Dans l’autre sens, des cordes en nylon sur une guitare à cordes acier ne risquent
            rien, mais ne tiennent pas bien et sonnent très mal.
          </p>
        </Callout>
        <p>
          Et une guitare acoustique ne se monte pas non plus avec des cordes d’électrique : plus fines et faites pour les micros, elles
          sonnent faiblement sur une acoustique.
        </p>
      </>
    ),
  },
  {
    id: 'gauge',
    title: 'Le calibre (ou tirant)',
    goal: 'Lire « .010–.046 » et comprendre ce que l’épaisseur change au confort, au volume et aux bends.',
    body: (
      <>
        <p>
          Sur un paquet, tu lis par exemple <b>.010–.046</b> : ce sont les diamètres de la corde la plus fine (la 1) et de la plus grosse
          (la 6), en
          <b> millièmes de pouce</b>. « .010 » = 0,010 pouce ≈ {mm(10)} mm. Plus le chiffre est grand, plus la corde est épaisse, plus elle
          est tendue au même accordage : c’est le <b>tirant</b>.
        </p>
        <Figure caption="Épaisseur comparée (à l’échelle) des cordes de trois jeux électriques. Une corde plus grosse est plus dure à presser.">
          <GaugeFigure />
        </Figure>
        <h3>Guitare acoustique</h3>
        <GaugeRows family="acoustic" />
        <h3>Guitare électrique</h3>
        <GaugeRows family="electric" />
        <p className="legend-text">
          Valeurs courantes ; elles varient un peu d’une marque à l’autre (la 3e corde, par exemple, est pleine ou filée selon le jeu). Les
          noms sont ceux qu’on voit sur les paquets, souvent en anglais.
        </p>
        <h3>Guitare classique</h3>
        <p>
          Le nylon se vend plutôt par <b>tension</b> : « <b>normal</b> » (ou « moyen ») et « <b>forte</b> » (« high tension »). La forte
          donne un son plus puissant et plus précis, mais demande plus de force. Pour débuter, la tension normale est le bon choix.
        </p>
        <SymbolTable
          head={['Effet', 'Cordes plus grosses', 'Cordes plus fines']}
          rows={[
            ['Volume et corps', 'Plus de volume et de sustain', 'Moins de volume ; peuvent « friser » si on gratte fort'],
            ['Confort', 'Plus dures à presser, doigts plus sollicités', 'Faciles à presser, moins de fatigue'],
            ['Bends et vibrato', 'Plus difficiles', 'Plus faciles'],
          ]}
        />
        <Callout title="Pour débuter">
          <ul>
            <li>
              <b>Acoustique</b> : extra-light ou custom light — c’est plus doux pour les doigts, et tu auras un son déjà très bien.
            </li>
            <li>
              <b>Électrique</b> : .009 ou .010. Le .009 facilite les bends ; le .010 est un bon compromis.
            </li>
            <li>
              <b>Classique</b> : tension normale.
            </li>
          </ul>
          <p>
            Changer beaucoup de calibre par rapport à celui monté d’origine modifie la tension sur le manche et la hauteur des cordes : si
            tu passes à un jeu nettement plus gros, fais vérifier le réglage par un luthier.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'choose',
    title: 'Comment choisir',
    goal: 'Trouver rapidement un jeu adapté à ta guitare et à ton envie.',
    body: (
      <>
        <p>Commence par ta guitare (la matière est imposée), puis affine avec ce que tu veux : confort, son, durée.</p>
        <SymbolTable
          head={['Ta guitare', 'Tu veux…', 'Pense à…']}
          rows={[
            ['Classique', 'Débuter, un son doux', 'Nylon, tension normale'],
            ['Classique', 'Plus de volume, jeu en concert', 'Tension forte (si le doigté suit)'],
            ['Folk / acoustique', 'Le confort d’abord', 'Extra-light ou custom light, phosphore-bronze'],
            ['Folk / acoustique', 'Un son brillant', 'Bronze 80/20 (à renouveler assez vite)'],
            ['Folk / acoustique', 'Que ça dure', 'Cordes enrobées / traitées'],
            ['Électrique', 'Débuter, bends faciles', '.009 en nickel'],
            ['Électrique', 'Un peu plus de corps', '.010 (ou .011 pour jouer en accordage plus grave)'],
            ['Électrique', 'Une corde moins sujette à la rouille', 'Inox, ou enrobées'],
          ]}
        />
        <Callout title="Une règle d’or">
          <p>
            Reste sur la même famille que celle montée par le fabricant tant que tu n’as pas de raison précise de changer. Essaie ensuite un
            seul paramètre à la fois (marque, matière <i>ou</i> calibre) pour comprendre ce qui change à l’oreille.
          </p>
        </Callout>
        <p>
          Beaucoup de guitares sont vendues avec des cordes d’entrée de gamme : tu verras souvent une vraie différence avec un jeu de
          qualité correcte, sans qu’il soit nécessaire de payer cher.
        </p>
      </>
    ),
  },
  {
    id: 'when',
    title: 'Quand les changer, et les entretenir',
    goal: 'Reconnaître une corde fatiguée et prolonger la vie des suivantes.',
    body: (
      <>
        <p>Il n’y a pas de calendrier universel : c’est l’usage qui décide. Change tes cordes si tu observes :</p>
        <ul>
          <li>
            un <b>son terne</b>, sans brillance, qui sonne « étouffé » même accordé ;
          </li>
          <li>
            un <b>accordage instable</b> : la guitare se désaccorde vite, ou sonne faux plus haut sur le manche (la corde n’est plus
            régulière) ;
          </li>
          <li>
            des cordes <b>rugueuses</b>, noircies, avec un dépôt sous les doigts ;
          </li>
          <li>
            de la <b>rouille</b>, ou des filets qui se détachent sur une corde filée ;
          </li>
          <li>
            une corde <b>aplatie</b> à l’endroit des frettes que tu utilises le plus ;
          </li>
          <li>
            une corde qui <b>casse</b> : remplace tout le jeu (ou au moins une paire cohérente) plutôt qu’une seule corde neuve parmi des
            vieilles.
          </li>
        </ul>
        <p>
          Comme repère très approximatif : quelques semaines à quelques mois pour quelqu’un qui joue régulièrement, plus longtemps avec des
          cordes enrobées, moins si tu transpires beaucoup.
        </p>
        <Callout title="Les faire durer">
          <ul>
            <li>Lave-toi les mains avant de jouer.</li>
            <li>
              <b>Essuie les cordes</b> avec un chiffon sec et propre après chaque séance (dessus, dessous, et le long de la corde).
            </li>
            <li>Range la guitare dans son étui ou sa housse, à l’abri de l’humidité et des écarts de chaleur.</li>
            <li>Des produits « nettoyant pour cordes » existent ; ils aident un peu, sans remplacer le chiffon.</li>
          </ul>
        </Callout>
      </>
    ),
  },
  {
    id: 'acoustic',
    title: 'Changer les cordes d’une acoustique',
    goal: 'Remplacer un jeu complet sur une guitare à chevalet à chevilles.',
    body: (
      <>
        <p>
          Il te faut : un jeu de cordes, une pince coupante, un chiffon, idéalement un <b>enrouleur de cordes</b> (petite manivelle, très
          pratique) et un accordeur. Compte une demi-heure la première fois.
        </p>
        <h3>1. Retirer les anciennes</h3>
        <p>
          <b>Détends</b> chaque corde en tournant la mécanique jusqu’à ce qu’elle soit lâche, <b>puis</b> libère-la (ne coupe pas une corde
          tendue : elle peut fouetter). Retire les chevilles du chevalet, d’un geste doux (au besoin avec l’encoche d’un enrouleur ou d’un
          outil prévu pour), et tire la corde.
        </p>
        <h3>2. Poser la nouvelle, côté chevalet</h3>
        <Photo id="bridgePins" caption="Les chevilles du chevalet : la rainure laisse passer la corde." />
        <Figure caption="Chevalet à chevilles vu de côté. La bille se cale sous le chevalet, contre la cheville.">
          <PinBridgeFigure />
        </Figure>
        <ul>
          <li>Prends la bonne corde (les paquets les numérotent ; la 6 est la plus grosse).</li>
          <li>
            Glisse la <b>bille</b> dans le trou, puis remets la cheville, <b>rainure orientée vers le manche</b> pour que la corde y passe.
          </li>
          <li>
            Tire doucement la corde vers le haut : la bille vient se caler contre la cheville (parfois on entend un petit « clac »). Si la
            cheville remonte, appuie dessus pendant que tu tires.
          </li>
        </ul>
        <h3>3. Enrouler à la mécanique</h3>
        <Figure caption="Vue de côté d’un fût de mécanique : un peu de mou, un pli vers l’intérieur, puis des tours qui descendent.">
          <PostWindingFigure />
        </Figure>
        <ul>
          <li>
            Passe la corde dans le trou du fût, laisse un peu de <b>mou</b> (2 à 3 cm environ de plus que la distance jusqu’à la mécanique).
          </li>
          <li>
            Plie la corde vers l’<b>intérieur</b> de la tête (vers le centre) et tourne la clé de façon à ce que les tours <b>descendent</b>{' '}
            sur le fût, sans se croiser. Environ <b>2 à 3 tours</b> pour une corde grave, <b>3 à 4</b> pour une aiguë : pas beaucoup plus,
            pas moins.
          </li>
          <li>Tends en gardant la corde bien dans l’encoche du sillet (du manche).</li>
        </ul>
        <h3>4. Accorder, tirer, couper</h3>
        <ul>
          <li>
            Accorde rapidement chaque corde, puis <b>tire doucement</b> sur chacune (vers le haut, au milieu) : les cordes neuves
            s’allongent et se désaccordent.
          </li>
          <li>
            <b>Accorde en plusieurs passes</b> : tu en fais trois ou quatre avant que ça tienne. C’est normal, ça ne veut pas dire que c’est
            raté.
          </li>
          <li>
            Quand tout tient, <b>coupe l’excédent</b> au ras de la mécanique à la pince (garde les yeux loin : un bout peut partir).
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'Changer les cordes d’une guitare folk (débutant)', query: 'changer les cordes d’une guitare folk débutant' },
            { label: 'Chevilles de chevalet, bille de la corde', query: 'changer cordes guitare acoustique chevilles chevalet bille' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'classical',
    title: 'Changer les cordes d’une classique',
    goal: 'Nouer les cordes nylon au chevalet et les enrouler sans accident.',
    body: (
      <>
        <p>
          Pas de chevilles ni de bille : sur une classique, les cordes sont <b>nouées</b> au chevalet. Le principe est le même qu’en
          acoustique, mais le nylon est plus souple et plus capricieux.
        </p>
        <Photo id="classicalBridge" caption="Un chevalet de guitare classique, cordes nouées." />
        <Figure caption="Schéma simplifié du nœud : suis aussi une vidéo pour voir le geste en vrai.">
          <ClassicalKnotFigure />
        </Figure>
        <ol>
          <li>
            <b>Détends</b>, retire l’ancienne corde, dénoue-la.
          </li>
          <li>
            <b>Au chevalet</b> : passe la nouvelle corde dans le trou du chevalet (de l’arrière vers l’avant, côté manche), et laisse
            dépasser une dizaine de centimètres. Fais le nœud (schéma ci-dessus), et <b>serre fort</b>, en tirant sur la longue partie. Sur
            les aiguës en nylon plein, on ajoute souvent une boucle de plus pour éviter que le nœud ne glisse.
          </li>
          <li>
            <b>À la mécanique</b> : même idée qu’à l’acoustique, avec le fût troué. Les cordes classiques demandent{' '}
            <b>quelques tours de plus</b> (3 à 4 pour les graves, plus pour les aiguës) car le nylon est glissant ; tu ne dois pas laisser
            trop de mou.
          </li>
          <li>
            <b>Accorde et tire</b>, plusieurs fois. Le nylon est <b>plus long à se stabiliser</b> que l’acier : compte plusieurs jours de
            petits rattrapages d’accordage. Ne t’inquiète pas si la guitare sonne faux le lendemain.
          </li>
          <li>Coupe l’excédent à la pince, en laissant 1 à 2 cm de réserve côté mécanique.</li>
        </ol>
        <Callout title="Reste doux">
          <p>
            Ne monte pas les cordes plus haut que l’accordage normal : le nylon est moins résistant que l’acier à la surtension, et une
            corde qui claque peut abîmer un chevalet.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Changer les cordes d’une guitare classique', query: 'changer les cordes guitare classique nœud chevalet' },
            { label: 'Nœud de chevalet, cordes nylon', query: 'nœud corde nylon guitare classique chevalet' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'electric',
    title: 'Changer les cordes d’une électrique',
    goal: 'Savoir quelle méthode suivre selon le chevalet, avec ou sans vibrato.',
    body: (
      <>
        <p>
          Le principe est le même (détendre, retirer, poser, enrouler, accorder, couper), seule change la façon de{' '}
          <b>fixer la corde à l’arrière</b>. Regarde ta guitare :
        </p>
        <SymbolTable
          head={['Chevalet', 'Comment la corde se fixe', 'À savoir']}
          rows={[
            [
              'Fixe avec cordier (type tune-o-matic)',
              'La corde passe dans le cordier, derrière le chevalet, et se retient par sa bille.',
              'Regarde dans quel sens passaient les anciennes cordes avant de les retirer, et fais pareil.',
            ],
            [
              'Fixe « hardtail » ou à passage par le corps',
              'La corde se glisse dans un trou, souvent depuis l’arrière du corps (ou du cordier), la bille se cale dans une bague.',
              'Pousse la corde jusqu’à la butée avant de tendre.',
            ],
            [
              'Avec vibrato (trémolo)',
              'La corde se fixe sur un bloc mobile, tenu par des ressorts ou un système de blocage.',
              'Voir ci-dessous.',
            ],
          ]}
        />
        <h3>Avec un vibrato</h3>
        <ul>
          <li>
            Si ton vibrato <b>flotte</b> (le chevalet est mobile), les cordes équilibrent les ressorts : en retirer toutes d’un coup
            bouleverse le réglage. <b>Change une corde à la fois</b>, en la remplaçant tout de suite.
          </li>
          <li>
            Sur un vibrato <b>bloqué</b> ou « calé contre le bois », l’exercice est plus simple, mais le réglage reste à ne pas toucher sans
            savoir.
          </li>
          <li>
            Avec un système à <b>blocage</b> (clés de serrage au sillet et au chevalet), la méthode est différente : regarde une vidéo
            spécifique à ton modèle.
          </li>
        </ul>
        <Callout title="L’intonation : c’est un réglage à part">
          <p>
            Après un changement de <b>calibre</b>, la guitare peut sonner faux plus haut sur le manche (ce qui se vérifie à la frette 12 :
            la note doit être exactement l’octave de la corde à vide). Régler l’<b>intonation</b> (la position de chaque selle) et la
            hauteur du manche, c’est le travail d’un luthier — il y gagnera du temps et toi de la patience. Un simple changement de marque à
            calibre égal n’a, en général, pas besoin de ça.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Changer les cordes d’une guitare électrique', query: 'changer les cordes guitare électrique débutant' },
            { label: 'Cordes sur une guitare avec vibrato', query: 'changer les cordes guitare électrique avec vibrato' },
            { label: 'Cordes sur une guitare à chevalet fixe (Les Paul)', query: 'changer cordes guitare tune-o-matic' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'tips',
    title: 'Astuces, entretien du manche, recyclage',
    goal: 'Faire ce changement proprement, et profiter du manche à nu pour le soigner.',
    body: (
      <>
        <h3>Tout changer, en général</h3>
        <p>
          Remplace le jeu <b>complet</b> : des cordes neuves à côté de vieilles ne sonnent pas pareil et s’accordent mal ensemble.
          L’exception : une corde qui casse en plein concert ou un vibrato flottant (voir la leçon précédente).
        </p>
        <h3>Dans quel ordre ?</h3>
        <p>
          Beaucoup de luthiers conseillent d’alterner <b>un côté puis l’autre</b> (6, 1, 5, 2…) pour que le manche ne soit pas tiré d’un
          seul côté ; d’autres préfèrent 6 → 1 pour s’y retrouver. Les deux marchent sur une guitare en bon état. Le plus important : ne pas
          tout détendre brutalement sur une guitare à vibrato flottant.
        </p>
        <h3>Profiter des cordes retirées</h3>
        <ul>
          <li>
            <b>Essuie la touche</b> avec un chiffon doux, légèrement humide si besoin, bien essoré. Un peu de saleté s’accumule contre les
            frettes.
          </li>
          <li>
            Pour une touche en <b>palissandre</b> ou en <b>ébène</b> (non vernie, assez foncée), tu peux appliquer très peu d’une huile ou
            d’un produit
            <b> spécial touche de guitare</b>, une ou deux fois par an environ si le bois semble sec. Sans excès, sur le bois seulement ;
            les touches vernies (érable souvent) n’en ont pas besoin. Évite les produits ménagers.
          </li>
          <li>
            Regarde si des <b>frettes</b> sont usées ou des chevilles de chevalet fêlées : signale-le à un luthier.
          </li>
          <li>
            Remets les cordes <b>pas trop tard</b> : laisser le manche sans tension longtemps n’est pas recommandé.
          </li>
        </ul>
        <Callout title="Sécurité">
          <p>
            Un bout de corde coupé est <b>pointu</b>. Garde les yeux loin de la tête pendant que tu tends, et ne laisse pas traîner les
            chutes (animaux, enfants).
          </p>
        </Callout>
        <h3>Recyclage</h3>
        <p>
          Les cordes en <b>acier</b> sont du métal : mets-les dans un petit sac ou enroule-les, puis dépose-les au point de collecte du
          métal (déchetterie), plutôt que dans la poubelle ordinaire. Les cordes en nylon vont en général aux ordures ménagères. Rien
          d’obligatoire : c’est un geste de bonne volonté.
        </p>
        <VideoLinks
          title="Pour aller plus loin en vidéo"
          items={[
            { label: 'Entretien de la touche de guitare', query: 'entretien touche guitare palissandre nettoyage changement cordes' },
            { label: 'Régler l’intonation (pour comprendre)', query: 'régler intonation guitare électrique frette 12' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
];

export const STRINGS_COURSE: CourseDef = {
  id: 'strings',
  group: 'gear',
  title: 'Les cordes',
  blurb: 'Quelles cordes choisir, comment les changer sur une acoustique, une classique ou une électrique.',
  lessons: LESSONS,
};
