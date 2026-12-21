import type { ExerciseText } from '../types';

/** Textes anglais des exercices de legato, glissés et bends (indexés par identifiant). */
export const EN_LEGATO_SLIDES_BENDS: Record<string, ExerciseText> = {
  'legato-trill-1-3': {
    title: 'Trill 5–7, fingers 1-3',
    goal: 'Learn the hammer-on / pull-off back-and-forth on a single picked note, using fingers 1 and 3.',
    how: [
      'Pick the note on fret 5 (string 2) with your index finger, then let the fretting hand do the rest: your ring finger hammers onto fret 7 (h), then you pull it off (p) back to fret 5.',
      'The hammer-on: the finger drops “from above”, right behind the fret, with force. The pull-off: don’t just lift the finger, pull it slightly towards the floor to pluck the string.',
      'Keep your index finger pressed on fret 5 for the whole trill. Start very slowly: every note should have the same volume.',
    ],
    tips: [
      'Connected notes too weak or silent: hit harder and closer to the fret, not faster.',
      'Don’t take your fingers off the string: a finger that flies away slows the trill down.',
    ],
  },
  'legato-hammer-ons-only': {
    title: 'Hammer-ons only, fingers 1-3, four positions',
    goal: 'Make the hammer-on as strong and clean as the picked note, all along the neck.',
    how: [
      'Pick the first note of each pair (alternating ↓ ↑), then hammer the second one with your ring finger: a single pick stroke per pair.',
      'The position shifts up one fret every two pairs (5-7, 6-8, 7-9, 8-10): keep index and ring finger, and move your whole hand.',
      'Listen: the hammered note should be as loud as the picked one. If it is weaker, hit more decisively.',
    ],
    tips: [
      'Hitting the string on the side of the fret (too far back) gives a muffled sound: aim right behind the fretwire.',
      'Don’t tense your thumb: it follows your hand without squeezing the neck.',
    ],
  },
  'legato-pull-offs-only': {
    title: 'Pull-offs only, fingers 3-1, four positions',
    goal: 'Work on the isolated pull-off: the destination note must ring clearly, with no pick.',
    how: [
      'Place both fingers (ring finger on the high note, index on the low note) before picking the high note.',
      'As you lift the ring finger, pull the string downwards (towards the floor): this little “pluck” is what makes the index note ring.',
      'The pairs move down the neck: 8-10 becomes 7-9, then 6-8, then 5-7. Alternate ↓ ↑ for the picking.',
    ],
    tips: [
      'If the destination note is silent, your index isn’t pressing hard enough: it must be down before the pull-off.',
      'Don’t brush the neighbouring strings as you pull: the gesture is short, downwards, never forwards.',
    ],
  },
  'legato-trill-1-4': {
    title: 'Trill 5–8, fingers 1-4 (three-fret stretch)',
    goal: 'Strengthen the pinky and the accuracy of the index–pinky stretch with legato.',
    how: [
      'Index on fret 5, pinky on fret 8: the middle and ring fingers hover slightly above the strings, ready to be used.',
      'Only one picked note per group of eight: the rest is played by the fretting hand. The second group is one fret higher (6-9).',
      'Start at a tempo where the trill is perfectly even. The pinky is the weakest: it must not hesitate or flatten out.',
    ],
    tips: [
      'If the pinky collapses, curve it and hit with the tip, not flat.',
      'Don’t rotate the wrist to reach: keep the hand stable and let the fingers stretch.',
    ],
  },
  'legato-trills-1-2-2-3-3-4': {
    title: 'Trills with neighbouring fingers: 1-2, 2-3, 3-4',
    goal: 'Make every pair of neighbouring fingers independent in legato.',
    how: [
      'Each group is an eight-note trill played with a single attack: 5-6 (fingers 1-2), 6-7 (2-3), 7-8 (3-4), then back to 6-7.',
      'Keep the lower finger of the trill pressed down at all times and hammer with the other: only one finger works at a time.',
      'The 3-4 and 2-3 pairs are the hardest: give them more repetitions.',
    ],
    tips: [
      'Fingers 3 and 4 move together by reflex: separate them by slowing down until they are independent.',
      'Keep your thumb behind the neck, around the middle, without tensing it.',
    ],
  },
  'legato-chromatic-1234-one-string': {
    title: 'Legato chromatic 1-2-3-4, one string',
    goal: 'Climb and descend four consecutive frets in legato, one finger per fret.',
    how: [
      'Pick fret 5 (index), then hammer 6, 7, 8 with middle, ring and pinky (h h h), and come back down 7, 6 with pull-offs (p p).',
      'The pattern is six notes long: a single pick stroke every six eighth notes, alternating ↓ ↑ from one cycle to the next.',
      'Keep your index pressed on fret 5 throughout the pattern: it is the base for the pull-offs.',
    ],
    tips: [
      'The finger that has just hammered must stay close to the string, ready to pull: don’t let it fly off.',
      'If the pull-offs are weaker than the hammer-ons, pull a little harder downwards.',
    ],
  },
  'legato-chromatic-1234-two-strings': {
    title: 'Legato chromatic 1-2-3-4, two strings',
    goal: 'Chain two strings in legato: one pick attack at each string change.',
    how: [
      'String 3: pick fret 5, then h h h up to fret 8. String 2: pick fret 8, then p p p down to fret 5.',
      'The pick only plays at the string change: ↓ on the first, ↑ on the next. Second pass on strings 2 and 1.',
      'Keep all four fingers shaped above the neck: each should land on “its” fret without searching.',
    ],
    tips: [
      'The final pull-off must let the note on fret 5 ring: pull the string down properly.',
      'Mute the previous string with the flat of the finger that is playing, to avoid stray notes.',
    ],
  },
  'legato-pentatonic-am-two-per-string': {
    title: 'A minor pentatonic in full legato (5th position)',
    goal: 'Play a whole pentatonic box with one attack per string, going up and down.',
    how: [
      'A minor box 1, 5th position: on each string, pick the low note then hammer the high note on the way up; on the way down, pick the high note and pull off to the low one.',
      'Fingers: 1 and 4 on strings 6, 2 and 1 (frets 5 and 8); 1 and 3 on strings 5, 4 and 3 (frets 5 and 7).',
      'Alternate ↓ ↑ for all the attacks. The hammer-ons and pull-offs must be as loud as the picked notes.',
    ],
    tips: [
      'When you change string, mute the previous one with the finger that has just played: otherwise the strings blur together.',
      'The volume often drops on the pull-offs: pull harder rather than speeding up.',
    ],
  },
  'legato-pull-off-cascade': {
    title: 'Pull-off cascade 4-3-2-1',
    goal: 'Come down four frets with a single attack, then move the pattern towards the bass.',
    how: [
      'Place all four fingers (frets 8, 7, 6, 5 of string 2), pick fret 8, then release the pinky, ring finger and middle finger in turn while pulling slightly.',
      'The pattern moves down one fret each time (8-5, 7-4, 6-3, 5-2): keep the same gesture throughout.',
      'Alternate ↓ ↑ to pick the first note of each cascade.',
    ],
    tips: [
      'Each finger must be in place before you pick: otherwise one of the notes in the cascade will be silent.',
      'A weak pull-off makes the cascade inaudible: exaggerate the little pulling gesture at first.',
    ],
  },
  'legato-chromatic-1234-four-strings': {
    title: 'Snake-style legato chromatic across four strings',
    goal: 'Climb and descend four frets while changing string with each group, without losing evenness.',
    how: [
      'String 4: pick fret 5, then h h h up to 8. String 3: pick fret 8, then p p p down to 5. String 2: up again. String 1: down again.',
      'One attack per string, alternating ↓ ↑ ↓ ↑: the pick direction simply follows the direction of the string climb.',
      'Watch the move from one string to the next: the finger that has just played mutes the previous string by flattening slightly.',
    ],
    tips: [
      'Practise two strings first (previous exercise) before chaining four.',
      'Slow down at the string changes: that’s where the rhythm falls apart.',
    ],
  },
  'legato-g-major-three-notes-per-string': {
    title: 'G major, 3 notes per string, full legato',
    goal: 'Run through a major scale across six strings with a single attack per string, up and down.',
    how: [
      'G major scale (frets 3 to 8). Strings 6 and 5: frets 3-5-7 (fingers 1-3-4). Strings 4 and 3: 4-5-7 (1-2-4). Strings 2 and 1: 5-7-8 (1-3-4).',
      'Going up: one attack per string, then h h. Going down: pick the high note, then p p. Alternate ↓ ↑ for the attacks.',
      'The two notes of each group of three must sound as loud as the picked one. Take the time to listen to them.',
    ],
    tips: [
      'The stretches change from one string to the next (1-2-4 or 1-3-4): learn them before playing fast.',
      'If the volume drops on the way down, you are pulling too gently: put more into the pull-off.',
    ],
  },

  'slides-semitone': {
    title: 'Semitone slide (one fret)',
    goal: 'Feel the smallest slide: one fret, without letting go of the string.',
    how: [
      'Pick fret 7 of string 2 with your index; without lifting the finger, slide it up to fret 8 (/), then pick again and slide back down (\\).',
      'Keep the pressure: enough for the string to ring, not so much that the finger can’t glide freely.',
      'Listen to the destination pitch: fret 8 must sound in tune (compare with a picked note).',
    ],
    tips: [
      'If the note dies during the slide, you are easing off the pressure: keep it up.',
      'Keep your thumb relaxed behind the neck so the hand can move smoothly.',
    ],
  },
  'slides-whole-tone': {
    title: 'Whole-tone slide (two frets)',
    goal: 'Aim accurately at a note two frets away.',
    how: [
      'Pick fret 5 of string 2, slide up to fret 7 (/), pick fret 7 again, then slide back (\\) down to fret 5.',
      'The finger stays the same from start to finish: the index (or ring finger) slides without lifting.',
      'The gesture comes from the forearm, not the wrist: the hand stays in line with the arm.',
    ],
    tips: [
      'Count the fretwires with your fingertip to gauge the distance, without looking.',
      'A slide that is too short gives a wrong note: if you hesitate, play the destination note on its own first so you have it in your head.',
    ],
  },
  'slides-two-tones': {
    title: 'Two-tone slide (four frets)',
    goal: 'Extend the gesture: cross four frets in a single movement.',
    how: [
      'Pick fret 5 of string 2, slide up to fret 9 (/), pick again and slide back down to fret 5 (\\).',
      'Speed the movement up slightly in the middle of the slide, then slow down at the arrival to aim accurately.',
      'Keep the pressure constant: you should hear the note rising continuously.',
    ],
    tips: [
      'Don’t look at your hand: find the destination fret by feel and by ear.',
      'If you stop too early or too late, play the target note first to hear it.',
    ],
  },
  'slides-long-3-12': {
    title: 'Long slide from fret 3 to fret 12',
    goal: 'Cover a whole octave in a single gesture, and land exactly on the target fret.',
    how: [
      'Pick fret 3 of string 1 with your index, slide up to fret 12 over two beats (the slide lasts two beats), then pick again and slide back down to fret 3.',
      'Keep your thumb free and your arm supple: the whole arm accompanies the movement, not just the fingers.',
      'Use the dot markers on the neck (fret 12 = double dot) to find your bearings.',
    ],
    tips: [
      'The highest string slides very easily: don’t squeeze it too hard, or it will squeak.',
      'Slow down just before arriving: the last third of the slide must be controlled.',
    ],
  },
  'slides-pentatonic-scale-degrees': {
    title: 'Slides within the scale: A minor pentatonic, string 3',
    goal: 'Slide from one note of the scale to the next, aiming accurately.',
    how: [
      'String 3, A minor pentatonic: the notes played are on frets 5 (C), 7 (D), 9 (E) and 12 (G). Pick fret 5, then chain three slides (7, 9, 12).',
      'On the second beat of the next bar, pick fret 12 again, then come back down with slides (9, 7, 5).',
      'Each slide is a note of the scale: on arrival, you should hear a clear scale degree, not an “almost”.',
    ],
    tips: [
      'The distances change (2, 2, then 3 frets): adapt the gesture to each.',
      'If the chain dies away, pick the note again as written: that’s normal, the string fades.',
    ],
  },
  'slides-position-shift-3-frets': {
    title: 'Changing position by sliding (3-fret shift)',
    goal: 'Use the slide to move from one pentatonic box to the next without a break.',
    how: [
      'Bar 1, 5th position: play C D (string 3, frets 5 and 7), then E (string 2, fret 5) and slide your index up to fret 8 (G).',
      'Bar 2, 8th position: play C D (string 1, frets 8 and 10), pick G again (string 2, fret 8) and slide your index down to fret 5 to come back.',
      'The hand follows the slide: on arrival, it is already in the new position, fingers ready. Alternate ↓ ↑.',
    ],
    tips: [
      'Decide which finger slides before you play: always the index here, to keep the same gesture.',
      'The three-fret slide mustn’t leave your thumb behind: move everything as one block.',
    ],
  },
  'slides-slide-in-slide-out': {
    title: 'Slide-in and slide-out',
    goal: 'Arrive on a note by sliding from below, and leave it by sliding downwards.',
    how: [
      'Slide-in: the note in brackets is barely played; you start two or three frets lower and slide (/) up to the destination note, which then rings normally.',
      'Slide-out: after picking the note again, let it slide downwards (\\) without aiming at a specific fret; the note dies away as it falls.',
      'Bar 1 on string 3 (index on fret 3 or ring finger on 7), bar 2 on string 2: use the same finger for every slide.',
    ],
    tips: [
      'The slide-in must be short and quick: we want a “ligature”, not a long glissando.',
      'The slide-out is free: no need to stop on a particular fret.',
    ],
  },
  'slides-double-stop-fourths': {
    title: 'Double slide on two strings (parallel fourths)',
    goal: 'Slide two strings together with a single finger (barre), without one lagging behind the other.',
    how: [
      'Lay your index flat (a small barre) across strings 2 and 1 at fret 5, pick both strings together (↓), then slide the whole barre up to frets 7, 9 and 12.',
      'Bar 2: pick again at fret 12 (↑) and come back down with slides (9, 7, 5).',
      'The barre must stay flat during the slide: both strings rise at the same rate and over the same distance.',
    ],
    tips: [
      'If a string is muted, your barre isn’t flat enough: press with more of the finger’s length.',
      'Keep the pressure constant so the two strings don’t squeak.',
    ],
  },
  'slides-scale-on-one-string': {
    title: 'G major scale by sliding on string 6',
    goal: 'Run through a whole scale on a single string, only by sliding from one note to the next.',
    how: [
      'String 6, G major: frets 3, 5, 7, 8, 10, 12, 14, 15 (G A B C D E F♯ G). Pick fret 3 then slide from note to note up to fret 15.',
      'At the top, pick fret 15 again (↑) and slide back down: 14, 12, 10, 8, 7, 5, 3.',
      'The distances vary: 2, 2, 1, 2, 2, 2, 1 frets. Don’t mix them up, and listen to each destination note.',
    ],
    tips: [
      'The string dies quickly on the way up: keep firm pressure and a fixed finger throughout.',
      'Practise in halves first: 3 to 8, then 10 to 15.',
    ],
  },

  'bends-half-step': {
    title: 'Half-step bend (one fret)',
    goal: 'Push the string to reach exactly the pitch of the next fret.',
    how: [
      'String 2, fret 8, ring finger (supported by the index and middle on frets 6 and 7). Pick the note, then push the string up to the pitch of fret 9 (half-step bend).',
      'Hold the bend for a moment, then release (r) slowly back to the starting note.',
      'Check by ear: play fret 9 normally, then try to reach the same pitch by bending.',
    ],
    tips: [
      'The bend comes from rotating the forearm (like turning a door handle), not from finger strength alone.',
      'Bend too short or too long: play the target note before bending and compare.',
    ],
  },
  'bends-whole-step': {
    title: 'Whole-step bend (two frets), with a reference note',
    goal: 'Bend a perfect whole step (up to fret 10) with the ring finger supported by the others.',
    how: [
      'First pick the target note (string 2, fret 10, A) so you have it in your head. Then pick fret 8 (ring finger, supported by index and middle on 6 and 7).',
      'Bend fret 8 so that it reaches exactly the pitch of fret 10, then release slowly.',
      'Your thumb can come over the top of the neck for support. Repeat without rushing.',
    ],
    tips: [
      'An under-bent (too low) note sounds out of tune; try to hold it until the two notes are identical.',
      'Keep your hand supple: a tense bend is tiring and sounds poor.',
    ],
  },
  'bends-vibrato-controlled': {
    title: 'Controlled vibrato (index and pinky)',
    goal: 'Make a held note oscillate evenly, with a controlled width.',
    how: [
      'String 2: fret 5 (index) then fret 8 (pinky). Hold each note for two beats and make the string vibrate with small, regular wrist movements (like turning a key).',
      'Width: small (a quarter tone) for fret 5, a little wider for fret 8. Each oscillation must match the previous one.',
      'Practise to a steady pulse: one oscillation per eighth note, for example.',
    ],
    tips: [
      'Vibrato too wide: it sounds like trembling, not singing. Less is more.',
      'Vibrato starts from the wrist or forearm, not from the finger alone.',
    ],
  },
  'bends-bend-release-bend': {
    title: 'Bend, release, bend (string 2, whole step)',
    goal: 'Keep the note alive and in tune through several chained bends without picking again.',
    how: [
      'Pick fret 8 (string 2) just once, then chain whole-step bends (up to the pitch of fret 10) and releases (back to 8), three times, without ever picking again.',
      'Each bend reaches the same pitch: listen to it as if it were a played note.',
      'At the end, pick fret 8 again (↑) to restart cleanly.',
    ],
    tips: [
      'Don’t release the pressure completely during the bends: the string would die.',
      'Keep the string in contact with the supporting fingers (index and middle) to control it.',
    ],
  },
  'bends-pentatonic-blues-phrase': {
    title: 'Blues phrase in A minor pentatonic with a bend',
    goal: 'Fit a bend into a real phrase: bend up, release, then walk down the scale.',
    how: [
      'Bar 1: string 2, fret 8 (G) bent a whole step up to A (fret 10), then released; finish on D (string 3, fret 7).',
      'Bar 2: come back down the box: C (string 3, fret 5), A (string 4, 7), G (string 4, 5), E (string 5, 7).',
      'Alternate ↓ ↑ for the attacks. For the bend, hold it for a full beat before releasing.',
    ],
    tips: [
      'The bend should be the high point of the phrase: give it time and volume.',
      'Release slowly: an abrupt release breaks the phrasing.',
    ],
  },
  'bends-target-scale-degrees': {
    title: 'Bending to a note of the scale (A minor pentatonic)',
    goal: 'Aim at a specific scale degree: bend to land exactly on the note you hear.',
    how: [
      'For each bar: pick the target note (destination fret), pick the starting note, bend a whole step up to the target, then release.',
      'Four whole-step bends: string 3 (7 to 9, D to E), string 2 (8 to 10, G to A), string 1 (8 to 10, C to D) then string 1 (10 to 12, D to E).',
      'Close your eyes during the bend: you should reach the target note without correcting afterwards.',
    ],
    tips: [
      'Always use the ring finger to bend, supported by the index and middle.',
      'The higher the string, the easier the bend: start with strings 1 and 2 if needed.',
    ],
  },
  'bends-one-and-a-half-steps': {
    title: 'One-and-a-half-step bend (string 1, fret 12 to 15)',
    goal: 'Reach a minor third by bending: the “wide” bend of blues and rock.',
    how: [
      'String 1, fret 12 (E), ring finger supported by the index and middle on 10 and 11. Bend up to the pitch of fret 15 (G).',
      'Before bending, pick the target note (fret 15, moving your hand) to memorise it, then come back to fret 12.',
      'Hold the bend for two beats, release over two beats. The bend is easier on string 1, high on the neck.',
    ],
    tips: [
      'Don’t try this bend on thick strings: it is very physical.',
      'Push with the whole forearm, not just the finger, and rest your thumb against the neck.',
    ],
  },
  'bends-pre-bend-release': {
    title: 'Pre-bend then release',
    goal: 'Bend the string before picking it: the note already sounds high, then comes down.',
    how: [
      'Place your ring finger on fret 8 of string 2, bend silently up to the pitch of fret 10 without picking, then pick the note as bent.',
      'Release slowly towards the pitch of fret 8: to the ear, it’s a high note coming down.',
      'In the tab, what you hear is what is written: “10 then released to 8”. Your hand stays on fret 8 and bends before attacking.',
    ],
    tips: [
      'The pre-bend is harder than the bend: the pitch must be right from the attack. Check against the target note.',
      'Release at a steady rate, over the whole length of the note.',
    ],
  },
  'bends-unison': {
    title: 'Unison bend (string 2 up to the pitch of string 1)',
    goal: 'Bend one string up to the pitch of another: the unison should sound like a single note.',
    how: [
      'First pick string 1, fret 5 (A), then string 2, fret 10 (A): you hear the pitch to reach.',
      'Play string 2, fret 8 and string 1, fret 5 together: bend fret 8 a whole step up to the pitch of fret 10, so that both strings sound in unison.',
      'Hold for three beats: if the two strings beat (a “wah-wah”), adjust the bend until it settles. Release at the end.',
    ],
    tips: [
      'The beating between the two strings is your best guide: it disappears when the unison is in tune.',
      'A bend slightly too high or too low is heard straight away here: it is an excellent ear-training exercise.',
    ],
  },
  'bends-bend-then-vibrato': {
    title: 'Bend then vibrato (the “singing” of a solo)',
    goal: 'Chain a bend, a held vibrato on the bent note, then a vibrato on the starting note.',
    how: [
      'String 2, fret 8: pick, bend a whole step (up to the pitch of fret 10), then make the bent note vibrate by oscillating slightly around that pitch.',
      'Release slowly, then pick fret 8 again and vibrate it for two beats.',
      'The vibrato written “10~” is performed on the bent note: the finger oscillates without letting go of the bend.',
    ],
    tips: [
      'Vibrato after a bend takes strength: practise it without a bend first, then add the bend gradually.',
      'Keep the vibrato even: count the oscillations (one per eighth note) so you don’t rush.',
    ],
  },
};
