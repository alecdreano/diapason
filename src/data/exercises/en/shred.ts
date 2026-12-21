import type { ExerciseText } from '../types';

/** Textes anglais des exercices de sweep picking et de sauts de cordes, indexés par identifiant. */
export const EN_SHRED_EXERCISES: Record<string, ExerciseText> = {
  'sweep-gesture-three-strings-muted': {
    title: 'The sweep gesture, 3 muted strings',
    goal: 'Learn the gesture on its own: one continuous ↓ sweep across strings 3-2-1, one continuous ↑ sweep on the way back, one note per string.',
    how: [
      'Fretting hand: lay your index flat across strings 3, 2 and 1 at fret 5, without pressing: the “x” mutes the strings, you only hear a rhythmic click.',
      'Picking hand: ONE single ↓ gesture travelling across strings 3, 2 then 1 (from lowest to highest), as if you were strumming a chord very slowly. Then ONE single ↑ gesture coming back through strings 2 then 3.',
      'String 3 is played at the end of the ↑ sweep and then straight away ↓ again: the gesture makes a continuous “U”, with no pause between cycles.',
      'Start at 50: each note must land at a regular interval. One cycle = 3 beats.',
    ],
    tips: [
      'It is a single picking-hand gesture: the movement of the hand does everything, not a little stroke per string.',
      'Don’t pick each string separately: the pick glides from one string to the next, its tip slightly angled.',
    ],
  },
  'sweep-am-three-strings-barre': {
    title: 'A minor sweep, 3 strings, barre at fret 5',
    goal: 'Make an A minor arpeggio (C-E-A) ring with the same gesture, each note muted before the next.',
    how: [
      'Fretting hand: barre your index across strings 3, 2 and 1 at fret 5. So that only one note rings at a time, “roll” the index: press the string being played with the pad, and release the previous one as soon as the next is picked.',
      'Picking hand: ↓ ↓ ↓ on strings 3, 2, 1 in a single sweep, then ↑ ↑ on the way back on strings 2 and 3.',
      'The notes sound C – E – A then E – C: the note on string 1 (A) is the top, and you only pick it once.',
      'Repeat the cycle non-stop: the last note (↑ on string 3) is played twice in a row with the first of the next cycle (↓).',
    ],
    tips: [
      'If three notes ring together, your index is staying pressed: release the pressure as soon as the note is picked.',
      'Keep the wrist supple: a fast but tense sweep is always behind the tempo.',
    ],
  },
  'sweep-am-three-strings-8th-position': {
    title: 'A minor sweep, 3 strings (9-10-8 shape)',
    goal: 'Move on to the classic A minor three-string arpeggio shape: one finger per fret, one sweep per direction.',
    how: [
      'Fretting hand: ring finger on fret 9 (string 3, E), pinky on fret 10 (string 2, A), index on fret 8 (string 1, C). Each finger goes down as its string is played and lifts just after.',
      'Picking hand: ↓ ↓ ↓ on strings 3, 2, 1, then ↑ ↑ on 2 and 3, like a single gesture in each direction.',
      'Listen to the top note (C): it must be clear, not muted by the pinky staying pressed.',
      'Start at a slow tempo: 50. Go up 4 BPM when you can play five cycles in a row without a note overlapping its neighbour.',
    ],
    tips: [
      'A finger that stays pressed on string 2 while you play string 1 makes the arpeggio “smear”. Lift it at the same time as the pick leaves the string.',
      'Play the cycle watching your picking hand, not the fretting one: sweeping is a synchronisation problem.',
    ],
  },
  'sweep-c-major-three-strings': {
    title: 'C major sweep, 3 strings (9-8-8 shape)',
    goal: 'Compare the major arpeggio with the minor one from the previous exercise: only one note changes (A → G).',
    how: [
      'Fretting hand: ring finger on fret 9 of string 3 (E), then the index barred across fret 8 of strings 2 and 1 (G and C): roll the index from one string to the other.',
      'Picking hand: ↓ ↓ ↓ on strings 3, 2, 1, then ↑ ↑ on 2 and 3. Same gesture as for A minor.',
      'Alternate mentally: A minor (9-10-8) then C major (9-8-8). Only string 2 changes fret.',
    ],
    tips: ['The index barre must be clean on string 1: the highest string plays the top of the arpeggio, and a soft barre makes it buzz.'],
  },
  'sweep-am-five-strings-12th-position': {
    title: 'A minor sweep, 5 strings (12th position)',
    goal: 'Extend the sweep to five strings from bass to treble: a five-note ↓ gesture, a four-note ↑ gesture.',
    how: [
      'Fretting hand: frets 12, 14, 14, 13, 12 on strings 5, 4, 3, 2, 1 (A – E – A – C – E). Index for the 12th frets (strings 5 and 1), ring finger on 14 (strings 4 and 3, “rolling”), middle on 13 (string 2).',
      'Picking hand: ↓ five times, from the low A up to the high E, in a single sweep; then ↑ four times coming back to string 5, which you then replay with a ↓.',
      'The notes are sixteenth notes: 8 notes then a half note to catch your breath. Starting tempo: 40.',
    ],
    tips: [
      'The ring-finger roll across strings 4 and 3 is the trickiest point: turn the finger sideways, don’t lift it vertically.',
      'If you hear a string-rubbing noise between notes, your picking hand is pressing too hard into the string: sweep flat, with little pressure.',
    ],
  },
  'sweep-a-major-five-strings-12th-position': {
    title: 'A major sweep, 5 strings (12th position)',
    goal: 'The major version of the five-string arpeggio: a mini-barre with the ring finger across strings 4, 3 and 2.',
    how: [
      'Fretting hand: frets 12, 14, 14, 14, 12 on strings 5, 4, 3, 2, 1 (A – E – A – C♯ – E). Index on 12 (strings 5 and 1), ring finger flat on 14 across strings 4, 3 and 2.',
      'Picking hand: ↓ from string 5 to 1, ↑ from 2 to 4, all as a single gesture in each direction.',
      'Compare with A minor: string 2 goes from 13 (C) to 14 (C♯). Listen for the major third.',
    ],
    tips: [
      'The ring finger is flat: each note should only be played once the previous one has been muted by the finger unrolling.',
      'If the string 2 note is dull, press closer to fret 14 with the firm part of the finger.',
    ],
  },
  'sweep-am-three-strings-legato-finish': {
    title: 'A minor sweep + hammer-on and pull-off finish',
    goal: 'Add a legato ending at the top of the arpeggio: the sweep sets up the note, the fretting hand plays the next two.',
    how: [
      'Fretting hand: barre your index at fret 5 across strings 3, 2, 1 (C – E – A). The pinky goes down on fret 8 of string 1 (hammer-on to C), then lifts (pull-off) to return to A.',
      'Picking hand: ↓ ↓ ↓ on 3, 2, 1, then you stop picking: h then p are played by the fretting hand. Resume with ↑ ↑ on strings 2 and 3.',
      'The pull-off must slightly “pluck” the string downwards so that the A rings as loud as the C.',
      'Starting tempo: 50. The cycles are short (2 beats): let the last note be heard before starting again.',
    ],
    tips: [
      'If the hammer-on is weak, hit harder and closer to fret 8 with the pad of the pinky.',
      'After the pull-off, don’t let the index lift: it is the support for the A.',
    ],
  },
  'sweep-am7-four-strings': {
    title: 'A minor 7 sweep, 4 strings',
    goal: 'Add the seventh to the arpeggio: A – E – G – C (A minor 7) on strings 5 to 2.',
    how: [
      'Fretting hand: index on fret 12 on strings 5 and 3 (partial barre), ring finger on 14 on string 4, middle on 13 on string 2. The index “folds back” from string 5 to 3.',
      'Picking hand: ↓ on strings 5, 4, 3, 2, then ↑ on 3, 4, as a single gesture in each direction.',
      'The notes: A, E, G, C. The seventh (G) is the note that gives the chord its “jazz” side.',
    ],
    tips: ['With this fingering, the ring finger on string 4 passes over the index that barres string 3: keep the hand supple.'],
  },
  'sweep-c-major-7-four-strings': {
    title: 'C major 7 sweep, 4 strings (staircase shape)',
    goal: 'Work on the 10-9-8-7 staircase shape: one finger per fret, one finger per string.',
    how: [
      'Fretting hand: pinky on 10 (string 4), ring finger on 9 (string 3), middle on 8 (string 2), index on 7 (string 1): C – E – G – B.',
      'Picking hand: ↓ from string 4 to 1, ↑ on 2 and 3, in a single gesture.',
      'All the fingers stay down in a staircase; the sweep consists of releasing the note just played by easing the pressure slightly.',
    ],
    tips: ['The shape is comfortable because the hand stays angled: keep your thumb behind the neck.'],
  },
  'sweep-c7-four-strings': {
    title: 'C7 (dominant) sweep, 4 strings',
    goal: 'Get the dominant seventh chord by lowering the top of the previous shape by a semitone.',
    how: [
      'Fretting hand: same shape as C major 7, but the index drops to fret 6 (string 1) to play B♭ instead of B.',
      'Picking hand: ↓ on strings 4, 3, 2, 1 then ↑ on 2 and 3, a single gesture in each direction.',
      'Then alternate C major 7 and C7: only one note changes, the seventh.',
    ],
    tips: ['The index leaves fret 7 for 6: make sure you don’t pull the string as you move it.'],
  },
  'sweep-then-alternate-picking': {
    title: 'Pentatonic going up in alternate picking, coming down in a sweep',
    goal: 'Chain alternate picking (↓ ↑ ↓ ↑ ↓) and a ↑ ↑ sweep in the same pattern: learn to switch from one gesture to the other.',
    how: [
      'Fretting hand: 8th position. Index on fret 7, middle on 8, ring finger on 9, pinky on 10.',
      'Picking hand: the first notes in strict alternate picking ↓ ↑ ↓ ↑ ↓ on the notes of the A minor pentatonic. Then the sweep: ↑ ↑ on string 2 then 3, a single gesture.',
      'The last ↑ on string 3 is replayed immediately as a ↓ at the start of the next pattern: keep going without stopping.',
    ],
    tips: [
      'The descending sweep is played with two ↑ in a row: it is the only place in the pattern where the alternation is deliberately broken.',
    ],
  },
  'sweep-progression-am-f-c-e': {
    title: 'Sweep progression: Am – F – C – E',
    goal: 'Play four chords in sweep on three strings, moving your hand fluidly: Am, F, C, E.',
    how: [
      'Fretting hand: Am (9-10-8), F (10-10-8), C (9-8-8), E (9-9-7) on strings 3, 2, 1. The hand stays in the zone from fret 7 to 10.',
      'Picking hand: the same cycle on each chord: ↓ ↓ ↓ ↑ ↑. One cycle per chord, 3 beats each.',
      'Prepare the fingering for the next chord during the last ↑ of the current cycle: that is the secret of the changes.',
      'Starting tempo: 50; aim for 100 when the changes are even.',
    ],
    tips: ['F and E use a mini-barre with the ring finger across strings 3 and 2: roll the finger, don’t lift it.'],
  },

  'skipping-open-strings-one-string': {
    title: 'Skipping one string, open strings',
    goal: 'Train the picking hand alone: aim for the string you want, skipping the one in the middle, without touching the fretting hand.',
    how: [
      'Picking hand: ↓ on string 4, ↑ on string 2, skipping string 3. Then 3 and 1 in the same way.',
      'Stay on the same string when the alternation demands it: the pattern strictly follows ↓ ↑ ↓ ↑.',
      'Look at the string you are aiming for, not the string you are leaving.',
    ],
    tips: ['Don’t pick the middle string by accident: keep the wrist relaxed and the pick close to the strings.'],
  },
  'skipping-octaves-one-string': {
    title: 'Octaves skipping a string',
    goal: 'Play disjointed octaves with the classic octave shape on non-adjacent strings (6-4 and 5-3).',
    how: [
      'Fretting hand: index on the low string, ring finger two frets higher on the string next to the one being skipped. A2-A3, then E3-E4.',
      'Picking hand: strict ↓ ↑. The jump is always between the low string and the skipped string.',
      'Move your hand from one position to the other between the two pairs.',
    ],
    tips: ['The octave must sound pure: if one of the two notes is dull, readjust the pressure of your finger.'],
  },
  'skipping-stacked-fourths-fret-5': {
    title: 'Stacked fourths: 6-4-5-3 skip',
    goal: 'Run through a stack of fourths by skipping a string and coming back (6-4-5-3), then shifting up one string.',
    how: [
      'Fretting hand: index barre at fret 5 across all the strings involved. No other difficulty: everything is in the picking hand.',
      'Picking hand: strict ↓ ↑ ↓ ↑ on the string order 6-4-5-3, then 5-3-4-2, then 4-2-3-1.',
      'Each group is a stack of fourths: A – D – G – C, then D – G – C – E, then G – C – E – A.',
    ],
    tips: ['A barre that lets the skipped strings drop gives stray noise. The barre must stay firm.'],
  },
  'skipping-pentatonic-minor-one-string': {
    title: 'A minor pentatonic, skipping one string',
    goal: 'Apply the one-string skip to the A minor pentatonic, box 1: play the scale alternating two non-adjacent strings.',
    how: [
      'Fretting hand: A minor pentatonic box 1, index on fret 5, ring finger on fret 7, pinky on fret 8.',
      'Picking hand: strict ↓ ↑. The notes on strings 6-4, 5-3, 4-2 then 3-1 are played alternately, two at a time.',
      'Memorise the route: you play the low note of each pair, then the note on the skipped string.',
    ],
    tips: ['Go slowly: you are after accuracy in the picking hand, not speed.'],
  },
  'skipping-pentatonic-major-one-string': {
    title: 'G major pentatonic, skipping one string',
    goal: 'The same route as the previous exercise, with the G major pentatonic in open position.',
    how: [
      'Fretting hand: open position. One finger per fret: index on fret 1, middle on fret 2, ring finger on fret 3.',
      'Picking hand: strict ↓ ↑, in the same string order as for A minor.',
      'Listen to the colour: G major pentatonic sounds cheerful where A minor sounded melancholic, with exactly the same starting notes.',
    ],
    tips: ['Open strings ring louder than fretted ones: balance your attack so that everything stays even.'],
  },
  'skipping-triad-1-5-3-8-open-g': {
    title: 'Spread G triad: 1-5-3-8 on alternating strings',
    goal: 'Spread the notes of a G chord by skipping: root, fifth, third, octave, on strings 6-4-5-3.',
    how: [
      'Fretting hand: open G major. Middle finger on fret 3 of string 6, index on fret 2 of string 5, strings 4 and 3 open.',
      'Picking hand: strict ↓ ↑ on G (string 6), D (string 4), B (string 5), G (string 3), then on the group shifted by one string.',
      'Sing “root – fifth – third – octave” in your head to remember the order.',
    ],
    tips: ['The return from string 4 to string 5 is a small move: don’t treat it as a skip.'],
  },
  'skipping-am-zigzag-arpeggio': {
    title: 'A minor zigzag arpeggio (5-3-4-2-3-1-2-4)',
    goal: 'Climb then descend an A minor arpeggio alternating a one-string skip with a step back.',
    how: [
      'Fretting hand: open A minor. Middle finger on fret 2 of string 4, ring finger on fret 2 of string 3, index on fret 1 of string 2.',
      'Picking hand: strict ↓ ↑. Strings in the order 5-3-4-2-3-1-2-4.',
      'The pattern climbs in a zigzag (skip, step back) then comes down.',
    ],
    tips: ['Don’t let the open strings ring while your fingers change: release them after each note.'],
  },
  'skipping-legato-and-jump-am-pentatonic': {
    title: 'Legato + string skip, A minor pentatonic',
    goal: 'Combine hammer-on / pull-off on one string with a skip to a non-adjacent string.',
    how: [
      'Fretting hand: A minor pentatonic box 1. String 6: 5 then 8 (hammer-on); string 4: 7 then 5 (pull-off); string 2: 5 then 8; string 3: 7 then 5.',
      'Picking hand: strict ↓ ↑ ↓ ↑, only on the first note of each pair. The slurs (h, p) are not picked.',
      'The pick jumps from string to string (6, 4, 2, 3) while the fretting hand finishes its slur.',
    ],
    tips: ['Never pick the second note of a pair: otherwise you break the legato.'],
  },
  'skipping-two-strings-em-arpeggio': {
    title: 'Two-string skips: E minor arpeggio',
    goal: 'Skip two strings at a time (6-3, 5-2, 4-1) on an E minor chord, there and back.',
    how: [
      'Fretting hand: open E minor. Middle finger on fret 2 of string 5, ring finger on fret 2 of string 4.',
      'Picking hand: strict ↓ ↑. Strings: 6-3-5-2-4-1, then back 1-4-2-5-3-6.',
      'The outermost notes (string 1 at the top, string 6 at the bottom) are played twice in a row.',
    ],
    tips: ['A two-string skip is a bigger move: use your forearm, not just your wrist.'],
  },
  'skipping-pentatonic-two-strings': {
    title: 'A minor pentatonic, two-string skips',
    goal: 'Run through the pentatonic always skipping two strings: 6-3, 5-2, 4-1.',
    how: [
      'Fretting hand: A minor pentatonic box 1, index on fret 5, ring finger on 7, pinky on 8.',
      'Picking hand: strict ↓ ↑. Each pair of strings is played twice (two notes on each string) before moving on to the next pair.',
      'Aim slowly: each skip is a big gesture for the picking hand.',
    ],
    tips: ['Keep the pick close to the strings between notes: a big unnecessary movement makes you lose the tempo.'],
  },
};
