import * as T from '@/data/courseTabs';
import type { CourseDef, Lesson } from './Course';
import { TAB_EN } from './TabCourse.en';
import { Callout, SymbolTable, TabPlayer, GoTo } from './blocks';

const LESSONS: Lesson[] = [
  {
    id: 'what',
    title: 'À quoi sert une tablature ?',
    goal: 'Comprendre ce que dit une tablature et ce qu’elle ne dit pas.',
    body: (
      <>
        <p>
          La <b>tablature</b> (« tab ») est une façon de noter la musique de guitare <b>sans savoir lire la partition</b> : au lieu de dire
          quelle note jouer, elle dit <b>où poser les doigts</b>. C’est un plan du manche.
        </p>
        <ul>
          <li>
            <b>Six lignes</b> = les six cordes. En haut, la corde aiguë (Mi aigu) ; en bas, la corde grave (Mi grave) : sur la page, « plus
            haut » veut dire « plus aigu ».
          </li>
          <li>
            Un <b>chiffre</b> sur une ligne = la frette à appuyer sur cette corde.
          </li>
          <li>
            On lit de <b>gauche à droite</b>, comme un texte.
          </li>
        </ul>
        <TabPlayer
          steps={T.OPEN_STRINGS}
          bpm={70}
          ariaLabel="Tablature : les six cordes à vide, de la plus grave à la plus aiguë"
          caption="Les six cordes à vide, de la grave à l’aiguë. Écoute : plus on monte sur la page, plus c’est aigu."
        />
        <Callout title="Ce qu’une tablature ne dit pas (toujours)">
          <p>
            Le <b>rythme</b>, parfois les doigts à utiliser, parfois l’intention. Dans un livre, des barres de rythme sont écrites sous les
            chiffres ; sur Internet, on s’aide souvent de l’enregistrement. Les leçons suivantes t’apprennent à tout décoder.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'numbers',
    title: 'Les chiffres : les frettes',
    goal: 'Lire un chiffre et comprendre pourquoi la même note s’écrit de plusieurs façons.',
    body: (
      <>
        <p>
          <b>0</b> veut dire « corde à vide ». <b>1</b>, « appuie dans la première case » (juste avant la première frette). <b>5</b>, «
          appuie dans la cinquième case ». Chaque case plus haut sur le manche = un <b>demi-ton</b> plus aigu.
        </p>
        <TabPlayer
          steps={T.CLIMB}
          bpm={90}
          ariaLabel="Tablature : une montée sur la corde de Sol, de la frette 0 à la frette 5"
          caption="Sur la corde de Sol : 0, 1, 2, 3, 4, 5. Six notes, chacune un demi-ton au-dessus de la précédente."
        />
        <p>
          Sur une guitare, une même note existe à plusieurs endroits. Ces six chiffres jouent <b>le même La</b> (à des octaves différentes)
          :
        </p>
        <TabPlayer
          steps={T.SAME_NOTE}
          bpm={70}
          ariaLabel="Tablature : la note La jouée à six endroits du manche"
          caption="Frette 5 de la corde grave = corde de La à vide. C’est ainsi qu’on accorde à l’oreille."
        />
      </>
    ),
  },
  {
    id: 'time',
    title: 'Le temps et les mesures',
    goal: 'Savoir ce que les barres verticales et les espaces racontent sur le rythme.',
    body: (
      <>
        <p>
          Les <b>barres verticales</b> séparent les <b>mesures</b> : de petits paquets de temps, comme des phrases. Dans la plupart des
          morceaux, une mesure compte quatre temps (« 4/4 ») : tu peux taper du pied en comptant 1-2-3-4.
        </p>
        <p>
          Une tablature simple ne note pas la durée de chaque chiffre. Dans les livres, de petits traits sous la tablature (des « queues »
          comme sur une partition) la précisent ; ailleurs, c’est l’espacement, ou l’oreille. Ici, nous indiquons la durée en temps sous
          chaque note :
        </p>
        <TabPlayer
          steps={T.DURATIONS}
          bars={T.DURATIONS_BARS}
          footer={T.DURATIONS_FOOTER}
          bpm={80}
          ariaLabel="Tablature avec durées : 1, 1, 2, puis ½, ½, ½, ½, 2"
          caption="Sous les notes : la durée en temps. ½ = deux notes par temps (des croches). Écoute et tape du pied."
        />
        <Callout title="Astuce de lecture">
          <p>
            Commence par lire <b>sans te soucier du rythme</b>, juste les notes. Quand tu les connais, accompagne-toi de l’enregistrement ou
            du métronome (sur <a href="#/">l’accueil</a>).
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'together',
    title: 'Plusieurs notes à la fois',
    goal: 'Lire des chiffres empilés : accords, arpèges, basse + mélodie.',
    body: (
      <>
        <p>
          Des chiffres <b>alignés verticalement</b> se jouent <b>ensemble</b> : c’est un accord. Dans l’exemple, on lit de bas en haut : un
          3 sur la corde de La, un 2 sur la corde de Ré, une corde de Sol à vide, un 1 sur la corde de Si, un Mi aigu à vide. C’est Do
          majeur.
        </p>
        <TabPlayer
          steps={T.CHORD_STRUM}
          bpm={80}
          ariaLabel="Tablature : accord de Do majeur gratté"
          caption="Accord gratté, tous les chiffres en même temps."
        />
        <p>
          Les mêmes notes, mais <b>l’une après l’autre</b> : c’est un <b>arpège</b>. Les chiffres ne sont plus empilés mais étalés.
        </p>
        <TabPlayer
          steps={T.CHORD_ARPEGGIO}
          bpm={90}
          ariaLabel="Tablature : arpège de Do majeur, montée puis descente"
          caption="Un arpège de Do majeur : on monte de la grave à l’aiguë, puis on redescend."
        />
        <p>
          Au-dessus de la tablature, on trouve souvent le <b>nom de l’accord</b> (Do, Sol…). C’est le même accord que dans un diagramme : le
          module
          <b> Accords</b> te donne le doigté.
        </p>
      </>
    ),
  },
  {
    id: 'song',
    title: 'Premier air : Frère Jacques',
    goal: 'Lire une mélodie entière, mesure après mesure, et la jouer.',
    body: (
      <>
        <p>
          On met tout ensemble avec un air que tu connais déjà (domaine public). Il se joue sur les trois cordes aiguës : aucune difficulté
          de doigts, juste de la lecture. Les <b>barres</b> séparent les mesures de 4 temps.
        </p>
        <TabPlayer
          steps={T.FRERE_JACQUES_1}
          bars={T.FRERE_JACQUES_1_BARS}
          bpm={100}
          ariaLabel="Tablature de Frère Jacques, première ligne"
          caption="Mesures 1 à 4 : « Frère Jacques, frère Jacques, dormez-vous ? dormez-vous ? »"
        />
        <TabPlayer
          steps={T.FRERE_JACQUES_2}
          bars={T.FRERE_JACQUES_2_BARS}
          bpm={100}
          ariaLabel="Tablature de Frère Jacques, seconde ligne"
          caption="Mesures 5 à 8 : « Sonnez les matines, sonnez les matines, ding, dang, dong »"
        />
        <Callout title="Pour t’entraîner">
          <p>
            Joue d’abord lentement (60 BPM), sans te presser. Le mouvement important : passer de la corde de Si (frettes 1 et 3) à la corde
            de Mi aigu, sans regarder.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'legato',
    title: 'Hammer-on et pull-off',
    goal: 'Lire h et p : jouer deux notes avec une seule attaque.',
    body: (
      <>
        <p>
          Les <b>liaisons</b> relient deux notes d’une même corde. Tu n’attaques que la première avec la main droite ; la seconde est jouée
          par ta main gauche seule.
        </p>
        <ul>
          <li>
            <b>h</b> comme <i>hammer-on</i> (« marteau ») : tu <b>laisses tomber</b> un doigt sur une frette plus haute, avec assez de force
            pour faire sonner la corde.
          </li>
          <li>
            <b>p</b> comme <i>pull-off</i> : tu <b>tires</b> le doigt de côté en quittant la corde, ce qui la fait sonner sur la frette plus
            basse déjà posée.
          </li>
        </ul>
        <TabPlayer
          steps={T.HAMMER_PULL}
          bpm={80}
          ariaLabel="Tablature : 5 h 8 p 5 sur la corde de Si"
          caption="5h8p5 : une seule attaque pour trois notes. On entend la deuxième et la troisième plus douces."
        />
        <Callout>
          <p>
            Sur une tablature, ces liaisons s’écrivent sur la ligne de la corde : <b>5h8</b>, <b>8p5</b>. Sur une partition, c’est une
            ligature arrondie entre les deux notes.
          </p>
        </Callout>
        <GoTo to="technique-legato" />
      </>
    ),
  },
  {
    id: 'slides',
    title: 'Glissés, bends, vibrato',
    goal: 'Lire / \\ b r ~ : faire glisser ou tirer une note.',
    body: (
      <>
        <p>
          Ces symboles changent la hauteur d’une note <b>sans relancer la corde</b>.
        </p>
        <SymbolTable
          head={['Symbole', 'Nom', 'Ce que tu fais']}
          rows={[
            ['/', 'Glissé montant', 'Tu fais glisser le doigt vers l’aigu, sans le décoller de la corde.'],
            ['\\', 'Glissé descendant', 'Même chose vers le grave.'],
            [
              'b',
              'Bend (tiré)',
              'Tu tires la corde dans le sens de la largeur pour monter la note. Le chiffre est la frette visée : 7b9 = bend de la frette 7 jusqu’à la hauteur de la frette 9.',
            ],
            ['r', 'Release (relâché)', 'Tu laisses la corde revenir à sa hauteur.'],
            ['~', 'Vibrato', 'Tu fais osciller la note, en secouant la corde ou le doigt.'],
          ]}
        />
        <TabPlayer
          steps={T.SLIDES}
          bpm={80}
          ariaLabel="Tablature : glissé montant 5 vers 9, puis descendant 9 vers 5"
          caption="Glissé 5/9 puis glissé 9\5 : la note glisse, sans « marches »."
        />
        <TabPlayer
          steps={T.BEND_RELEASE}
          bpm={80}
          ariaLabel="Tablature : bend de 7 vers 9 puis relâché"
          caption="7b9r7 : tu tires la note jusqu’à la hauteur de la frette 9, puis tu la relâches."
        />
        <TabPlayer
          steps={T.VIBRATO}
          bpm={70}
          ariaLabel="Tablature : note 7 avec vibrato"
          caption="7~ : la note vibre sur toute sa durée."
        />
        <GoTo to="technique-slides" />
      </>
    ),
  },
  {
    id: 'muted',
    title: 'Étouffés, palm mute, harmoniques',
    goal: 'Lire x, P.M., (5) et <12> : les sons « autres que des notes pures ».',
    body: (
      <>
        <SymbolTable
          rows={[
            ['x', 'Note étouffée', 'Tu poses le doigt sans appuyer : la corde ne sonne pas, on n’entend qu’un « clac » rythmique.'],
            ['P.M.', 'Palm mute', 'Tu poses le tranchant de la paume de la main droite près du chevalet : le son devient court et sourd.'],
            ['(5)', 'Note fantôme', 'À peine jouée, très douce, presque sous-entendue.'],
            [
              '<12>',
              'Harmonique naturelle',
              'Tu effleures la corde au-dessus de la frette 12 (ou 7, ou 5), sans appuyer, et tu grattes : un son cristallin.',
            ],
          ]}
        />
        <TabPlayer
          steps={T.DEAD_NOTES}
          bpm={80}
          ariaLabel="Tablature : basse et accord étouffé x en alternance"
          caption="Les x ne font entendre qu’un claquement : c’est l’effet « percussion », courant en folk."
        />
        <TabPlayer
          steps={T.PALM_MUTE}
          bpm={90}
          ariaLabel="Tablature : notes en palm mute"
          caption="P.M. : le son est sourd et serré. À la fin, la dernière note sonne librement."
        />
        <TabPlayer
          steps={T.GHOST}
          bpm={90}
          ariaLabel="Tablature : notes fantômes entre parenthèses"
          caption="Les notes entre parenthèses sont à peine effleurées."
        />
        <TabPlayer
          steps={T.HARMONICS}
          bpm={60}
          ariaLabel="Tablature : harmoniques aux frettes 12, 7 et 5"
          caption="Les harmoniques sonnent beaucoup plus haut que la corde à vide : à la frette 12, une octave plus haut."
        />
        <GoTo to="technique-muting" />
      </>
    ),
  },
  {
    id: 'riff',
    title: 'Tout ensemble : un petit riff',
    goal: 'Déchiffrer une phrase qui mélange plusieurs symboles.',
    body: (
      <>
        <p>
          Voici un riff court, composé pour l’occasion. Lis-le <b>symbole par symbole</b>, en te repérant avec la leçon précédente. Il
          enchaîne palm mute, hammer-on, pull-off, glissé et une note tenue.
        </p>
        <TabPlayer
          steps={T.RIFF}
          bars={T.RIFF_BARS}
          bpm={110}
          ariaLabel="Tablature : riff qui mélange palm mute, hammer-on, pull-off et glissé"
          caption="Palm mute sur les basses, puis un hammer-on (2h4), un pull-off (4p2), un glissé (3/5), et on finit sur la corde aiguë à vide."
        />
        <Callout title="Méthode">
          <ol>
            <li>Repère les mesures (barres).</li>
            <li>Lis les chiffres, corde par corde.</li>
            <li>Ajoute les symboles un par un : liaisons, puis effets.</li>
            <li>Alors seulement, accélère.</li>
          </ol>
        </Callout>
        <GoTo to="songs" />
      </>
    ),
  },
  {
    id: 'glossary',
    title: 'Aide-mémoire : tous les symboles',
    goal: 'Un tableau à garder sous la main pour décoder n’importe quelle tablature.',
    body: (
      <>
        <h3 className="sub-title" style={{ marginTop: 0 }}>
          Sur les lignes
        </h3>
        <SymbolTable
          rows={[
            ['0 … 24', 'Frette', 'Numéro de la case à appuyer. 0 = corde à vide.'],
            ['h', 'Hammer-on', 'On laisse tomber un doigt sur la frette plus haute.'],
            ['p', 'Pull-off', 'On tire le doigt pour faire sonner la frette plus basse.'],
            ['/ \\', 'Glissé', 'Glisser vers l’aigu (/) ou vers le grave (\\).'],
            ['b', 'Bend', 'Tirer la corde pour monter la note.'],
            ['r', 'Release', 'Relâcher un bend.'],
            ['~', 'Vibrato', 'Faire osciller la note.'],
            ['x', 'Étouffé', 'Claquement sans hauteur.'],
            ['( )', 'Note fantôme', 'À peine jouée.'],
            ['< >', 'Harmonique', 'Effleurer la corde (frettes 5, 7, 12).'],
            ['P.M.', 'Palm mute', 'Paume de la main droite sur les cordes : son sourd.'],
            ['t', 'Tapping', 'Frapper la corde de la main droite (technique avancée).'],
          ]}
        />
        <h3 className="sub-title">Autour de la tablature</h3>
        <SymbolTable
          head={['Indication', 'Nom', 'Ce que ça veut dire']}
          rows={[
            ['|', 'Barre de mesure', 'Sépare deux mesures.'],
            ['|: :|', 'Reprise', 'On rejoue ce qui est entre les deux signes.'],
            ['1. 2.', 'Maisons', 'La 1ʳᵉ fois on joue la case 1, la 2ᵉ fois la case 2.'],
            ['↓ ↑', 'Coups de médiator', '↓ vers le bas (graves vers aigus), ↑ vers le haut.'],
            ['p i m a', 'Doigts main droite', 'Pouce, index, majeur, annulaire : pour les arpèges.'],
            ['Capo 2', 'Capodastre', 'Pose le capo à la frette 2 : toutes les frettes se comptent à partir de là.'],
            ['D A D G B E', 'Accordage', 'Si l’accordage n’est pas Mi La Ré Sol Si Mi (ex. Drop D), il est noté au début.'],
            ['♩ = 90', 'Tempo', 'Nombre de noires par minute.'],
            ['let ring', 'Laisser résonner', 'Ne coupe pas les notes : laisse-les sonner ensemble.'],
          ]}
        />
        <p>Ce tableau reste accessible dans cette leçon : reviens-y chaque fois qu’un symbole t’échappe.</p>
      </>
    ),
  },
];

export const TAB_COURSE: CourseDef = {
  id: 'tabs',
  group: 'read',
  title: 'Lire les tablatures',
  blurb: 'Des chiffres sur six lignes aux symboles de technique, avec des exemples à écouter.',
  lessons: LESSONS.map((l) => ({ ...l, en: TAB_EN[l.id] })),
};
