import { FRETTING_EXERCISES } from './fretting';
import { PICKING_EXERCISES } from './picking';
import { RIGHT_HAND_EXERCISES } from './rightHand';
import { SHRED_EXERCISES } from './shred';
import { type Exercise, type TechniqueId, TECHNIQUES } from './types';

export * from './types';

export const EXERCISES: readonly Exercise[] = [...PICKING_EXERCISES, ...RIGHT_HAND_EXERCISES, ...FRETTING_EXERCISES, ...SHRED_EXERCISES];

export const exercisesFor = (t: TechniqueId): Exercise[] => EXERCISES.filter((e) => e.technique === t).sort((a, b) => a.level - b.level);
export const exerciseById = (id: string): Exercise | undefined => EXERCISES.find((e) => e.id === id);
export const techniquesWithExercises = () => TECHNIQUES.filter((t) => EXERCISES.some((e) => e.technique === t.id));

/** Techniques proposées à un niveau d'utilisateur : une technique avancée n'apparaît pas à un débutant. */
export const techniquesFor = (level: 1 | 2 | 3) => techniquesWithExercises().filter((t) => t.level <= level);
/** Exercices d'une technique visibles à un niveau d'utilisateur. */
export const exercisesAt = (t: TechniqueId, level: 1 | 2 | 3): Exercise[] => exercisesFor(t).filter((e) => e.level <= level);
