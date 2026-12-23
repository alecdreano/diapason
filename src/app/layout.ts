/** Même seuil que la barre du bas de global.css : en dessous, l'app est en disposition « mobile » (pages Dictionnaires et Leçons). */
export const COMPACT_QUERY = '(max-width: 860px)';
export const isCompact = (): boolean => window.matchMedia?.(COMPACT_QUERY).matches ?? true;
