/**
 * Tutoriel : une balade dans l'app. Chaque étape ouvre une vraie page et en met une zone en lumière (halo + flèche),
 * avec une bulle courte qui dit ce qu'on y gagne. Cette partie est pure (étapes, mise en page, balayage).
 */
export const TOUR_KEY = 'tutorial';
export type TourStatus = 'done' | 'skipped';

/** Grande partie de la visite : changer de partie s'annonce par un écran de transition qui la nomme. */
export type TourChapter = 'home' | 'dictionaries' | 'lessons' | 'settings';

export interface TourStep {
  id:
    | 'intro'
    | 'menu'
    | 'lessons'
    | 'dictionaries'
    | 'session'
    | 'shortcuts'
    | 'tools'
    | 'ear'
    | 'play'
    | 'gear'
    | 'settings'
    | 'install'
    | 'replay'
    | 'mantra';
  chapter: TourChapter;
  /** Page (route « # ») où se déroule l'étape. */
  route: string;
  /** Sélecteur CSS de la zone mise en lumière ; null = pas de halo (mot de la fin). */
  target: string | null;
  /** Zone qui ne défile pas avec la page (menu, en-tête, panneau) : la page revient en haut et la bulle se range autour. */
  pinned?: boolean;
  /** Le panneau des réglages est ouvert pendant l'étape. */
  opensSettings?: boolean;
  /** Tracé d'une petite icône (viewBox 24). */
  icon: string;
}

const home = { chapter: 'home', route: '/' } as const;

/**
 * Un seul parcours pour tous les écrans (seul le texte du menu change : en bas ou en haut). Ordre : le menu, les deux familles de
 * pages, puis l'accueil de haut en bas (on n'y remonte jamais), et enfin les réglages.
 */
export const TOUR_STEPS: readonly TourStep[] = [
  { id: 'intro', ...home, target: null, icon: 'M9 4v7a3 3 0 006 0V4M12 14v5M12 20.5v.1' },
  { id: 'menu', ...home, target: '.tabbar', pinned: true, icon: 'M4 7h16M4 12h16M4 17h16' },
  {
    id: 'lessons',
    chapter: 'lessons',
    route: '/lecons',
    target: '.hub-list',
    icon: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5',
  },
  {
    id: 'dictionaries',
    chapter: 'dictionaries',
    route: '/dictionnaires',
    target: '.hub-list',
    icon: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM8 8h6M8 12h6',
  },
  { id: 'session', ...home, target: '.sn-launch', icon: 'M8 5l11 7-11 7z' },
  { id: 'shortcuts', ...home, target: '.hl-section.sc', icon: 'M13 3L5 14h6l-1 7 8-11h-6z' },
  {
    id: 'tools',
    ...home,
    target: '.hl-section[aria-labelledby="hl-tools"]',
    icon: 'M4 16a8 8 0 0116 0M12 16l4-5M4 20h16',
  },
  {
    id: 'ear',
    ...home,
    target: '.hl-section[aria-labelledby="hl-ear"]',
    icon: 'M8 10a4 4 0 118 0c0 2-2 3-2 5a2.5 2.5 0 01-5 .5M12 19.5v.1',
  },
  {
    id: 'play',
    ...home,
    target: '.hl-section[aria-labelledby="hl-play"]',
    icon: 'M5 5h14M5 9.5h14M5 14h14M5 18.5h14M9 3v17M15 3v17',
  },
  // D'abord le bouton, panneau fermé : on voit où appuyer avant de découvrir ce qu'il ouvre.
  {
    id: 'gear',
    chapter: 'settings',
    route: '/',
    target: '.settings > .settings-btn',
    pinned: true,
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 7m-2 0a2 2 0 104 0 2 2 0 10-4 0M8 17m-2 0a2 2 0 104 0 2 2 0 10-4 0',
  },
  {
    id: 'settings',
    chapter: 'settings',
    route: '/',
    target: '.settings-pop',
    pinned: true,
    opensSettings: true,
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 7m-2 0a2 2 0 104 0 2 2 0 10-4 0M8 17m-2 0a2 2 0 104 0 2 2 0 10-4 0',
  },
  // Seulement quand l'app n'est pas déjà installée (voir `tourSteps`).
  {
    id: 'install',
    chapter: 'settings',
    route: '/',
    target: null,
    icon: 'M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zM12 7v7M9 11l3 3 3-3M11 18h2',
  },
  {
    id: 'replay',
    chapter: 'settings',
    route: '/',
    target: '.tour-btn',
    pinned: true,
    icon: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.6 9.4a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.1M12 16.8v.1',
  },
  {
    id: 'mantra',
    chapter: 'settings',
    route: '/',
    target: null,
    icon: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z',
  },
];

/** Les étapes à montrer : inutile d'expliquer l'installation à qui utilise déjà l'application installée. */
export const tourSteps = (installed: boolean): readonly TourStep[] =>
  installed ? TOUR_STEPS.filter((s) => s.id !== 'install') : TOUR_STEPS;

/** Durée de l'écran de transition (un appui le passe). */
export const COVER_MS = 1300;
/** La transition qui suit l'introduction porte une phrase : on laisse le temps de la lire. */
export const COVER_MESSAGE_MS = 2400;

export const clampStep = (i: number, count = TOUR_STEPS.length): number => Math.max(0, Math.min(count - 1, i));

/** Distance horizontale (px) à partir de laquelle un balayage change d'étape. */
export const SWIPE_DISTANCE = 48;

/** −1 = étape précédente (glisser vers la droite), +1 = suivante (vers la gauche), 0 = trop court ou plutôt vertical. */
export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}

export function tourSeen(status: unknown): boolean {
  return status === 'done' || status === 'skipped';
}

export interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}
export interface TourLayout {
  /** Zone mise en lumière, rognée à ce qui reste visible hors de la bulle ; null si rien à montrer. */
  spot: Box | null;
  /** Position verticale souhaitée de la bulle (le CSS la ramène dans l'écran). */
  cardTop: number;
  cardLeft: number;
  cardWidth: number;
  /** Abscisse de la flèche dans la bulle. */
  arrowLeft: number;
  /** Sens de la flèche : la zone est au-dessus (`up`), en dessous (`down`), ou à côté (pas de flèche). */
  arrow: 'up' | 'down' | null;
}

export const SPOT_PAD = 14;
const MARGIN = 12;
const EDGE = 6;
const ARROW_GAP = 40;
const SIDE_GAP = 16;
const CARD_MAX = 440;
const CARD_MIN_SIDE = 280;

/**
 * Où dessiner le halo, la bulle et la flèche pour une zone `rect` (coordonnées de la fenêtre). D'ordinaire la bulle est sous la
 * zone. Une zone `pinned` (menu du bas, panneau des réglages) ne peut pas défiler : la bulle passe à côté ou au-dessus.
 */
export function layoutTour(rect: Box | null, vw: number, vh: number, cardH: number, pinned = false): TourLayout {
  let cardWidth = Math.min(vw - 2 * MARGIN, CARD_MAX);
  let cardLeft = (vw - cardWidth) / 2;
  const maxCardTop = vh - cardH - MARGIN;
  let spot: Box | null = null;
  let arrow: TourLayout['arrow'] = null;
  let cardTop = maxCardTop;
  if (rect) {
    let top = Math.max(rect.top - SPOT_PAD, EDGE);
    let bottom = Math.min(rect.top + rect.height + SPOT_PAD, vh - EDGE);
    const left = Math.max(rect.left - SPOT_PAD, EDGE);
    const right = Math.min(rect.left + rect.width + SPOT_PAD, vw - EDGE);
    const fitsBelow = rect.top + rect.height + SPOT_PAD + ARROW_GAP <= maxCardTop;
    const sideRoom = left - SIDE_GAP - MARGIN;
    if (!pinned || fitsBelow) {
      bottom = Math.min(bottom, maxCardTop - ARROW_GAP);
      cardTop = Math.min(maxCardTop, bottom + ARROW_GAP);
      arrow = 'up';
    } else if (sideRoom >= CARD_MIN_SIDE) {
      cardWidth = Math.min(sideRoom, CARD_MAX);
      cardLeft = left - SIDE_GAP - cardWidth;
      cardTop = Math.max(MARGIN, Math.min(maxCardTop, top));
    } else {
      cardTop = Math.max(MARGIN, top - ARROW_GAP - cardH);
      top = Math.max(top, cardTop + cardH + ARROW_GAP);
      arrow = 'down';
    }
    if (bottom - top > 8 && right - left > 8) spot = { top, left, width: right - left, height: bottom - top };
  }
  if (!spot) {
    cardTop = maxCardTop;
    arrow = null;
  }
  const aim = spot ? spot.left + spot.width / 2 : vw / 2;
  const arrowLeft = Math.max(28, Math.min(cardWidth - 28, aim - cardLeft));
  return { spot, cardTop, cardLeft, cardWidth, arrowLeft, arrow };
}
