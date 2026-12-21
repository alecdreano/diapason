import {
  CENTER_PAN_DB,
  EXPORT_EXAMPLE,
  bufferLatencyMs,
  bytesToMB,
  compressedSizeBytes,
  dbToAmplitude,
  dynamicRangeDb,
  pcmSizeBytes,
  roundTripLatencyMs,
} from '@/data/courseRecording';
import type { CourseDef, Lesson } from './Course';
import { RECORDING_EN } from './RecordingCourse.en';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { LevelScaleFigure, MicPlacementFigure, SignalChainFigure } from './figures/recording';

/** Nombre avec virgule décimale française. */
const n = (x: number, digits = 1): string => x.toFixed(digits).replace('.', ',');

const WAV_3MIN = bytesToMB(pcmSizeBytes(EXPORT_EXAMPLE.rate, EXPORT_EXAMPLE.bits, EXPORT_EXAMPLE.channels, EXPORT_EXAMPLE.seconds));
const MP3_3MIN = bytesToMB(compressedSizeBytes(EXPORT_EXAMPLE.mp3Kbps, EXPORT_EXAMPLE.seconds));

const LESSONS: Lesson[] = [
  {
    id: 'chain',
    title: 'Ce dont on a besoin',
    goal: 'Comprendre le chemin du son, de ta guitare jusqu’à ton ordinateur.',
    en: RECORDING_EN.chain!,
    body: (
      <>
        <p>
          Enregistrer, c’est transformer le son de ta guitare en <b>fichier</b> sur ton ordinateur. Entre les deux, il y a une chaîne de
          quelques maillons. Une fois que tu la connais, tout le reste du cours devient logique.
        </p>
        <Photo id="interface" caption="Une interface audio USB : tu y branches la guitare ou le micro." />
        <Figure caption="Chaque maillon a un rôle précis. L’interface audio est la pièce centrale.">
          <SignalChainFigure />
        </Figure>
        <SymbolTable
          head={['Maillon', 'Rôle', 'Exemples']}
          rows={[
            ['Source', 'produit le son', 'guitare folk, électro-acoustique, électrique'],
            ['Capteur', 'transforme le son en signal électrique', 'micro, micro piézo intégré, sortie jack'],
            ['Interface audio', 'amplifie le signal et le convertit en numérique', 'petit boîtier relié en USB'],
            ['Logiciel (DAW)', 'enregistre, organise, mixe', 'Audacity, GarageBand, Reaper…'],
            ['Écoute', 'te permet de t’entendre', 'casque fermé, enceintes'],
          ]}
        />
        <Callout title="Le minimum pour commencer">
          <p>
            Un ordinateur, un logiciel gratuit, un <b>casque</b>, et un moyen de capter ta guitare : un micro USB, ou une électro-acoustique
            / électrique branchée sur une interface. Tu n’as pas besoin de tout acheter d’un coup : on peut commencer petit et améliorer
            ensuite.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Home studio débutant : le matériel pour enregistrer une guitare',
              query: 'home studio débutant matériel enregistrer guitare',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'interface',
    title: 'L’interface audio',
    goal: 'Savoir à quoi sert une interface audio et ce qu’il y a sur ses prises.',
    en: RECORDING_EN.interface!,
    body: (
      <>
        <p>
          Un ordinateur sait traiter des nombres, pas des vibrations. L’<b>interface audio</b> fait le pont : elle reçoit le signal de ta
          guitare ou de ton micro, le <b>amplifie</b>, puis le <b>convertit en nombres</b> (convertisseur analogique → numérique). Elle fait
          aussi le chemin inverse pour ton casque.
        </p>
        <SymbolTable
          head={['Élément', 'Nom courant', 'À quoi ça sert']}
          rows={[
            ['Entrée XLR', 'entrée micro', 'brancher un micro ; elle contient un préampli micro'],
            [
              'Entrée jack Hi-Z',
              'entrée instrument',
              'brancher directement une guitare électrique ou électro-acoustique par un câble jack',
            ],
            ['Bouton Gain', 'réglage d’entrée', 'règle la force du signal envoyé à l’ordinateur (voir leçon sur les niveaux)'],
            ['+48 V', 'alimentation fantôme', 'alimente les micros à condensateur par le câble XLR'],
            ['Sortie casque', 'casque + volume', 'écouter ce que tu joues avec un bon convertisseur'],
            ['USB', 'liaison ordinateur', 'envoie le son à l’ordinateur et alimente souvent l’interface'],
          ]}
        />
        <Callout title="Hi-Z : pourquoi une entrée spéciale ?">
          <p>
            Une guitare électrique ou un piézo délivre un signal à <b>haute impédance</b> (« Hi-Z »). Sur une entrée classique (ligne ou
            micro), le son devient terne et faible. L’entrée <b>instrument</b> est faite pour ça : branche ta guitare là, pas sur l’entrée
            XLR.
          </p>
        </Callout>
        <p>
          <b>L’alimentation fantôme (+48 V)</b> : les micros à condensateur en ont besoin pour fonctionner. Elle passe par le câble XLR.
          Active-la <b>seulement si ton micro en a besoin</b> (lis sa fiche), et branche le micro <i>avant</i> de l’activer. Certains micros
          anciens ou à ruban peuvent être abîmés : en cas de doute, laisse-la éteinte.
        </p>
        <h4>Pourquoi pas la prise casque de l’ordinateur ?</h4>
        <ul>
          <li>L’entrée micro d’un ordinateur est faite pour la voix en visioconférence : peu de qualité, beaucoup de bruit de fond.</li>
          <li>Elle n’a ni préampli de qualité, ni entrée instrument, ni réglage de gain précis.</li>
          <li>
            Le <b>retard</b> entre ce que tu joues et ce que tu entends (latence) y est souvent plus difficile à maîtriser.
          </li>
        </ul>
        <Callout title="L’alternative simple : le micro USB">
          <p>
            Un <b>micro USB</b> contient lui-même le convertisseur : tu le branches directement à l’ordinateur, sans interface. C’est très
            pratique pour débuter avec une guitare folk. Limites : un seul micro à la fois, et on ne peut pas y brancher une guitare
            électrique. Si tu veux évoluer (plusieurs sources, électrique), l’interface offre plus de possibilités.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'C’est quoi une interface audio ? (débutant)', query: 'interface audio c’est quoi à quoi ça sert débutant' },
            { label: 'Alimentation fantôme 48V expliquée', query: 'alimentation fantôme 48V expliquée débutant' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'acoustic',
    title: 'Enregistrer une guitare acoustique',
    goal: 'Placer un micro et préparer la pièce pour obtenir un son naturel.',
    en: RECORDING_EN.acoustic!,
    body: (
      <>
        <h4>Deux grandes familles de micros</h4>
        <SymbolTable
          head={['Type', 'En deux mots', 'Pour une guitare folk']}
          rows={[
            [
              'Condensateur',
              'sensible, détaillé, capte les aigus fins ; demande le +48 V (sauf micro USB)',
              'le choix classique pour une acoustique : son précis et ouvert',
            ],
            [
              'Dynamique',
              'robuste, moins sensible, pas d’alimentation fantôme',
              'plus discret sur les détails, mais capte moins le bruit de la pièce ; utile dans une pièce peu traitée',
            ],
          ]}
        />
        <h4>Le placement</h4>
        <p>
          Il n’y a pas de position « magique » : <b>chaque guitare et chaque pièce sonnent différemment</b>. Mais un bon point de départ :
        </p>
        <Figure caption="Point de départ : micro à 15–30 cm, orienté vers la jonction manche / caisse (autour de la 12ᵉ frette).">
          <MicPlacementFigure />
        </Figure>
        <ul>
          <li>
            Place le micro à <b>15 à 30 cm</b>. Plus près : plus de graves et de détails, mais plus sensible aux petits bruits du jeu. Plus
            loin : plus de pièce, un son plus aéré mais plus lointain.
          </li>
          <li>
            Vise la <b>zone où le manche rejoint la caisse</b>, pas la rosace : devant la rosace, les graves s’accumulent et le son devient
            vite « bouffi ».
          </li>
          <li>
            <b>Teste</b> : enregistre dix secondes, écoute au casque, déplace le micro de quelques centimètres, recommence. C’est l’habitude
            la plus utile.
          </li>
        </ul>
        <h4>La pièce</h4>
        <ul>
          <li>
            Une pièce vide, aux murs nus, renvoie beaucoup d’écho (réverbération) : rideaux, tapis, canapé, livres ou coussins aident.
          </li>
          <li>Coupe ce qui fait du bruit : ventilateur, chauffage, frigo si possible, fenêtre ouverte sur la rue.</li>
          <li>Éloigne l’ordinateur du micro si son ventilateur est audible.</li>
        </ul>
        <Callout title="Électro-acoustique : le micro piézo intégré">
          <p>
            Beaucoup d’électro-acoustiques ont un capteur <b>piézo</b> sous le chevalet. Tu peux brancher la guitare sur l’entrée instrument
            (Hi-Z) de l’interface : c’est très simple, sans souci de pièce. Le son est plus « électrique » et moins naturel qu’avec un
            micro. Astuce : enregistre les deux (micro + piézo sur deux pistes) et dose à ton goût au mixage.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Où placer le micro pour enregistrer une guitare acoustique',
              query: 'placement micro guitare acoustique enregistrement home studio',
            },
            {
              label: 'Améliorer l’acoustique d’une pièce pour enregistrer (sans gros budget)',
              query: 'traitement acoustique home studio pas cher débutant',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'electric',
    title: 'Enregistrer une guitare électrique',
    goal: 'Choisir entre le branchement direct et le micro devant l’ampli.',
    en: RECORDING_EN.electric!,
    body: (
      <>
        <p>Pour une électrique, trois grandes solutions. Aucune n’est « la meilleure » : elles répondent à des situations différentes.</p>
        <SymbolTable
          head={['Méthode', 'Principe', 'Avantages / limites']}
          rows={[
            [
              'DI + simulateur',
              'guitare → câble jack → entrée Hi-Z de l’interface ; le son d’ampli est recréé par un logiciel',
              'silencieux (voisins, nuit), très simple, sons variés ; le rendu dépend du simulateur',
            ],
            [
              'Micro devant l’ampli',
              'on place un micro devant le haut-parleur de l’ampli',
              'son « vrai » d’ampli ; il faut pouvoir le faire jouer fort, et la pièce compte',
            ],
            [
              'Pédale multi-effets USB',
              'certaines pédales sont aussi une interface : un câble USB vers l’ordinateur',
              'pratique et tout-en-un ; vérifie que le modèle gère l’USB audio',
            ],
          ]}
        />
        <h4>Micro devant l’ampli</h4>
        <ul>
          <li>
            Place le micro <b>tout près du haut-parleur</b> (quelques centimètres, souvent contre la grille).
          </li>
          <li>
            Au <b>centre</b> du haut-parleur (la calotte) : son plus brillant et agressif. Vers le <b>bord</b> du cône : plus rond et plus
            doux. Entre les deux : un bon compromis.
          </li>
          <li>Un micro dynamique est le choix courant ici : il supporte les volumes forts.</li>
          <li>Bouge le micro de quelques centimètres : sur un ampli, ça change beaucoup.</li>
        </ul>
        <Callout title="DI et « re-amp »">
          <p>
            Astuce de pro, accessible : enregistre la guitare <b>sans effet</b> en direct. Tu pourras ensuite changer le son d’ampli virtuel
            après coup, sans rejouer la prise.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Enregistrer une guitare électrique en direct dans l’interface',
              query: 'enregistrer guitare électrique interface audio simulateur ampli débutant',
            },
            {
              label: 'Micro sur ampli guitare : placement du micro',
              query: 'placer un micro sur ampli guitare électrique centre bord haut-parleur',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'daw',
    title: 'Le logiciel d’enregistrement (DAW)',
    goal: 'Connaître les notions de base : pistes, armement, clic, casque.',
    en: RECORDING_EN.daw!,
    body: (
      <>
        <p>
          Le logiciel d’enregistrement s’appelle un <b>DAW</b> (« station de travail audio numérique »). Quelques exemples, présentés sans
          classement :
        </p>
        <ul>
          <li>
            <b>Audacity</b> : gratuit et open source ; simple pour enregistrer et couper.
          </li>
          <li>
            <b>GarageBand</b> : fourni gratuitement avec les ordinateurs Apple (Mac), facile à prendre en main.
          </li>
          <li>
            <b>Reaper</b> : logiciel complet proposé avec une période d’évaluation ; la licence est payante ensuite.
          </li>
        </ul>
        <Callout title="Prudence">
          <p>
            Les offres, versions et conditions (gratuité, essai, licence) changent. Lis les conditions sur le site officiel avant
            d’installer, et télécharge toujours depuis la page de l’éditeur.
          </p>
        </Callout>
        <h4>Les mots à connaître</h4>
        <SymbolTable
          head={['Mot', 'Sens', 'À savoir']}
          rows={[
            ['Piste', 'une « couche » enregistrée', 'une piste par instrument ou par prise'],
            ['Armer', 'activer l’enregistrement sur une piste', 'bouton rond, souvent rouge : sans lui, rien n’est enregistré'],
            ['Entrée', 'la prise de l’interface utilisée', 'à choisir dans les réglages de la piste (entrée 1, 2…)'],
            ['Clic', 'métronome du logiciel', 'te garde en rythme, indispensable pour plusieurs pistes'],
            ['Projet', 'fichier qui contient toutes les pistes', 'à enregistrer régulièrement'],
          ]}
        />
        <p>
          Dans les réglages audio du logiciel, choisis ton <b>interface</b> comme entrée <i>et</i> sortie, sinon le son sort par les
          haut-parleurs de l’ordinateur. Mets le <b>casque</b> : si le clic sort sur des enceintes, le micro le capte.
        </p>
        <VideoLinks
          items={[
            { label: 'Enregistrer sa guitare avec Audacity (tuto débutant)', query: 'Audacity enregistrer guitare tutoriel débutant' },
            { label: 'Enregistrer une guitare avec GarageBand', query: 'GarageBand enregistrer guitare acoustique tutoriel' },
            { label: 'Débuter avec Reaper', query: 'Reaper tutoriel débutant enregistrer guitare' },
          ]}
        />
      </>
    ),
  },
  {
    id: 'levels',
    title: 'Les niveaux : ni trop fort, ni trop faible',
    goal: 'Régler le gain pour éviter la saturation numérique.',
    en: RECORDING_EN.levels!,
    body: (
      <>
        <p>
          Le <b>gain</b> règle la force du signal à l’entrée. En numérique, il y a une limite stricte : <b>0 dBFS</b>. Au-delà, le son est
          <b> écrêté</b> : les pointes de l’onde sont coupées et ça crée une distorsion dure, <b>impossible à réparer</b> après coup.
        </p>
        <Figure caption="On vise des crêtes (les pointes les plus fortes) entre −12 et −6 dBFS : de la marge, sans trop de bruit.">
          <LevelScaleFigure />
        </Figure>
        <h4>Le décibel (dB), sans peur</h4>
        <p>
          Le dBFS mesure le niveau par rapport au maximum possible (0). Tout est donc <b>négatif</b> : plus on est proche de 0, plus c’est
          fort. Un changement de 6 dB double (ou divise par deux) l’amplitude du signal.
        </p>
        <SymbolTable
          head={['Niveau', 'Amplitude relative', 'Repère']}
          rows={[
            ['0 dBFS', n(dbToAmplitude(0), 2), 'maximum : au-delà, écrêtage'],
            ['−6 dBFS', n(dbToAmplitude(-6), 2), 'environ la moitié du maximum'],
            ['−12 dBFS', n(dbToAmplitude(-12), 2), 'environ un quart'],
            ['−20 dBFS', n(dbToAmplitude(-20), 2), 'un dixième'],
          ]}
        />
        <Callout title="Pourquoi pas le plus fort possible ?">
          <p>
            En 24 bits, la plage dynamique théorique est d’environ {n(dynamicRangeDb(24), 0)} dB : un signal à −12 dBFS reste très au-dessus
            du bruit de fond. Tu n’as donc <b>rien à gagner</b> à frôler 0, et beaucoup à perdre si une note plus forte arrive.
          </p>
        </Callout>
        <h4>Comment régler</h4>
        <ol>
          <li>Joue la partie la plus forte du morceau, comme tu la joueras vraiment.</li>
          <li>
            Tourne le <b>gain</b> de l’interface jusqu’à voir les crêtes se placer entre −12 et −6 dBFS dans le logiciel.
          </li>
          <li>Garde de la marge : tu joueras sans doute plus fort une fois « en vrai » que pendant le test.</li>
          <li>La plupart des interfaces ont un voyant qui s’allume en rouge en cas de saturation : si c’est le cas, baisse le gain.</li>
        </ol>
        <VideoLinks
          items={[
            {
              label: 'Régler le gain d’entrée pour enregistrer (niveaux, dBFS)',
              query: 'régler le gain enregistrement niveaux dBFS clipping débutant',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'latency',
    title: 'Latence et réglages audio',
    goal: 'Comprendre le retard entre ce que tu joues et ce que tu entends, et le réduire.',
    en: RECORDING_EN.latency!,
    body: (
      <>
        <p>
          La <b>latence</b> est le petit retard entre le moment où tu joues et celui où tu t’entends au casque, quand le son passe par
          l’ordinateur. À partir d’une dizaine de millisecondes, ça gêne ; au-delà, jouer en rythme devient pénible.
        </p>
        <h4>Le tampon (buffer)</h4>
        <p>
          L’ordinateur traite le son par petits paquets d’échantillons : le <b>tampon</b>. Plus il est grand, plus le calcul est fiable,
          mais plus le retard augmente :
        </p>
        <p>
          <b>latence (ms) = taille du tampon ÷ fréquence d’échantillonnage × 1000</b>
        </p>
        <SymbolTable
          head={['Tampon à 48 kHz', 'Latence d’un tampon', 'Aller-retour (≈ entrée + sortie)']}
          rows={[
            ['64 échantillons', `${n(bufferLatencyMs(64, 48000))} ms`, `${n(roundTripLatencyMs(64, 48000))} ms`],
            ['128 échantillons', `${n(bufferLatencyMs(128, 48000))} ms`, `${n(roundTripLatencyMs(128, 48000))} ms`],
            ['256 échantillons', `${n(bufferLatencyMs(256, 48000))} ms`, `${n(roundTripLatencyMs(256, 48000))} ms`],
            ['1024 échantillons', `${n(bufferLatencyMs(1024, 48000))} ms`, `${n(roundTripLatencyMs(1024, 48000))} ms`],
          ]}
        />
        <p>
          Les convertisseurs et le pilote ajoutent un peu : ce sont des estimations basses. À titre de comparaison, le son parcourt environ
          3,4 m en 10 ms.
        </p>
        <h4>Les bons réglages de départ</h4>
        <ul>
          <li>
            <b>Fréquence d’échantillonnage</b> : 44,1 kHz ou 48 kHz suffisent largement. Prends-en une et garde-la pour tout le projet.
          </li>
          <li>
            <b>Profondeur</b> : 24 bits pour enregistrer (plus de marge sur les niveaux).
          </li>
          <li>
            <b>Tampon</b> : petit (64–128) pour <b>enregistrer</b>, grand (512–1024) pour <b>mixer</b> quand on n’a plus à jouer. Si tu
            entends des craquements, augmente-le.
          </li>
        </ul>
        <Callout title="Le monitoring direct">
          <p>
            Beaucoup d’interfaces ont un bouton <b>Direct Monitor</b> : le son entre et ressort <b>immédiatement</b> dans ton casque, sans
            passer par l’ordinateur. Aucune latence ressentie. Attention : n’écoute pas aussi la piste du logiciel en même temps, tu
            entendrais un écho.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Latence audio : taille de buffer et monitoring direct expliqués',
              query: 'latence audio buffer size monitoring direct interface audio',
            },
          ]}
        />
      </>
    ),
  },
  {
    id: 'take',
    title: 'Ta première prise, pas à pas',
    goal: 'Enregistrer un morceau simple, en plusieurs pistes si tu veux.',
    en: RECORDING_EN.take!,
    body: (
      <>
        <ol>
          <li>
            <b>Accorde ta guitare</b> (voir l’accordeur de Diapason). Une guitare désaccordée est difficile à rattraper après coup.
          </li>
          <li>
            <b>Branche</b> tout, mets le casque, sélectionne l’interface dans le logiciel, <b>arme</b> une piste sur la bonne entrée.
          </li>
          <li>
            <b>Règle le gain</b> en jouant fort, crêtes entre −12 et −6 dBFS.
          </li>
          <li>
            <b>Mets le clic</b> à un tempo confortable (plus lent que tu crois) avec une mesure d’avance (« décompte »).
          </li>
          <li>
            <b>Enregistre plusieurs prises</b> du même passage, sans arrêter à la moindre erreur : compte les fautes, continue, recommence.
          </li>
          <li>
            <b>Réécoute</b> au casque, <b>garde la meilleure</b> et supprime le reste (ou garde-les en réserve).
          </li>
        </ol>
        <h4>Passer en multi-pistes</h4>
        <ul>
          <li>
            <b>Rythmique d’abord</b> : accords ou arpège de tout le morceau, sur une piste. C’est la base.
          </li>
          <li>
            <b>Puis un solo ou une mélodie</b> sur une nouvelle piste, en t’écoutant jouer la première.
          </li>
          <li>
            <b>Double-piste</b> : enregistre deux fois la même rythmique sur deux pistes, puis place-les à gauche et à droite. Ça « élargit
            » le son. Les deux prises ne seront pas identiques, c’est justement ce qui donne l’effet.
          </li>
        </ul>
        <Callout title="Ne cherche pas la perfection">
          <p>
            Une prise vivante avec une petite imperfection vaut mieux qu’une prise « parfaite » raide et recommencée vingt fois. Le but de
            cette première fois : <b>finir un enregistrement</b>. Tu t’améliores en en réalisant beaucoup, pas en retouchant le même sans
            fin.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Enregistrer en plusieurs prises et pistes (rythmique + solo)',
              query: 'enregistrer guitare multipistes rythmique solo double piste débutant',
            },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  {
    id: 'mix',
    title: 'Mixage de base, export et pièges',
    goal: 'Équilibrer ses pistes, exporter un fichier et éviter les erreurs fréquentes.',
    en: RECORDING_EN.mix!,
    body: (
      <>
        <h4>Un mixage simple en quatre gestes</h4>
        <ul>
          <li>
            <b>Volume</b> : équilibre chaque piste pour que tout reste audible, sans que le total ne dépasse 0 dBFS.
          </li>
          <li>
            <b>Panoramique (pan)</b> : place les pistes entre gauche et droite. Au centre, une piste est répartie à parts égales ; avec le
            pan à puissance constante, chaque côté reçoit environ {n(CENTER_PAN_DB)} dB. Pour un double-piste : une prise à gauche, l’autre
            à droite.
          </li>
          <li>
            <b>Égalisation (EQ) douce</b> : si le son est « boueux », baisse un peu les graves ; si c’est terne, remonte légèrement les
            aigus. Petits changements (quelques dB) : mieux vaut un bon placement de micro qu’un EQ violent.
          </li>
          <li>
            <b>Réverbération légère</b> : un peu d’espace donne de la vie, trop noie le son. Quand tu hésites, baisse-la.
          </li>
        </ul>
        <h4>Exporter</h4>
        <SymbolTable
          head={['Format', 'Pour quoi faire', `Exemple : 3 min, stéréo`]}
          rows={[
            ['WAV', 'qualité maximale, archivage, travail avec d’autres', `≈ ${n(WAV_3MIN)} Mo (44,1 kHz, 16 bits)`],
            ['MP3', 'partage, envoi, écoute sur téléphone', `≈ ${n(MP3_3MIN)} Mo (192 kbit/s)`],
          ]}
        />
        <p>
          Le WAV n’est pas compressé : son poids vaut fréquence × octets par échantillon × nombre de canaux × durée. Il pèse environ 10,6 Mo
          par minute en stéréo 44,1 kHz / 16 bits. Un enregistrement en 24 bits pèse une fois et demie plus.
        </p>
        <Callout title="Mon conseil">
          <p>
            Garde toujours un <b>WAV</b> de ta version finale, et fais le MP3 à partir de lui pour partager.
          </p>
        </Callout>
        <h4>Les pièges fréquents</h4>
        <SymbolTable
          head={['Problème', 'Cause probable', 'Que faire']}
          rows={[
            [
              'Souffle de fond',
              'ventilateur, chauffage, gain trop haut, pièce bruyante',
              'couper la source, rapprocher le micro, baisser le gain',
            ],
            [
              'Grésillement / bourdonnement',
              'câble de mauvaise qualité, boucle de masse, alimentation d’ordinateur portable',
              'changer de câble ou de prise, débrancher le chargeur pour tester',
            ],
            ['Larsen (sifflement)', 'micro qui capte les enceintes', 'écouter au casque, éloigner le micro'],
            ['Son déformé', 'gain trop fort (écrêtage)', 'baisser le gain et recommencer'],
            ['Piste vide', 'piste non armée ou mauvaise entrée', 'vérifier l’armement et l’entrée'],
            ['Projet perdu', 'plantage sans sauvegarde', 'enregistrer le projet souvent, copie de sécurité'],
          ]}
        />
        <VideoLinks
          items={[
            {
              label: 'Mixage de base pour un débutant : volume, pan, EQ, reverb',
              query: 'mixage débutant guitare volume panoramique égalisation reverb',
            },
            { label: 'WAV ou MP3 : quel format exporter', query: 'exporter WAV ou MP3 différence qualité' },
          ]}
        />
      </>
    ),
  },
];

export const RECORDING_COURSE: CourseDef = {
  id: 'recording',
  group: 'gear',
  title: 'S’enregistrer sur ordinateur',
  blurb: 'Micro, interface audio, logiciel, premières prises : de la guitare au fichier sur ton ordinateur.',
  lessons: LESSONS,
};
