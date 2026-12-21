import { NECK_FRETS, VIEW_FRETS } from '@/theory/tuning';

export const MAX_PAN = NECK_FRETS - VIEW_FRETS;

/** Fenêtre affichée : 12 frettes, qu'on fait glisser vers l'aigu en tirant le manche (début 0 = depuis le sillet). */
export const panWindow = (start: number) => ({ minFret: start, maxFret: start + VIEW_FRETS });
