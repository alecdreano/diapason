import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, GoTo } from './blocks';
import { CARE_EN } from './CareCourse.en';
import { ActionFigure, NeckReliefFigure, TrussRodFigure } from './figures/care';

const LESSONS: Lesson[] = [
  {
    id: 'enemies',
    en: CARE_EN['enemies']!,
    title: 'Les ennemis d’une guitare',
    goal: 'Connaître ce qui abîme une guitare et adopter le bon réflexe pour chacun.',
    body: (
      <>
        <p>
          Une guitare est surtout du <b>bois fin</b>, collé et verni. Elle supporte très bien qu’on la joue ; ce qu’elle supporte mal, ce
          sont les <b>changements brusques</b> et les chocs.
        </p>
        <SymbolTable
          head={['Ennemi', 'Ce qu’il provoque', 'Le bon réflexe']}
          rows={[
            [
              'Air trop sec',
              'Le bois se rétracte : frettes qui dépassent, table qui s’affaisse, fissures.',
              'Garder la guitare dans son étui avec un humidificateur en hiver (leçon 2).',
            ],
            [
              'Air trop humide',
              'Le bois gonfle : son étouffé, cordes qui rouillent plus vite, parfois collages qui travaillent.',
              'Éviter la cave et la salle de bains ; étui avec un produit absorbant si besoin.',
            ],
            [
              'Chaleur et soleil',
              'Vernis qui cloque, colle qui lâche, manche qui bouge.',
              'Jamais près d’un radiateur, derrière une vitre ou dans une voiture au soleil.',
            ],
            [
              'Chocs et chutes',
              'Fissures, tête cassée, chevalet qui se décolle.',
              'Un support stable ou l’étui fermé ; jamais appuyée contre un mur « en équilibre ».',
            ],
            [
              'Transpiration',
              'Cordes qui rouillent, touche qui s’encrasse, vernis qui s’use.',
              'Se laver les mains, essuyer cordes et manche après jeu (leçon 3).',
            ],
            [
              'Transport',
              'Chocs, variations de température et d’humidité d’un coup.',
              'Étui rigide ou bonne housse ; attendre avant de la sortir (leçon 4).',
            ],
          ]}
        />
        <Callout title="Le réflexe qui règle presque tout">
          <p>
            Quand tu ne joues pas, la guitare a <b>deux endroits sûrs</b> : <b>dans son étui</b> (fermé : l’air y change lentement), ou sur
            un <b>support ou un râtelier mural stable</b>, loin d’une fenêtre et d’un radiateur. Évite de la poser à plat sur un canapé et
            de l’adosser à un meuble.
          </p>
        </Callout>
        <p>
          Les <b>variations rapides</b> sont pires qu’un climat un peu imparfait mais stable : une guitare habituée à une pièce s’en
          accommode ; c’est le passage d’un extrême à l’autre qui la fait « travailler ».
        </p>
        <VideoLinks
          items={[
            { label: 'Les erreurs qui abîment une guitare', query: 'erreurs qui abîment une guitare acoustique conseils débutant' },
            { label: 'Où ranger sa guitare à la maison', query: 'où ranger sa guitare à la maison support mural étui' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'humidity',
    en: CARE_EN['humidity']!,
    title: 'L’humidité',
    goal: 'Savoir mesurer l’humidité de la pièce et reconnaître une guitare qui manque d’eau.',
    body: (
      <>
        <p>
          Le bois absorbe et rend de l’eau selon l’air ambiant. Les guitares <b>acoustiques</b> (table fine, bois massif) sont les plus
          sensibles ; une électrique à corps plein souffre moins, mais le manche et la touche réagissent aussi.
        </p>
        <Callout title="La plage raisonnable">
          <p>
            Vise environ <b>40 à 60 % d’humidité relative</b>, et une température de pièce normale. Ces chiffres sont des ordres de grandeur
            courants : certains fabricants donnent une fourchette légèrement différente (regarde la notice de ta guitare).
          </p>
        </Callout>
        <p>
          Pour savoir où tu en es, achète un petit <b>hygromètre</b> (un modèle simple suffit) et pose-le dans la pièce, ou mieux,{' '}
          <b>dans l’étui</b>. En hiver, chauffage allumé, l’air d’un appartement tombe facilement sous 40 %.
        </p>
        <h3>Les signes de sécheresse</h3>
        <ul>
          <li>
            <b>Les bouts de frettes dépassent</b> sur les bords du manche : en grattant le côté avec l’ongle, tu sens des « dents ». Le bois
            du manche s’est rétracté, pas les frettes.
          </li>
          <li>
            <b>La table s’affaisse</b> : elle semble creusée derrière le chevalet, ou le dos du chevalet se soulève.
          </li>
          <li>
            Les cordes sont soudain <b>plus basses</b> et le son grésille ; une <b>fissure fine</b> apparaît le long du bois.
          </li>
        </ul>
        <h3>Que faire ?</h3>
        <ul>
          <li>
            Un <b>humidificateur d’étui</b> (éponge ou gel, dans la rosace ou l’étui) : on le recharge régulièrement selon la notice. Ne
            l’égoutte pas dans la caisse : il ne doit jamais goutter.
          </li>
          <li>Remonter l’humidité de la pièce (récipient d’eau, humidificateur d’air), surtout en hiver.</li>
          <li>Ne pas faire sécher la guitare « d’un coup » au chauffage, ni la ré-humidifier trop vite.</li>
        </ul>
        <Callout title="Si tu vois une fissure ou un chevalet qui se soulève">
          <p>
            N’y mets <b>pas de colle toi-même</b>. Ramène la guitare à une bonne humidité doucement et montre-la à un luthier : une petite
            fissure traitée tôt reste une petite réparation.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Humidité et guitare acoustique : les bases', query: 'humidité guitare acoustique hygromètre humidificateur étui' },
            { label: 'Reconnaître une guitare trop sèche', query: 'guitare trop sèche frettes qui dépassent table affaissée signes' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'cleaning',
    en: CARE_EN['cleaning']!,
    title: 'Nettoyer sa guitare',
    goal: 'Savoir nettoyer le corps, le manche, les cordes et la quincaillerie sans rien abîmer.',
    body: (
      <>
        <p>
          Le principe : <b>doux, peu, et sec</b>. Un chiffon propre fait 90 % du travail ; les produits sont pour le dernier 10 %.
        </p>
        <h3>Après chaque séance</h3>
        <ul>
          <li>
            Essuie les <b>cordes</b> avec un chiffon sec : pince-les entre le tissu et glisse le long de chaque corde. La sueur et le gras
            sont ce qui les fait mourir (et rouiller).
          </li>
          <li>Essuie le manche (dos et touche), le corps à l’endroit du bras, la tête.</li>
        </ul>
        <h3>De temps en temps</h3>
        <SymbolTable
          head={['Zone', 'Comment', 'À éviter']}
          rows={[
            [
              'Corps (vernis)',
              'Chiffon microfibre propre ; si besoin, un produit prévu pour ton type de vernis (brillant, satiné ou huilé).',
              'Détergents ménagers, alcool, solvants ; frotter fort sur un vernis fragile.',
            ],
            [
              'Manche (dos)',
              'Chiffon sec, ou à peine humide. Sur un manche verni, même principe que le corps.',
              'Produit gras qui rendrait le manche collant.',
            ],
            [
              'Touche (bois nu)',
              'Retirer la crasse au chiffon ; de temps en temps, une fine couche d’un produit adapté aux touches en bois nu, puis essuyer l’excédent.',
              'Inonder le bois ; huiles alimentaires ; produits pour vernis sur le bois nu.',
            ],
            [
              'Cordes',
              'Essuyage régulier ; un produit pour cordes en petite quantité, sur le chiffon.',
              'Vaporiser sur la guitare : le produit coule sous les cordes et dans les frettes.',
            ],
            [
              'Mécaniques, chevalet, jack',
              'Chiffon sec ou coton-tige ; essuyer la poussière.',
              'Huiler à tout va ; certains produits attaquent les plastiques.',
            ],
          ]}
        />
        <Callout title="Ne jamais inonder">
          <p>
            Vaporise toujours <b>sur le chiffon</b>, jamais sur la guitare. L’eau ou le produit qui s’infiltre le long de la touche, sous
            les frettes ou dans la rosace abîme la colle et le bois. En cas de doute sur un produit : teste sur une zone discrète, ou
            demande à un luthier.
          </p>
        </Callout>
        <p>
          Le <b>meilleur moment</b> pour un nettoyage plus soigné : <b>quand tu changes les cordes</b>, puisque la touche est dégagée. Le
          changement lui-même est détaillé dans <a href="#/bases/strings">Les cordes</a>.
        </p>
        <VideoLinks
          items={[
            { label: 'Nettoyer sa guitare acoustique', query: 'comment nettoyer sa guitare acoustique corps manche touche' },
            { label: 'Nettoyer et hydrater la touche', query: 'nettoyer touche guitare palissandre ébène produit entretien' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'storage',
    en: CARE_EN['storage']!,
    title: 'Ranger et transporter',
    goal: 'Choisir le bon étui, voyager sans mauvaise surprise, et savoir quoi faire des cordes.',
    body: (
      <>
        <SymbolTable
          head={['Protection', 'Pour qui', 'Ce qu’elle fait']}
          rows={[
            ['Étui rigide', 'Voyages, trajets en transports', 'Meilleure protection des chocs ; plus lourd et plus encombrant.'],
            [
              'Housse rembourrée (« gigbag »)',
              'Trajets à pied, répétition',
              'Légère et pratique ; protège de la poussière et des petits chocs, bien moins d’un vrai écrasement. Plus elle est épaisse, mieux c’est.',
            ],
            ['Housse fine', 'Dépannage', 'Protège surtout de la poussière : pas suffisant pour la route.'],
          ]}
        />
        <h3>Voiture, train, avion</h3>
        <ul>
          <li>
            <b>Voiture</b> : ne laisse <b>jamais</b> la guitare dans une voiture chaude (soleil, été) ni dans une voiture très froide : la
            chaleur fait fondre la colle et cloquer le vernis ; le froid fait craqueler le vernis.
          </li>
          <li>
            <b>Après un grand écart de température</b> (hiver → pièce chauffée) : <b>laisse la guitare dans l’étui fermé</b> une heure ou
            deux avant de l’ouvrir, pour qu’elle s’adapte doucement.
          </li>
          <li>
            <b>Train</b> : garde-la avec toi, pas dans un porte-bagages où elle subit les chocs.
          </li>
          <li>
            <b>Avion</b> : les règles changent selon les compagnies, et il n’est pas toujours permis de monter en cabine avec une guitare.
            Renseigne-toi avant le voyage. En soute, un <b>étui rigide</b> est presque indispensable ; certains guitaristes détendent un peu
            les cordes, mais sans excès, et glissent du rembourrage autour du manche et de la tête.
          </li>
        </ul>
        <Callout title="Détendre les cordes ou pas ?">
          <p>
            Pour une guitare qu’on range <b>quelques jours ou semaines</b> : on ne détend pas, c’est inutile et les cordes sont déjà
            stables. Pour un <b>long stockage de plusieurs mois</b>, certains détendent un peu les cordes (sans tout retirer d’un coup) ;
            d’autres préfèrent laisser l’accord. Ce qui compte vraiment : un étui, une humidité correcte, et pas de grands écarts.
            <b> Retirer toutes les cordes d’un seul coup</b> sur certaines guitares peut modifier la tension du manche : fais-le corde par
            corde.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Voyager en avion avec une guitare', query: 'voyager en avion avec sa guitare étui cabine soute conseils' },
            { label: 'Choisir un étui ou une housse', query: 'choisir étui rigide ou housse guitare acoustique différence' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'small-fixes',
    en: CARE_EN['small-fixes']!,
    title: 'Les petits réglages sans risque',
    goal: 'Faire soi-même ce qui est simple et sans danger, et repérer ce qui demande un pro.',
    body: (
      <>
        <p>Ces gestes ne demandent qu’un tournevis adapté, de la douceur, et ne modifient pas la structure de la guitare.</p>
        <h3>À serrer doucement</h3>
        <ul>
          <li>
            <b>L’écrou des mécaniques</b> (autour du support de la mécanique, sur la tête) : s’il est desserré, la mécanique « grince » ou
            joue. Un tour léger à la clé adaptée, <b>sans forcer</b>.
          </li>
          <li>
            <b>Les vis de la mécanique</b> (au dos de la tête) : serre sans abîmer le bois.
          </li>
          <li>
            <b>L’écrou du jack</b> : si la prise bouge dans le corps, l’écrou s’est desserré.
          </li>
          <li>
            <b>Les vis de plaque</b> (plaque de protection, cache des composants sur une électrique) et <b>les boutons de sangle</b>.
          </li>
        </ul>
        <Callout title="Règle d’or">
          <p>
            Un petit quart de tour à la fois. Si une vis tourne dans le vide, <b>stop</b> : le trou est abîmé, c’est une réparation à faire
            faire (cure-dents + colle à bois par un pro, par exemple).
          </p>
        </Callout>
        <h3>Chasser un bruit parasite</h3>
        <p>Un grésillement ou un « bzzz » vient souvent d’une cause simple. Avance par élimination :</p>
        <ul>
          <li>
            <b>Une corde seule</b> : jouée à vide, puis frettée. Si le bruit disparaît quand tu appuies, il vient de la <b>frette</b> ou de
            la hauteur des cordes (leçon 6).
          </li>
          <li>
            <b>Toutes les cordes, à vide</b> : cherche à la tête (mécaniques lâches), au <b>sillet</b> (fente usée).
          </li>
          <li>
            <b>Une pièce qui vibre</b> : mécaniques, plaque, sangle, <b>étui posé près de la guitare</b>, ou même un bijou ou une boucle de
            ceinture. Pose la main sur les différentes parties en jouant pour trouver la coupable.
          </li>
          <li>
            <b>Cordes fatiguées ou mal montées</b> : elles manquent de justesse et sonnent « mortes ». Voir{' '}
            <a href="#/bases/strings">Les cordes</a>.
          </li>
        </ul>
        <h3>Repérer un chevalet qui se décolle</h3>
        <p>
          Sur une acoustique, le chevalet est <b>collé</b> sur la table. Regarde de côté : si tu peux glisser une{' '}
          <b>feuille de papier ou une carte fine</b> entre le chevalet et la table, même sur un seul côté, il se décolle. Ne tire pas dessus
          : <b>détends les cordes</b> et va chez un luthier <b>rapidement</b>.
        </p>
        <VideoLinks
          items={[
            { label: 'Trouver un bruit parasite (frisement)', query: 'guitare frise bruit parasite comment trouver la cause' },
            { label: 'Serrer écrous de jack et mécaniques', query: 'serrer mécaniques écrou jack guitare entretien simple' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'setup',
    en: CARE_EN['setup']!,
    title: 'Le réglage d’un luthier (set-up)',
    goal: 'Comprendre ce qu’on règle sur une guitare, et pourquoi on confie le truss rod à un pro.',
    body: (
      <>
        <p>
          Un <b>set-up</b> (« réglage ») : le luthier met la guitare au meilleur de sa jouabilité. Beaucoup de guitares neuves de série ont
          des cordes trop hautes ou une intonation moyenne : un bon réglage change le plaisir de jouer, surtout pour un débutant.
        </p>
        <h3>Ce qu’on règle</h3>
        <ul>
          <li>
            <b>L’action</b> : la hauteur des cordes au-dessus des frettes. Trop haute, jouer fatigue ; trop basse, ça frise.
          </li>
          <li>
            <b>La courbure du manche</b> (« relief »), réglée par le truss rod.
          </li>
          <li>
            <b>L’intonation</b> : justesse sur tout le manche. Une guitare juste à vide mais fausse à la 12e frette a un problème
            d’intonation (position du chevalet / de la selle).
          </li>
          <li>
            <b>Les frettes</b> : usées ou irrégulières, elles font frisoter ; on les ponce, les « nivelle » ou, en dernier recours, on les
            change.
          </li>
          <li>
            <b>Le sillet</b> : si ses fentes sont trop hautes, les premières cases sont dures ; trop basses ou usées, les cordes frisent à
            vide.
          </li>
        </ul>
        <h3>Le truss rod : à ne pas toucher sans savoir</h3>
        <Figure caption="Le truss rod est une tige métallique cachée dans le manche. Son écrou est visible sous un cache à la tête, ou dans la rosace, ou au pied du manche selon la guitare. Les points 1 à 5 sont les zones à contrôler régulièrement.">
          <TrussRodFigure />
        </Figure>
        <p>
          Les cordes tirent en permanence sur le manche et ont tendance à le <b>courber vers l’avant</b>. Le truss rod, une tige en acier,
          le <b>contre-balance</b> : en le serrant, on redresse le manche ; en le desserrant, on laisse plus de creux. Il règle donc la{' '}
          <b>courbure</b>. Tourner la clé de quelques degrés suffit parfois.
        </p>
        <Callout title="Pourquoi on te déconseille d’y toucher seul">
          <p>
            Trop serrer ou forcer peut <b>casser la tige, fissurer la touche ou abîmer le manche</b> : une réparation coûteuse. Il faut
            savoir dans quel sens tourner, de combien, et avoir la bonne clé. Si le manche te paraît mal réglé,{' '}
            <b>fais-le contrôler par un luthier</b> plutôt que d’essayer.
          </p>
        </Callout>
        <h3>Tester soi-même la courbure du manche</h3>
        <p>
          Tu peux <b>vérifier</b> (sans rien régler) :
        </p>
        <ol>
          <li>Accorde la guitare à sa hauteur normale.</li>
          <li>
            Appuie la 6e corde avec un doigt à la <b>1re frette</b>, et avec l’autre main à la <b>14e frette</b> (ou à la jonction du manche
            et du corps).
          </li>
          <li>
            Regarde l’espace entre la corde et la frette vers la <b>7e–8e frette</b>.
          </li>
        </ol>
        <Figure caption="La corde appuyée aux deux bouts joue le rôle de règle. Entre les deux, on doit voir un tout petit espace (de l’ordre de l’épaisseur d’une feuille cartonnée fine, soit quelques dixièmes de millimètre).">
          <NeckReliefFigure />
        </Figure>
        <h3>La hauteur des cordes à la 12e frette</h3>
        <Figure caption="Mesure de l’action : entre le haut de la 12e frette et le dessous de la corde. Sur une acoustique, on trouve souvent autour de 2 mm à la 1re corde et un peu plus (2,5 mm environ) à la 6e, mais cela dépend du style de jeu et du modèle.">
          <ActionFigure />
        </Figure>
        <h3>Ce qu’on peut demander</h3>
        <p>
          Tu peux demander un <b>« réglage complet »</b> : action, relief, intonation, sillet, nettoyage de la touche, contrôle des frettes,
          changement des cordes. Précise ton style (accords, doigts, médiator) et ce qui te gêne (« ça frise sur la 3e corde », « c’est dur
          au début du manche »). On le fait en général <b>une fois par an</b>, ou quand les saisons font bouger le bois.
        </p>
        <VideoLinks
          items={[
            { label: 'Le truss rod expliqué', query: 'truss rod expliqué courbure manche guitare ne pas toucher' },
            {
              label: 'Vérifier la courbure et la hauteur de cordes',
              query: 'vérifier courbure du manche et hauteur des cordes guitare acoustique',
            },
            { label: 'Qu’est-ce qu’un set-up de guitare ?', query: 'set-up guitare luthier réglage action intonation explication' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'checklist',
    en: CARE_EN['checklist']!,
    title: 'Check-list et quand voir un luthier',
    goal: 'Avoir un petit rituel d’entretien et savoir reconnaître le moment de consulter un pro.',
    body: (
      <>
        <SymbolTable
          head={['Quand', 'Quoi', 'Détail']}
          rows={[
            ['Après chaque séance', 'Essuyer', 'Cordes, manche, corps ; ranger dans l’étui ou sur un support stable.'],
            ['Chaque semaine', 'Coup d’œil', 'Hygromètre (hiver surtout) ; humidificateur d’étui à recharger ?'],
            [
              'Chaque mois',
              'Contrôle rapide',
              'Mécaniques et écrou de jack serrés ; chevalet bien collé ; frettes qui dépassent ? Nettoyer la touche.',
            ],
            [
              'Tous les 1 à 3 mois selon le jeu',
              'Cordes',
              'Changer quand elles sonnent ternes ou ne tiennent plus l’accord. Voir le cours « Les cordes ».',
            ],
            ['Une fois par an', 'Réglage', 'Set-up chez un luthier (leçon 6), surtout si tu changes de saison ou de climat.'],
          ]}
        />
        <h3>Quand consulter sans attendre</h3>
        <ul>
          <li>
            Un <b>chevalet qui se décolle</b> (de la lumière sous le bord).
          </li>
          <li>
            Une <b>fissure</b> dans la table, les éclisses ou le dos.
          </li>
          <li>
            Une guitare qui <b>ne reste pas juste</b> malgré des cordes neuves.
          </li>
          <li>
            Des cordes qui <b>frisent</b> partout ou sont devenues très dures à jouer.
          </li>
          <li>Un manche qui bouge ou se tord d’une saison à l’autre.</li>
          <li>
            Après un <b>choc ou une chute</b>, même si rien ne semble visible.
          </li>
        </ul>
        <Callout title="Choisir son luthier">
          <p>
            Demande ce qui est inclus dans un réglage, <b>avant</b> de confier la guitare. Un bon luthier explique ce qu’il fait et te
            montre le résultat. Si tu hésites sur ta propre guitare, les cours <a href="#/bases/guitars">Choisir sa guitare</a> et{' '}
            <a href="#/bases/strings">Les cordes</a> te donnent le vocabulaire.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Routine d’entretien d’une guitare', query: 'routine entretien guitare acoustique après chaque séance mensuel' },
            { label: 'Quand aller chez le luthier ?', query: 'quand aller chez le luthier guitare signes problème réglage' },
          ]}
        />
      </>
    ),
  },
];

export const CARE_COURSE: CourseDef = {
  id: 'care',
  group: 'gear',
  title: 'Entretenir sa guitare',
  blurb: 'Humidité, nettoyage, transport, petits réglages et quand voir un luthier.',
  lessons: LESSONS,
};
