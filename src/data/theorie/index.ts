import { ACCORDS } from './accords';
import { DEGRES } from './degres';
import { GAMMES } from './gammes';
import { INTERVALLES } from './intervalles';
import type { TheoryCourse } from './types';

/** Ordre conseillé ; rien n'est verrouillé. */
export const THEORY_COURSES: readonly TheoryCourse[] = [INTERVALLES, ACCORDS, GAMMES, DEGRES];

export const theoryCourse = (id: string): TheoryCourse | undefined => THEORY_COURSES.find((c) => c.id === id);
