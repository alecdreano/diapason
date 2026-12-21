import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, Photos, GoTo } from './blocks';
import { GUITARS_EN } from './GuitarsCourse.en';
import { AcousticAnatomy, BodyShapes, DecisionMap, ElectricAnatomy } from './figures/guitars';

const LESSONS: Lesson[] = [
  {
    id: 'families',
    en: GUITARS_EN.families!,
    title: 'Les trois grandes familles',
    goal: 'Distinguer guitare classique, folk et électrique, et savoir ce qu’il faut avec chacune.',
    body: (
      <>
        <p>
          Toutes les guitares se jouent à peu près de la même façon, mais on en distingue <b>trois grandes familles</b>. Ce qui les sépare
          le plus : le type de <b>cordes</b> et la façon dont le son est produit.
        </p>
        <SymbolTable
          head={['Famille', 'Cordes et son', 'À savoir']}
          rows={[
            [
              'Classique',
              'Cordes en nylon : son doux, rond, chaleureux.',
              'Les plus douces pour les doigts. Manche large, idéal pour le jeu aux doigts. Classique, flamenco, bossa, chansons douces.',
            ],
            [
              'Acoustique « folk »',
              'Cordes en acier : son brillant, puissant, qui porte.',
              'La compagne des chansons, grattées ou en arpèges. Cordes plus dures sous les doigts au début. C’est le choix par défaut de Diapason.',
            ],
            [
              'Électrique',
              'Cordes en acier, mais le corps est plein : le son vient des micros et d’un ampli.',
              'Manche fin, cordes souples, très agréable à jouer. Mais il faut un ampli et un câble en plus (voir plus bas).',
            ],
          ]}
        />
        <Callout title="Ne mélange pas les cordes">
          <p>
            Des cordes en acier tirent beaucoup plus fort sur le manche que le nylon. Ne monte <b>jamais</b> de cordes acier sur une guitare
            classique : tu risques de l’abîmer (chevalet, manche).
          </p>
        </Callout>
        <h4>Ce qu’il faut en plus</h4>
        <ul>
          <li>
            <b>Classique et folk</b> : rien pour commencer, à part un accordeur, quelques médiators (folk) et une housse ou un étui.
          </li>
          <li>
            <b>Électrique</b> : un <b>ampli</b> (un petit ampli d’étude suffit largement à la maison), un <b>câble jack</b>, un accordeur et
            une sangle. Certains amplis acceptent un casque, pratique si tu as des voisins.
          </li>
        </ul>
        <h4>Quelques variantes</h4>
        <ul>
          <li>
            <b>Électro-acoustique</b> : une folk (ou classique) avec un micro et un préampli intégrés, qu’on peut brancher à un ampli ou une
            sono. Utile sur scène ; inutile pour débuter. Débranchée, elle sonne comme une acoustique normale.
          </li>
          <li>
            <b>12 cordes</b> : six paires de cordes, un son brillant et riche. Plus dur à jouer : un deuxième instrument, pas une première
            guitare.
          </li>
          <li>
            Il existe aussi la guitare de jazz à caisse creuse, la guitare à résonateur (dobro), la basse, le ukulélé… On n’en parle pas
            ici.
          </li>
        </ul>
        <VideoLinks
          items={[
            {
              label: 'Guitare classique, folk ou électrique : les différences',
              query: 'différence guitare classique folk électrique débutant',
            },
            { label: 'Quelle première guitare choisir ?', query: 'quelle première guitare choisir débutant' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'anatomy',
    en: GUITARS_EN.anatomy!,
    title: 'Anatomie d’une guitare',
    goal: 'Connaître le nom des parties d’une guitare acoustique et d’une électrique.',
    body: (
      <>
        <p>
          Pour comprendre les conseils d’un vendeur ou d’un luthier (et les petites annonces), il faut connaître le vocabulaire. Voici une
          guitare acoustique, puis une électrique.
        </p>
        <Photos>
          <Photo id="acoustic" caption="Une guitare acoustique folk." />
          <Photo id="electric" caption="Une guitare électrique de type Stratocaster." />
        </Photos>
        <Figure caption="Guitare acoustique, vue de face.">
          <AcousticAnatomy />
        </Figure>
        <ul>
          <li>
            <b>Table</b> : la face avant de la caisse, celle qui vibre. C’est elle qui donne l’essentiel du son.
          </li>
          <li>
            <b>Éclisses et fond</b> : les côtés et le dos de la caisse.
          </li>
          <li>
            <b>Rosace</b> : le trou de résonance (et son décor autour).
          </li>
          <li>
            <b>Chevalet</b> : il tient les cordes sur la table. Le petit os ou plastique posé dessus s’appelle la <b>selle</b>.
          </li>
          <li>
            <b>Sillet</b> : la petite pièce en haut du manche qui guide les cordes vers la tête.
          </li>
          <li>
            <b>Manche, touche, frettes</b> : le manche porte la touche (la planche où l’on appuie), elle-même garnie de frettes métalliques.
          </li>
          <li>
            <b>Tête et mécaniques</b> : on tend les cordes en tournant les mécaniques.
          </li>
        </ul>
        <Figure caption="Guitare électrique à corps plein, vue de face.">
          <ElectricAnatomy />
        </Figure>
        <p>
          Sur l’électrique, le manche, la touche, les frettes et la tête sont les mêmes. Le reste change : le corps est plein (pas de
          rosace), et le son naît d’éléments électriques.
        </p>
        <ul>
          <li>
            <b>Micros</b> : des aimants entourés de fil qui captent la vibration des cordes. Le micro près du manche donne un son plus rond,
            celui près du chevalet un son plus mordant.
          </li>
          <li>
            <b>Sélecteur</b> : choisit le ou les micros utilisés.
          </li>
          <li>
            <b>Potentiomètres (« potards »)</b> : volume et tonalité (aigus).
          </li>
          <li>
            <b>Jack</b> : la prise où se branche le câble vers l’ampli.
          </li>
        </ul>
        <Callout title="Une pièce discrète et importante : l’âme">
          <p>
            Dans le manche, beaucoup de guitares (acoustiques à cordes acier et électriques) ont une tige métallique réglable, l’<b>âme</b>.
            Elle sert à régler la courbure du manche. Elle se règle une fois de temps en temps ; laisse faire un luthier si tu hésites.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'formats',
    en: GUITARS_EN.formats!,
    title: 'Tailles et formes',
    goal: 'Comprendre les tailles enfants, les formes de corps et les dimensions du manche.',
    body: (
      <>
        <h4>Les tailles pour enfants</h4>
        <p>
          Une guitare trop grande décourage vite : les doigts n’arrivent pas aux frettes, le bras se fatigue. Pour les enfants, on trouve
          surtout des guitares <b>classiques réduites</b> (les modèles folk ou électriques réduits existent, mais sont plus rares).
        </p>
        <SymbolTable
          head={['Format', 'Âge approximatif', 'Remarque']}
          rows={[
            ['1/4', 'environ 4 à 6 ans', 'Très petite : surtout pour essayer.'],
            ['1/2', 'environ 6 à 9 ans', 'Première vraie guitare d’enfant.'],
            ['3/4', 'environ 9 à 12 ans', 'Proche d’une taille adulte.'],
            ['4/4', 'à partir de 12 ans environ', 'La taille « adulte » standard.'],
          ]}
        />
        <Callout title="Prudence">
          <p>
            Les âges sont indicatifs : ce qui compte, c’est la <b>taille de l’enfant</b> (sa taille de bras et de main), pas sa date de
            naissance. Fais-le essayer : assis, il doit pouvoir poser la main gauche sur le manche sans tendre le bras à fond. Dans le
            doute, demande conseil en magasin.
          </p>
        </Callout>
        <h4>Les formes de corps acoustiques</h4>
        <p>
          La forme de la caisse influence le son (plus ou moins de graves) et le <b>confort</b> (plus la caisse est grande, plus elle est
          volumineuse contre le corps).
        </p>
        <Figure caption="Les grandes formes, de la plus petite à la plus grande. Proportions indicatives.">
          <BodyShapes />
        </Figure>
        <SymbolTable
          head={['Forme', 'En deux mots', 'Pour qui']}
          rows={[
            ['Parlor', 'Petite caisse, son plus doux et ciblé.', 'Petits gabarits, jeu au doigt, jeu à la maison.'],
            ['Concert / grand concert', 'Compacte et confortable.', 'Un bon choix pour débuter, surtout si tu es petit.'],
            ['OM / auditorium', 'Équilibrée, polyvalente.', 'Aussi à l’aise en arpèges qu’en accompagnement.'],
            ['Dreadnought', 'Grande, graves puissants, le « son folk » classique.', 'Beaucoup de grattés, chant. La plus courante.'],
            ['Jumbo', 'Très grande, gros volume sonore.', 'Plus encombrante : à essayer avant d’acheter.'],
          ]}
        />
        <h4>Les formes électriques</h4>
        <p>
          Les noms des modèles célèbres sont déposés par les marques : on parle donc de <b>« style »</b>. Ce sont surtout des différences de
          silhouette, de micros et de poids.
        </p>
        <SymbolTable
          head={['Style', 'Silhouette', 'Caractère']}
          rows={[
            ['Strat-style', 'Double échancrure, corps galbé.', 'Polyvalente, confortable ; 3 micros simples en général.'],
            ['Tele-style', 'Corps plat, une seule échancrure.', 'Son clair et incisif, construction simple et robuste.'],
            ['Les Paul-style', 'Corps épais, une échancrure, plus lourde.', 'Son plus rond et épais, adapté au rock et au blues.'],
            ['Double échancrure fine / « superstrat »', 'Manche fin, souvent un vibrato.', 'Plutôt rock dur et métal.'],
          ]}
        />
        <h4>Diapason, manche et sillet</h4>
        <ul>
          <li>
            Le <b>diapason</b> est la longueur de corde qui vibre (du sillet à la selle). À accordage égal, plus il est long, plus la corde
            est tendue et les frettes espacées. Il se situe en général <b>autour de 63 à 65 cm</b> ; certaines électriques ont un diapason
            un peu plus court (plus de confort pour les petites mains).
          </li>
          <li>
            La <b>largeur du manche</b> au sillet : la classique est la plus large (cordes plus espacées, aide pour les doigts mais demande
            plus d’écartement) ; la folk et l’électrique sont plus fines (le manche est plus confortable à empoigner).
          </li>
          <li>
            Sur les guitares acoustiques, le manche rejoint souvent la caisse à la <b>12e ou 14e case</b> : avec 14 cases, on accède mieux
            aux aigus.
          </li>
        </ul>
        <VideoLinks
          items={[
            {
              label: 'Formes de guitares acoustiques : dreadnought, OM, parlor',
              query: 'formes de guitare acoustique dreadnought OM parlor différences',
            },
            { label: 'Quelle taille de guitare pour un enfant ?', query: 'quelle taille de guitare classique pour un enfant 1/2 3/4' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'materials',
    en: GUITARS_EN.materials!,
    title: 'Matériaux et construction',
    goal: 'Savoir pourquoi deux guitares de même forme sonnent et coûtent différemment.',
    body: (
      <>
        <p>
          Le bois compte, mais pas autant que les publicités le laissent croire. Pour un débutant, deux points ont du sens : la <b>table</b>{' '}
          et la <b>qualité de fabrication</b>.
        </p>
        <h4>Acoustique : massif ou laminé ?</h4>
        <ul>
          <li>
            <b>Laminé</b> : plusieurs fines couches de bois collées, comme du contreplaqué. Robuste, stable, moins cher. Le son est correct
            mais moins riche.
          </li>
          <li>
            <b>Massif</b> : une planche pleine. Son plus ouvert, qui s’améliore souvent avec les années. Un peu plus fragile (humidité),
            plus cher.
          </li>
          <li>
            <b>Compromis courant</b> : une <b>table massive</b> avec le fond et les éclisses en laminé. C’est elle qui vibre le plus, donc
            c’est elle qui change le plus le son.
          </li>
          <li>« Tout massif » (table, fond, éclisses) : plus cher et plus sensible à l’humidité, rarement indispensable au début.</li>
        </ul>
        <h4>Quelques bois courants</h4>
        <SymbolTable
          head={['Bois', 'Où', 'Effet habituel']}
          rows={[
            ['Épicéa', 'Table', 'Très répandu : son clair, vif, dynamique.'],
            ['Cèdre', 'Table (surtout classique)', 'Son plus chaud et plus doux, répond vite.'],
            ['Acajou', 'Fond, éclisses, manche ; table de certaines folk', 'Son chaud, un peu plus resserré.'],
            ['Palissandre, érable', 'Fond et éclisses ; touche', 'Palissandre : graves riches. Érable : plus clair et plus direct.'],
            ['Aulne, frêne, tilleul…', 'Corps d’électrique', 'Une différence souvent fine, surtout audible quand on joue fort.'],
          ]}
        />
        <Callout title="Soyons honnêtes">
          <p>
            À budget égal, une guitare bien construite et bien réglée avec un bois « simple » sonnera et se jouera mieux qu’une guitare
            exotique mal finie. Ne te focalise pas sur le nom du bois.
          </p>
        </Callout>
        <h4>Électrique : le corps et les micros</h4>
        <ul>
          <li>
            Corps <b>plein</b> (les plus courantes) : peu de larsen, son précis, le son dépend surtout des <b>micros</b> et de l’ampli.
            Corps creux ou semi-creux : son plus aéré, plus de risque de larsen à fort volume.
          </li>
          <li>
            <b>Micros simples</b> : son clair et brillant, mais ils peuvent produire un ronflement. <b>Doubles</b> (humbucker) : son plus
            épais et plus silencieux. Pour le rock et le métal, on préfère souvent les doubles.
          </li>
        </ul>
        <p>
          Le prix reflète surtout <b>la finition, la précision des frettes, la qualité des mécaniques et du sillet</b>. Ce sont eux qui
          rendent la guitare agréable et accordée.
        </p>
      </>
    ),
  },
  {
    id: 'beginner',
    en: GUITARS_EN.beginner!,
    title: 'Ce qui compte pour un débutant',
    goal: 'Savoir ce qu’il faut vérifier avant de se décider, et éviter les pièges.',
    body: (
      <>
        <p>
          La meilleure guitare pour débuter est celle qu’on a <b>envie de reprendre chaque jour</b>. Cela tient presque toujours à la{' '}
          <b>jouabilité</b>.
        </p>
        <ul>
          <li>
            <b>Confort</b> : tu dois pouvoir la tenir assis sans te contorsionner. Une grande caisse (dreadnought, jumbo) peut gêner un
            petit gabarit.
          </li>
          <li>
            <b>Action</b> : la hauteur des cordes au-dessus des frettes. Trop haute, c’est dur et douloureux ; trop basse, ça « sonne mal »
            (cordes qui frisent). Elle se règle, voir plus loin.
          </li>
          <li>
            <b>Intonation</b> : la guitare doit sonner juste sur tout le manche. Test : la note jouée à la <b>12e case</b> doit être
            l’octave de la corde à vide (même note, une octave plus haut). Si elle est trop haute ou trop basse, l’intonation est mauvaise.
          </li>
          <li>
            <b>Taille de main</b> : mains petites, privilégie un manche fin et une caisse compacte ; mains grandes, un manche plus large ne
            gêne pas.
          </li>
          <li>
            <b>Mécaniques</b> : elles doivent tenir l’accord (les cordes ne se désaccordent pas toutes seules).
          </li>
        </ul>
        <h4>Gaucher ?</h4>
        <p>
          Il existe des guitares <b>pour gaucher</b>, mais le choix est plus restreint. Tu peux aussi jouer sur une guitare de droitier,
          comme beaucoup de gauchers. Ne te contente pas d’inverser l’ordre des cordes sur une guitare de droitier : le sillet et le
          chevalet sont taillés pour un sens précis, la guitare sonnera faux.
        </p>
        <h4>Budget</h4>
        <ul>
          <li>
            Évite les guitares « jouets » vendues très bon marché en grande surface : souvent injouables (manche tordu, cordes très hautes),
            elles découragent.
          </li>
          <li>
            Un modèle <b>d’entrée de gamme sérieux</b>, bien réglé, suffit largement pour progresser pendant des années.
          </li>
          <li>Prévoir un peu de budget pour les accessoires (accordeur, housse, ampli pour l’électrique) et, si besoin, un réglage.</li>
        </ul>
        <h4>Neuf ou occasion ?</h4>
        <ul>
          <li>
            <b>Neuf</b> en magasin : garantie, conseils, et on peut demander un réglage.
          </li>
          <li>
            <b>Occasion</b> : souvent une bonne affaire, mais essaie-la sur place. Regarde bien le <b>manche</b> (droit ?), les décollements
            de la table ou du chevalet, les fissures, les frettes usées. Si tu hésites, viens avec un ami qui joue.
          </li>
        </ul>
        <Callout title="Avant tout">
          <p>
            Une guitare chère mais mal adaptée t’ennuiera plus qu’une guitare simple mais agréable.{' '}
            <b>Essaie, compare, écoute ton ressenti.</b>
          </p>
        </Callout>
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'decide',
    en: GUITARS_EN.decide!,
    title: 'Mon choix en un coup d’œil',
    goal: 'Choisir une famille de guitare à partir de ce que tu veux jouer.',
    body: (
      <>
        <p>Pars de ce que tu as envie de jouer, pas de ce que les autres jouent. La réponse tient en une carte.</p>
        <Figure caption="Selon ce que tu veux jouer, la guitare qui te mènera le plus vite au plaisir.">
          <DecisionMap />
        </Figure>
        <h4>Pour t’aider à trancher</h4>
        <ul>
          <li>
            <b>Doigts qui font mal ?</b> Au début, le nylon (classique) est plus doux. Mais les doigts s’endurcissent en quelques semaines
            avec l’acier aussi.
          </li>
          <li>
            <b>Besoin d’un instrument qui sonne tout de suite, sans rien d’autre ?</b> Classique ou folk.
          </li>
          <li>
            <b>Envie de bruit, de distorsion ?</b> Électrique et son ampli : prévois ce budget dès le départ.
          </li>
          <li>
            <b>Tu es débutant complet et tu chantes ?</b> La folk est un bon point de départ : c’est aussi la guitare qu’utilise Diapason
            pour ses accords.
          </li>
        </ul>
        <Callout title="Tu peux changer d’avis">
          <p>
            Ce que tu apprends (accords, rythmes, lecture de tablatures) passe d’une guitare à l’autre. Un premier choix n’est jamais
            définitif.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Choisir sa première guitare selon son style', query: 'choisir sa première guitare selon le style de musique' },
            {
              label: 'Guitare électrique : ce qu’il faut acheter pour débuter',
              query: 'guitare électrique débutant ampli câble que acheter',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'shop',
    en: GUITARS_EN.shop!,
    title: 'Essayer en magasin et entretenir',
    goal: 'Savoir quoi vérifier sur une guitare, faire régler la tienne et en prendre soin.',
    body: (
      <>
        <h4>Checklist d’essai</h4>
        <ol>
          <li>
            <b>Tiens-la</b> assise puis debout (avec sangle). Confort, poids, bras, tout doit aller.
          </li>
          <li>
            <b>Regarde le manche</b> en visant du côté de la tête : il doit être <b>droit</b> (ou très légèrement creusé).
          </li>
          <li>
            <b>Passe le pouce sur le bord de la touche</b> : si des bouts de frettes dépassent et accrochent, c’est mal fini.
          </li>
          <li>
            <b>Accorde-la</b> (ou demande de l’accorder), puis joue <b>tous les accords que tu connais, en haut du manche aussi</b>. Les
            cordes doivent sonner franc, sans bourdonnement ni « frisement ».
          </li>
          <li>
            <b>Vérifie l’intonation</b> : joue la note à la 12e case sur chaque corde, puis la corde à vide. C’est la même note, à l’octave.
          </li>
          <li>
            <b>Écoute</b> les bruits parasites : vibration métallique, craquement (décollement ?), bourdonnement.
          </li>
          <li>
            <b>Électrique</b> : branche-la et tourne chaque potard, change de micro avec le sélecteur : pas de grésillement ni de coupure.
          </li>
          <li>
            Joue pendant <b>au moins dix minutes</b>. Une guitare qui plaît encore au bout de dix minutes est bien partie.
          </li>
        </ol>
        <Callout title="Demande un réglage">
          <p>
            Beaucoup de magasins vérifient ou règlent gratuitement ou à petit prix une guitare neuve. N’hésite pas à le demander avant
            l’achat.
          </p>
        </Callout>
        <h4>Le réglage (« set-up ») chez un luthier</h4>
        <p>Un set-up rend une guitare nettement plus agréable, même une guitare simple. Un luthier peut :</p>
        <ul>
          <li>régler la courbure du manche (l’âme) ;</li>
          <li>baisser (ou remonter) la hauteur des cordes au sillet et à la selle : c’est l’action ;</li>
          <li>régler l’intonation (surtout sur électrique) ;</li>
          <li>niveler et polir les frettes, nettoyer la touche, changer les cordes.</li>
        </ul>
        <h4>Entretien de base</h4>
        <ul>
          <li>
            <b>Humidité</b> : le bois bouge. Vise une pièce ni sèche ni humide (environ 40 à 60 % d’humidité). Évite radiateur, soleil,
            voiture en été.
          </li>
          <li>
            <b>Rangement</b> : dans son étui ou sa housse, ou sur un support à l’abri des chocs et de la chaleur.
          </li>
          <li>
            <b>Cordes</b> : essuie-les après usage ; change-les quand elles sonnent ternes ou sont difficiles à accorder.
          </li>
          <li>
            <b>Nettoyage</b> : un chiffon doux et sec suffit pour la caisse.
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'Comment tester une guitare avant de l’acheter', query: 'comment essayer et tester une guitare avant de l’acheter' },
            { label: 'Le réglage de guitare (set-up) expliqué', query: 'réglage guitare action manche luthier set-up expliqué' },
            { label: 'Entretien et humidité d’une guitare', query: 'entretien guitare acoustique humidité rangement' },
          ]}
        />
      </>
    ),
  },
];

export const GUITARS_COURSE: CourseDef = {
  id: 'guitars',
  group: 'gear',
  title: 'Choisir sa guitare',
  blurb: 'Classique, folk, électrique : les différences, les tailles et comment choisir simplement.',
  lessons: LESSONS,
};
