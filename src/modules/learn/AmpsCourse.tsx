import type { CourseDef, Lesson } from './Course';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, Photos, GoTo } from './blocks';
import { AMPS_EN } from './AmpsCourse.en';
import { AmpPanelFigure, PedalOrderFigure, SignalChainFigure } from './figures/amps';

const LESSONS: Lesson[] = [
  {
    id: 'role',
    en: AMPS_EN.role!,
    title: 'À quoi sert un ampli',
    goal: 'Comprendre ce que fait un ampli et le trajet du son, de la guitare au haut-parleur.',
    body: (
      <>
        <p>
          Une guitare électrique, seule, ne fait presque pas de bruit : ses cordes en acier vibrent à peine dans l’air. Ce sont ses{' '}
          <b>micros</b> qui captent cette vibration et la transforment en un <b>signal électrique très faible</b>. L’<b>ampli</b> sert à
          renforcer ce signal pour qu’un <b>haut-parleur</b> puisse le transformer en son audible.
        </p>
        <Figure caption="Le trajet du signal. L’ampli est la pièce du milieu, mais le haut-parleur compte autant que lui.">
          <SignalChainFigure />
        </Figure>
        <p>
          Retiens une idée importante : <b>l’ampli fait partie de l’instrument</b>. Beaucoup de guitaristes disent que l’ampli est « la
          moitié du son ». Le même guitariste, avec la même guitare, sonnera différemment sur deux amplis. Il ne se contente pas d’augmenter
          le volume : il colore le son, et il réagit à ton jeu.
        </p>
        <Callout title="Le câble jack">
          <p>
            Le câble qui relie la guitare à l’ampli est un câble <b>jack</b> (6,35 mm) <b>mono</b>, blindé (il protège le signal fragile des
            parasites). Ce n’est pas un câble de casque : il ne faut pas les confondre.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Comment fonctionne un ampli de guitare, pour débutant',
              query: 'comment fonctionne un ampli guitare électrique débutant',
            },
            {
              label: 'Brancher sa guitare électrique pour la première fois',
              query: 'brancher guitare électrique ampli premier branchement débutant',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'types',
    en: AMPS_EN.types!,
    title: 'Les types d’amplis',
    goal: 'Distinguer lampes, transistors et numérique, combo et tête, et savoir ce qui convient à un débutant.',
    body: (
      <>
        <h4>Selon la technologie</h4>
        <SymbolTable
          head={['Type', 'Principe', 'Points forts / limites']}
          rows={[
            [
              'Lampes',
              'Amplification par tubes en verre',
              'Réaction vivante au jeu, saturation très appréciée. Plus cher, plus lourd, fragile, chauffe, lampes à remplacer un jour.',
            ],
            [
              'Transistors',
              'Amplification par composants électroniques',
              'Robuste, léger, abordable, très bon son clair. Sa saturation est souvent jugée moins chaleureuse, mais cela dépend beaucoup des modèles.',
            ],
            [
              'Modélisation',
              'Un processeur numérique imite des amplis et des effets',
              'Beaucoup de sons et d’effets dans un seul boîtier, sortie casque, souvent enregistrement facile. Les réglages peuvent être nombreux ; le ressenti sous les doigts est plus ou moins proche d’un vrai ampli selon le modèle.',
            ],
          ]}
        />
        <Callout title="« Lampes = meilleur » ?">
          <p>
            Pas forcément. Beaucoup de pros utilisent les lampes, mais les bons amplis à transistors ou à modélisation sont très utilisés
            aussi. Pour débuter, ce qui compte, c’est un ampli que tu <b>peux vraiment utiliser chez toi</b> et que tu as envie d’allumer.
          </p>
        </Callout>
        <h4>Selon la forme</h4>
        <ul>
          <li>
            <b>Combo</b> : l’ampli et le haut-parleur sont dans le même meuble. Simple, c’est le choix classique.
          </li>
          <li>
            <b>Tête + baffle</b> : la « tête » contient l’électronique, le « baffle » (ou enceinte) contient les haut-parleurs. On les relie
            par un câble d’enceinte. Plus encombrant et plus cher ; on le trouve surtout chez les guitaristes confirmés.
          </li>
          <li>
            <b>Mini-ampli de pratique</b> : petit, peu puissant, parfois alimenté par piles, avec une <b>prise casque</b> sur beaucoup de
            modèles. Idéal pour s’entraîner sans déranger.
          </li>
        </ul>
        <Callout title="Jouer au casque">
          <p>
            Une prise casque coupe le haut-parleur : tu t’entends seul. C’est pratique le soir, mais le casque s’écoute aussi à volume
            modéré (voir la leçon sécurité).
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Ampli à lampes, transistors ou numérique : les différences',
              query: 'ampli lampes transistors modélisation différences guitare',
            },
            { label: 'Combo ou tête et baffle, quelle différence', query: 'combo ou tête et baffle ampli guitare différence' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'power',
    en: AMPS_EN.power!,
    title: 'Puissance et haut-parleur',
    goal: 'Savoir ce que les watts changent vraiment et quelle puissance viser selon l’usage.',
    body: (
      <>
        <p>
          La puissance d’un ampli s’exprime en <b>watts (W)</b>. Intuition fausse très répandue : « le double de watts = le double de volume
          ». En réalité, il faut environ <b>dix fois plus de puissance</b> pour que le son paraisse à peu près <b>deux fois plus fort</b> à
          l’oreille. Passer de 15 W à 30 W s’entend, mais moins qu’on ne l’imagine.
        </p>
        <p>
          Ce que la puissance change surtout, c’est le <b>headroom</b> : la réserve avant que le son ne se mette à saturer. Un ampli
          puissant reste propre à fort volume ; un ampli peu puissant se met à saturer plus tôt, ce qui peut être voulu.
        </p>
        <Callout title="Ordres de grandeur (indicatifs)">
          <ul>
            <li>
              <b>Chez toi</b> : un ampli de 1 à 20 W est largement suffisant. Un petit ampli sonne bien à volume raisonnable ; un très gros
              ampli, lui, a souvent besoin d’être poussé pour bien sonner.
            </li>
            <li>
              <b>Répétition</b> avec un batteur : souvent autour de 30 à 50 W suffisent, davantage si le groupe joue très fort.
            </li>
            <li>
              <b>Scène</b> : souvent amplifié par la sono ; l’ampli sert alors de retour pour le guitariste. Beaucoup de scènes se font avec
              20 à 50 W, mais cela dépend du lieu et du style.
            </li>
          </ul>
        </Callout>
        <p>
          Le <b>haut-parleur</b> joue un rôle énorme dans le timbre. Sa taille (souvent 8, 10 ou 12 pouces, 12 pouces étant très courant) et
          son type changent la couleur du son. Un combo avec un seul haut-parleur de 12 pouces sert déjà de référence. Les modèles à deux ou
          quatre haut-parleurs sont plus imposants et plus lourds.
        </p>
        <p>
          Enfin, retiens : un ampli est <b>fait pour être entendu à un certain niveau</b>. Un ampli à lampes, notamment, a souvent un son
          qui s’épanouit plutôt fort ; on le trouve avec un bouton « master » qui permet de le saturer sans assourdir tout le monde.
        </p>
        <VideoLinks
          items={[
            { label: 'Combien de watts pour un ampli de guitare', query: 'combien de watts ampli guitare électrique choisir' },
            { label: 'Headroom et puissance d’un ampli, expliqués', query: 'ampli guitare puissance watts headroom expliqué' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'panel',
    en: AMPS_EN.panel!,
    title: 'La façade de l’ampli',
    goal: 'Savoir à quoi sert chaque bouton d’un ampli classique.',
    body: (
      <>
        <p>
          Chaque ampli est différent, mais on retrouve presque toujours les mêmes réglages. Voici une façade type (ton ampli n’aura sans
          doute pas tout, ou dans un autre ordre).
        </p>
        <Photos>
          <Photo id="ampSmall" caption="Un petit ampli d’étude." />
          <Photo id="ampPanel" caption="Une façade plus complète, avec effets." />
        </Photos>
        <Figure caption="Une façade type. Cherche ces noms sur ton ampli ; ils sont souvent écrits en anglais.">
          <AmpPanelFigure />
        </Figure>
        <SymbolTable
          head={['Réglage', 'Nom français', 'Ce qu’il fait']}
          rows={[
            ['Input', 'Entrée', 'Prise où l’on branche le câble jack venant de la guitare.'],
            ['Gain / Drive', 'Gain, saturation', 'Dose la saturation du son. Bas = son propre ; haut = son « sale » (crunch, distorsion).'],
            [
              'Volume / Master',
              'Volume',
              'Règle le niveau sonore de l’ampli. Sur certains amplis, deux boutons : gain (saturation) et master (volume final).',
            ],
            ['Bass', 'Basses', 'Graves : la rondeur et la profondeur. Trop : le son devient boueux.'],
            [
              'Mid',
              'Médiums',
              'Le « corps » du son, ce qui le fait ressortir dans un groupe. Trop peu : son creux ; trop : son nasillard.',
            ],
            ['Treble', 'Aigus', 'La brillance et l’attaque. Trop : son agressif, fatigant pour l’oreille.'],
            [
              'Presence',
              'Présence',
              'Ajoute de la brillance dans les très hauts aigus, différemment de « Treble ». Un peu comme un coup de lumière final.',
            ],
            ['Reverb', 'Réverbération', 'Simule l’écho d’une salle. Un peu donne de l’espace, beaucoup noie le son.'],
            [
              'Canal',
              'Canaux',
              'Plusieurs « sons » mémorisés. Typiquement : clean (propre), crunch (légèrement saturé), lead (très saturé).',
            ],
            [
              'Standby',
              'Attente',
              'Sur les amplis à lampes : met en veille la haute tension pendant que les lampes chauffent ou lors de pauses.',
            ],
          ]}
        />
        <Callout title="Un cadran de 0 à 10">
          <p>
            Les boutons sont gradués de 0 à 10 (ou 1 à 10), mais ce n’est <b>pas une unité standard</b> : « 5 » ne veut pas dire la même
            chose d’un ampli à l’autre. Ce sont des repères pour toi, pas des valeurs absolues.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Les boutons d’un ampli de guitare expliqués',
              query: 'les réglages d’un ampli guitare électrique gain volume basses médiums aigus',
            },
            { label: 'Régler les canaux clean et crunch d’un ampli', query: 'ampli guitare canal clean crunch lead comment utiliser' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'setup',
    en: AMPS_EN.setup!,
    title: 'Premiers branchements et sécurité',
    goal: 'Brancher et allumer un ampli sans risque, pour lui comme pour tes oreilles.',
    body: (
      <>
        <h4>Pas à pas</h4>
        <ol>
          <li>
            <b>Ampli éteint</b>, mets le <b>volume (master) à 0</b> et le gain bas.
          </li>
          <li>
            Branche le câble jack dans la <b>guitare</b>, puis dans l’<b>entrée (Input)</b> de l’ampli. Mets aussi le volume de la guitare à
            environ la moitié.
          </li>
          <li>
            Branche l’ampli au secteur et <b>allume-le</b> (Power). S’il est à lampes, laisse-le <b>chauffer une à deux minutes</b>, puis
            passe Standby sur « marche » si ton ampli en a un.
          </li>
          <li>
            Joue quelques notes en <b>montant le volume très progressivement</b> jusqu’à un niveau confortable.
          </li>
          <li>
            À la fin : <b>baisse le volume</b>, mets Standby sur attente (si présent), puis éteins l’ampli. Débranche le câble de la guitare
            pour la ranger.
          </li>
        </ol>
        <Callout title="Règles de sécurité à ne jamais oublier">
          <ul>
            <li>
              <b>Un ampli à lampes ne doit jamais fonctionner sans haut-parleur (ou charge) branché</b> : cela peut l’endommager gravement.
              Vérifie le câble d’enceinte d’une tête, et ne l’allume pas « pour voir ».
            </li>
            <li>
              <b>Ne touche jamais l’intérieur</b> d’un ampli, même éteint et débranché : les condensateurs d’un ampli à lampes peuvent
              garder une tension dangereuse. Fais-le faire par un technicien.
            </li>
            <li>
              Laisse un ampli à lampes <b>refroidir</b> avant de le déplacer, et ne le couvre pas (il chauffe).
            </li>
            <li>Un câble jack abîmé peut craquer ou couper : change-le au premier doute.</li>
            <li>Évite les rallonges et les prises surchargées ; tiens l’ampli à l’écart des liquides.</li>
          </ul>
        </Callout>
        <Callout title="Protège tes oreilles">
          <p>
            Les dégâts causés par un son trop fort sont <b>définitifs</b> et souvent invisibles au début (sifflements, sensation d’oreilles
            « bouchées » après une répétition). Joue à <b>volume modéré</b>, fais des pauses, et utilise des <b>bouchons d’oreilles</b>{' '}
            adaptés à la musique en répétition ou en concert. Tu dois pouvoir parler normalement à côté de l’ampli.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Allumer et éteindre un ampli à lampes (standby)', query: 'ampli à lampes standby allumer éteindre comment faire' },
            { label: 'Protéger ses oreilles de musicien : bouchons', query: 'bouchons d’oreilles musicien protection auditive répétition' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'tone',
    en: AMPS_EN.tone!,
    title: 'Régler un son',
    goal: 'Partir d’un réglage de base pour obtenir un son clair, crunch ou saturé, puis l’ajuster à l’oreille.',
    body: (
      <>
        <p>
          Il n’existe <b>pas de bon réglage universel</b> : l’ampli, la guitare, la pièce et tes goûts changent tout. Voici des{' '}
          <b>points de départ</b> sur un cadran de 0 à 10, à corriger à l’oreille. Commence toujours par un volume modéré.
        </p>
        <SymbolTable
          head={['Son', 'Gain', 'Basses / Médiums / Aigus']}
          rows={[
            ['Clair', 'Bas (1–3)', 'Autour de 5 / 5 / 5, un peu de reverb. Aigus un peu plus ouverts si le son est sourd.'],
            [
              'Crunch',
              'Moyen (4–6)',
              'Basses 4–5, médiums 5–6, aigus 5. Le son « croque » quand tu attaques fort et s’éclaircit quand tu joues doux.',
            ],
            ['Saturé', 'Haut (7–9)', 'Basses 4, médiums 5–6, aigus 5. Évite trop de basses : la saturation devient boueuse.'],
          ]}
        />
        <Callout title="Régler en soustrayant">
          <p>
            Quand un son te déplaît, ton premier réflexe est peut-être d’<i>ajouter</i> (plus d’aigus, plus de basses). Essaie plutôt de{' '}
            <b>retirer</b> : son trop agressif ? baisse les aigus plutôt que monter les basses. Son boueux ? baisse les basses. Son
            nasillard ? baisse les médiums. Tu obtiens un son plus clair et moins fort à écouter.
          </p>
        </Callout>
        <h4>Ne néglige pas ta guitare</h4>
        <ul>
          <li>
            Le <b>potard de volume de la guitare</b> agit sur la saturation : baisse-le un peu et un son saturé s’éclaircit, remonte-le et
            il se salit. Une même position de l’ampli donne ainsi plusieurs sons.
          </li>
          <li>
            Le <b>sélecteur de micros</b> change la couleur : micro manche = plus rond et chaud, micro chevalet = plus mordant et brillant,
            position médiane = un compromis.
          </li>
          <li>
            Ta façon de <b>jouer</b> (attaque douce ou forte) compte autant que les boutons.
          </li>
        </ul>
        <Callout title="Méthode">
          <p>
            Règle d’abord le gain, puis le volume, puis l’égalisation. Retouche <b>un seul bouton à la fois</b>, et écoute à plat, avec un
            morceau que tu connais. Si possible, vérifie le son à un volume proche de celui de la répétition.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Régler le son clair de son ampli', query: 'régler son clair ampli guitare électrique débutant' },
            { label: 'Régler un son crunch et saturé', query: 'régler son crunch saturé ampli guitare réglages' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'pedals',
    en: AMPS_EN.pedals!,
    title: 'Les pédales d’effets : les bases',
    goal: 'Reconnaître les pédales courantes et connaître l’ordre classique de la chaîne.',
    body: (
      <>
        <p>
          Une pédale se place entre la guitare et l’ampli : tu y branches un câble jack d’un côté (la guitare), un autre de l’autre
          (l’ampli), et tu l’actives du pied. Voici les plus courantes.
        </p>
        <SymbolTable
          head={['Pédale', 'Nom', 'Ce qu’elle fait']}
          rows={[
            [
              'Drive',
              'Overdrive / Distortion',
              'Ajoute de la saturation. L’overdrive est plus doux, la distorsion plus agressive ; les noms varient selon les marques.',
            ],
            [
              'Delay',
              'Écho',
              'Répète les notes, comme un écho : l’un de ses réglages règle la vitesse, un autre le nombre de répétitions.',
            ],
            ['Reverb', 'Réverbération', 'Simule l’acoustique d’une salle, d’un petit espace à une cathédrale.'],
            ['Chorus', 'Chorus', 'Double légèrement le son pour l’épaissir et le faire « scintiller ».'],
            ['Wah', 'Wah-wah', 'Une pédale à bascule qui balaye les fréquences et donne un effet « ouah ». Une pédale expressive.'],
            ['Tuner', 'Accordeur', 'Un accordeur dans la chaîne : on l’active pour s’accorder et il coupe le son (utile sur scène).'],
          ]}
        />
        <Photo id="pedalboard" caption="Un pédalier réel : les pédales sont rangées dans l’ordre du signal." />
        <Figure caption="L’ordre le plus courant. Ce n’est pas une loi : certains inversent pour un son particulier, et tu peux expérimenter.">
          <PedalOrderFigure />
        </Figure>
        <p>
          Pourquoi cet ordre ? Les effets qui <b>transforment la couleur</b> (wah, drive) passent en premier ; les effets d’<b>espace</b>{' '}
          (delay, reverb) en dernier, pour que l’écho répète le son déjà saturé, et non l’inverse. Un delay placé avant un drive donne un
          résultat plus brouillon.
        </p>
        <Callout title="La boucle d’effets">
          <p>
            Beaucoup d’amplis ont une <b>boucle d’effets</b> (Send / Return) : on y place delay et reverb, <i>après</i> le préampli, pour
            qu’ils ne soient pas écrasés par la saturation de l’ampli. Tu n’en as pas besoin pour commencer.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Les pédales d’effets pour débutants', query: 'pédales d’effets guitare électrique débutant expliqué' },
            { label: 'Ordre des pédales d’effets guitare', query: 'ordre des pédales d’effets guitare chaîne' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'care',
    en: AMPS_EN.care!,
    title: 'Entretien, dépannage et premier achat',
    goal: 'Résoudre les petits soucis courants et choisir un premier ampli avec méthode.',
    body: (
      <>
        <h4>Dépannage simple</h4>
        <SymbolTable
          head={['Symptôme', 'Cause probable', 'Que faire']}
          rows={[
            [
              'Ronflement, bourdonnement',
              'Parasites (éclairage, écran, prise), câble de mauvaise qualité, micros simples',
              'Éloigne-toi de l’écran ou de la lampe, change de câble ou de prise ; le bruit baisse souvent en tournant la guitare.',
            ],
            [
              'Crachotements quand tu bouges le câble',
              'Jack ou câble usé, mauvais contact',
              'Change le câble ; nettoie la prise ou fais-la vérifier si le problème persiste.',
            ],
            ['Grésillement en tournant un bouton', 'Potentiomètre encrassé', 'Fais-le nettoyer par un technicien.'],
            ['Pas de son', 'Câble débranché, volume à 0, ampli en standby', 'Vérifie ces trois points, puis essaie un autre câble.'],
            [
              'Son qui s’affaiblit, fait des bruits parasites (ampli à lampes)',
              'Lampes qui s’usent',
              'Les lampes sont un consommable : fais-les vérifier ou remplacer par un technicien.',
            ],
          ]}
        />
        <Callout title="Quand s’arrêter">
          <p>
            Odeur de brûlé, fumée, étincelles, claquement fort : <b>éteins et débranche</b>, puis va voir un technicien. Ne démonte rien
            toi-même.
          </p>
        </Callout>
        <p>
          Au quotidien : dépoussière avec un chiffon sec, ne pose rien dessus, range les câbles sans les plier trop serré, protège l’ampli
          de l’humidité et de la chaleur.
        </p>
        <h4>Choisir son premier ampli</h4>
        <ul>
          <li>
            <b>Où vas-tu jouer ?</b> Chez toi : un petit ampli (quelques watts à 20 W environ) suffit.
          </li>
          <li>
            <b>Prise casque</b> : pratique si tu joues le soir ou en appartement.
          </li>
          <li>
            <b>Un bon son clair</b> et un son saturé correct : essaie les deux.
          </li>
          <li>
            <b>Réglages simples</b> : gain, volume, trois boutons d’égalisation. Les nombreux menus servent plus tard.
          </li>
          <li>
            <b>Essaie-le avec une guitare</b> en magasin, à volume réaliste, et compare au moins deux ou trois modèles.
          </li>
          <li>
            <b>Budget</b> : préfère un modèle d’occasion ou d’entrée de gamme sérieux, plutôt que le plus petit prix à tout prix. Vérifie
            l’état avant d’acheter d’occasion.
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'Choisir son premier ampli de guitare électrique', query: 'choisir son premier ampli guitare électrique débutant' },
            { label: 'Bruits et ronflements sur un ampli : que faire', query: 'ampli guitare bruit ronflement grésillement solutions' },
          ]}
        />
      </>
    ),
  },
];

export const AMPS_COURSE: CourseDef = {
  id: 'amps',
  group: 'gear',
  title: 'Les amplis',
  blurb: 'Comprendre un ampli de guitare électrique : types, réglages, branchements, effets et premier achat.',
  lessons: LESSONS,
};
