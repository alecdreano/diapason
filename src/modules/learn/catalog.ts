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
import { LEGENDS_COURSE } from './LegendsCourse';
import { DIRECTOR_COURSE } from './DirectorCourse';
import { CHANNELS_COURSE } from './ChannelsCourse';

/** Titres de groupes en français ; la version anglaise est dans le dictionnaire (`learn.group.<id>.title`, `.blurb`). */
export const GROUPS: readonly { id: CourseGroup; title: string; blurb: string }[] = [
  { id: 'read', title: 'Lire et comprendre', blurb: 'Le langage de la musique et de la guitare.' },
  { id: 'play', title: 'Bien jouer', blurb: 'Les gestes de la main droite et de la main gauche.' },
  { id: 'gear', title: 'Le matériel et la pratique', blurb: 'Choisir, régler, entretenir et enregistrer.' },
  { id: 'culture', title: 'Culture guitariste', blurb: 'Les guitaristes qui ont marqué l’histoire, et où apprendre en vidéo.' },
];

/** Ordre d'affichage = ordre conseillé dans chaque groupe. */
const RAW_COURSES: readonly CourseDef[] = [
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
  // Culture guitariste
  LEGENDS_COURSE,
  DIRECTOR_COURSE,
  CHANNELS_COURSE,
];

/** Titres et résumés anglais des 19 cours (un cours peut aussi porter son propre `en`, qui l'emporte). */
const COURSE_EN: Record<string, { title: string; blurb: string }> = {
  chords: {
    title: 'Reading chords',
    blurb: 'Chord diagrams, fingers, barre chords, degrees, inversions: everything you need to read a chord.',
  },
  tabs: { title: 'Reading tablature', blurb: 'From numbers on six lines to technique symbols, with examples you can listen to.' },
  rhythm: { title: 'Rhythm', blurb: 'Pulse, bars, eighth notes, rests, offbeats, triplets, 3/4 and 6/8.' },
  notes: {
    title: 'Notes and the major scale',
    blurb: 'Note names, sharps and flats, tones and semitones, the major scale and the circle of fifths.',
  },
  intervals: { title: 'Intervals', blurb: 'Semitones, names, qualities, shapes on the fretboard, and how they relate to chords.' },
  harmony: { title: 'Keys, degrees and capo', blurb: 'Why some chords go together, chord progressions, transposing and the capo.' },
  first: {
    title: 'Your first chords',
    blurb: 'Which chords to learn first, how to fret them, switch between them and approach your first barre chord.',
  },
  tuning: { title: 'Tuning your guitar', blurb: 'By ear, with a tuner, and why it goes out of tune.' },
  practice: { title: 'Practising effectively', blurb: 'A simple routine, the metronome, and how to really make progress.' },
  techniques: {
    title: 'Guitar techniques',
    blurb: 'Picking, strumming, arpeggios, muting, legato, slides, bends, harmonics: the movement, the mistakes, one exercise.',
  },
  picks: { title: 'The pick', blurb: 'Shapes, thicknesses, how to hold it and how to use it.' },
  song: { title: 'Accompanying a song', blurb: 'Reading a chord chart, choosing a rhythm, singing while playing, learning a song.' },
  solo: {
    title: 'The pentatonic scale and your first solos',
    blurb: 'A five-note scale, one box shape, the blue note, and what you need to start improvising over a chord progression right now.',
  },
  guitars: { title: 'Choosing your guitar', blurb: 'Classical, folk, electric: the differences, the sizes and how to choose simply.' },
  posture: { title: 'Holding your guitar and setting the strap', blurb: 'Seated, standing, arms, wrists, strap.' },
  strings: { title: 'Strings', blurb: 'Which strings to choose and how to change them on an acoustic, a classical or an electric guitar.' },
  care: { title: 'Looking after your guitar', blurb: 'Humidity, cleaning, transport, small adjustments and when to see a luthier.' },
  amps: { title: 'Amps', blurb: 'Understanding an electric guitar amp: types, controls, connections, effects and your first purchase.' },
  legends: {
    title: 'Legendary guitarists',
    blurb: 'Eighteen guitarists who changed the history of the instrument: their story, their songs, what they brought.',
  },
  'directors-cut': {
    title: 'The director’s cut',
    blurb: 'Eleven of today’s guitarists picked by the author of the app: from John Butler to Pierre Danel.',
  },
  channels: {
    title: 'YouTube channels to learn from',
    blurb: 'The big guitar-lesson channels, by style and language, with a link to each.',
  },
  recording: {
    title: 'Recording on your computer',
    blurb: 'Mic, audio interface, software, first takes: from guitar to a file on your computer.',
  },
};

/** Ordre d'affichage = ordre conseillé dans chaque groupe. */
export const COURSES: readonly CourseDef[] = RAW_COURSES.map((c) => ({ ...c, en: c.en ?? COURSE_EN[c.id] }));

export const courseById = (id: string): CourseDef | undefined => COURSES.find((c) => c.id === id);

/** Parcours conseillé pour qui débute : l'ordre des cours à suivre. */
export const STARTER_PATH: readonly string[] = ['guitars', 'posture', 'tuning', 'first', 'chords', 'rhythm', 'practice', 'tabs', 'song'];
