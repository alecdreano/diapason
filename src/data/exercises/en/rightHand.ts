import type { ExerciseText } from '../types';

/** Textes anglais des exercices de main droite (étouffés, palm mute, fingerstyle), indexés par identifiant. */
export const EN_RIGHT_HAND_EXERCISES: Record<string, ExerciseText> = {
  'muting-palm-mute-single-string-eighths': {
    title: 'Palm mute on one string, eighth notes',
    goal: 'Find the right spot for your palm and feel the difference between a muted note and an open one.',
    how: [
      'Rest the edge of your picking hand (the pinky side) on the strings, very close to the bridge, right where the string meets the bridge saddle.',
      'Play 8 eighth notes ↓↑ on the open low E string with your palm down: the sound should be dull but still have a pitch.',
      'Next bar: lift your palm without changing your pick gesture and replay 8 open eighth notes.',
      'Chain the two bars without stopping, keeping the same volume.',
    ],
    tips: [
      'Too close to the neck and the note disappears (just a “chk”); too close to the bridge and it sounds almost open: move your palm a few millimetres.',
      'The wrist stays relaxed: the hand rests on the strings, the arm doesn’t press down.',
    ],
  },
  'muting-silent-low-string-chord': {
    title: 'Chord without the low E string',
    goal: 'Make only the wanted strings of a chord ring by muting the low E string.',
    how: [
      'Form C (x32010) and let the tip of your ring finger brush the low E string: it should stay silent.',
      'Play 4 quarter notes ↓ starting from the A string, then the pattern ↓ ↓↑ ↓ ↓↑ without ever touching the low E string.',
      'Switch to A minor (x02210): here the thumb of the fretting hand can come over the neck to touch the low E string. Then go back to C.',
    ],
    tips: [
      'If you hear a low hum, the low E string is vibrating: bring the ring finger closer or aim better with the pick.',
      'Don’t tense the fretting hand: the ring finger brushes the string, it doesn’t press it.',
    ],
  },
  'muting-folk-clac-basics': {
    title: 'The folk “chop”: bass, dead chord',
    goal: 'Produce a percussive chop by releasing the fretting hand, alternating with a clean bass note.',
    how: [
      'A minor bar: A bass (open string 5), then a chop, E bass (open string 6), then a chop. C bar: C bass (string 5, fret 3), chop, G bass (string 6, fret 3), chop.',
      'For the chop, release the fretting-hand pressure (without lifting the fingers) and strum strings 3-2-1: you only hear the noise of the muted strings.',
      'The quarter notes stay even: the bass and the chop have exactly the same length.',
    ],
    tips: [
      'If a note rings during the chop, the fretting fingers are still pressing too hard.',
      'The chop must be as loud as the bass: the groove comes from this alternation.',
    ],
  },
  'muting-palm-mute-sixteenths': {
    title: 'Palm mute in sixteenth notes, on two strings',
    goal: 'Hold a steady palm mute at sixteenth-note speed, then move it to the neighbouring string.',
    how: [
      'One bar of 16 sixteenth notes ↓↑ on the open low E string, palm always in the same spot.',
      'Next bar: the same on the A string. The palm must not move when you change string.',
      'Start slowly and only speed up when all the notes have the same volume.',
    ],
    tips: [
      'Upstrokes (↑) often have less volume than downstrokes: even them out.',
      'If your forearm tenses, lower the tempo: fast palm muting needs a small, relaxed gesture.',
    ],
  },
  'muting-palm-mute-open-accent': {
    title: 'Palm mute with open notes as accents',
    goal: 'Lift your palm just for the length of one note to create an accent within a muted flow.',
    how: [
      'All the eighth notes are palm-muted except the accent notes: for those, lift your palm just before the note and put it back just after.',
      'Bar 1: the accent falls on beats 1 and 3. Bar 2: groups of 3 + 3 + 2 (accents on 1, the “and” of 2, and 4). Bar 3: accents on all the off-beats.',
      'Keep the ↓↑ steady: only the palm contact changes.',
    ],
    tips: [
      'A palm that comes up too early or drops too late makes neighbouring notes “smear”.',
      'The accent notes must sound louder and longer: play them decisively.',
    ],
  },
  'muting-staccato-vs-sustain': {
    title: 'Length: held notes and short notes (staccato)',
    goal: 'Control the length of each note: let it ring or cut it off cleanly.',
    how: [
      'Melody on the A string: open, fret 2 (index), fret 3 (middle), fret 2. Bar 1: let each note ring for its full length (sustained).',
      'Bar 2: cut each note right after the attack (staccato) by brushing the string with your palm; the short note is written with the palm mute.',
      'Bar 3: held, staccato, staccato, held. The attacks stay in the same place: only the length changes.',
    ],
    tips: [
      'Don’t slow down to cut the note: the cut must come from your palm, not from a wavering tempo.',
      'For the held note, keep the finger pressed down to the end: letting go too early makes the note shorter than intended.',
    ],
  },
  'muting-palm-mute-gallop': {
    title: 'Palm-muted gallop (eighth + 2 sixteenths)',
    goal: 'Play the gallop rhythm with palm mute: one eighth note followed by two sixteenth notes, on every beat.',
    how: [
      'On every beat: eighth ↓, sixteenth ↓, sixteenth ↑. Count “one-and-a, two-and-a…”.',
      'Bar 1 on the low E string, bar 2 on the A string, all open and palm-muted.',
      'The two sixteenth notes are exactly twice as fast as the eighth: don’t squash them.',
    ],
    tips: [
      'The ↓ ↓ ↑ doesn’t alternate like a classic ↓↑: the hand always heads back down at the start of the next beat.',
      'Don’t play the ↑ sixteenth louder: all three notes have the same volume.',
    ],
  },
  'muting-palm-mute-power-chords': {
    title: 'Palm mute on power chords',
    goal: 'Mute two strings at once and chain power chords in steady eighth notes.',
    how: [
      'Power chord = two notes: the open root and the fifth on fret 2 (index) of the neighbouring string. Bars: E5, A5, D5, A5.',
      'Play 8 eighth notes ↓ per bar, palm mute close to the bridge: both strings must be muted in the same way.',
      'Change chord keeping the same finger (index on fret 2): only the pair of strings changes.',
    ],
    tips: [
      'The unplayed strings must not ring: if a third string vibrates, your index is touching it badly.',
      'Keep your palm at the same distance from the bridge when you move from one pair of strings to another.',
    ],
  },
  'muting-folk-boom-chick-chick': {
    title: 'Bass + eighth-note chops (boom-chick-chick)',
    goal: 'Add a second chop (↑) to the bass + chop pattern, as in folk and country.',
    how: [
      'Each half bar: a bass note (1 beat), then two chops ↓ and ↑ in eighth notes (strings 3-2-1 muted).',
      'G bar: G and D basses. D bar: D and A basses. C bar: C and G basses.',
      'The chops are muted by the left hand, not the right: release the pressure, keep your fingers in place.',
    ],
    tips: [
      'The ↑ chop must be lighter than the ↓: it sets the groove without crushing it.',
      'If the bass starts to drag, you’re playing it after the beat: it lands exactly on 1 and 3.',
    ],
  },
  'muting-ghost-notes-sixteenths': {
    title: 'Ghost notes in sixteenth notes',
    goal: 'Mute a note with the fretting hand to get a percussive, barely pitched sound between full notes.',
    how: [
      'Index on fret 2 of the D string. The notes marked (2) are ghost notes: loosen the finger just enough to mute the string without letting go.',
      'The sixteenth-note ↓↑ never stop: only the (2) notes barely sound, the others are full.',
      'Bar 1: one full note per beat. Bar 2: a 3 + 3 + 2 pattern to feel a more syncopated groove.',
    ],
    tips: [
      'Too much pressure: the note sounds like a real note. Not enough: the finger leaves the string and it sounds open.',
      'Ghost notes are always quieter than full notes: this contrast is what creates the rhythm.',
    ],
  },
  'muting-palm-mute-chord-single-sixteenths': {
    title: 'Palm mute: chord accent and sixteenth notes',
    goal: 'Alternate a power-chord accent and three single palm-muted notes, in fast alternate picking.',
    how: [
      'On every beat: power chord ↓ (low string + fifth), then three sixteenth notes ↑ ↓ ↑ on the low string alone, all palm-muted.',
      'Bar 1 on E5 (strings 6-5), bar 2 on A5 (strings 5-4).',
      'The pick never stops: on the single note, it only touches the low string.',
    ],
    tips: [
      'To play only the low string on the sixteenths, aim with the tip: the pick doesn’t drop onto the neighbouring string.',
      'The ↓ accent shouldn’t be much louder: the whole pattern stays muted.',
    ],
  },
  'muting-palm-mute-riff-e-minor': {
    title: 'E minor riff, palm mute and open notes',
    goal: 'Apply palm mute and accents in a complete riff in E minor pentatonic (4 bars).',
    how: [
      'The open low E string is palm-muted (P.M.); the notes G (fret 3, index) and A (fret 5, ring finger) ring open: lift your palm for them.',
      'Continuous eighth notes ↓↑, 4 bars. Make the open notes stand out.',
      'Loop the progression: the last note is a muted E that leads back to the first.',
    ],
    tips: [
      'Prepare the fretting hand during the previous note so that G and A land in time.',
      'The switch from P.M. to open must be clean: don’t let your palm “linger” on the accent note.',
    ],
  },

  'fingerstyle-thumb-alternating-bass': {
    title: 'Thumb alone: alternating bass C – G',
    goal: 'Make the thumb alternating between two low strings automatic, without any other finger.',
    how: [
      'Play with the thumb (p) only: one note per beat, alternating between the chord’s bass note and its second bass note.',
      'C: string 5 (C, fret 3, ring finger) then string 6 (G, fret 3, pinky). A minor: open strings 5 and 6. G: string 6 (fret 3) then open string 4.',
      'The other right-hand fingers stay near the treble strings, relaxed. Count 1-2-3-4 out loud.',
    ],
    tips: [
      'The thumb plays downwards (towards the palm), with its side and not just the tip.',
      'If one note is louder than the other, balance them: the alternating bass must be even, it is the foundation of all fingerstyle.',
    ],
  },
  'fingerstyle-thumb-index-fixed-bass': {
    title: 'Thumb and index: fixed bass, string 3 as the answer',
    goal: 'Make the thumb and index play in steady alternation, each on its own string.',
    how: [
      'Thumb (p) on the chord’s bass, index (i) on string 3: p i p i p i p i, in eighth notes.',
      'Bars: C (bass on string 5, fret 3), A minor (open string 5, string 3 fret 2), G (string 6, fret 3).',
      'The thumb and index never play at the same time here; each finger returns to its place after the note.',
    ],
    tips: [
      'The index plays towards the palm, “pulling” the string: don’t pinch it into thin air.',
      'Keep the wrist still: only the fingers move.',
    ],
  },
  'fingerstyle-pima-open-strings': {
    title: 'p-i-m-a on open strings, up then down',
    goal: 'Assign each right-hand finger to its string: p on 4, i on 3, m on 2, a on 1.',
    how: [
      'Bar 1: p i m a (one note per beat), each finger on its open string (D, G, B, E).',
      'Bar 2: coming back down, a m i p, with the same fingers on the same strings.',
      'Place your fingers on their strings before starting: aim with the finger before playing.',
    ],
    tips: [
      'When bar 2 leads into bar 1, the thumb is played twice in a row with no pause between.',
      'If a finger “lags”, look at its position before the note: it should already be on the string.',
    ],
  },
  'fingerstyle-pinch-bass-and-treble': {
    title: 'Pinch: bass and treble together',
    goal: 'Play a bass note (thumb) and a high note (ring finger) at the same time, then go back to i and m.',
    how: [
      'Beat 1: “pinch”: the thumb plays the bass and the ring finger plays string 1 at exactly the same moment.',
      'Then two eighth notes: index on string 3, middle on string 2. Beat 3: another pinch with the second bass.',
      'Bars: A minor, C, G (the basses are the root and the second bass of each chord).',
    ],
    tips: [
      'Both notes must start together (otherwise you hear an arpeggio): the fingers close towards each other.',
      'Fingers i and m play only one note each: don’t let them “stick” to neighbouring strings.',
    ],
  },
  'fingerstyle-waltz-three-four': {
    title: 'Waltz in 3/4: bass then two plucked chords',
    goal: 'Play the folk waltz: a bass note on beat 1, then the three treble strings together on beats 2 and 3.',
    how: [
      'Beat 1: the thumb plays the bass. Beats 2 and 3: i, m and a pluck strings 3, 2 and 1 together.',
      'Bars: C, G, A minor, E minor. Count 1-2-3: the bass is a little louder.',
      'The plucks must be short and even: the three strings start together.',
    ],
    tips: [
      'Stay light on beats 2 and 3: they are short “chaks”, not accents.',
      'Beat 1 must always land on the bass: otherwise the waltz limps.',
    ],
  },
  'fingerstyle-classic-pimami-arpeggio': {
    title: 'Classic p-i-m-a-m-i arpeggio (A minor, C, G, E minor, D)',
    goal: 'Master the classic six-eighth-note arpeggio on five common chords.',
    how: [
      'Six eighth notes per chord: p i m a m i. The thumb plays the bass (strings 4 to 6), i on 3, m on 2, a on 1.',
      'Change chord with the left hand during the last two eighth notes (m i): prepare the next fingering before the bass lands.',
      'Start slowly, bar by bar, then chain the whole progression.',
    ],
    tips: [
      'Fingers i m a must “fold back” after each note: if the middle finger stays extended, the thumb is in the way.',
      'For D, the bass is string 4: start properly on the D string, not the A.',
    ],
  },
  'fingerstyle-ballad-six-eight': {
    title: 'Ballad in 6/8: p-i-m, p-i-m',
    goal: 'Play two groups of three eighth notes with two different basses: the lilt of a 6/8 ballad.',
    how: [
      'Each bar has six eighth notes in two groups of three: (p i m) (p i m). The thumb changes bass note on the second group.',
      'Bars: E minor, D, C, G. Feel two big beats per bar (the 1 and the 4).',
      'A bar lasts three metronome beats (six eighth notes): a slower quarter-note tempo than usual is normal.',
    ],
    tips: [
      'Lean lightly on the first note of each group (the bass): the whole lilt is there.',
      '6/8 is sung “one-two-three, four-five-six”: hum it before playing it.',
    ],
  },
  'fingerstyle-rolling-three-three-two': {
    title: 'Rolls 3-3-2 (rolling) on G, C, D',
    goal: 'Chain finger rolls in groups of 3 + 3 + 2 eighth notes, towards the treble and then back to the bass.',
    how: [
      'Bars 1 to 3: p i m | p i m | p i (“forward” roll), with two different basses for the thumb.',
      'Bar 4: the way back: p a m i | p a m i (“backward” roll: a, m, i travel back towards the thumb).',
      'Accent the first beat of each group to feel the 3-3-2.',
    ],
    tips: [
      'In a roll, the fingers play in a wave: each finger starts as soon as the previous one has gone.',
      'If the rhythm flattens out, sing “1-2-3, 1-2-3, 1-2” out loud.',
    ],
  },
  'fingerstyle-travis-c-g': {
    title: 'Alternating bass (Travis): C and G',
    goal: 'Set up the thumb alternating two basses on the beats, with the index on the off-beats.',
    how: [
      'The thumb plays on every beat, alternating the two basses (C then G, G then D); the index plays string 3 between the beats.',
      'Bars: C, G, C, G. The thumb never stops: even if it plays alone at the start, the bass is your metronome.',
      'Work on the thumb alone first (exercise 1), then add the index.',
    ],
    tips: ['The index must land exactly between two basses: neither too early nor too late.', 'The bass must stay louder than the index.'],
  },
  'fingerstyle-travis-key-of-g': {
    title: 'Travis in the key of G: G, E minor, C, D',
    goal: 'Extend the alternating bass to the chords of a key, with index and middle on the off-beats.',
    how: [
      'Thumb on every beat, alternating the two basses of the chord; index on the first off-beat, middle on the second, and so on.',
      'Bars: G, E minor, C, D. Change chord at the end of each bar, during the off-beat.',
      'Count the eighth notes “1-and-2-and-3-and-4-and”.',
    ],
    tips: [
      'For E minor, the second bass is on string 5 (fret 2, middle finger): don’t jump to string 4.',
      'Don’t look at your picking hand: it must find its strings by itself.',
    ],
  },
  'fingerstyle-travis-syncopated-melody': {
    title: 'Travis with a syncopated melody (C, A minor, G, C)',
    goal: 'Make a 3 + 3 + 2 melody sing above a steady alternating bass.',
    how: [
      'The thumb stays on every beat. The melody (string 1, then string 2, then string 1) lands on 1, on the “and” of 2 and on 4: the “and” of 2 is the syncopation.',
      'When the melody lands on a beat, it is plucked with the thumb (bass + treble together).',
      'Work the bass and the melody separately, then together very slowly.',
    ],
    tips: [
      'The syncopation arrives alone, without a bass note: don’t delay it to wait for the thumb.',
      'The i and m off-beats stay light: the melody must come to the front.',
    ],
  },
  'fingerstyle-independence-sixteenths': {
    title: 'Independence: bass on the beats, melody in sixteenth notes',
    goal: 'Keep the thumb steady on the beats while the other three fingers play sixteenth notes.',
    how: [
      'The thumb plays on every beat (alternating two basses), always plucked together with the index; then m, a, m in sixteenth notes.',
      'Bars: A minor then C. In each beat, the four notes are: p+i, m, a, m.',
      'Start very slowly (40) and check that the thumb doesn’t rush ahead: it must stay on the beat.',
    ],
    tips: [
      'The classic trap: the thumb speeds up with the fingers. Watch it, or tap your foot on each beat.',
      'If a note drops out, slow down by 10 BPM and build back up to speed with the metronome.',
    ],
  },
};
