import type { StringNumber } from '@/theory';
import type { TabNoteSpec, TabStep } from '../tablature';
import { type Exercise, type ExerciseBase, withEnglish } from './types';
import { EN_SHRED_EXERCISES } from './en/shred';

/**
 * Sweep picking et sauts de cordes.
 *
 * Écriture compacte, une note par jeton : `corde:frette:médiator:doigt[:drapeaux][@durée]`
 *  - médiator : ↓ ou ↑ (« - » = note non piquée, liée) ; doigt : 1 à 4 (« - » = corde à vide) ;
 *  - drapeaux : h = hammer-on, p = pull-off, x = note étouffée ; durée en temps (0,5 par défaut).
 */
function tab(spec: string): { steps: TabStep[]; fingers: string[] } {
  const steps: TabStep[] = [];
  const fingers: string[] = [];
  for (const tok of spec.trim().split(/\s+/)) {
    const [body, dur] = tok.split('@');
    const [s, f, dir, fin, flags = ''] = body!.split(':');
    const note: TabNoteSpec = {
      string: Number(s) as StringNumber,
      fret: Number(f),
      ...(flags.includes('h') ? { link: 'h' as const } : flags.includes('p') ? { link: 'p' as const } : {}),
      ...(flags.includes('x') ? { dead: true } : {}),
    };
    steps.push({ notes: [note], beats: dur ? Number(dur) : 0.5, ...(dir === '-' ? {} : { above: dir }) });
    fingers.push(fin === '-' ? '' : fin!);
  }
  return { steps, fingers };
}

/**
 * Un cycle de sweep : montée ↓ sur `strings` (de la plus grave à la plus aiguë), puis descente ↑ en repassant par les mêmes cordes,
 * sans répéter la corde aiguë. Les cordes de départ et d'arrivée sont jouées deux fois de suite (↑ puis ↓) quand le cycle se répète.
 */
function sweepCycle(strings: number[], frets: number[], fingers: string[], durs: number[], dead = false): string {
  const n = strings.length;
  const order = [...Array(n).keys(), ...[...Array(n - 1).keys()].reverse()];
  return order.map((i, k) => `${strings[i]}:${frets[i]}:${k < n ? '↓' : '↑'}:${fingers[i]}${dead ? ':x' : ''}@${durs[k]}`).join(' ');
}

const D3 = [0.5, 0.5, 0.5, 0.5, 1]; // 3 temps : 4 croches + une noire (le temps de se replacer)
const D4 = [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1]; // 4 temps
const D5 = [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 2]; // 4 temps : 8 doubles-croches + une blanche

const times = (cycle: string, k: number) => Array<string>(k).fill(cycle).join(' ');
const barsEvery = (cycleLen: number, total: number) =>
  Array.from({ length: Math.floor(total / cycleLen) - 1 }, (_, i) => (i + 1) * cycleLen);

const am3Barre = sweepCycle([3, 2, 1], [5, 5, 5], ['1', '1', '1'], D3);
const am3 = sweepCycle([3, 2, 1], [9, 10, 8], ['3', '4', '1'], D3);
const c3 = sweepCycle([3, 2, 1], [9, 8, 8], ['3', '1', '1'], D3);
const f3 = sweepCycle([3, 2, 1], [10, 10, 8], ['3', '3', '1'], D3);
const e3 = sweepCycle([3, 2, 1], [9, 9, 7], ['3', '3', '1'], D3);

const sweepGesture = tab(times(sweepCycle([3, 2, 1], [5, 5, 5], ['1', '1', '1'], D3, true), 2));
const sweepAmBarre = tab(times(am3Barre, 2));
const sweepAm3 = tab(times(am3, 2));
const sweepC3 = tab(times(c3, 2));
const sweepAm5 = tab(times(sweepCycle([5, 4, 3, 2, 1], [12, 14, 14, 13, 12], ['1', '3', '3', '2', '1'], D5), 2));
const sweepA5 = tab(times(sweepCycle([5, 4, 3, 2, 1], [12, 14, 14, 14, 12], ['1', '3', '3', '3', '1'], D5), 2));
const sweepAm7 = tab(times(sweepCycle([5, 4, 3, 2], [12, 14, 12, 13], ['1', '3', '1', '2'], D4), 2));
const sweepCmaj7 = tab(times(sweepCycle([4, 3, 2, 1], [10, 9, 8, 7], ['4', '3', '2', '1'], D4), 2));
const sweepC7 = tab(times(sweepCycle([4, 3, 2, 1], [10, 9, 8, 6], ['4', '3', '2', '1'], D4), 2));
const sweepProg = tab([am3, f3, c3, e3].join(' '));
const sweepLegato = tab(times('3:5:↓:1@0.25 2:5:↓:1@0.25 1:5:↓:1@0.25 1:8:-:4:h@0.25 1:5:-:1:p@0.25 2:5:↑:1@0.25 3:5:↑:1@0.5', 2));
const sweepCombo = tab(times('3:7:↓:1 3:9:↑:3 2:8:↓:2 2:10:↑:4 1:8:↓:2 2:10:↑:4 3:9:↑:3@1', 2));

const skipOpen = tab('4:0:↓:- 2:0:↑:- 4:0:↓:- 2:0:↑:- 3:0:↓:- 1:0:↑:- 3:0:↓:- 1:0:↑:-');
const skipOctaves = tab('6:5:↓:1 4:7:↑:3 6:5:↓:1 4:7:↑:3 5:7:↓:1 3:9:↑:3 5:7:↓:1 3:9:↑:3');
const skipFourths = tab('6:5:↓:1 4:5:↑:1 5:5:↓:1 3:5:↑:1 5:5:↓:1 3:5:↑:1 4:5:↓:1 2:5:↑:1 4:5:↓:1 2:5:↑:1 3:5:↓:1 1:5:↑:1');
const skipAmPent = tab(
  [
    '6:5:↓:1 4:5:↑:1 6:8:↓:4 4:7:↑:3 5:5:↓:1 3:5:↑:1 5:7:↓:3 3:7:↑:3',
    '4:5:↓:1 2:5:↑:1 4:7:↓:3 2:8:↑:4 3:5:↓:1 1:5:↑:1 3:7:↓:3 1:8:↑:4',
  ].join(' '),
);
const skipGPent = tab(
  [
    '6:0:↓:- 4:0:↑:- 6:3:↓:3 4:2:↑:2 5:0:↓:- 3:0:↑:- 5:2:↓:2 3:2:↑:2',
    '4:0:↓:- 2:0:↑:- 4:2:↓:2 2:3:↑:3 3:0:↓:- 1:0:↑:- 3:2:↓:2 1:3:↑:3',
  ].join(' '),
);
const skipTriad = tab('6:3:↓:3 4:0:↑:- 5:2:↓:2 3:0:↑:- 5:2:↓:2 3:0:↑:- 4:0:↓:- 2:0:↑:-');
const skipZigzag = tab('5:0:↓:- 3:2:↑:3 4:2:↓:2 2:1:↑:1 3:2:↓:3 1:0:↑:- 2:1:↓:1 4:2:↑:2');
const skipLegato = tab('6:5:↓:1 6:8:-:4:h 4:7:↑:3 4:5:-:1:p 2:5:↓:1 2:8:-:4:h 3:7:↑:3 3:5:-:1:p');
const skipEm = tab('6:0:↓:- 3:0:↑:- 5:2:↓:2 2:0:↑:- 4:2:↓:3 1:0:↑:- 1:0:↓:- 4:2:↑:3 2:0:↓:- 5:2:↑:2 3:0:↓:- 6:0:↑:-');
const skipWide = tab('6:5:↓:1 3:5:↑:1 6:8:↓:4 3:7:↑:3 5:5:↓:1 2:5:↑:1 5:7:↓:3 2:8:↑:4 4:5:↓:1 1:5:↑:1 4:7:↓:3 1:8:↑:4');

const SWEEP_GESTURE_TIPS = 'Une seule main droite : c’est le mouvement de la main qui fait tout, pas un petit coup par corde.';

const SHRED_BASE: readonly ExerciseBase[] = [
  // ───────────────────────────── SWEEP PICKING ─────────────────────────────
  {
    id: 'sweep-gesture-three-strings-muted',
    technique: 'sweep',
    title: 'Le geste du sweep, 3 cordes étouffées',
    level: 1,
    goal: 'Apprendre le geste seul : un balayage ↓ continu sur les cordes 3-2-1, un balayage ↑ continu au retour, une note par corde.',
    how: [
      'Main gauche : pose l’index à plat sur les cordes 3, 2 et 1 à la frette 5, sans appuyer : le « x » étouffe les cordes, tu n’entends qu’un claquement rythmé.',
      'Main droite : UN seul geste ↓ qui traverse les cordes 3, 2 puis 1 (de la plus grave à l’aiguë), comme si tu grattais un accord très lentement. Puis UN seul geste ↑ qui revient par les cordes 2 puis 3.',
      'La corde 3 est jouée à la fin de la descente ↑ puis tout de suite de nouveau en ↓ : le geste fait un « U » continu, sans pause entre les cycles.',
      'Commence à 50 : chaque note doit tomber à intervalle régulier. Un cycle = 3 temps.',
    ],
    tips: [
      SWEEP_GESTURE_TIPS,
      'Ne pique pas chaque corde séparément : le médiator glisse d’une corde à l’autre, la pointe légèrement inclinée.',
    ],
    steps: sweepGesture.steps,
    fingers: sweepGesture.fingers,
    bars: barsEvery(5, 10),
    bpm: { start: 50, target: 80 },
  },
  {
    id: 'sweep-am-three-strings-barre',
    technique: 'sweep',
    title: 'Sweep La mineur, 3 cordes, barré frette 5',
    level: 1,
    goal: 'Faire sonner un arpège de La mineur (Do-Mi-La) avec le même geste, chaque note étouffée avant la suivante.',
    how: [
      'Main gauche : barre l’index sur les cordes 3, 2 et 1 à la frette 5. Pour qu’une seule note sonne à la fois, « roule » l’index : appuie la corde jouée avec la pulpe, relâche la précédente dès que la suivante est piquée.',
      'Main droite : ↓ ↓ ↓ sur les cordes 3, 2, 1 en un seul balayage, puis ↑ ↑ au retour sur les cordes 2 et 3.',
      'Les notes sonnent Do – Mi – La puis Mi – Do : la note de la corde 1 (La) est le sommet, on n’y pique qu’une fois.',
      'Répète le cycle sans arrêt : la dernière note (↑ sur la corde 3) se joue deux fois de suite avec la première du cycle suivant (↓).',
    ],
    tips: [
      'Si trois notes sonnent ensemble, c’est ton index qui reste appuyé : relâche la pression dès que la note est piquée.',
      'Garde le poignet souple : un balayage rapide mais crispé est toujours en retard sur le tempo.',
    ],
    steps: sweepAmBarre.steps,
    fingers: sweepAmBarre.fingers,
    bars: barsEvery(5, 10),
    bpm: { start: 50, target: 80 },
  },
  {
    id: 'sweep-am-three-strings-8th-position',
    technique: 'sweep',
    title: 'Sweep La mineur, 3 cordes (forme 9-10-8)',
    level: 2,
    goal: 'Passer à la forme classique de l’arpège de La mineur sur 3 cordes : un doigt par frette, un balayage par direction.',
    how: [
      'Main gauche : annulaire en frette 9 (corde 3, Mi), auriculaire en frette 10 (corde 2, La), index en frette 8 (corde 1, Do). Chaque doigt se pose au moment où sa corde est jouée et se relève juste après.',
      'Main droite : ↓ ↓ ↓ sur les cordes 3, 2, 1, puis ↑ ↑ sur 2 et 3, comme un seul geste de chaque côté.',
      'Écoute la note du sommet (Do) : elle doit être claire, pas étouffée par l’auriculaire qui reste appuyé.',
      'Tempo de départ lent : 50. Monte de 4 BPM quand tu fais cinq cycles de suite sans une note qui chevauche la voisine.',
    ],
    tips: [
      'Un doigt qui reste appuyé sur la corde 2 pendant que tu joues la corde 1 fait « baver » l’arpège. Relève-le en même temps que le médiator quitte la corde.',
      'Joue le cycle en regardant la main droite, pas la gauche : le sweep est un problème de synchronisation.',
    ],
    steps: sweepAm3.steps,
    fingers: sweepAm3.fingers,
    bars: barsEvery(5, 10),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-c-major-three-strings',
    technique: 'sweep',
    title: 'Sweep Do majeur, 3 cordes (forme 9-8-8)',
    level: 2,
    goal: 'Comparer l’arpège majeur à l’arpège mineur de l’exercice précédent : une seule note change (La → Sol).',
    how: [
      'Main gauche : annulaire en frette 9 sur la corde 3 (Mi), puis index barré sur la frette 8 des cordes 2 et 1 (Sol et Do) : roule l’index d’une corde à l’autre.',
      'Main droite : ↓ ↓ ↓ sur les cordes 3, 2, 1, puis ↑ ↑ sur 2 et 3. Même geste que pour La mineur.',
      'Alterne mentalement : La mineur (9-10-8) puis Do majeur (9-8-8). Seule la corde 2 change de frette.',
    ],
    tips: ['Le barré de l’index doit être net sur la corde 1 : l’aiguë joue le sommet de l’arpège, un barré mou la fait grésiller.'],
    steps: sweepC3.steps,
    fingers: sweepC3.fingers,
    bars: barsEvery(5, 10),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-am-five-strings-12th-position',
    technique: 'sweep',
    title: 'Sweep La mineur, 5 cordes (position 12)',
    level: 2,
    goal: 'Étendre le sweep aux cinq cordes graves-médiums-aiguës : un geste ↓ de cinq notes, un geste ↑ de quatre notes.',
    how: [
      'Main gauche : frettes 12, 14, 14, 13, 12 sur les cordes 5, 4, 3, 2, 1 (La – Mi – La – Do – Mi). Index pour les frettes 12 (cordes 5 et 1), annulaire en 14 (cordes 4 et 3, en « roulant »), majeur en 13 (corde 2).',
      'Main droite : ↓ cinq fois, du La grave jusqu’au Mi aigu, en un seul balayage ; puis ↑ quatre fois en revenant jusqu’à la corde 5, que tu rejoues ensuite en ↓.',
      'Les notes sont des doubles-croches : 8 notes puis une blanche pour souffler. Tempo de départ : 40.',
    ],
    tips: [
      'Le roulement de l’annulaire sur les cordes 4 et 3 est le point le plus délicat : tourne le doigt sur le côté, ne le décolle pas verticalement.',
      'Si tu entends un bruit de corde frottée entre les notes, ta main droite appuie trop dans la corde : balaie à plat, avec peu de pression.',
    ],
    steps: sweepAm5.steps,
    fingers: sweepAm5.fingers,
    bars: barsEvery(9, 18),
    bpm: { start: 40, target: 80 },
  },
  {
    id: 'sweep-a-major-five-strings-12th-position',
    technique: 'sweep',
    title: 'Sweep La majeur, 5 cordes (position 12)',
    level: 3,
    goal: 'La version majeure de l’arpège à cinq cordes : mini-barré de l’annulaire sur les cordes 4, 3 et 2.',
    how: [
      'Main gauche : frettes 12, 14, 14, 14, 12 sur les cordes 5, 4, 3, 2, 1 (La – Mi – La – Do♯ – Mi). Index en 12 (cordes 5 et 1), annulaire à plat en 14 sur les cordes 4, 3 et 2.',
      'Main droite : ↓ de la corde 5 à la 1, ↑ de la 2 à la 4, tout cela en un seul geste de chaque côté.',
      'Compare avec La mineur : la corde 2 passe de 13 (Do) à 14 (Do♯). Écoute la tierce majeure.',
    ],
    tips: [
      'L’annulaire est à plat : chaque note ne doit être jouée que quand la précédente est étouffée par le déroulement du doigt.',
      'Si la note de la corde 2 est mate, appuie plus près de la frette 14 avec la partie dure du doigt.',
    ],
    steps: sweepA5.steps,
    fingers: sweepA5.fingers,
    bars: barsEvery(9, 18),
    bpm: { start: 40, target: 90 },
  },
  {
    id: 'sweep-am-three-strings-legato-finish',
    technique: 'sweep',
    title: 'Sweep La mineur + hammer-on et pull-off final',
    level: 3,
    goal: 'Ajouter une fin legato au sommet de l’arpège : le sweep prépare la note, la main gauche joue les deux suivantes.',
    how: [
      'Main gauche : barre l’index frette 5 sur les cordes 3, 2, 1 (Do – Mi – La). L’auriculaire se pose en frette 8 de la corde 1 (hammer-on vers le Do), puis se relève (pull-off) pour retrouver le La.',
      'Main droite : ↓ ↓ ↓ sur 3, 2, 1, puis tu ne piques plus : h puis p sont joués par la main gauche. Reprends ↑ ↑ sur les cordes 2 et 3.',
      'Le pull-off doit « pincer » légèrement la corde vers le bas pour que la note du La sonne aussi fort que celle du Do.',
      'Tempo de départ : 50. Les cycles sont courts (2 temps) : laisse la dernière note se faire entendre avant de repartir.',
    ],
    tips: [
      'Si le hammer-on est faible, frappe plus fort et plus près de la frette 8 avec la pulpe de l’auriculaire.',
      'Après le pull-off, ne laisse pas l’index se soulever : il est l’appui du La.',
    ],
    steps: sweepLegato.steps,
    fingers: sweepLegato.fingers,
    bars: barsEvery(7, 14),
    bpm: { start: 50, target: 90 },
  },
  {
    id: 'sweep-am7-four-strings',
    technique: 'sweep',
    title: 'Sweep La mineur 7, 4 cordes',
    level: 3,
    goal: 'Ajouter la septième à l’arpège : La – Mi – Sol – Do (La mineur 7) sur les cordes 5 à 2.',
    how: [
      'Main gauche : index en frette 12 sur les cordes 5 et 3 (barré partiel), annulaire en 14 sur la corde 4, majeur en 13 sur la corde 2. L’index se « replie » de la corde 5 à la 3.',
      'Main droite : ↓ sur les cordes 5, 4, 3, 2, puis ↑ sur 3, 4, comme un seul geste de chaque côté.',
      'Les notes : La, Mi, Sol, Do. La septième (Sol) est la note qui donne le côté « jazz » de l’accord.',
    ],
    tips: ['Avec ce doigté, l’annulaire de la corde 4 passe au-dessus de l’index qui barre la corde 3 : garde la main souple.'],
    steps: sweepAm7.steps,
    fingers: sweepAm7.fingers,
    bars: barsEvery(7, 14),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-c-major-7-four-strings',
    technique: 'sweep',
    title: 'Sweep Do majeur 7, 4 cordes (forme en escalier)',
    level: 3,
    goal: 'Travailler la forme en escalier 10-9-8-7 : un doigt par frette, un doigt par corde.',
    how: [
      'Main gauche : auriculaire en 10 (corde 4), annulaire en 9 (corde 3), majeur en 8 (corde 2), index en 7 (corde 1) : Do – Mi – Sol – Si.',
      'Main droite : ↓ de la corde 4 à la 1, ↑ sur 2 et 3, en un seul geste.',
      'Tous les doigts restent posés en escalier ; le sweep consiste à relâcher la note jouée par un léger relâchement de pression.',
    ],
    tips: ['La forme est confortable car la main reste inclinée : garde le pouce derrière le manche.'],
    steps: sweepCmaj7.steps,
    fingers: sweepCmaj7.fingers,
    bars: barsEvery(7, 14),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-c7-four-strings',
    technique: 'sweep',
    title: 'Sweep Do 7 (dominante), 4 cordes',
    level: 3,
    goal: 'Obtenir l’accord de septième de dominante en baissant d’un demi-ton le sommet de la forme précédente.',
    how: [
      'Main gauche : même forme que le Do majeur 7, mais l’index descend en frette 6 (corde 1) pour jouer le Si♭ à la place du Si.',
      'Main droite : ↓ sur les cordes 4, 3, 2, 1 puis ↑ sur 2 et 3, un seul geste de chaque côté.',
      'Joue ensuite Do majeur 7 puis Do 7 en alternance : une seule note change, c’est la septième.',
    ],
    tips: ['L’index quitte la frette 7 pour la 6 : veille à ne pas tirer la corde en le déplaçant.'],
    steps: sweepC7.steps,
    fingers: sweepC7.fingers,
    bars: barsEvery(7, 14),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-then-alternate-picking',
    technique: 'sweep',
    title: 'Pentatonique montante en alterné, descente en sweep',
    level: 3,
    goal: 'Enchaîner coups alternés (↓ ↑ ↓ ↑ ↓) et sweep ↑ ↑ dans le même motif : savoir passer d’un geste à l’autre.',
    how: [
      'Main gauche : 8e position. Index sur la frette 7, majeur en 8, annulaire en 9, auriculaire en 10.',
      'Main droite : premières notes en coups alternés stricts ↓ ↑ ↓ ↑ ↓ sur les notes de la pentatonique La mineure. Puis le sweep : ↑ ↑ sur la corde 2 puis la 3, un seul geste.',
      'Le dernier ↑ sur la corde 3 se rejoue immédiatement en ↓ au début du motif suivant : continue sans arrêt.',
    ],
    tips: ['Le sweep descendant se joue avec deux ↑ de suite : c’est le seul endroit du motif où l’alternance est volontairement rompue.'],
    steps: sweepCombo.steps,
    fingers: sweepCombo.fingers,
    bars: barsEvery(7, 14),
    bpm: { start: 50, target: 100 },
  },
  {
    id: 'sweep-progression-am-f-c-e',
    technique: 'sweep',
    title: 'Progression en sweep : Am – F – C – E',
    level: 3,
    goal: 'Jouer quatre accords en sweep sur trois cordes en déplaçant la main de façon fluide : Am, F, C, E.',
    how: [
      'Main gauche : Am (9-10-8), F (10-10-8), C (9-8-8), E (9-9-7) sur les cordes 3, 2, 1. La main reste dans la zone de la frette 7 à la 10.',
      'Main droite : même cycle sur chaque accord : ↓ ↓ ↓ ↑ ↑. Un cycle par accord, 3 temps chacun.',
      'Prépare le doigté du prochain accord pendant le dernier ↑ du cycle en cours : c’est le secret de l’enchaînement.',
      'Tempo de départ : 50 ; vise 100 quand les changements sont réguliers.',
    ],
    tips: ['F et E utilisent un mini-barré de l’annulaire sur les cordes 3 et 2 : roule le doigt, ne le décolle pas.'],
    steps: sweepProg.steps,
    fingers: sweepProg.fingers,
    bars: [5, 10, 15],
    bpm: { start: 50, target: 100 },
  },

  // ───────────────────────────── SAUTS DE CORDES ─────────────────────────────
  {
    id: 'skipping-open-strings-one-string',
    technique: 'skipping',
    title: 'Saut d’une corde, cordes à vide',
    level: 1,
    goal: 'Entraîner uniquement la main droite : viser la corde qu’on veut, en sautant celle du milieu, sans toucher la main gauche.',
    how: [
      'Main droite : ↓ sur la corde 4, ↑ sur la corde 2, en sautant la corde 3. Puis 3 et 1 de la même façon.',
      'Reste sur la même corde quand l’alternance l’impose : le motif suit strictement ↓ ↑ ↓ ↑.',
      'Regarde la corde que tu vises, pas la corde que tu quittes.',
    ],
    tips: ['Ne pique pas la corde du milieu par accident : garde le poignet détendu et le médiator proche des cordes.'],
    steps: skipOpen.steps,
    fingers: skipOpen.fingers,
    bpm: { start: 40, target: 80 },
  },
  {
    id: 'skipping-octaves-one-string',
    technique: 'skipping',
    title: 'Octaves en sautant une corde',
    level: 1,
    goal: 'Jouer des octaves disjointes avec la forme classique de l’octave sur cordes non adjacentes (6-4 et 5-3).',
    how: [
      'Main gauche : index sur la corde grave, annulaire deux frettes plus haut sur la corde voisine de celle qu’on saute. La2-La3, puis Mi3-Mi4.',
      'Main droite : ↓ ↑ strict. Le saut est toujours entre la corde grave et la corde sautée.',
      'Déplace la main d’une position à l’autre entre les deux paires.',
    ],
    tips: ['L’octave doit sonner pure : si une des deux notes est mate, réajuste la pression de ton doigt.'],
    steps: skipOctaves.steps,
    fingers: skipOctaves.fingers,
    bpm: { start: 45, target: 85 },
  },
  {
    id: 'skipping-stacked-fourths-fret-5',
    technique: 'skipping',
    title: 'Quartes empilées : saut 6-4-5-3',
    level: 2,
    goal: 'Parcourir un empilement de quartes en sautant une corde puis en revenant (6-4-5-3), puis décaler d’une corde.',
    how: [
      'Main gauche : index barré en frette 5 sur toutes les cordes concernées. Aucune autre difficulté : tout est dans la main droite.',
      'Main droite : ↓ ↑ ↓ ↑ strict sur l’ordre des cordes 6-4-5-3, puis 5-3-4-2, puis 4-2-3-1.',
      'Chaque groupe est un empilement de quartes : La – Ré – Sol – Do, puis Ré – Sol – Do – Mi, puis Sol – Do – Mi – La.',
    ],
    tips: ['Un barré qui laisse tomber les cordes sautées donne un bruit parasite. Le barré doit rester ferme.'],
    steps: skipFourths.steps,
    fingers: skipFourths.fingers,
    bars: [6],
    bpm: { start: 50, target: 90 },
  },
  {
    id: 'skipping-pentatonic-minor-one-string',
    technique: 'skipping',
    title: 'Pentatonique La mineure, sauts d’une corde',
    level: 2,
    goal: 'Appliquer le saut d’une corde à la pentatonique La mineure, boîte 1 : jouer la gamme en alternant deux cordes non adjacentes.',
    how: [
      'Main gauche : boîte 1 de la pentatonique La mineure, index frette 5, annulaire frette 7, auriculaire frette 8.',
      'Main droite : ↓ ↑ strict. Les notes des cordes 6-4, 5-3, 4-2 puis 3-1 sont jouées en alternance deux par deux.',
      'Mémorise le trajet : on joue la note grave de chaque paire, puis la note de la corde sautée.',
    ],
    tips: ['Va doucement : tu cherches la précision de la main droite, pas la vitesse.'],
    steps: skipAmPent.steps,
    fingers: skipAmPent.fingers,
    bars: [8],
    bpm: { start: 50, target: 90 },
  },
  {
    id: 'skipping-pentatonic-major-one-string',
    technique: 'skipping',
    title: 'Pentatonique Sol majeure, sauts d’une corde',
    level: 2,
    goal: 'Même trajet que l’exercice précédent, avec la pentatonique majeure de Sol en position ouverte.',
    how: [
      'Main gauche : position ouverte. Un doigt par frette : index frette 1, majeur frette 2, annulaire frette 3.',
      'Main droite : ↓ ↑ strict, sur le même ordre de cordes que pour La mineur.',
      'Écoute la couleur : Sol majeur pentatonique sonne gaie là où La mineur sonnait mélancolique, avec exactement les mêmes notes de départ.',
    ],
    tips: ['Les cordes à vide sonnent plus fort que les cordes appuyées : équilibre l’attaque pour que tout reste régulier.'],
    steps: skipGPent.steps,
    fingers: skipGPent.fingers,
    bars: [8],
    bpm: { start: 50, target: 90 },
  },
  {
    id: 'skipping-triad-1-5-3-8-open-g',
    technique: 'skipping',
    title: 'Triade de Sol étalée : 1-5-3-8 sur cordes alternées',
    level: 2,
    goal: 'Étaler les notes d’un accord de Sol en sautant : fondamentale, quinte, tierce, octave, sur les cordes 6-4-5-3.',
    how: [
      'Main gauche : Sol majeur ouvert. Majeur en frette 3 de la corde 6, index en frette 2 de la corde 5, cordes 4 et 3 à vide.',
      'Main droite : ↓ ↑ strict sur Sol (corde 6), Ré (corde 4), Si (corde 5), Sol (corde 3), puis sur le groupe décalé d’une corde.',
      'Chante mentalement « fondamentale – quinte – tierce – octave » pour retenir l’ordre.',
    ],
    tips: ['Le retour de la corde 4 à la corde 5 est un petit déplacement : ne le traite pas comme un saut.'],
    steps: skipTriad.steps,
    fingers: skipTriad.fingers,
    bpm: { start: 50, target: 95 },
  },
  {
    id: 'skipping-am-zigzag-arpeggio',
    technique: 'skipping',
    title: 'Arpège La mineur en zigzag (5-3-4-2-3-1-2-4)',
    level: 3,
    goal: 'Monter puis redescendre un arpège de La mineur en alternant un saut d’une corde et un pas en arrière.',
    how: [
      'Main gauche : La mineur ouvert. Majeur en frette 2 de la corde 4, annulaire en frette 2 de la corde 3, index en frette 1 de la corde 2.',
      'Main droite : ↓ ↑ strict. Cordes dans l’ordre 5-3-4-2-3-1-2-4.',
      'Le motif monte en zigzag (saut, pas en arrière) puis redescend.',
    ],
    tips: ['Ne laisse pas sonner les cordes à vide pendant que les doigts changent : relâche-les après chaque note.'],
    steps: skipZigzag.steps,
    fingers: skipZigzag.fingers,
    bpm: { start: 55, target: 100 },
  },
  {
    id: 'skipping-legato-and-jump-am-pentatonic',
    technique: 'skipping',
    title: 'Legato + saut de corde, pentatonique La mineure',
    level: 3,
    goal: 'Combiner hammer-on / pull-off sur une corde et saut vers une corde non adjacente.',
    how: [
      'Main gauche : boîte 1 de la pentatonique La mineure. Corde 6 : 5 puis 8 (hammer-on) ; corde 4 : 7 puis 5 (pull-off) ; corde 2 : 5 puis 8 ; corde 3 : 7 puis 5.',
      'Main droite : ↓ ↑ ↓ ↑ strict, uniquement sur la première note de chaque paire. Les liaisons (h, p) ne se piquent pas.',
      'Le médiator saute de corde en corde (6, 4, 2, 3) pendant que la main gauche termine sa liaison.',
    ],
    tips: ['Ne pique jamais la deuxième note d’une paire : sinon tu casses le legato.'],
    steps: skipLegato.steps,
    fingers: skipLegato.fingers,
    bpm: { start: 50, target: 90 },
  },
  {
    id: 'skipping-two-strings-em-arpeggio',
    technique: 'skipping',
    title: 'Sauts de deux cordes : arpège de Mi mineur',
    level: 3,
    goal: 'Sauter deux cordes à la fois (6-3, 5-2, 4-1) sur un accord de Mi mineur, aller et retour.',
    how: [
      'Main gauche : Mi mineur ouvert. Majeur en frette 2 de la corde 5, annulaire en frette 2 de la corde 4.',
      'Main droite : ↓ ↑ strict. Cordes : 6-3-5-2-4-1, puis retour 1-4-2-5-3-6.',
      'Les notes extrêmes (corde 1 en haut, corde 6 en bas) sont jouées deux fois de suite.',
    ],
    tips: ['Un saut de deux cordes est plus grand : bouge l’avant-bras, pas seulement le poignet.'],
    steps: skipEm.steps,
    fingers: skipEm.fingers,
    bars: [6],
    bpm: { start: 45, target: 90 },
  },
  {
    id: 'skipping-pentatonic-two-strings',
    technique: 'skipping',
    title: 'Pentatonique La mineure, sauts de deux cordes',
    level: 3,
    goal: 'Parcourir la pentatonique en sautant systématiquement deux cordes : 6-3, 5-2, 4-1.',
    how: [
      'Main gauche : boîte 1 de la pentatonique La mineure, index frette 5, annulaire 7, auriculaire 8.',
      'Main droite : ↓ ↑ strict. Chaque paire de cordes se joue deux fois (deux notes sur chaque corde) avant de glisser à la paire suivante.',
      'Vise lentement : chaque saut est un grand geste de la main droite.',
    ],
    tips: ['Garde le médiator près des cordes entre deux notes : un grand mouvement inutile fait perdre le tempo.'],
    steps: skipWide.steps,
    fingers: skipWide.fingers,
    bars: [6],
    bpm: { start: 45, target: 95 },
  },
];

export const SHRED_EXERCISES: readonly Exercise[] = withEnglish(SHRED_BASE, EN_SHRED_EXERCISES);
