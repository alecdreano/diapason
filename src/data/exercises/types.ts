import type { TabStep } from '../tablature';

/**
 * Bibliothèque d'exercices du module Technique. Chaque exercice est une tablature jouable (`steps`) + des consignes.
 * Tout est vérifié par test : `validateExercise` (ci-dessous) puis des tests propres à chaque famille.
 */
export type TechniqueId =
  | 'picking' // coups alternés (alternate picking)
  | 'economy' // économie de médiator
  | 'tremolo' // tremolo picking
  | 'skipping' // sauts de cordes (string skipping)
  | 'sweep' // sweep picking
  | 'legato' // hammer-on, pull-off
  | 'slides' // glissés
  | 'bends' // bends et vibrato
  | 'tapping' // tapping
  | 'harmonics' // harmoniques
  | 'muting' // étouffés, palm mute
  | 'fingerstyle'; // fingerpicking, Travis

export interface TechniqueInfo {
  id: TechniqueId;
  title: string;
  /** Une phrase : ce qu'on travaille. */
  blurb: string;
  /** Leçon du cours « Les techniques de guitare » (`#/bases/techniques/<lesson>`). */
  lesson: string;
}

/** Ordre de progression conseillé. */
export const TECHNIQUES: readonly TechniqueInfo[] = [
  { id: 'picking', title: 'Coups alternés', blurb: 'Une main droite régulière : ↓ ↑ sans jamais s’arrêter.', lesson: 'alternate' },
  { id: 'economy', title: 'Économie de médiator', blurb: 'Quand on change de corde, on garde le sens du geste.', lesson: 'alternate' },
  { id: 'tremolo', title: 'Tremolo picking', blurb: 'Répéter une note très vite, avec un poignet détendu.', lesson: 'advanced' },
  { id: 'fingerstyle', title: 'Fingerstyle', blurb: 'Pouce de basse et doigts : arpèges, Travis, indépendance.', lesson: 'fingerpicking' },
  { id: 'muting', title: 'Étouffés et palm mute', blurb: 'Contrôler les cordes qui ne doivent pas sonner.', lesson: 'muting' },
  { id: 'legato', title: 'Legato', blurb: 'Hammer-on et pull-off : des notes liées, sans attaque.', lesson: 'legato' },
  { id: 'slides', title: 'Glissés', blurb: 'Passer d’une note à l’autre sans relancer la corde.', lesson: 'slides' },
  { id: 'bends', title: 'Bends et vibrato', blurb: 'Monter une note à la bonne hauteur, puis la faire vivre.', lesson: 'bends' },
  { id: 'harmonics', title: 'Harmoniques', blurb: 'Effleurer la corde pour faire chanter un son cristallin.', lesson: 'harmonics' },
  { id: 'skipping', title: 'Sauts de cordes', blurb: 'Jouer en sautant une ou plusieurs cordes, avec précision.', lesson: 'advanced' },
  { id: 'sweep', title: 'Sweep picking', blurb: 'Un seul geste de médiator pour balayer plusieurs cordes.', lesson: 'advanced' },
  { id: 'tapping', title: 'Tapping', blurb: 'Frapper des notes de la main droite, en plus de la main gauche.', lesson: 'advanced' },
];

export const techniqueInfo = (id: TechniqueId): TechniqueInfo => TECHNIQUES.find((t) => t.id === id)!;

/** 1 = à la portée d'un débutant appliqué, 2 = intermédiaire, 3 = avancé. */
export type ExerciseLevel = 1 | 2 | 3;

export interface Exercise {
  /** Identifiant stable, unique, en kebab-case (sert à sauvegarder la progression). */
  id: string;
  technique: TechniqueId;
  title: string;
  level: ExerciseLevel;
  /** Une phrase : ce que cet exercice fait travailler. */
  goal: string;
  /** Consignes pas à pas (doigté main gauche, geste de la main droite, comment répéter). */
  how: readonly string[];
  /** Erreurs fréquentes et conseils. */
  tips?: readonly string[];
  /** Le motif, joué une fois ; l'interface le répète. */
  steps: readonly TabStep[];
  /** Barres de mesure : indices de colonnes devant lesquelles tracer une barre. */
  bars?: readonly number[];
  /** Doigts de la main gauche sous chaque colonne (1 = index … 4 = auriculaire, T = pouce, vide = corde à vide). Même longueur que `steps`. */
  fingers?: readonly string[];
  /** Tempo de départ et tempo à atteindre (BPM de la noire). */
  bpm: { start: number; target: number };
  /** Nombre de répétitions proposées par défaut à l'écoute (2 si absent). */
  reps?: number;
}

/** Contrôle de cohérence d'un exercice ; renvoie la liste des problèmes (vide = valide). */
export function validateExercise(e: Exercise): string[] {
  const out: string[] = [];
  const bad = (m: string) => out.push(`${e.id} : ${m}`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) bad('identifiant en kebab-case attendu');
  if (e.title.trim().length < 3) bad('titre trop court');
  if (e.goal.trim().length < 10) bad('objectif trop court');
  if (e.how.length < 2) bad('au moins 2 consignes');
  if (e.how.some((h) => h.trim().length < 8)) bad('consigne trop courte');
  if (e.steps.length < 4) bad('au moins 4 colonnes');
  if (e.steps.length > 40) bad('trop de colonnes (40 max) : découper');
  let beats = 0;
  e.steps.forEach((s, i) => {
    if (s.notes.length === 0) bad(`colonne ${i} vide`);
    beats += s.beats ?? 1;
    for (const n of s.notes) {
      if (!Number.isInteger(n.string) || n.string < 1 || n.string > 6) bad(`colonne ${i} : corde ${n.string} invalide`);
      if (!Number.isInteger(n.fret) || n.fret < 0 || n.fret > 24) bad(`colonne ${i} : frette ${n.fret} invalide`);
    }
  });
  if (beats < 2 || beats > 32) bad(`durée ${beats} temps hors de 2–32`);
  if (e.bars?.some((b) => b <= 0 || b >= e.steps.length)) bad('barre de mesure hors du motif');
  if (e.fingers && e.fingers.length !== e.steps.length) bad('`fingers` doit avoir une entrée par colonne');
  if (e.fingers?.some((f) => !/^([1-4T](\+[1-4T])*)?$/.test(f))) bad('doigt invalide (1 à 4, T, vide)');
  if (!(e.bpm.start >= 30 && e.bpm.target > e.bpm.start && e.bpm.target <= 240)) bad('tempos : 30 ≤ départ < objectif ≤ 240');
  if (e.reps !== undefined && !(Number.isInteger(e.reps) && e.reps >= 1 && e.reps <= 8)) bad('répétitions 1 à 8');
  return out;
}
