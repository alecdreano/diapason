/**
 * Tutoriel : une balade dans l'app. Chaque étape ouvre une vraie page et en met une zone en lumière (halo + flèche),
 * avec une bulle courte qui dit ce qu'on y gagne. Cette partie est pure (étapes, mise en page, balayage).
 */
export const TOUR_KEY = 'tutorial';
export type TourStatus = 'done' | 'skipped';

export interface TourStep {
  id: 'session' | 'shortcuts' | 'tools' | 'ear' | 'play' | 'dictionaries' | 'lessons' | 'bases' | 'level' | 'settings' | 'mantra';
  /** Page (route « # ») où se déroule l'étape. */
  route: string;
  /** Sélecteur CSS de la zone mise en lumière ; null = pas de halo (mot de la fin). */
  target: string | null;
  /** Clés i18n du « où suis-je » : page, puis section (affichées « Accueil › Outils »). */
  where: readonly string[];
  /** Tracé d'une petite icône (viewBox 24). */
  icon: string;
  /** Clé i18n du texte si ce n'est pas `tour.<id>.text`. */
  textKey?: string;
}

const HOME = 'app.tab.home';

/** Parcours « mobile / fenêtre étroite » (barre du bas : pages Dictionnaires et Leçons). */
export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'tools',
    route: '/',
    target: '.hl-section[aria-labelledby="hl-tools"]',
    where: [HOME, 'home.tools'],
    icon: 'M4 16a8 8 0 0116 0M12 16l4-5M4 20h16',
  },
  {
    id: 'ear',
    route: '/',
    target: '.hl-section[aria-labelledby="hl-ear"]',
    where: [HOME, 'home.ear'],
    icon: 'M8 10a4 4 0 118 0c0 2-2 3-2 5a2.5 2.5 0 01-5 .5M12 19.5v.1',
  },
  {
    id: 'play',
    route: '/',
    target: '.hl-section[aria-labelledby="hl-play"]',
    where: [HOME, 'home.play'],
    icon: 'M5 5h14M5 9.5h14M5 14h14M5 18.5h14M9 3v17M15 3v17',
  },
  { id: 'session', route: '/', target: '.sn-launch', where: [HOME], icon: 'M8 5l11 7-11 7z' },
  { id: 'shortcuts', route: '/', target: '.hl-section.sc', where: [HOME, 'home.sc-title'], icon: 'M13 3L5 14h6l-1 7 8-11h-6z' },
  {
    id: 'dictionaries',
    route: '/dictionnaires',
    target: '.hub-list',
    where: ['app.tab.dictionaries'],
    icon: 'M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3V4zM8 8h6M8 12h6',
  },
  {
    id: 'lessons',
    route: '/lecons',
    target: '.hub-list',
    where: ['app.tab.lessons'],
    icon: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5',
  },
  {
    id: 'bases',
    route: '/bases',
    target: '.start-path',
    where: ['app.tab.lessons', 'app.nav.learn.title'],
    icon: 'M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2V4zM9 8h6M9 12h6',
  },
  {
    id: 'level',
    route: '/',
    target: '.hdr-actions',
    where: ['tour.header'],
    icon: 'M5 20v-4M10 20v-8M15 20V8M20 20V4',
  },
  {
    id: 'settings',
    route: '/',
    target: '.hdr-actions',
    where: ['tour.header'],
    icon: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 7m-2 0a2 2 0 104 0 2 2 0 10-4 0M8 17m-2 0a2 2 0 104 0 2 2 0 10-4 0',
  },
  { id: 'mantra', route: '/', target: null, where: [], icon: 'M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z' },
];

const navLinks = (...ids: string[]) => ids.map((id) => `.hdr nav a[href="#/${id}"]`).join(', ');
const MENU = 'tour.menu';

/** Parcours « ordinateur » : pas de pages Dictionnaires / Leçons, le menu du haut mène directement aux modules. */
const WEB_OVERRIDES: Partial<Record<TourStep['id'], Partial<TourStep>>> = {
  dictionaries: { route: '/accords', target: navLinks('accords', 'gammes', 'intervalles'), where: [MENU] },
  bases: { where: [MENU, 'app.nav.learn.title'] },
  lessons: { route: '/technique', target: navLinks('theorie', 'technique', 'morceaux'), where: [MENU], textKey: 'tour.lessons.text-web' },
};
const WEB_ORDER: readonly TourStep['id'][] = [
  'tools',
  'ear',
  'play',
  'session',
  'shortcuts',
  'dictionaries',
  'bases',
  'lessons',
  'level',
  'settings',
  'mantra',
];

/** Étapes adaptées au support : `compact` = barre du bas (téléphone, fenêtre ≤ 860 px), sinon menu du haut. */
export function tourStepsFor(compact: boolean): readonly TourStep[] {
  if (compact) return TOUR_STEPS;
  return WEB_ORDER.map((id) => {
    const base = TOUR_STEPS.find((s) => s.id === id)!;
    return { ...base, ...WEB_OVERRIDES[id] };
  });
}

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
  /** Zone mise en lumière, rognée à ce qui reste visible au-dessus de la bulle ; null si rien à montrer. */
  spot: Box | null;
  /** Position verticale souhaitée de la bulle (le CSS la ramène dans l'écran). */
  cardTop: number;
  cardLeft: number;
  cardWidth: number;
  /** Abscisse de la flèche dans la bulle. */
  arrowLeft: number;
}

export const SPOT_PAD = 14;
const MARGIN = 12;
const EDGE = 6;
const ARROW_GAP = 40;
const CARD_MAX = 440;

/** Où dessiner le halo, la bulle et la flèche pour une zone `rect` (coordonnées de la fenêtre). */
export function layoutTour(rect: Box | null, vw: number, vh: number, cardH: number): TourLayout {
  const cardWidth = Math.min(vw - 2 * MARGIN, CARD_MAX);
  const cardLeft = (vw - cardWidth) / 2;
  const maxCardTop = vh - cardH - MARGIN;
  const bottomLimit = maxCardTop - ARROW_GAP;
  let spot: Box | null = null;
  if (rect) {
    const top = Math.max(rect.top - SPOT_PAD, EDGE);
    const bottom = Math.min(rect.top + rect.height + SPOT_PAD, bottomLimit);
    const left = Math.max(rect.left - SPOT_PAD, EDGE);
    const right = Math.min(rect.left + rect.width + SPOT_PAD, vw - EDGE);
    if (bottom - top > 8 && right - left > 8) spot = { top, left, width: right - left, height: bottom - top };
  }
  const cardTop = spot ? Math.min(maxCardTop, spot.top + spot.height + ARROW_GAP) : maxCardTop;
  const aim = spot ? spot.left + spot.width / 2 : vw / 2;
  const arrowLeft = Math.max(28, Math.min(cardWidth - 28, aim - cardLeft));
  return { spot, cardTop, cardLeft, cardWidth, arrowLeft };
}
