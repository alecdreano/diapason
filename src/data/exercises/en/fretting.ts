import type { ExerciseText } from '../types';
import { EN_LEGATO_SLIDES_BENDS } from './fretting-a';
import { EN_TAPPING_HARMONICS } from './fretting-b';

/** Textes anglais des exercices de main gauche (legato, glissés, bends, tapping, harmoniques). */
export const EN_FRETTING_EXERCISES: Record<string, ExerciseText> = { ...EN_LEGATO_SLIDES_BENDS, ...EN_TAPPING_HARMONICS };
