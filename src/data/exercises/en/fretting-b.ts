import type { ExerciseText } from '../types';

/** Textes anglais des exercices de tapping et d'harmoniques (indexés par identifiant). */
export const EN_TAPPING_HARMONICS: Record<string, ExerciseText> = {
  'tapping-open-string-trill': {
    title: 'Tapping on an open string (12 and open string)',
    goal: 'Learn the tapping gesture without the complexity of the fretting hand: tap and pull off to the open string.',
    how: [
      'Pick the open string 1. With the middle finger of your right hand, tap fret 12 firmly, then pull the finger off downwards (pull-off) to sound the open string.',
      'The tapping finger drops from above, with the pad or the side of the nail; as you take it off, pull the string slightly towards the floor.',
      'The left hand stays on the neck to mute the other strings. Repeat continuously.',
    ],
    tips: ['If the sound is weak, tap harder and closer to the fret.', 'Mute the low strings with the left hand to avoid stray noises.'],
  },
  'tapping-5-12-one-finger': {
    title: 'Tapping 5–12, one finger on the left hand',
    goal: 'Combine tapping and pulling off with a held note on the left hand.',
    how: [
      'String 1: place your left index on fret 5 and pick the note. With your right middle finger, tap fret 12 (hammer), then pull off to fret 5 (pull-off), three times in a row.',
      'The pull-off pulls the string towards the floor: that is what makes the left-hand note ring.',
      'Keep the tapping even: each tapped note must sound as loud as the previous one.',
    ],
    tips: [
      'If the left-hand note is silent, press harder with the index and pull off downwards.',
      'Keep the low strings muted with the flat of the left hand.',
    ],
  },
  'tapping-5-8-12-three-notes': {
    title: 'Three-note tapping: 5, 8, 12 (hammer, tap, pull, pull)',
    goal: 'Chain three notes (5-8-12) with the left hand hammering on the way up and the right hand tapping.',
    how: [
      'String 1: pick fret 5 (index), hammer fret 8 (pinky, hammer-on), then tap fret 12 with the right middle finger.',
      'Coming down, pull off fret 12 to 8, then 8 to 5 (p p), then climb again: 8 (h), 12 (tap), 8 (p).',
      'Alternate ↓ ↑ to pick fret 5 each time round: two cycles.',
    ],
    tips: [
      'Always keep fingers 1 and 4 in place during the tapping: they are the base for the descent.',
      'The four notes of each group must have the same volume: practise the tapping slowly at first.',
    ],
  },
  'tapping-cascade-12-10-8': {
    title: 'Tapping cascade 12-10-8',
    goal: 'Come down three notes with two successive pull-offs, then climb back with a hammer-on.',
    how: [
      'String 1: left hand on fret 8 (index) and fret 10 (ring finger). Tap fret 12 with the right middle finger, then pull off to 10, then to 8.',
      'Climb back with a hammer-on (10) and start again: the pattern is a loop of four notes.',
      'The left fingers stay in place throughout the loop: they act as “steps” for the pull-offs.',
    ],
    tips: [
      'If one of the pull-offs doesn’t sound, check that the finger for the destination note is already firmly down.',
      'Keep the tapping even: don’t rush the hammer-on on the way back up.',
    ],
  },
  'tapping-octave-5-17': {
    title: 'Octave tapping: 5 and 17',
    goal: 'Tap very far away (twelve frets higher) while keeping the gesture accurate.',
    how: [
      'String 1: left index on fret 5, pick it. With your right middle finger, tap fret 17 (the same note, an octave higher), then pull off to fret 5.',
      'The frets are closer together high on the neck: aim precisely, just behind the fretwire.',
      'This pattern is harder on the ear too: the tapped note and the left-hand note are an octave apart, make sure they are balanced.',
    ],
    tips: [
      'If your guitar doesn’t have 17 accessible frets, play an octave lower (frets 5 and 12 with a different starting note).',
      'Avoid bending the wrist: the tapping finger moves from the arm, not from a broken wrist.',
    ],
  },
  'tapping-pentatonic-run': {
    title: 'Simple tapping pentatonic run, up and down',
    goal: 'Run through a scale on one string with notes tapped by the right hand.',
    how: [
      'String 1: pick fret 5 (index), hammer 8 (pinky), then tap 10, 12 and 15 in turn with the right middle finger.',
      'Coming down, tap 12 then 10, then pull off to fret 8 (the left hand still holds 8).',
      'Second cycle with ↑ to pick fret 5 again. The notes are those of the A minor pentatonic: A, C, D, E, G.',
    ],
    tips: [
      'When you tap several notes in a row, keep the finger close to the strings to avoid stray movements.',
      'Always mute the low strings with the flat of the left hand.',
    ],
  },
  'tapping-arpeggio-am-two-strings': {
    title: 'A minor arpeggio in tapping on 2 strings',
    goal: 'Play an arpeggio on two strings by tapping the notes with the right hand.',
    how: [
      'Pick fret 5 of string 2 (E), then tap fret 10 of the same string (A). Move to string 1: tap fret 8 (C) then 12 (E).',
      'Come back down: tap 8 (string 1), 10 (string 2), then pull off to fret 5 (string 2, left hand) and tap 10 again.',
      'All the notes belong to the A minor chord (A, C, E). Two cycles: alternate ↓ ↑ to pick fret 5.',
    ],
    tips: [
      'Mute the unused strings with the flat of the left hand and the index finger of the right hand.',
      'Don’t chase speed: clarity of the notes comes first.',
    ],
  },
  'tapping-two-strings-pull-offs': {
    title: 'Tapping on two strings with pull-offs (5, 8, 10)',
    goal: 'Reproduce the same tapped pattern on two successive strings, moving the left hand.',
    how: [
      'String 2: left hand on frets 5 (index) and 8 (pinky). Tap fret 10, pull off to 8, then to 5, then climb back with a hammer-on on 8: a four-note loop, twice.',
      'Same pattern on string 1: move the left hand one string down (the frets stay the same).',
      'Think about the move: the left hand shifts while the right hand taps on the new string.',
    ],
    tips: [
      'Don’t lose the position of fingers 1 and 4 at the string change: keep them aligned.',
      'If a note is silent, it is often not pressed properly: slow down until every note rings.',
    ],
  },
  'tapping-5-8-12-15-lick': {
    title: 'Tapping pattern: 5, 8, 12, 15 and back',
    goal: 'Apply tapping to a musical pattern: climb with a hammer-on and taps, return with pull-offs.',
    how: [
      'String 1: pick fret 5, hammer 8 (pinky), then tap 12 and 15 with the right middle finger, then come back by tapping 12.',
      'Pull off to 8, then to 5, then climb again with a hammer-on on 8. The pattern loops.',
      'Two cycles, ↓ then ↑ for the first note. The notes are those of the A minor pentatonic.',
    ],
    tips: [
      'If two successive taps sound poor, slow down: the right hand must be as steady as the left.',
      'Keep your right elbow close to your body to keep the tap accurate.',
    ],
  },

  'harmonics-natural-fret-12': {
    title: 'Natural harmonics, fret 12, from bass to treble',
    goal: 'Produce the easiest harmonic (fret 12, an octave above the open string) on each string.',
    how: [
      'Lay your finger flat, very lightly, directly above the fretwire of fret 12 (without pressing the string); pick the string and take your finger off straight away: the bell-like sound rings out.',
      'Play all six strings, from lowest to highest (p p p i m a). On the last one, hold the note for three beats.',
      'The exact spot is above the fretwire, not in the middle of the fret space.',
    ],
    tips: [
      'Pressing too hard gives a muted note. Too far from the fretwire: a dull sound.',
      'Take your finger off right at the attack: otherwise the string is muted.',
    ],
  },
  'harmonics-natural-fret-7': {
    title: 'Natural harmonics, fret 7',
    goal: 'Find the fret-7 harmonic (an octave and a fifth above) on all six strings.',
    how: [
      'Same gesture as at fret 12: touch the string just above the fretwire of fret 7, pick, release.',
      'Play the six strings from lowest to highest, holding the last for three beats.',
      'Compare the sound with fret 12: the pitch is higher, a fifth above the octave.',
    ],
    tips: ['Fret 7 is narrower: aim precisely at the fretwire.', 'Let the string ring: don’t mute it with the picking hand.'],
  },
  'harmonics-natural-fret-5': {
    title: 'Natural harmonics, fret 5',
    goal: 'Master the highest harmonic and the one that demands the most precision: fret 5.',
    how: [
      'Touch the string above the fretwire of fret 5, pick, take your finger off: the sound is two octaves above the open string.',
      'Play the six strings from lowest to highest, holding the last for three beats.',
      'The exact point is very precise: if no sound comes out, move your finger slightly towards the fretwire.',
    ],
    tips: [
      'The fret-5 harmonic sits very close to the fretwire: a millimetre too far and it won’t ring.',
      'Pick near the bridge to strengthen the harmonic’s sound.',
    ],
  },
  'harmonics-natural-12-7-5-each-string': {
    title: 'Frets 12, 7 and 5 on each string',
    goal: 'Move from one fret to another on the same string, then across all the strings, finding each point without searching.',
    how: [
      'On each string, play the harmonic at fret 12, then the one at 7, then the one at 5: the sound climbs higher and higher.',
      'Do this triplet on all six strings, from lowest to highest, the last note held for three beats.',
      'Memorise the position of the three points: fret 5 is closest to the headstock, fret 12 is in the middle of the neck.',
    ],
    tips: [
      'Move from one point to the next without looking: your hand knows where to go by feeling the fretwires.',
      'If a harmonic doesn’t ring, check that your finger is right above the fretwire.',
    ],
  },
  'harmonics-tune-with-5-7': {
    title: 'Tuning with the 5th and 7th-fret harmonics',
    goal: 'Use the fret-5 harmonic of one string and the fret-7 harmonic of the next to tune the guitar.',
    how: [
      'Play the fret-5 harmonic on string 6, then the fret-7 harmonic on string 5: these two notes are in unison if the strings are in tune.',
      'Then play both together: you hear a beating (wah-wah) if the tuning is off; it disappears when both strings are in unison.',
      'Do the same for strings 5 and 4, then 4 and 3. Strings 3 and 2 are tuned differently (frets 5 and 7 are not in unison).',
    ],
    tips: [
      'Always adjust the higher string of the pair: the reference string is the one you have already tuned to the tuning fork.',
      'Don’t turn the tuning peg too fast: your ear needs a slow beating to judge.',
    ],
  },
  'harmonics-melody-em-g': {
    title: 'Natural-harmonic melody: E minor and G major arpeggios',
    goal: 'Use natural harmonics to play two clear arpeggios, like a chime.',
    how: [
      'Bars 1 and 2: E minor with the harmonics at fret 12 (E, G, B, E) and fret 7 (E); up then down.',
      'Bars 3 and 4: G major with fret 12 (D, G, B) and frets 7 and 5 of string 3 (high D, G).',
      'Let each note ring until the next: these harmonics form arpeggios that resonate together.',
    ],
    tips: [
      'Harmonics sound best when the strings are left to vibrate: take your finger off right at the attack.',
      'Pick closer to the bridge for a clearer sound.',
    ],
  },
  'harmonics-artificial-three-notes': {
    title: 'Artificial harmonics: G, A, B on string 3',
    goal: 'Discover the artificial harmonic: the left hand fingers a note, the right hand makes the octave ring.',
    how: [
      'Fret the note with the left hand (string 3, frets 0, 2, 4). With your right index, lightly touch the string twelve frets higher; pick with your thumb or the pick just behind.',
      'The sounding note is an octave above the fretted note: G, A, B, then A.',
      'Tab: the fret between angle brackets is the right-hand one (12, 14, 16); the left hand fingers frets 0, 2, 4.',
    ],
    tips: [
      'The gesture needs precision: the right-hand finger is always twelve frets above the left hand.',
      'If the sound is dull, move your right finger slightly; the right spot is very precise.',
    ],
  },
  'harmonics-artificial-g-major-scale': {
    title: 'G major scale in artificial harmonics',
    goal: 'Play a whole scale with artificial harmonics, on string 3.',
    how: [
      'String 3: the left hand fingers frets 0, 2, 4, 5, 7 (G, A, B, C, D); the right hand touches twelve frets higher; each note sounds an octave higher.',
      'Come back down: 5, 4, 2. The scale is G major, one octave above the fretted notes.',
      'Fingers: index on fret 2, middle on 4, ring on 5, pinky on 7.',
    ],
    tips: [
      'Start with just a few notes, then lengthen the run little by little.',
      'Keep the right hand steady: only the touching finger moves, at each note.',
    ],
  },
  'harmonics-artificial-arpeggio-am': {
    title: 'A minor arpeggio in artificial harmonics',
    goal: 'Play a short musical pattern in artificial harmonics across three strings.',
    how: [
      'Fret A (string 3, fret 2), C (string 2, fret 1), E (string 1, open): these notes sound an octave higher with the right hand.',
      'The pattern is an A minor arpeggio: A, C, E, C, repeated twice. Keep the left hand shaped like a chord.',
      'Let the notes ring together: the result is a crystalline arpeggio.',
    ],
    tips: [
      'The open string 1 requires you to locate fret 12 well with the right hand: the artificial harmonic is twelve frets higher.',
      'Don’t pull the string too hard: a light touch is enough to make the harmonic ring.',
    ],
  },
};
