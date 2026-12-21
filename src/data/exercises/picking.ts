import type { StringNumber } from '@/theory';
import type { TabStep } from '../tablature';
import { type Exercise, type ExerciseBase, type ExerciseLevel, type TechniqueId, withEnglish } from './types';
import { EN_PICKING_EXERCISES } from './en/picking';

/**
 * Exercices de main droite au médiator : coups alternés (`picking`), économie de médiator (`economy`) et tremolo (`tremolo`).
 * Les motifs sont écrits en notation compacte (voir `parse`) puis développés en `TabStep` ; les ↓ ↑ sont calculés
 * par une règle explicite (alternance stricte ou économie) et revérifiés indépendamment par `tests/exercises-picking.test.ts`.
 */

const D = '↓'; // vers les cordes aiguës (de la corde 6 vers la corde 1)
const U = '↑';
type Dir = typeof D | typeof U;

interface Note {
  string: StringNumber;
  fret: number;
  finger: string;
  beats: number;
}

/** « 6:5:1 » = corde 6, frette 5, doigt 1 ; « 5:0 » = corde à vide ; « 3:4:4*3 » = durée = 3 × l'unité. */
function parse(tokens: string, unit: number): Note[] {
  return tokens
    .trim()
    .split(/\s+/)
    .map((tok) => {
      const m = /^([1-6]):(\d+)(?::([1-4]))?(?:\*(\d+(?:\.\d+)?))?$/.exec(tok);
      if (!m) throw new Error(`jeton de tablature invalide : ${tok}`);
      return { string: Number(m[1]) as StringNumber, fret: Number(m[2]), finger: m[3] ?? '', beats: unit * Number(m[4] ?? 1) };
    });
}

/** Un doigt par frette à partir de `base` (doigt n sur la frette base + n − 1), motif donné par ses chiffres : `perm(5, 1, '1324')`. */
const perm = (string: number, base: number, pattern: string): string =>
  [...pattern].map((d) => `${string}:${base + Number(d) - 1}:${d}`).join(' ');
const rep = (tokens: string, times: number): string => Array.from({ length: times }, () => tokens).join(' ');

type Strategy = 'alt' | 'altUp' | 'economy' | 'ecoUp' | 'ecoDown';

/** Coup suivant selon la règle de l'économie : on garde le sens du geste quand il mène vers la corde suivante. */
function nextPick(prev: Dir, from: StringNumber, to: StringNumber, strategy: Strategy): Dir {
  const flip = prev === D ? U : D;
  if (strategy === 'alt' || strategy === 'altUp' || to === from) return flip;
  const up = strategy === 'economy' || strategy === 'ecoUp';
  const down = strategy === 'economy' || strategy === 'ecoDown';
  if (to < from) return prev === D && up ? D : flip; // vers l'aigu : le geste descendant mène à la corde suivante
  return prev === U && down ? U : flip; // vers le grave : le geste montant y mène
}

function picksFor(notes: readonly Note[], strategy: Strategy): Dir[] {
  const run = (start: Dir): Dir[] => {
    const out: Dir[] = [start];
    for (let i = 1; i < notes.length; i++) out.push(nextPick(out[i - 1]!, notes[i - 1]!.string, notes[i]!.string, strategy));
    return out;
  };
  if (strategy === 'altUp') return run(U);
  if (strategy === 'alt') return run(D);
  // Économie : le motif doit boucler, donc le premier coup est celui que la règle redonne après la dernière note.
  const last = notes.length - 1;
  for (const start of [D, U] as const) {
    const p = run(start);
    if (nextPick(p[last]!, notes[last]!.string, notes[0]!.string, strategy) === start) return p;
  }
  return run(D);
}

interface Spec {
  id: string;
  technique: TechniqueId;
  title: string;
  level: ExerciseLevel;
  goal: string;
  how: readonly string[];
  tips: readonly string[];
  notes: string;
  /** Durée de base d'une note, en temps (croche 0,5 ; double-croche 0,25 ; triolet de croches 1/3). */
  unit: number;
  picks: Strategy;
  bpm: readonly [number, number];
  /** Longueur de mesure en temps (4 par défaut). */
  barBeats?: number;
  reps?: number;
}

function ex(s: Spec): ExerciseBase {
  const notes = parse(s.notes, s.unit);
  const picks = picksFor(notes, s.picks);
  const steps: TabStep[] = notes.map((n, i) => ({ notes: [{ string: n.string, fret: n.fret }], beats: n.beats, above: picks[i] }));
  const bars: number[] = [];
  const barBeats = s.barBeats ?? 4;
  let t = 0;
  notes.forEach((n, i) => {
    if (i > 0 && Math.abs(t / barBeats - Math.round(t / barBeats)) < 1e-6) bars.push(i);
    t += n.beats;
  });
  return {
    id: s.id,
    technique: s.technique,
    title: s.title,
    level: s.level,
    goal: s.goal,
    how: s.how,
    tips: s.tips,
    steps,
    ...(bars.length > 0 ? { bars } : {}),
    fingers: notes.map((n) => n.finger),
    bpm: { start: s.bpm[0], target: s.bpm[1] },
    ...(s.reps ? { reps: s.reps } : {}),
  };
}

// Gamme de La mineur pentatonique, boîte 1 (frette 5) : 6 cordes en montant puis en descendant, sans répéter la note du sommet.
const PENTA_UP = '6:5:1 6:8:4 5:5:1 5:7:3 4:5:1 4:7:3 3:5:1 3:7:3 2:5:1 2:8:4 1:5:1 1:8:4';
const PENTA_DOWN = '1:5:1 2:8:4 2:5:1 3:7:3 3:5:1 4:7:3 4:5:1 5:7:3 5:5:1 6:8:4*3';

/** Alternance stricte : chaque exercice se répète en boucle, donc compte un nombre PAIR de notes (le motif repart sur ↓). */
const ALTERNATE: ExerciseBase[] = [
  ex({
    id: 'picking-open-string-eighths',
    technique: 'picking',
    title: 'Corde à vide, croches ↓ ↑',
    level: 1,
    goal: 'Installer le va-et-vient régulier de la main droite sur une seule note, sans rien à penser à gauche.',
    how: [
      'Joue la corde de Sol à vide en croches : ↓ ↑ ↓ ↑ sans jamais t’arrêter, au métronome.',
      'Garde le poignet détendu : le mouvement vient du poignet (un peu de l’avant-bras), pas du coude ni des doigts.',
      'Le médiator dépasse à peine les cordes : un petit mouvement va plus vite et reste plus régulier.',
      'Répète le motif en boucle sans pause ; n’accélère que si les ↓ et les ↑ sonnent pareil.',
    ],
    tips: [
      'Un ↑ plus faible que le ↓ est normal au début : écoute-le et égalise le volume.',
      'Si tu serres le médiator, tout se crispe : tiens-le fermement mais sans écraser.',
    ],
    notes: rep('3:0', 8),
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 110],
    reps: 4,
  }),
  ex({
    id: 'picking-open-strings-crossing',
    technique: 'picking',
    title: 'Cordes à vide, passage de corde',
    level: 1,
    goal: 'Changer de corde sans casser l’alternance : quatre croches par corde, de la 6 à la 1.',
    how: [
      'Joue quatre croches ↓ ↑ ↓ ↑ sur chaque corde à vide, de la corde 6 (Mi grave) à la corde 1 (Mi aigu).',
      'Le nombre de notes par corde est pair : la première note de chaque nouvelle corde tombe toujours sur un ↓.',
      'Déplace seulement l’avant-bras (ou la hauteur de la main) d’une corde à l’autre ; le poignet continue son va-et-vient.',
      'Ralentis si une corde voisine sonne par accident : vise juste avant de vouloir aller vite.',
    ],
    tips: [
      'Ne regarde pas la main droite : guide-toi à l’oreille, chaque note doit être nette.',
      'Ne t’arrête pas entre deux cordes : le rythme doit rester constant.',
    ],
    notes: [6, 5, 4, 3, 2, 1].map((s) => rep(`${s}:0`, 4)).join(' '),
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 100],
  }),
  ex({
    id: 'picking-chromatic-1234-single-string',
    technique: 'picking',
    title: 'Chromatique 1-2-3-4, une corde',
    level: 1,
    goal: 'Associer quatre doigts, quatre frettes et le ↓ ↑ strict : le classique des échauffements.',
    how: [
      'Corde de La : index frette 1, majeur frette 2, annulaire frette 3, auriculaire frette 4, un doigt par frette.',
      'Joue 1-2-3-4 en croches, ↓ ↑ ↓ ↑ ; le groupe de quatre notes recommence toujours par un ↓ (index sur le temps).',
      'Garde les doigts près des frettes et lève-les le moins possible ; l’index peut rester posé tant qu’il ne gêne pas.',
      'Boucle sans pause, puis monte le métronome de 4 BPM quand tout est propre.',
    ],
    tips: [
      'L’auriculaire s’appuie souvent trop mou : place-le bien sur la pointe, près de la frette.',
      'Si les ↑ sont ratés, ralentis : c’est presque toujours le médiator, pas la main gauche.',
    ],
    notes: rep(perm(5, 1, '1234'), 4),
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 100],
  }),
  ex({
    id: 'picking-chromatic-123432-two-strings',
    technique: 'picking',
    title: 'Chromatique 1-2-3-4-3-2, aller-retour',
    level: 1,
    goal: 'Enchaîner montée et descente chromatiques, puis passer d’une corde à l’autre sans perdre le fil.',
    how: [
      'Joue 1-2-3-4-3-2 en croches sur la corde de La (deux fois), puis sur la corde de Mi grave (deux fois).',
      'Six notes par groupe, c’est pair : le groupe repart toujours sur un ↓, que tu changes de corde ou non.',
      'Au changement de corde, la main se rapproche de la corde de Mi grave pendant le dernier ↑ du groupe, sans jamais s’arrêter.',
      'Joue aussi le motif en commençant par la corde de Mi grave pour t’habituer aux deux sens.',
    ],
    tips: [
      'Pas de note doublée au sommet : 4 est joué une seule fois, puis on redescend.',
      'Le poignet ne doit jamais s’arrêter à l’approche de la nouvelle corde.',
    ],
    notes: [5, 5, 6, 6].map((s) => perm(s, 1, '123432')).join(' '),
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 110],
  }),
  ex({
    id: 'picking-permutations-1324-1423',
    technique: 'picking',
    title: 'Permutations 1-3-2-4 et 1-4-2-3',
    level: 2,
    goal: 'Casser l’habitude du 1-2-3-4 : les doigts apprennent à se décaler dans un autre ordre, en doubles-croches.',
    how: [
      'Corde de Ré, frettes 1 à 4 : joue 1-3-2-4 deux fois, puis 1-4-2-3 deux fois, en doubles-croches ↓ ↑ ↓ ↑.',
      'Chaque groupe de quatre notes tient sur un temps ; l’index (doigt 1) tombe toujours sur un ↓.',
      'Commence lentement (50 BPM), exagère l’articulation, puis resserre les doigts près des frettes.',
      'Quand c’est facile, invente tes propres permutations (2-1-4-3, 4-2-3-1…) sur le même principe.',
    ],
    tips: [
      'Ces permutations sont plus difficiles à gauche qu’à droite : si le médiator dérape, regarde d’abord le doigté.',
      'Ne saute pas les groupes « faciles » : ce sont les plus nets qui forment la régularité.',
    ],
    notes: [perm(4, 1, '1324'), perm(4, 1, '1324'), perm(4, 1, '1423'), perm(4, 1, '1423')].join(' '),
    unit: 0.25,
    picks: 'alt',
    bpm: [50, 90],
  }),
  ex({
    id: 'picking-spider-1234',
    technique: 'picking',
    title: 'Spider walk 1-2-3-4, de la corde 6 à la corde 1',
    level: 2,
    goal: 'Le « spider » : 1-2-3-4 sur chaque corde, en changeant de corde à chaque temps, en doubles-croches.',
    how: [
      'Frettes 5-6-7-8 : index frette 5, majeur frette 6, annulaire frette 7, auriculaire frette 8 (position fixe).',
      'Joue 1-2-3-4 sur la corde 6, puis sur la 5, la 4, la 3, la 2 et la 1, en doubles-croches ↓ ↑ ↓ ↑ ; une corde par temps.',
      'Quatre notes par corde : tu changes de corde sur un ↓, tu gardes l’alternance stricte tout du long.',
      'Pense à poser les doigts à la nouvelle corde pendant que les doigts précédents partent : la main gauche anticipe.',
    ],
    tips: [
      'Ne laisse pas les doigts de la corde précédente appuyés sur la suivante : ils étouffent ou font sonner des notes parasites.',
      'Si une corde est ratée, ne t’arrête pas : repère laquelle, reprends plus lentement.',
    ],
    notes: [6, 5, 4, 3, 2, 1].map((s) => perm(s, 5, '1234')).join(' '),
    unit: 0.25,
    picks: 'alt',
    bpm: [50, 90],
    barBeats: 3,
  }),
  ex({
    id: 'picking-pedal-outside-3-2',
    technique: 'picking',
    title: 'Passage de corde avec une pédale à vide (outside picking)',
    level: 2,
    goal: 'Alterner entre deux cordes voisines : ↓ sur la corde grave, ↑ sur la corde aiguë, en contournant les cordes (outside).',
    how: [
      'Corde de Sol : joue 2-3-4-5-4-3 aux doigts 1-2-3-4-3-2, et reviens à chaque fois sur la corde de Si à vide (la « pédale »).',
      'Alternance stricte en croches : ↓ sur la note de la corde de Sol, ↑ sur la corde de Si à vide.',
      'C’est de l’outside picking : le médiator passe à l’extérieur des deux cordes (au-dessus de la Sol, sous la Si).',
      'Garde un geste petit : plus la course est courte, plus le passage de corde est rapide.',
    ],
    tips: [
      'Si le ↑ accroche la corde de Sol, ton médiator est trop profond : remonte-le.',
      'Écoute la pédale : elle doit sonner régulière, sans accent.',
    ],
    notes: '3:2:1 2:0 3:3:2 2:0 3:4:3 2:0 3:5:4 2:0 3:4:3 2:0 3:3:2 2:0',
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 100],
    barBeats: 3,
  }),
  ex({
    id: 'picking-pentatonic-eighths',
    technique: 'picking',
    title: 'La mineur pentatonique, boîte 1, en croches',
    level: 2,
    goal: 'Appliquer l’alternance stricte à une vraie gamme, sur six cordes, à la montée et à la descente.',
    how: [
      'Boîte 1 de La mineur pentatonique (frette 5) : index sur la frette 5, annulaire sur la 7, auriculaire sur la 8.',
      'Deux notes par corde, donc ↓ ↑ à chaque corde ; monte de la corde 6 à la corde 1, puis redescend sans répéter le sommet.',
      'Le motif compte 22 notes ; la dernière dure un temps et demi pour finir la mesure, puis tu repars sur un ↓.',
      'Joue-le d’abord très lentement en regardant la main droite, puis les yeux fermés.',
    ],
    tips: [
      'À la descente, les ↑ tombent sur les notes aiguës de chaque corde : ne les rate pas.',
      'N’accélère pas la lecture : fais la gamme en deux temps, à l’oreille.',
    ],
    notes: `${PENTA_UP} ${PENTA_DOWN}`,
    unit: 0.5,
    picks: 'alt',
    bpm: [60, 100],
  }),
  ex({
    id: 'picking-triplets-shifting-beat',
    technique: 'picking',
    title: 'Triolets de croches : le ↓ ↑ qui se décale',
    level: 2,
    goal: 'Garder le va-et-vient continu quand il y a trois notes par temps : le premier coup change de sens à chaque temps.',
    how: [
      'Corde de Ré, doigts 1-2-3 sur les frettes 2-3-4 : trois notes par temps, en triolets de croches.',
      'La main ne s’arrête pas : ↓ ↑ ↓ au premier temps, ↑ ↓ ↑ au deuxième, et ainsi de suite.',
      'Compte « 1-et-a, 2-et-a… » ; sens des coups décalé, mais pulsation constante.',
      'Joue les mesures plusieurs fois de suite : le motif fait quatre temps et se répète tel quel.',
    ],
    tips: [
      'Un triolet joué en ↓ ↓ ↓ ne t’apprend rien : c’est précisément le décalage qu’on travaille.',
      'Compte à voix haute pour ne pas retomber dans un rythme de croches.',
    ],
    notes: rep(perm(4, 2, '123'), 4),
    unit: 1 / 3,
    picks: 'alt',
    bpm: [50, 80],
  }),
  ex({
    id: 'picking-pedal-inside-4-3',
    technique: 'picking',
    title: 'Inside picking : le geste entre deux cordes',
    level: 3,
    goal: 'Travailler l’autre façon de passer d’une corde à l’autre : ↑ sur la corde grave, ↓ sur la corde aiguë (décalé).',
    how: [
      'Corde de Ré : 2-3-4-5-4-3 aux doigts 1-2-3-4-3-2, entre chaque note la corde de Sol à vide.',
      'Ici l’exercice commence sur un ↑ : le médiator reste « à l’intérieur » des deux cordes (inside picking).',
      '↑ sur la corde de Ré, ↓ sur la corde de Sol, en doubles-croches ; compare avec l’outside picking de l’exercice précédent.',
      'Ressens la différence : l’inside est souvent plus naturel quand la corde grave porte les notes importantes.',
    ],
    tips: [
      'Le premier coup est un ↑, à contre-pied de l’habitude ; si tu pars sur ↓, tu retombes dans l’outside.',
      'Le médiator doit rester dans le « couloir » entre les deux cordes : ne l’agrandis pas.',
    ],
    notes: '4:2:1 3:0 4:3:2 3:0 4:4:3 3:0 4:5:4 3:0 4:4:3 3:0 4:3:2 3:0',
    unit: 0.25,
    picks: 'altUp',
    bpm: [60, 90],
    barBeats: 3,
  }),
  ex({
    id: 'picking-nonadjacent-strings-5-3',
    technique: 'picking',
    title: 'Cordes non adjacentes : sauter une corde en alternant',
    level: 3,
    goal: 'Alterner ↓ ↑ entre deux cordes séparées par une autre, sans faire sonner celle du milieu.',
    how: [
      'Corde de La : 2-3-4-5-4-3 aux doigts 1-2-3-4-3-2, et entre chaque note la corde de Sol à vide : la corde de Ré est sautée.',
      '↓ sur la corde de La, ↑ sur la corde de Sol, en doubles-croches : la main reste en outside, bien au-dessus et sous le couple.',
      'Garde la main droite stable (appui léger de la paume ou de l’auriculaire) pour viser juste.',
      'Si la corde du milieu sonne, ralentis et fais un geste plus petit.',
    ],
    tips: [
      'Étouffe la corde sautée avec un doigt de la main gauche posé à plat si besoin : elle ne doit jamais sonner.',
      'Ne plie pas le coude : c’est le poignet qui fait la distance.',
    ],
    notes: '5:2:1 3:0 5:3:2 3:0 5:4:3 3:0 5:5:4 3:0 5:4:3 3:0 5:3:2 3:0',
    unit: 0.25,
    picks: 'alt',
    bpm: [60, 85],
    barBeats: 3,
  }),
  ex({
    id: 'picking-pentatonic-lick-sixteenths',
    technique: 'picking',
    title: 'Motif en La mineur pentatonique, doubles-croches',
    level: 3,
    goal: 'Appliquer l’alternance stricte à un petit motif musical qui change de corde dans les deux sens.',
    how: [
      'Boîte 1 de La mineur pentatonique : index frette 5, annulaire frette 7, auriculaire frette 8.',
      'Motif original de seize doubles-croches, ↓ ↑ strict, deux notes par corde en montant de la corde 3 à la corde 1, puis des retours vers les cordes 2 et 3.',
      'Joue-le lentement, en le chantant dans ta tête ; ne le vitesse que lorsqu’il sonne comme une phrase.',
      'Boucle-le plusieurs fois de suite : la dernière note (Ré) conduit naturellement à la première (Do).',
    ],
    tips: [
      'Sur les passages 2→3 et 3→2, c’est là que les ↑ se perdent : repère-les et travaille-les seuls.',
      'Joue aussi le motif sur la boîte 1 de Mi mineur (frette 12) quand tu l’as bien en main.',
    ],
    notes: '3:5:1 3:7:3 2:5:1 2:8:4 1:5:1 1:8:4 2:8:4 2:5:1 3:7:3 3:5:1 2:8:4 2:5:1 1:8:4 1:5:1 2:5:1 3:7:3',
    unit: 0.25,
    picks: 'alt',
    bpm: [60, 90],
  }),
];

const ECONOMY: ExerciseBase[] = [
  ex({
    id: 'economy-g-major-two-strings-up',
    technique: 'economy',
    title: 'Économie en montant : Ré → Do sur deux cordes',
    level: 1,
    goal: 'Changer de corde dans le sens du geste : à la montée de corde, deux ↓ de suite.',
    how: [
      'Sol majeur sur les cordes de Ré et de Sol : Ré Mi Fa♯ | Sol La Si Do, doigts 1 et 3 (frettes 2 et 4), 4 sur la frette 5.',
      'Règle : si la main descend (↓) quand tu passes à la corde plus aiguë, tu rejoues un ↓ ; ici Fa♯ (↓) puis Sol (↓).',
      'Trois notes sur la corde de Ré (impair) : l’économie fait gagner un coup au changement de corde.',
      'La dernière note dure un temps ; tu repars de Ré par un ↓, comme au début.',
    ],
    tips: [
      'Ne lève pas le médiator entre les deux ↓ : le geste continue vers la corde suivante.',
      'Compare avec la même gamme en alternance stricte : tu entends la différence de souplesse.',
    ],
    notes: '4:0 4:2:1 4:4:3 3:0 3:2:1 3:4:3 3:5:4*2',
    unit: 0.5,
    picks: 'ecoUp',
    bpm: [60, 100],
  }),
  ex({
    id: 'economy-g-major-two-strings-down',
    technique: 'economy',
    title: 'Économie en descendant : Do → Ré sur deux cordes',
    level: 1,
    goal: 'Le même principe à la descente : en passant à la corde plus grave, deux ↑ de suite.',
    how: [
      'Joue Do Si La Sol | Fa♯ Mi Ré en descendant : corde de Sol puis corde de Ré.',
      'Au passage de corde (Sol puis Fa♯), le geste est ↑ : tu rejoues un ↑ pour aller vers la corde grave.',
      'Pour que ça tombe juste, la gamme commence par un ↓ sur le Do, puis ↑ sur le Si, ↓ sur le La, ↑ sur le Sol.',
      'Ré dure un temps ; le motif repart ensuite de Do.',
    ],
    tips: [
      'Ici, l’économie n’aide qu’à la descente : à la montée du motif, on reprend l’alternance normale.',
      'Si tu perds le sens, chante « bas-haut-bas-haut-haut-bas-haut ».',
    ],
    notes: '3:5:4 3:4:3 3:2:1 3:0 4:4:3 4:2:1 4:0*2',
    unit: 0.5,
    picks: 'ecoDown',
    bpm: [60, 100],
  }),
  ex({
    id: 'economy-even-notes-per-string',
    technique: 'economy',
    title: 'Deux notes par corde : l’économie rejoint l’alternance',
    level: 1,
    goal: 'Comprendre que, avec un nombre pair de notes par corde, l’économie et l’alternance stricte donnent les mêmes coups.',
    how: [
      'Gamme sur quatre cordes (Mi, La, Ré, Sol), deux notes par corde : Mi Fa♯ | La Si | Ré Mi | Sol La.',
      'Chaque corde commence par un ↓ : en montée de corde, tu fais naturellement la règle de l’économie sans y penser.',
      'Compare avec l’exercice « Ré → Do » : là, trois notes par corde font changer le geste au passage de corde.',
      'Retiens la règle : nombre pair de notes par corde = alternance ; nombre impair = économie utile.',
    ],
    tips: [
      'Ne cherche pas la différence à l’oreille : elle n’y est pas, c’est la logique qui compte.',
      'Ce nombre pair est aussi pourquoi les gammes pentatoniques se jouent si bien en alternance.',
    ],
    notes: '6:0 6:2:2 5:0 5:2:2 4:0 4:2:2 3:0 3:2:2',
    unit: 0.5,
    picks: 'ecoUp',
    bpm: [60, 110],
  }),
  ex({
    id: 'economy-scale-up-down-mix',
    technique: 'economy',
    title: 'Mélange : économie à la montée, alternance à la descente',
    level: 2,
    goal: 'Mélanger les deux techniques dans une même phrase, comme on le fait en pratique.',
    how: [
      'Joue Ré Mi Fa♯ | Sol La Si Do puis redescends Si La Sol Fa♯, sur deux cordes.',
      'Montée : économie (↓ ↓ au changement de corde). Descente : alternance stricte, même au changement de corde.',
      'Le motif fait onze notes ; la dernière dure un temps (au lieu d’une croche) pour finir deux mesures de 3 temps.',
      'Joue-le en écoutant le « creux » à la montée de corde : l’économie doit sonner aussi régulière que l’alternance.',
    ],
    tips: [
      'Il n’y a pas de bonne ou mauvaise méthode : l’important est que les deux sonnent pareil.',
      'Entraîne-toi à reconnaître laquelle des deux tu es en train d’utiliser.',
    ],
    notes: '4:0 4:2:1 4:4:3 3:0 3:2:1 3:4:3 3:5:4 3:4:3 3:2:1 3:0 4:4:3*2',
    unit: 0.5,
    picks: 'ecoUp',
    bpm: [65, 115],
    barBeats: 3,
  }),
  ex({
    id: 'economy-three-notes-three-strings',
    technique: 'economy',
    title: 'Trois notes par corde sur trois cordes',
    level: 2,
    goal: 'Enchaîner deux passages de corde en économie dans une même montée (La Si Do | Ré Mi Fa | Sol La Si Do).',
    how: [
      'Cordes de La, de Ré et de Sol : trois notes, trois notes, puis quatre notes. Doigts 1 et 2 sur les frettes 2 et 3 des cordes de La et de Ré, doigts 1-3-4 sur les frettes 2-4-5 de la corde de Sol.',
      'Règle : chaque fois que tu montes d’une corde sur un ↓, tu rejoues un ↓ sur la nouvelle corde.',
      'La phrase compte dix notes ; la dernière dure un temps et demi, et la boucle repart sur un ↓.',
      'Quand c’est fluide, joue-la en doubles-croches.',
    ],
    tips: [
      'Si tu t’emmêles, revois d’abord la version à deux cordes : la mécanique est la même.',
      'Chante les ↓ ↑ à voix haute avant de les jouer.',
    ],
    notes: '5:0 5:2:1 5:3:2 4:0 4:2:1 4:3:2 3:0 3:2:1 3:4:3 3:5:4*3',
    unit: 0.5,
    picks: 'ecoUp',
    bpm: [65, 115],
    barBeats: 3,
  }),
  ex({
    id: 'economy-g-arpeggio-two-strings-up',
    technique: 'economy',
    title: 'Arpège de Sol sur deux cordes (économie en montant)',
    level: 2,
    goal: 'Économie sur un arpège de triade : Si, Ré, Sol sur les cordes de Si et de Mi aigu.',
    how: [
      'Notes : Si (corde 2 à vide), Ré (corde 2, frette 3), Sol (corde 1, frette 3). Doigts 2 et 3 sur la frette 3.',
      'Chaque fois que tu montes vers la corde de Mi aigu, le geste descend déjà : rejoue un ↓.',
      'Au retour vers la corde de Si, alterne normalement (on ne cherche pas l’économie ici).',
      'Huit notes, avec deux économies (Ré → Sol à la montée) ; la boucle repart sur un ↓.',
    ],
    tips: [
      'Laisse les doigts posés sur leurs cordes tant que c’est possible : l’arpège sonne alors comme un accord.',
      'L’arpège est la place idéale pour sentir l’économie : chaque note est un événement séparé.',
    ],
    notes: '2:0 2:3:2 2:0 1:3:3 2:0 2:3:2 1:3:3 2:3:2',
    unit: 0.5,
    picks: 'ecoUp',
    bpm: [65, 115],
  }),
  ex({
    id: 'economy-g-arpeggio-two-strings-down',
    technique: 'economy',
    title: 'Arpège de Sol sur deux cordes (économie en descendant)',
    level: 2,
    goal: 'Le même arpège, mais avec l’économie au retour vers la corde grave.',
    how: [
      'Mêmes notes que l’exercice précédent : Si, Ré (corde 2), Sol (corde 1).',
      'Au retour vers la corde de Si (plus grave), le geste monte déjà : rejoue un ↑.',
      'À la montée vers la corde de Mi aigu, alterne normalement.',
      'Compare les deux versions : laquelle est la plus à l’aise pour toi ? Vise les deux.',
    ],
    tips: [
      'Un ↑ de rattrapage est souvent plus faible : accentue-le un peu au début.',
      'Reste relâché : l’économie sert à gagner de la vitesse, pas à crisper.',
    ],
    notes: '2:0 2:3:2 2:0 1:3:3 2:0 2:3:2 1:3:3 2:3:2',
    unit: 0.5,
    picks: 'ecoDown',
    bpm: [65, 115],
  }),
  ex({
    id: 'economy-a-minor-triad-three-strings',
    technique: 'economy',
    title: 'Triade de La mineur sur trois cordes',
    level: 2,
    goal: 'Appliquer l’économie dans les deux sens sur un arpège de triade à trois cordes (La, Do, Mi).',
    how: [
      'La (corde 3, frette 2, doigt 2), Do (corde 2, frette 1, doigt 1), Mi (corde 1 à vide).',
      'Ordre : Do, La, Do, Mi, La, Mi, Do, La. Les passages de corde se font dans le sens du geste, vers l’aigu en ↓ et vers le grave en ↑.',
      'Repère les deux économies : Do → Mi (↓ ↓, vers l’aigu) et, à la fin, Do → La (↑ ↑, vers le grave) ; tous les autres passages alternent.',
      'Huit notes, une mesure ; la boucle repart sur un ↓.',
    ],
    tips: [
      'Garde les doigts posés tant qu’ils ne gênent pas : une triade sonne mieux quand les notes se chevauchent.',
      'Vise la propreté d’abord ; la vitesse viendra des passages de corde.',
    ],
    notes: '2:1:1 3:2:2 2:1:1 1:0 3:2:2 1:0 2:1:1 3:2:2',
    unit: 0.5,
    picks: 'economy',
    bpm: [65, 115],
  }),
  ex({
    id: 'economy-g-major-three-per-string-sixteenths',
    technique: 'economy',
    title: 'Sol majeur, trois notes par corde, doubles-croches',
    level: 3,
    goal: 'Jouer vite une gamme à trois notes par corde, avec l’économie qui garde la main fluide aux passages de corde.',
    how: [
      'Sol La Si | Do Ré Mi | Fa♯ Sol : corde 6 (frettes 3-5-7), corde 5 (3-5-7), corde 4 (4-5), doigts 1-3-4, 1-3-4, 1-2.',
      'Huit doubles-croches : ↓ ↑ ↓ | ↓ ↑ ↓ | ↓ ↑ ; l’économie rejoue un ↓ à chaque passage de corde. La gamme est jouée deux fois de suite (une mesure).',
      'Entre les cordes 5 et 4, l’index passe de la frette 3 à la frette 4 : la main se décale d’une frette.',
      'Travaille d’abord en croches à 60 BPM, puis passe aux doubles-croches.',
    ],
    tips: [
      'Ne joue pas plus vite que ce que ta main gauche peut tenir : une gamme sale à vitesse rapide ne sert à rien.',
      'Entraîne-toi à partir de n’importe quelle note du motif.',
    ],
    notes: rep('6:3:1 6:5:3 6:7:4 5:3:1 5:5:3 5:7:4 4:4:1 4:5:2', 2),
    unit: 0.25,
    picks: 'ecoUp',
    bpm: [60, 100],
  }),
];

const TREMOLO: ExerciseBase[] = [
  ex({
    id: 'tremolo-triplets-open-string',
    technique: 'tremolo',
    title: 'Tremolo en triolets sur une corde à vide',
    level: 1,
    goal: 'Répéter une même note en triolets de croches, avec un poignet léger et régulier.',
    how: [
      'Corde de Si à vide : douze triolets de croches (trois par temps), ↓ ↑ ↓ ↑ sans interruption.',
      'Le mouvement est tout petit et vient du poignet : le médiator frôle la corde.',
      'Tiens le médiator mollement ; si ta main se crispe, ralentis ou secoue-la entre deux répétitions.',
      'Écoute la régularité : toutes les notes ont la même durée et le même volume.',
    ],
    tips: [
      'Ne bouge pas l’avant-bras en entier : c’est le poignet (et un peu le pouce) qui travaille.',
      'Fais des pauses : le tremolo fatigue vite quand on force.',
    ],
    notes: rep('2:0', 12),
    unit: 1 / 3,
    picks: 'alt',
    bpm: [50, 90],
    reps: 4,
  }),
  ex({
    id: 'tremolo-sixteenths-two-notes',
    technique: 'tremolo',
    title: 'Tremolo en doubles-croches sur deux notes',
    level: 1,
    goal: 'Tremolo en doubles-croches sur une note, puis changement de note sans interrompre le mouvement.',
    how: [
      'Corde de Sol : huit doubles-croches sur la frette 2 (doigt 1), puis huit sur la frette 3 (doigt 2).',
      'La main droite ne s’arrête pas pendant que la gauche passe d’un doigt à l’autre.',
      'Alternance stricte ↓ ↑ ; chaque note occupe deux temps.',
      'Vise un son soutenu, comme une note tenue ; le tremolo est une texture, pas une succession de coups.',
    ],
    tips: [
      'Ne ralentis pas au changement de note : le doigt de la main gauche doit être prêt avant.',
      'Les doigts de la main gauche ne doivent pas lever trop haut : reste près de la frette.',
    ],
    notes: `${rep('3:2:1', 8)} ${rep('3:3:2', 8)}`,
    unit: 0.25,
    picks: 'alt',
    bpm: [50, 80],
  }),
  ex({
    id: 'tremolo-speed-ramp',
    technique: 'tremolo',
    title: 'Accélération progressive : croches, triolets, doubles, sextolets',
    level: 2,
    goal: 'Sentir la montée en vitesse du tremolo par paliers de deux temps, sans changer de mouvement.',
    how: [
      'Corde de Si à vide : deux temps en croches, deux en triolets, deux en doubles-croches, deux en sextolets.',
      'Le poignet accélère palier après palier ; le mouvement devient un peu plus petit à chaque fois.',
      'Les ↓ ↑ alternent sans interruption sur les 30 notes, et la boucle repart sur un ↓.',
      'Repère le palier où tu perds le contrôle : c’est là qu’il faut travailler, pas plus loin.',
    ],
    tips: [
      'Si ton bras tremble, ralentis d’un cran : le tremolo est une question de relâchement.',
      'Dix répétitions propres valent mieux qu’une longue série crispée.',
    ],
    notes: [rep('2:0*3', 4), rep('2:0*2', 6), rep('2:0*1.5', 8), rep('2:0', 12)].join(' '),
    unit: 1 / 6,
    picks: 'alt',
    bpm: [50, 80],
  }),
  ex({
    id: 'tremolo-melody-ode',
    technique: 'tremolo',
    title: 'Tremolo sur une mélodie simple (Ode à la joie)',
    level: 2,
    goal: 'Faire chanter une mélodie en tremolo : chaque note d’un temps est répétée quatre fois en doubles-croches.',
    how: [
      'Mélodie : Si Si Do Ré | Ré Do Si La (huit notes d’un temps), sur la corde de Si puis la corde de Sol pour le La final.',
      'Chaque note se joue en quatre doubles-croches ↓ ↑ ↓ ↑ ; la main droite ne s’arrête jamais entre les notes.',
      'La main gauche change de note exactement sur le premier ↓ de chaque temps.',
      'Écoute la mélodie : elle doit sonner liée, comme si on tenait chaque note.',
    ],
    tips: [
      'Le plus dur est la synchronisation : travaille la main gauche seule, puis les deux mains lentement.',
      'N’accentue pas le premier coup de chaque note : tout doit rester égal.',
    ],
    notes: [rep('2:0', 2), rep('2:1:1', 1), rep('2:3:3', 2), rep('2:1:1', 1), rep('2:0', 1), rep('3:2:2', 1)]
      .map((t) => rep(t, 4))
      .join(' '),
    unit: 0.25,
    picks: 'alt',
    bpm: [50, 80],
  }),
  ex({
    id: 'tremolo-arpeggio-a-minor',
    technique: 'tremolo',
    title: 'Tremolo avec changement de corde : arpège de La mineur',
    level: 2,
    goal: 'Garder la main droite en mouvement continu en changeant de corde à chaque temps.',
    how: [
      'Accord de La mineur : doigt 1 sur la frette 1 de la corde de Si, doigt 2 sur la frette 2 de la corde de Ré, doigt 3 sur la frette 2 de la corde de Sol.',
      'Chaque corde reçoit quatre doubles-croches : La (corde 5), Mi (corde 4), La (corde 3), Do (corde 2), Mi (corde 1), puis retour Do, La, Mi.',
      'La main droite descend d’une corde par temps, sans interrompre le va-et-vient ↓ ↑.',
      'Les cordes non jouées restent silencieuses ; vise la corde voulue sur chaque nouveau ↓.',
    ],
    tips: [
      'Ne regarde pas les cordes : le geste doit être automatique ; regarde la main gauche si besoin.',
      'Reste souple : la main droite reste très légère, surtout à l’approche des cordes fines.',
    ],
    notes: ['5:0', '4:2:2', '3:2:3', '2:1:1', '1:0', '2:1:1', '3:2:3', '4:2:2'].map((t) => rep(t, 4)).join(' '),
    unit: 0.25,
    picks: 'alt',
    bpm: [50, 80],
  }),
  ex({
    id: 'tremolo-riff-e-g-a',
    technique: 'tremolo',
    title: 'Tremolo sur la corde grave : Mi, Sol, La, Sol',
    level: 2,
    goal: 'Tremolo « rock » sur la corde grave, qui change de note tous les temps.',
    how: [
      'Corde 6 : Mi à vide, Sol (frette 3, doigt 1), La (frette 5, doigt 3), Sol (frette 3, doigt 1).',
      'Quatre doubles-croches par note, ↓ ↑ ↓ ↑ ; la gauche saute d’une frette à l’autre sur le premier ↓ de chaque temps.',
      'Cherche un son dense et régulier : ne laisse pas de « trous » entre les notes.',
      'Ensuite, ajoute la palme (palm mute léger) pour un son plus sec, comme dans un riff.',
    ],
    tips: [
      'Sur la corde grave, le médiator doit être plus profond : adapte l’attaque sans changer de mouvement.',
      'Le saut de 3 à 5 est court : vérifie bien le doigt 3 sur la frette 5.',
    ],
    notes: ['6:0', '6:3:1', '6:5:3', '6:3:1'].map((t) => rep(t, 4)).join(' '),
    unit: 0.25,
    picks: 'alt',
    bpm: [60, 90],
  }),
  ex({
    id: 'tremolo-sextuplets-one-note',
    technique: 'tremolo',
    title: 'Tremolo rapide : sextolets sur une note',
    level: 3,
    goal: 'Atteindre un vrai tremolo : six notes par temps sur une corde, sans crispation.',
    how: [
      'Corde de Mi aigu à vide : vingt-quatre sextolets (six notes par temps), quatre temps.',
      'Poignet très détendu, mouvement minuscule, médiator quasi parallèle à la corde.',
      'Commence à 50 BPM (5 notes par seconde) et monte par paliers de 3 BPM, jamais plus vite que la détente.',
      'Alterne deux minutes de travail, une minute de repos : le tremolo se travaille par séries courtes.',
    ],
    tips: [
      'Un tremolo crispé n’est pas du tremolo : si tu serres, tu perds en vitesse.',
      'Essaie aussi en gardant le petit doigt appuyé sur la table d’harmonie pour stabiliser la main.',
    ],
    notes: rep('1:0', 24),
    unit: 1 / 6,
    picks: 'alt',
    bpm: [50, 85],
  }),
  ex({
    id: 'tremolo-arpeggio-e-minor-sextuplets',
    technique: 'tremolo',
    title: 'Arpège de Mi mineur en sextolets',
    level: 3,
    goal: 'Tremolo très rapide avec un changement de corde à chaque temps, sur un accord à quatre cordes.',
    how: [
      'Accord de Mi mineur : doigt 2 sur la frette 2 de la corde 5, doigt 3 sur la frette 2 de la corde 4, cordes 6 et 3 à vide.',
      'Quatre notes, une par temps : Mi (corde 6), Si (corde 5), Mi (corde 4), Sol (corde 3), chacune en six doubles-croches.',
      'Passe d’une corde à l’autre pendant le va-et-vient sans jamais l’interrompre.',
      'Commence par l’exercice à une note, puis ajoute les changements de corde un par un.',
    ],
    tips: [
      'Les cordes à vide aident : rien à faire à gauche, concentre-toi sur la main droite.',
      'Reste calé sur la pulsation : le tremolo est un rythme, pas un flou.',
    ],
    notes: ['6:0', '5:2:2', '4:2:3', '3:0'].map((t) => rep(t, 6)).join(' '),
    unit: 1 / 6,
    picks: 'alt',
    bpm: [50, 80],
  }),
];

export const PICKING_EXERCISES: readonly Exercise[] = withEnglish([...ALTERNATE, ...ECONOMY, ...TREMOLO], EN_PICKING_EXERCISES);
