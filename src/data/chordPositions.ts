import {
  type ChordTypeId,
  type Note,
  type StringNumber,
  type Voicing,
  COMMON_ROOTS,
  mod,
  openStringMidi,
  parseNote,
  pitchClass,
} from '@/theory';

/**
 * Doigtés de référence des accords.
 *
 * Deux sources, toutes deux VÉRIFIÉES PAR TEST contre la théorie (tests/chord-positions.test.ts) :
 *  1. des formes mobiles (forme de Mi, forme de La) que l'on décale sur le manche : une seule saisie,
 *     douze fondamentales, jamais de copier-coller ;
 *  2. des accords ouverts saisis à la main (ceux qui n'ont pas de forme mobile : Do, Ré, Sol, Fa maj7…).
 *
 * Convention de saisie : tableaux dans l'ordre corde 6 → corde 1 ; `null` = corde étouffée, `0` = à vide.
 * Doigts : 1 index, 2 majeur, 3 annulaire, 4 auriculaire ; `null` = pas de doigt (corde à vide ou étouffée).
 * Ces doigtés sont les plus courants ; il en existe d'autres, ce sont des conventions, pas des vérités.
 */
type Fret = number | null;
type Six<T> = readonly [T, T, T, T, T, T];
const N = null;

/** `shape` : forme mobile sans barré (l'index ne couvre que la fondamentale). */
export type PositionKind = 'open' | 'barre' | 'power' | 'shape';
export type ShapeName = 'E' | 'A';

export interface ChordPosition {
  /** Identifiant stable : « open », « E-5 » (forme de Mi, frette 5), « A-3 »… */
  readonly id: string;
  /** `open` : aucun barré ; `barre` : barré avec l'index ; `power` : quinte à vide de tierce, décalée sur le manche. */
  readonly kind: PositionKind;
  /** Forme mobile d'origine (Mi ou La), ou `null` pour un accord ouvert saisi à la main. */
  readonly shape: ShapeName | null;
  /** Frette de la fondamentale pour une forme mobile (0 = position ouverte). */
  readonly fret: number | null;
  readonly voicing: Voicing;
}

// ---------- 1. Formes mobiles ----------
interface MovableShape {
  readonly shape: ShapeName;
  readonly type: ChordTypeId;
  /** Frettes relatives à la frette de la fondamentale (0 = sur la fondamentale). */
  readonly offsets: Six<Fret>;
  /** Doigts quand la forme est jouée en position ouverte (frette 0). */
  readonly openFingers: Six<number | null>;
  /** Doigts quand la forme est barrée plus haut (l'index fait le barré). */
  readonly barreFingers: Six<number | null>;
  /**
   * Barré propre à la forme. Absent : barré classique de la fondamentale jusqu'à la corde 1 (quand la forme est décalée).
   * `null` : aucun barré. Sinon : `offset` frettes au-dessus de la fondamentale, de la corde `from` à la corde `to`.
   */
  readonly barreSpec?: { offset: number; from: StringNumber; to: StringNumber } | null;
}

const ROOT_STRING: Record<ShapeName, StringNumber> = { E: 6, A: 5 };
const OPEN_PC: Record<ShapeName, number> = { E: mod(openStringMidi(6), 12), A: mod(openStringMidi(5), 12) };

const SHAPES: readonly MovableShape[] = [
  // Forme de Mi (fondamentale sur la corde 6)
  { shape: 'E', type: 'major', offsets: [0, 2, 2, 1, 0, 0], openFingers: [N, 2, 3, 1, N, N], barreFingers: [1, 3, 4, 2, 1, 1] },
  { shape: 'E', type: 'minor', offsets: [0, 2, 2, 0, 0, 0], openFingers: [N, 2, 3, N, N, N], barreFingers: [1, 3, 4, 1, 1, 1] },
  { shape: 'E', type: 'dominant7', offsets: [0, 2, 0, 1, 0, 0], openFingers: [N, 2, N, 1, N, N], barreFingers: [1, 3, 1, 2, 1, 1] },
  { shape: 'E', type: 'minor7', offsets: [0, 2, 0, 0, 0, 0], openFingers: [N, 2, N, N, N, N], barreFingers: [1, 3, 1, 1, 1, 1] },
  { shape: 'E', type: 'major7', offsets: [0, 2, 1, 1, 0, 0], openFingers: [N, 3, 1, 2, N, N], barreFingers: [1, 4, 2, 3, 1, 1] },
  { shape: 'E', type: 'sus4', offsets: [0, 2, 2, 2, 0, 0], openFingers: [N, 2, 3, 4, N, N], barreFingers: [1, 2, 3, 4, 1, 1] },
  { shape: 'E', type: 'power', offsets: [0, 2, 2, N, N, N], openFingers: [N, 1, 2, N, N, N], barreFingers: [1, 3, 4, N, N, N] },
  // Forme de La (fondamentale sur la corde 5)
  { shape: 'A', type: 'major', offsets: [N, 0, 2, 2, 2, 0], openFingers: [N, N, 1, 2, 3, N], barreFingers: [N, 1, 3, 3, 3, 1] },
  { shape: 'A', type: 'minor', offsets: [N, 0, 2, 2, 1, 0], openFingers: [N, N, 2, 3, 1, N], barreFingers: [N, 1, 3, 4, 2, 1] },
  { shape: 'A', type: 'dominant7', offsets: [N, 0, 2, 0, 2, 0], openFingers: [N, N, 2, N, 3, N], barreFingers: [N, 1, 3, 1, 4, 1] },
  { shape: 'A', type: 'minor7', offsets: [N, 0, 2, 0, 1, 0], openFingers: [N, N, 2, N, 1, N], barreFingers: [N, 1, 3, 1, 2, 1] },
  { shape: 'A', type: 'major7', offsets: [N, 0, 2, 1, 2, 0], openFingers: [N, N, 3, 1, 2, N], barreFingers: [N, 1, 3, 2, 4, 1] },
  { shape: 'A', type: 'sus2', offsets: [N, 0, 2, 2, 0, 0], openFingers: [N, N, 1, 2, N, N], barreFingers: [N, 1, 3, 4, 1, 1] },
  { shape: 'A', type: 'sus4', offsets: [N, 0, 2, 2, 3, 0], openFingers: [N, N, 1, 2, 3, N], barreFingers: [N, 1, 2, 3, 4, 1] },
  { shape: 'A', type: 'power', offsets: [N, 0, 2, 2, N, N], openFingers: [N, N, 1, 2, N, N], barreFingers: [N, 1, 3, 4, N, N] },
  // Accords étendus
  { shape: 'E', type: 'add9', offsets: [0, 2, 4, 1, 0, 0], openFingers: [N, 2, 4, 1, N, N], barreFingers: [1, 3, 4, 2, 1, 1] },
  { shape: 'A', type: 'add9', offsets: [N, 0, 2, 4, 2, 0], openFingers: [N, N, 2, 4, 3, N], barreFingers: [N, 1, 3, 4, 3, 1] },
  {
    shape: 'E',
    type: 'diminished',
    offsets: [0, 1, 2, 0, N, N],
    openFingers: [N, 1, 2, N, N, N],
    barreFingers: [1, 2, 3, 1, N, N],
    barreSpec: { offset: 0, from: 6, to: 3 },
  },
  {
    shape: 'A',
    type: 'diminished',
    offsets: [N, 0, 1, 2, 1, N],
    openFingers: [N, N, 1, 3, 2, N],
    barreFingers: [N, 1, 2, 4, 3, N],
    barreSpec: null,
  },
  {
    shape: 'E',
    type: 'halfDiminished',
    offsets: [0, 1, 0, 0, N, N],
    openFingers: [N, 1, N, N, N, N],
    barreFingers: [1, 3, 1, 1, N, N],
    barreSpec: { offset: 0, from: 6, to: 3 },
  },
  {
    shape: 'A',
    type: 'halfDiminished',
    offsets: [N, 0, 1, 0, 1, N],
    openFingers: [N, N, 1, N, 2, N],
    barreFingers: [N, 1, 3, 1, 4, N],
    barreSpec: { offset: 0, from: 5, to: 3 },
  },
  {
    shape: 'A',
    type: 'major6',
    offsets: [N, 0, 2, 2, 2, 2],
    openFingers: [N, N, 1, 1, 1, 1],
    barreFingers: [N, 1, 3, 3, 3, 3],
    barreSpec: { offset: 2, from: 4, to: 1 },
  },
  {
    shape: 'E',
    type: 'major6',
    offsets: [0, N, 2, 1, 2, N],
    openFingers: [N, N, 2, 1, 3, N],
    barreFingers: [1, N, 3, 2, 4, N],
    barreSpec: null,
  },
  { shape: 'E', type: 'minor6', offsets: [0, 2, 2, 0, 2, 0], openFingers: [N, 2, 3, N, 4, N], barreFingers: [1, 2, 3, 1, 4, 1] },
  { shape: 'E', type: 'dominant9', offsets: [0, 2, 0, 1, 0, 2], openFingers: [N, 2, N, 1, N, 3], barreFingers: [1, 3, 1, 2, 1, 4] },
  { shape: 'E', type: 'sus7', offsets: [0, 2, 0, 2, 0, 0], openFingers: [N, 2, N, 3, N, N], barreFingers: [1, 3, 1, 4, 1, 1] },
  { shape: 'A', type: 'sus7', offsets: [N, 0, 2, 0, 3, 0], openFingers: [N, N, 2, N, 3, N], barreFingers: [N, 1, 3, 1, 4, 1] },
];

function applyShape(s: MovableShape, rootFret: number): ChordPosition {
  const frets = s.offsets.map((o) => (o === null ? null : o + rootFret)) as unknown as Voicing['frets'];
  const open = rootFret === 0;
  const isPower = s.type === 'power';
  const fingers = open ? s.openFingers : s.barreFingers;
  // Barré : propre à la forme si elle le précise, sinon classique (fondamentale → corde 1) dès qu'on quitte la position ouverte.
  let barre: { fret: number; fromString: StringNumber; toString: StringNumber } | undefined;
  if (s.barreSpec === undefined) {
    if (!open && !isPower) barre = { fret: rootFret, fromString: ROOT_STRING[s.shape], toString: 1 };
  } else if (s.barreSpec !== null && rootFret + s.barreSpec.offset > 0 && (!open || s.barreSpec.offset > 0)) {
    barre = { fret: rootFret + s.barreSpec.offset, fromString: s.barreSpec.from, toString: s.barreSpec.to };
  }
  const kind: PositionKind = open ? 'open' : isPower ? 'power' : barre ? 'barre' : 'shape';
  return {
    id: open ? `${s.shape}-open` : `${s.shape}-${rootFret}`,
    kind,
    shape: s.shape,
    fret: rootFret,
    voicing: { frets, fingers, ...(barre ? { barre } : {}) },
  };
}

// ---------- 2. Accords ouverts sans forme mobile ----------
interface OpenChord {
  readonly root: string;
  readonly type: ChordTypeId;
  readonly frets: Six<Fret>;
  readonly fingers: Six<number | null>;
  readonly barre?: { fret: number; fromString: StringNumber; toString: StringNumber };
}

export const OPEN_CHORDS: readonly OpenChord[] = [
  { root: 'C', type: 'major', frets: [N, 3, 2, 0, 1, 0], fingers: [N, 3, 2, N, 1, N] },
  { root: 'D', type: 'major', frets: [N, N, 0, 2, 3, 2], fingers: [N, N, N, 1, 3, 2] },
  { root: 'G', type: 'major', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, N, N, N, 3] },
  { root: 'D', type: 'minor', frets: [N, N, 0, 2, 3, 1], fingers: [N, N, N, 2, 3, 1] },
  { root: 'C', type: 'dominant7', frets: [N, 3, 2, 3, 1, 0], fingers: [N, 3, 2, 4, 1, N] },
  { root: 'D', type: 'dominant7', frets: [N, N, 0, 2, 1, 2], fingers: [N, N, N, 2, 1, 3] },
  { root: 'G', type: 'dominant7', frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, N, N, N, 1] },
  { root: 'B', type: 'dominant7', frets: [N, 2, 1, 2, 0, 2], fingers: [N, 2, 1, 3, N, 4] },
  { root: 'C', type: 'major7', frets: [N, 3, 2, 0, 0, 0], fingers: [N, 3, 2, N, N, N] },
  { root: 'D', type: 'major7', frets: [N, N, 0, 2, 2, 2], fingers: [N, N, N, 1, 2, 3] },
  { root: 'F', type: 'major7', frets: [N, N, 3, 2, 1, 0], fingers: [N, N, 3, 2, 1, N] },
  { root: 'G', type: 'major7', frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, N, N, N, 1] },
  { root: 'D', type: 'minor7', frets: [N, N, 0, 2, 1, 1], fingers: [N, N, N, 2, 1, 1], barre: { fret: 1, fromString: 2, toString: 1 } },
  { root: 'D', type: 'sus2', frets: [N, N, 0, 2, 3, 0], fingers: [N, N, N, 1, 2, N] },
  { root: 'D', type: 'sus4', frets: [N, N, 0, 2, 3, 3], fingers: [N, N, N, 1, 2, 3] },
  { root: 'C', type: 'sus4', frets: [N, 3, 3, 0, 1, 1], fingers: [N, 3, 4, N, 1, 1], barre: { fret: 1, fromString: 2, toString: 1 } },
  { root: 'G', type: 'sus4', frets: [3, 3, 0, 0, 1, 3], fingers: [2, 3, N, N, 1, 4] },
  { root: 'C', type: 'add9', frets: [N, 3, 2, 0, 3, 0], fingers: [N, 3, 2, N, 4, N] },
  { root: 'C', type: 'major6', frets: [N, 3, 2, 2, 1, 0], fingers: [N, 4, 2, 3, 1, N] },
  { root: 'G', type: 'add9', frets: [3, 2, 0, 2, 0, 3], fingers: [2, 1, N, 3, N, 4] },
];

function openPosition(c: OpenChord): ChordPosition {
  return {
    id: 'open',
    kind: 'open',
    shape: null,
    fret: null,
    voicing: { frets: c.frets, fingers: c.fingers, ...(c.barre ? { barre: c.barre } : {}) },
  };
}

// ---------- Accès ----------
/**
 * Toutes les positions connues d'un accord, de la plus simple (ouverte) aux barrés les plus hauts.
 * Liste vide si aucun doigté de référence n'existe encore pour cet accord.
 */
export function positionsFor(root: Note, type: ChordTypeId): ChordPosition[] {
  const pc = pitchClass(root);
  const out: ChordPosition[] = [];

  const handwritten = OPEN_CHORDS.find((c) => c.type === type && pitchClass(parseNote(c.root)) === pc);
  if (handwritten) out.push(openPosition(handwritten));

  const movable = SHAPES.filter((s) => s.type === type).map((s) => applyShape(s, mod(pc - OPEN_PC[s.shape], 12)));
  // La position ouverte d'une forme mobile passe avant les barrés, qui sont classés par frette croissante.
  out.push(...movable.filter((p) => p.kind === 'open'));
  out.push(...movable.filter((p) => p.kind !== 'open').sort((a, b) => (a.fret ?? 0) - (b.fret ?? 0)));
  return out;
}

/** Position la plus simple : ouverte si elle existe, sinon le barré le plus bas. */
export const simplestPosition = (root: Note, type: ChordTypeId): ChordPosition | undefined => positionsFor(root, type)[0];

/** Toutes les (fondamentale, type) pour lesquelles on possède au moins un doigté. */
export function allChords(): { root: Note; type: ChordTypeId }[] {
  const types: ChordTypeId[] = ['major', 'minor', 'dominant7', 'major7', 'minor7', 'sus2', 'sus4', 'add9', 'power'];
  return types.flatMap((type) => COMMON_ROOTS.filter((root) => positionsFor(root, type).length > 0).map((root) => ({ root, type })));
}
