import { R } from '@/data/courseRhythm';
import type { CourseDef, Lesson } from './Course';
import { RHYTHM_EN } from './RhythmCourse.en';
import { Callout, RhythmPlayer, SymbolTable, GoTo } from './blocks';

const LESSONS: Lesson[] = [
  {
    id: 'pulse',
    title: 'La pulsation',
    goal: 'Sentir le temps et comprendre ce que veut dire « BPM ».',
    body: (
      <>
        <p>
          Sous presque toute musique, il y a une <b>pulsation</b> régulière : celle que tu suis en tapant du pied. Chaque pulsation
          s’appelle un <b>temps</b>. Le rythme, c’est ce qu’on joue <i>par-dessus</i> cette pulsation.
        </p>
        <p>
          Le <b>tempo</b> dit à quelle vitesse elle bat, en <b>BPM</b> (battements par minute) : 60 BPM = un temps par seconde ; 120 BPM =
          deux temps par seconde. Un tempo calme de balade tourne autour de 70, un morceau de folk entraînant autour de 100–120.
        </p>
        <RhythmPlayer
          pattern={R.quarters}
          bpm={70}
          ariaLabel="Huit coups réguliers, un par temps"
          caption="Un coup par temps, deux mesures. Tape du pied avec : c’est ça, la pulsation."
        />
        <Callout title="Le réflexe à prendre">
          <p>
            Avant de jouer n’importe quoi, <b>bats la pulsation du pied</b>. Si ton pied reste régulier, ton rythme tiendra. S’il s’arrête,
            tout s’effondre.
          </p>
        </Callout>
        <GoTo to={['home', 'ear-tempo']} />
      </>
    ),
  },
  {
    id: 'bar',
    title: 'La mesure : compter 1-2-3-4',
    goal: 'Grouper les temps en mesures et reconnaître le temps fort.',
    body: (
      <>
        <p>
          Les temps se regroupent en paquets : les <b>mesures</b>. Dans la plupart des morceaux, on en compte <b>quatre</b> (mesure « à 4
          temps », notée 4/4) : <b>1</b>-2-3-4, <b>1</b>-2-3-4… Le premier est le <b>temps fort</b> : c’est lui qui donne l’impression de «
          repartir ».
        </p>
        <RhythmPlayer
          pattern={R.accentOne}
          bpm={80}
          ariaLabel="Deux mesures à quatre temps, accent sur le premier temps"
          caption="Le clic aigu marque le 1, et le premier coup est plus fort. Les traits verticaux séparent les temps ; chaque ligne est une mesure."
        />
        <ul>
          <li>
            Un morceau change d’accord en général <b>au temps 1</b> d’une mesure.
          </li>
          <li>Compter à voix haute est le meilleur outil pour ne pas se perdre.</li>
        </ul>
        <Callout>
          <p>
            Sur les tablatures, les <b>barres verticales</b> séparent les mesures : le rythme que tu lis ici s’y retrouve (voir le cours de
            tablature).
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'durations',
    title: 'Les durées : ronde, blanche, noire',
    goal: 'Savoir combien de temps dure chaque note.',
    body: (
      <>
        <p>
          Une note peut durer plus ou moins longtemps. On compte sa durée <b>en temps</b>. La <b>noire</b> sert de référence : elle vaut 1
          temps.
        </p>
        <SymbolTable
          head={['Nom', 'Durée', 'À 4 temps par mesure']}
          rows={[
            ['Ronde', '4 temps', 'une seule note par mesure'],
            ['Blanche', '2 temps', 'deux notes par mesure'],
            ['Noire', '1 temps', 'quatre notes par mesure'],
            ['Croche', '½ temps', 'huit notes par mesure'],
            ['Double-croche', '¼ de temps', 'seize notes par mesure'],
          ]}
        />
        <p>
          Dans les grilles ci-dessous, « — » veut dire <b>« la note continue de sonner »</b>.
        </p>
        <RhythmPlayer
          pattern={R.whole}
          bpm={80}
          ariaLabel="Une ronde par mesure"
          caption="Une ronde : un coup, quatre temps de résonance."
        />
        <RhythmPlayer
          pattern={R.halves}
          bpm={80}
          ariaLabel="Deux blanches par mesure"
          caption="Des blanches : un coup tous les deux temps."
        />
        <RhythmPlayer pattern={R.quarters} bpm={80} ariaLabel="Quatre noires par mesure" caption="Des noires : un coup à chaque temps." />
      </>
    ),
  },
  {
    id: 'eighths',
    title: 'Les croches : 1 et 2 et…',
    goal: 'Couper le temps en deux et compter « et ».',
    body: (
      <>
        <p>
          Pour jouer plus vite que la pulsation sans accélérer, on <b>coupe chaque temps en deux</b> : ce sont les <b>croches</b>. On les
          compte <b>« 1 et 2 et 3 et 4 et »</b>, écrit 1 & 2 & 3 & 4 &.
        </p>
        <RhythmPlayer
          pattern={R.eighths}
          bpm={70}
          ariaLabel="Huit croches par mesure, bas puis haut"
          caption="Huit croches par mesure. ↓ sur le temps, ↑ sur le « et » : c’est le mouvement de la main droite, qui va et vient sans s’arrêter."
        />
        <Callout title="La règle d’or du bras">
          <p>
            Garde le bras en mouvement <b>↓ ↑ ↓ ↑</b> en permanence, même quand tu ne grattes pas les cordes : les coups sur les temps sont
            des ↓, les coups sur les « et » sont des ↑. Tu « rates » une corde, mais pas le rythme.
          </p>
        </Callout>
        <p>On peut mélanger noires et croches. Écoute, et compte à voix haute :</p>
        <RhythmPlayer
          pattern={R.mixed}
          bpm={70}
          ariaLabel="Mélange de noires et de croches"
          caption="1 · 2 et · 3 · 4 et : noire, deux croches, noire, deux croches."
        />
      </>
    ),
  },
  {
    id: 'rests',
    title: 'Les silences',
    goal: 'Comprendre que ne pas jouer fait partie du rythme.',
    body: (
      <>
        <p>
          Un <b>silence</b> dure autant qu’une note de même nom : le soupir vaut une noire, le demi-soupir une croche. Garder le silence au
          bon moment donne autant de relief que la note elle-même.
        </p>
        <SymbolTable
          head={['Silence', 'Durée', 'Équivalent']}
          rows={[
            ['Pause', '4 temps', 'silence d’une ronde'],
            ['Demi-pause', '2 temps', 'silence d’une blanche'],
            ['Soupir', '1 temps', 'silence d’une noire'],
            ['Demi-soupir', '½ temps', 'silence d’une croche'],
          ]}
        />
        <RhythmPlayer
          pattern={R.rests}
          bpm={70}
          ariaLabel="Rythme avec un silence sur un « et »"
          caption="Le point « · » marque un silence : la main continue pourtant son va-et-vient, elle ne touche juste pas les cordes."
        />
      </>
    ),
  },
  {
    id: 'offbeat',
    title: 'Contretemps et syncope',
    goal: 'Jouer entre les temps, là où le rythme devient vivant.',
    body: (
      <>
        <p>
          Jusqu’ici, on jouait <i>sur</i> les temps. Le <b>contretemps</b> consiste à jouer <b>sur les « et »</b>, entre les temps. C’est le
          cœur du reggae et de bien des chansons.
        </p>
        <RhythmPlayer
          pattern={R.offbeat}
          bpm={80}
          ariaLabel="Coups uniquement sur les « et »"
          caption="Que des « et » : le clic marque les temps que tu ne joues pas. C’est plus difficile qu’il n’y paraît !"
        />
        <p>
          La <b>syncope</b> va plus loin : une note commence sur un « et » et <b>se prolonge sur le temps suivant</b>. Le temps fort est «
          enjambé », ce qui crée une impression de balancement.
        </p>
        <RhythmPlayer
          pattern={R.syncope}
          bpm={70}
          ariaLabel="Rythme syncopé : une note commence sur un « et » et dure jusqu’au temps suivant"
          caption="Un coup sur le 1 ; un sur le « et » du 2, tenu jusqu’au « et » du 3 ; puis un sur ce « et », tenu jusqu’à la fin de la mesure. Aucun coup sur les temps 2, 3 et 4."
        />
        <Callout title="Pour t’entraîner">
          <p>Pied sur les temps, voix sur « 1 et 2 et… », main sur les « et ». Ralentis jusqu’à ce que ce soit facile.</p>
        </Callout>
        <GoTo to="rhythm" />
      </>
    ),
  },
  {
    id: 'triplets',
    title: 'Triolets et shuffle',
    goal: 'Couper le temps en trois et reconnaître le swing.',
    body: (
      <>
        <p>
          On peut aussi couper un temps en <b>trois</b> parts égales : c’est un <b>triolet</b>, compté « 1 la li, 2 la li… ». La pulsation
          reste la même, mais elle sonne plus rond, plus « ternaire ».
        </p>
        <RhythmPlayer pattern={R.triplets} bpm={60} ariaLabel="Triolets de croches" caption="Trois coups par temps, régulièrement." />
        <p>
          Le <b>shuffle</b> (ou swing, ou « blues ») joue les <b>deux premiers tiers</b> du triolet ensemble, puis le dernier : long-court,
          long-court. C’est le balancement du blues et du rock’n’roll.
        </p>
        <RhythmPlayer
          pattern={R.shuffle}
          bpm={70}
          ariaLabel="Shuffle : long-court"
          caption="↓ tenu deux tiers de temps, puis ↑ le dernier tiers. Écoute le balancement."
        />
      </>
    ),
  },
  {
    id: 'sixteenths',
    title: 'Les doubles-croches',
    goal: 'Couper le temps en quatre : 1 e et a.',
    body: (
      <>
        <p>
          Pour aller encore plus finement, on coupe chaque temps en <b>quatre</b> : ce sont les <b>doubles-croches</b>. On les compte{' '}
          <b>« 1 e et a »</b>, écrit 1 e & a. Les rythmiques rapides du funk et du rock les utilisent beaucoup.
        </p>
        <RhythmPlayer
          pattern={R.sixteenths}
          bpm={60}
          ariaLabel="Seize doubles-croches, bas haut en alternance"
          caption="Quatre coups par temps. Commence très lentement (50–60 BPM) : le bras ne doit jamais se crisper."
        />
        <Callout>
          <p>
            Même mouvement que pour les croches, mais deux fois plus rapide : le bras répète ↓ ↑ ↓ ↑ sans à-coup, et tu choisis quelles
            notes toucher.
          </p>
        </Callout>
      </>
    ),
  },
  {
    id: 'signatures',
    title: 'Autres mesures : 3/4 et 6/8',
    goal: 'Reconnaître la valse et le 6/8 au premier coup d’oreille.',
    body: (
      <>
        <p>
          Les deux chiffres au début d’une partition (la <b>signature rythmique</b>) disent comment compter : le chiffre du haut = nombre de
          temps par mesure ; celui du bas = quelle note vaut un temps (4 = la noire).
        </p>
        <p>
          <b>3/4</b> : trois temps par mesure, « 1-2-3 ». C’est la <b>valse</b>. Basse sur le 1, accord léger sur 2 et 3.
        </p>
        <RhythmPlayer
          pattern={R.waltz}
          bpm={90}
          ariaLabel="Trois mesures de valse à 3/4"
          caption="Un-deux-trois, un-deux-trois : le premier temps est plus appuyé."
        />
        <p>
          <b>6/8</b> : six croches par mesure, regroupées <b>par trois</b> : « <b>1</b> 2 3 <b>4</b> 5 6 ». On ressent{' '}
          <b>deux grands temps</b>, chacun coupé en trois : c’est le rythme de beaucoup de ballades et de berceuses.
        </p>
        <RhythmPlayer
          pattern={R.sixEight}
          bpm={50}
          ariaLabel="Deux mesures de 6/8"
          caption="Accents sur 1 et 4. Le clic bat les deux grands temps."
        />
      </>
    ),
  },
  {
    id: 'folk',
    title: 'Mettre en pratique : une rythmique folk',
    goal: 'Lire une rythmique avec flèches et la jouer.',
    body: (
      <>
        <p>
          Tout ce qu’on a vu se retrouve dans les <b>rythmiques de grattage</b> (« strumming ») : une suite de flèches ↓ et ↑ sur une grille
          de croches. La plus utilisée en folk est : <b>↓ ↓ ↑ · ↑ ↓ ↑</b>.
        </p>
        <RhythmPlayer
          pattern={R.folk}
          bpm={80}
          ariaLabel="Rythmique folk : bas, bas-haut, haut-bas-haut"
          caption="1 : ↓ · 2 : ↓ · « et » de 2 : ↑ · « et » de 3 : ↑ · 4 : ↓ · « et » de 4 : ↑. Le bras ne s’arrête jamais ; la main descend sans jouer au temps 3."
        />
        <Callout title="Ce que tu retrouves">
          <ul>
            <li>
              La <b>pulsation</b> du pied, 4 temps par mesure.
            </li>
            <li>
              Des <b>croches</b> (↓ ↑) et un « et » tenu : un petit côté syncopé.
            </li>
            <li>
              Un temps <b>sans coup</b> (le 3) : la main descend dans le vide, sans toucher les cordes.
            </li>
          </ul>
        </Callout>
        <GoTo to="rhythm">Des dizaines de rythmiques à écouter et à jouer, avec un métronome et un changement d’accord.</GoTo>
      </>
    ),
  },
];

export const RHYTHM_COURSE: CourseDef = {
  id: 'rhythm',
  group: 'read',
  title: 'Le rythme',
  blurb: 'Pulsation, mesures, croches, silences, contretemps, triolets, 3/4 et 6/8.',
  lessons: LESSONS.map((l) => ({ ...l, en: RHYTHM_EN[l.id] })),
};
