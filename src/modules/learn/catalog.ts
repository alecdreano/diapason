import type { CourseDef, CourseGroup } from './Course';
import { TUNING_COURSE } from './TuningCourse';
import { FIRST_CHORDS_COURSE } from './FirstChordsCourse';
import { PRACTICE_COURSE } from './PracticeCourse';
import { NOTES_COURSE } from './NotesCourse';
import { HARMONY_COURSE } from './HarmonyCourse';
import { SONG_COURSE } from './SongCourse';
import { SOLO_COURSE } from './SoloCourse';
import { CARE_COURSE } from './CareCourse';
import { AMPS_COURSE } from './AmpsCourse';
import { CHORD_COURSE } from './ChordCourse';
import { GUITARS_COURSE } from './GuitarsCourse';
import { INTERVAL_COURSE } from './IntervalCourse';
import { PICK_COURSE } from './PickCourse';
import { POSTURE_COURSE } from './PostureCourse';
import { RECORDING_COURSE } from './RecordingCourse';
import { RHYTHM_COURSE } from './RhythmCourse';
import { STRINGS_COURSE } from './StringsCourse';
import { TAB_COURSE } from './TabCourse';
import { TECHNIQUES_COURSE } from './TechniquesCourse';

export const GROUPS: readonly { id: CourseGroup; title: string; blurb: string }[] = [
  { id: 'read', title: 'Lire et comprendre', blurb: 'Le langage de la musique et de la guitare.' },
  { id: 'play', title: 'Bien jouer', blurb: 'Les gestes de la main droite et de la main gauche.' },
  { id: 'gear', title: 'Le matériel et la pratique', blurb: 'Choisir, régler, entretenir et enregistrer.' },
];

/** Ordre d'affichage = ordre conseillé dans chaque groupe. */
export const COURSES: readonly CourseDef[] = [
  // Lire et comprendre
  CHORD_COURSE,
  TAB_COURSE,
  RHYTHM_COURSE,
  NOTES_COURSE,
  INTERVAL_COURSE,
  HARMONY_COURSE,
  // Bien jouer
  FIRST_CHORDS_COURSE,
  TUNING_COURSE,
  PRACTICE_COURSE,
  TECHNIQUES_COURSE,
  PICK_COURSE,
  SONG_COURSE,
  SOLO_COURSE,
  // Le matériel et la pratique
  GUITARS_COURSE,
  POSTURE_COURSE,
  STRINGS_COURSE,
  CARE_COURSE,
  AMPS_COURSE,
  RECORDING_COURSE,
];

export const courseById = (id: string): CourseDef | undefined => COURSES.find((c) => c.id === id);

/** Parcours conseillé pour qui débute : l'ordre des cours à suivre. */
export const STARTER_PATH: readonly string[] = ['guitars', 'posture', 'tuning', 'first', 'chords', 'rhythm', 'practice', 'tabs', 'song'];
