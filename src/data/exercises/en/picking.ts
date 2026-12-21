import type { ExerciseText } from '../types';

/** Textes anglais des exercices de médiator (coups alternés, économie, tremolo), indexés par identifiant. */
export const EN_PICKING_EXERCISES: Record<string, ExerciseText> = {
  'picking-open-string-eighths': {
    title: 'Open string, eighth notes ↓ ↑',
    goal: 'Build a steady back-and-forth in the picking hand on a single note, with nothing to think about on the left.',
    how: [
      'Play the open G string in eighth notes: ↓ ↑ ↓ ↑ without ever stopping, with a metronome.',
      'Keep your wrist relaxed: the movement comes from the wrist (a little from the forearm), not from the elbow or the fingers.',
      'The pick should barely clear the strings: a small movement is faster and steadier.',
      'Loop the pattern without pausing; only speed up if the downstrokes and upstrokes sound the same.',
    ],
    tips: [
      'A weaker upstroke is normal at first: listen to it and even out the volume.',
      'If you squeeze the pick, everything tenses up: hold it firmly but without crushing it.',
    ],
  },
  'picking-open-strings-crossing': {
    title: 'Open strings, crossing strings',
    goal: 'Change string without breaking the alternation: four eighth notes per string, from string 6 to string 1.',
    how: [
      'Play four eighth notes ↓ ↑ ↓ ↑ on each open string, from string 6 (low E) to string 1 (high E).',
      'There is an even number of notes per string: the first note on each new string always falls on a downstroke.',
      'Only move your forearm (or the height of your hand) from one string to the next; the wrist keeps going back and forth.',
      'Slow down if a neighbouring string rings by accident: aim accurately before trying to go fast.',
    ],
    tips: [
      'Don’t watch your picking hand: guide yourself by ear, every note should be clean.',
      'Don’t stop between two strings: the rhythm must stay constant.',
    ],
  },
  'picking-chromatic-1234-single-string': {
    title: 'Chromatic 1-2-3-4, one string',
    goal: 'Combine four fingers, four frets and strict ↓ ↑: the classic warm-up.',
    how: [
      'On the A string: index on fret 1, middle on fret 2, ring on fret 3, pinky on fret 4, one finger per fret.',
      'Play 1-2-3-4 in eighth notes, ↓ ↑ ↓ ↑; each group of four notes always starts on a downstroke (index on the beat).',
      'Keep your fingers close to the frets and lift them as little as possible; the index can stay down as long as it doesn’t get in the way.',
      'Loop without pausing, then raise the metronome by 4 BPM once everything is clean.',
    ],
    tips: [
      'The pinky often presses too softly: put it firmly on the tip, close to the fret.',
      'If the upstrokes are missed, slow down: it’s almost always the pick, not the fretting hand.',
    ],
  },
  'picking-chromatic-123432-two-strings': {
    title: 'Chromatic 1-2-3-4-3-2, back and forth',
    goal: 'Chain a chromatic climb and descent, then move from one string to another without losing the thread.',
    how: [
      'Play 1-2-3-4-3-2 in eighth notes on the A string (twice), then on the low E string (twice).',
      'Six notes per group is an even number: the group always restarts on a downstroke, whether or not you change string.',
      'When changing string, your hand moves towards the low E string during the last upstroke of the group, without ever stopping.',
      'Also play the pattern starting on the low E string to get used to both directions.',
    ],
    tips: [
      'No doubled note at the top: 4 is played only once, then you come back down.',
      'The wrist must never stop as you approach the new string.',
    ],
  },
  'picking-permutations-1324-1423': {
    title: 'Permutations 1-3-2-4 and 1-4-2-3',
    goal: 'Break the 1-2-3-4 habit: your fingers learn to move in a different order, in sixteenth notes.',
    how: [
      'On the D string, frets 1 to 4: play 1-3-2-4 twice, then 1-4-2-3 twice, in sixteenth notes ↓ ↑ ↓ ↑.',
      'Each group of four notes fits in one beat; the index (finger 1) always lands on a downstroke.',
      'Start slowly (50 BPM), exaggerate the articulation, then bring your fingers closer to the frets.',
      'When it feels easy, invent your own permutations (2-1-4-3, 4-2-3-1…) on the same principle.',
    ],
    tips: [
      'These permutations are harder for the left hand than the right: if the pick slips, check the fingering first.',
      'Don’t skip the “easy” groups: the cleanest ones are what build steadiness.',
    ],
  },
  'picking-spider-1234': {
    title: 'Spider walk 1-2-3-4, from string 6 to string 1',
    goal: 'The “spider”: 1-2-3-4 on each string, changing string on every beat, in sixteenth notes.',
    how: [
      'Frets 5-6-7-8: index on fret 5, middle on fret 6, ring on fret 7, pinky on fret 8 (fixed position).',
      'Play 1-2-3-4 on string 6, then on 5, 4, 3, 2 and 1, in sixteenth notes ↓ ↑ ↓ ↑; one string per beat.',
      'Four notes per string: you change string on a downstroke and keep strict alternation throughout.',
      'Place your fingers on the new string while the previous ones are leaving: the fretting hand anticipates.',
    ],
    tips: [
      'Don’t leave the fingers of the previous string resting on the next one: they mute it or cause stray notes.',
      'If a string is missed, don’t stop: note which one, then start again more slowly.',
    ],
  },
  'picking-pedal-outside-3-2': {
    title: 'String crossing with an open-string pedal (outside picking)',
    goal: 'Alternate between two neighbouring strings: ↓ on the lower string, ↑ on the higher one, going around the strings (outside).',
    how: [
      'On the G string: play 2-3-4-5-4-3 with fingers 1-2-3-4-3-2, returning each time to the open B string (the “pedal”).',
      'Strict alternation in eighth notes: ↓ on the G-string note, ↑ on the open B string.',
      'This is outside picking: the pick travels outside the two strings (above the G, below the B).',
      'Keep the gesture small: the shorter the travel, the faster the string crossing.',
    ],
    tips: [
      'If the upstroke catches the G string, your pick is too deep: pull it back.',
      'Listen to the pedal: it should sound even, with no accent.',
    ],
  },
  'picking-pentatonic-eighths': {
    title: 'A minor pentatonic, box 1, in eighth notes',
    goal: 'Apply strict alternation to a real scale, across six strings, ascending and descending.',
    how: [
      'A minor pentatonic box 1 (fret 5): index on fret 5, ring on 7, pinky on 8.',
      'Two notes per string, so ↓ ↑ on each string; climb from string 6 to string 1, then come back down without repeating the top note.',
      'The pattern has 22 notes; the last one lasts a beat and a half to finish the bar, then you start again on a downstroke.',
      'Play it very slowly while watching your picking hand at first, then with your eyes closed.',
    ],
    tips: [
      'On the way down, the upstrokes fall on the high notes of each string: don’t miss them.',
      'Don’t rush the reading: build the scale in two stages, by ear.',
    ],
  },
  'picking-triplets-shifting-beat': {
    title: 'Eighth-note triplets: the shifting ↓ ↑',
    goal: 'Keep the back-and-forth continuous when there are three notes per beat: the first stroke changes direction on every beat.',
    how: [
      'On the D string, fingers 1-2-3 on frets 2-3-4: three notes per beat, as eighth-note triplets.',
      'The hand never stops: ↓ ↑ ↓ on the first beat, ↑ ↓ ↑ on the second, and so on.',
      'Count “1-and-a, 2-and-a…”; the stroke direction shifts but the pulse stays constant.',
      'Play the bars several times in a row: the pattern is four beats long and repeats unchanged.',
    ],
    tips: [
      'Playing a triplet as ↓ ↓ ↓ teaches you nothing: the shift is exactly what we’re working on.',
      'Count out loud so you don’t slip back into an eighth-note rhythm.',
    ],
  },
  'picking-pedal-inside-4-3': {
    title: 'Inside picking: the gesture between two strings',
    goal: 'Work on the other way of crossing strings: ↑ on the lower string, ↓ on the higher one (shifted).',
    how: [
      'On the D string: 2-3-4-5-4-3 with fingers 1-2-3-4-3-2, with the open G string between each note.',
      'Here the exercise starts on an upstroke: the pick stays “inside” the two strings (inside picking).',
      '↑ on the D string, ↓ on the G string, in sixteenth notes; compare with the outside picking of the previous exercise.',
      'Feel the difference: inside is often more natural when the lower string carries the important notes.',
    ],
    tips: [
      'The first stroke is an upstroke, against the usual habit; if you start on ↓, you fall back into outside picking.',
      'The pick must stay in the “corridor” between the two strings: don’t widen it.',
    ],
  },
  'picking-nonadjacent-strings-5-3': {
    title: 'Non-adjacent strings: skipping a string while alternating',
    goal: 'Alternate ↓ ↑ between two strings with another one in between, without letting the middle one ring.',
    how: [
      'On the A string: 2-3-4-5-4-3 with fingers 1-2-3-4-3-2, with the open G string between each note: the D string is skipped.',
      '↓ on the A string, ↑ on the G string, in sixteenth notes: the hand stays in outside position, above and below the pair.',
      'Keep your picking hand stable (light support from the palm or pinky) to aim accurately.',
      'If the middle string rings, slow down and make a smaller gesture.',
    ],
    tips: [
      'Mute the skipped string with a fretting finger laid flat if needed: it should never ring.',
      'Don’t bend the elbow: the wrist covers the distance.',
    ],
  },
  'picking-pentatonic-lick-sixteenths': {
    title: 'A minor pentatonic pattern, sixteenth notes',
    goal: 'Apply strict alternation to a short musical pattern that changes string in both directions.',
    how: [
      'A minor pentatonic box 1: index on fret 5, ring on fret 7, pinky on fret 8.',
      'Original pattern of sixteen sixteenth notes, strict ↓ ↑, two notes per string climbing from string 3 to string 1, then returns to strings 2 and 3.',
      'Play it slowly, singing it in your head; only speed it up when it sounds like a phrase.',
      'Loop it several times in a row: the last note (D) leads naturally to the first (C).',
    ],
    tips: [
      'The 2→3 and 3→2 crossings are where the upstrokes get lost: spot them and practise them on their own.',
      'Once you have it under control, also play the pattern on E minor box 1 (fret 12).',
    ],
  },

  'economy-g-major-two-strings-up': {
    title: 'Economy going up: D → C across two strings',
    goal: 'Change string in the direction of the gesture: when moving up a string, two downstrokes in a row.',
    how: [
      'G major on the D and G strings: D E F♯ | G A B C, fingers 1 and 3 (frets 2 and 4), 4 on fret 5.',
      'Rule: if the hand is travelling down (↓) when you move to the higher string, you play another ↓; here F♯ (↓) then G (↓).',
      'Three notes on the D string (an odd number): economy saves you one stroke at the string change.',
      'The last note lasts one beat; you restart from D on a ↓, as at the beginning.',
    ],
    tips: [
      'Don’t lift the pick between the two downstrokes: the gesture carries on towards the next string.',
      'Compare with the same scale in strict alternation: you can hear the difference in smoothness.',
    ],
  },
  'economy-g-major-two-strings-down': {
    title: 'Economy going down: C → D across two strings',
    goal: 'The same principle on the way down: when moving to the lower string, two upstrokes in a row.',
    how: [
      'Play C B A G | F♯ E D going down: G string, then D string.',
      'At the string change (G then F♯), the gesture is ↑: you play another ↑ to head to the lower string.',
      'To make it work, the scale starts with a ↓ on C, then ↑ on B, ↓ on A, ↑ on G.',
      'D lasts one beat; the pattern then restarts from C.',
    ],
    tips: [
      'Here economy only helps on the way down: on the way up, go back to normal alternation.',
      'If you lose the direction, sing “down-up-down-up-up-down-up”.',
    ],
  },
  'economy-even-notes-per-string': {
    title: 'Two notes per string: economy meets alternation',
    goal: 'Understand that with an even number of notes per string, economy and strict alternation give the same strokes.',
    how: [
      'A scale across four strings (E, A, D, G), two notes per string: E F♯ | A B | D E | G A.',
      'Each string starts on a ↓: going up a string, you naturally follow the economy rule without thinking about it.',
      'Compare with the “D → C” exercise: there, three notes per string change the gesture at the string crossing.',
      'Remember the rule: even number of notes per string = alternation; odd number = economy is useful.',
    ],
    tips: [
      'Don’t look for the difference by ear: it isn’t there, the logic is what matters.',
      'This even number is also why pentatonic scales play so well with alternation.',
    ],
  },
  'economy-scale-up-down-mix': {
    title: 'Mix: economy going up, alternation going down',
    goal: 'Mix the two techniques in a single phrase, as you do in practice.',
    how: [
      'Play D E F♯ | G A B C then come back down B A G F♯, across two strings.',
      'Going up: economy (↓ ↓ at the string change). Going down: strict alternation, even at the string change.',
      'The pattern has eleven notes; the last one lasts a beat (instead of an eighth note) to complete two bars of 3 beats.',
      'Play it while listening for the “dip” at the string change going up: economy should sound as even as alternation.',
    ],
    tips: [
      'There is no right or wrong method: what matters is that both sound the same.',
      'Train yourself to recognise which of the two you are using.',
    ],
  },
  'economy-three-notes-three-strings': {
    title: 'Three notes per string across three strings',
    goal: 'Chain two economy string changes in one climb (A B C | D E F | G A B C).',
    how: [
      'A, D and G strings: three notes, three notes, then four notes. Fingers 1 and 2 on frets 2 and 3 of the A and D strings, fingers 1-3-4 on frets 2-4-5 of the G string.',
      'Rule: each time you go up a string on a ↓, you play another ↓ on the new string.',
      'The phrase has ten notes; the last one lasts a beat and a half, and the loop restarts on a ↓.',
      'When it flows, play it in sixteenth notes.',
    ],
    tips: [
      'If you get tangled up, go back to the two-string version first: the mechanics are the same.',
      'Sing the ↓ ↑ out loud before playing them.',
    ],
  },
  'economy-g-arpeggio-two-strings-up': {
    title: 'G arpeggio on two strings (economy going up)',
    goal: 'Economy on a triad arpeggio: B, D, G on the B and high E strings.',
    how: [
      'Notes: B (string 2, open), D (string 2, fret 3), G (string 1, fret 3). Fingers 2 and 3 on fret 3.',
      'Each time you go up to the high E string, the gesture is already travelling down: play another ↓.',
      'On the way back to the B string, alternate normally (we’re not looking for economy here).',
      'Eight notes, with two economy moves (D → G going up); the loop restarts on a ↓.',
    ],
    tips: [
      'Leave your fingers on their strings whenever possible: the arpeggio then sounds like a chord.',
      'An arpeggio is the ideal place to feel economy: each note is a separate event.',
    ],
  },
  'economy-g-arpeggio-two-strings-down': {
    title: 'G arpeggio on two strings (economy going down)',
    goal: 'The same arpeggio, but with economy on the way back to the lower string.',
    how: [
      'Same notes as the previous exercise: B, D (string 2), G (string 1).',
      'On the way back to the B string (the lower one), the gesture is already travelling up: play another ↑.',
      'When going up to the high E string, alternate normally.',
      'Compare the two versions: which one feels more comfortable to you? Aim to master both.',
    ],
    tips: [
      'A catch-up ↑ is often weaker: accent it a little at first.',
      'Stay relaxed: economy is there to gain speed, not to tense you up.',
    ],
  },
  'economy-a-minor-triad-three-strings': {
    title: 'A minor triad on three strings',
    goal: 'Apply economy in both directions on a three-string triad arpeggio (A, C, E).',
    how: [
      'A (string 3, fret 2, finger 2), C (string 2, fret 1, finger 1), E (string 1, open).',
      'Order: C, A, C, E, A, E, C, A. String changes follow the direction of the gesture: ↓ towards the treble, ↑ towards the bass.',
      'Spot the two economy moves: C → E (↓ ↓, towards the treble) and, at the end, C → A (↑ ↑, towards the bass); all the other crossings alternate.',
      'Eight notes, one bar; the loop restarts on a ↓.',
    ],
    tips: [
      'Keep your fingers down as long as they don’t get in the way: a triad sounds better when the notes overlap.',
      'Aim for cleanliness first; speed will come from the string crossings.',
    ],
  },
  'economy-g-major-three-per-string-sixteenths': {
    title: 'G major, three notes per string, sixteenth notes',
    goal: 'Play a three-notes-per-string scale fast, with economy keeping the hand fluid at the string crossings.',
    how: [
      'G A B | C D E | F♯ G: string 6 (frets 3-5-7), string 5 (3-5-7), string 4 (4-5), fingers 1-3-4, 1-3-4, 1-2.',
      'Eight sixteenth notes: ↓ ↑ ↓ | ↓ ↑ ↓ | ↓ ↑; economy replays a ↓ at each string crossing. The scale is played twice in a row (one bar).',
      'Between strings 5 and 4, the index moves from fret 3 to fret 4: the hand shifts by one fret.',
      'Work first in eighth notes at 60 BPM, then move on to sixteenth notes.',
    ],
    tips: [
      'Don’t play faster than your fretting hand can handle: a sloppy fast scale is useless.',
      'Practise starting from any note in the pattern.',
    ],
  },

  'tremolo-triplets-open-string': {
    title: 'Triplet tremolo on an open string',
    goal: 'Repeat the same note in eighth-note triplets, with a light, steady wrist.',
    how: [
      'Open B string: twelve eighth-note triplets (three per beat), ↓ ↑ ↓ ↑ without interruption.',
      'The movement is tiny and comes from the wrist: the pick just brushes the string.',
      'Hold the pick loosely; if your hand tenses up, slow down or shake it out between repetitions.',
      'Listen for evenness: every note has the same length and the same volume.',
    ],
    tips: [
      'Don’t move the whole forearm: the wrist (and a little of the thumb) does the work.',
      'Take breaks: tremolo tires you out quickly when you force it.',
    ],
  },
  'tremolo-sixteenths-two-notes': {
    title: 'Sixteenth-note tremolo on two notes',
    goal: 'Sixteenth-note tremolo on one note, then change note without interrupting the movement.',
    how: [
      'On the G string: eight sixteenth notes on fret 2 (finger 1), then eight on fret 3 (finger 2).',
      'The picking hand doesn’t stop while the left hand moves from one finger to the other.',
      'Strict ↓ ↑ alternation; each note takes two beats.',
      'Aim for a sustained sound, like a held note; tremolo is a texture, not a series of strokes.',
    ],
    tips: [
      'Don’t slow down at the note change: the fretting finger must be ready beforehand.',
      'The fretting fingers shouldn’t lift too high: stay close to the fret.',
    ],
  },
  'tremolo-speed-ramp': {
    title: 'Gradual acceleration: eighths, triplets, sixteenths, sextuplets',
    goal: 'Feel tremolo speed increasing in two-beat steps, without changing the movement.',
    how: [
      'Open B string: two beats of eighth notes, two of triplets, two of sixteenth notes, two of sextuplets.',
      'The wrist speeds up step after step; the movement gets a little smaller each time.',
      'The ↓ ↑ alternate without interruption across the 30 notes, and the loop restarts on a ↓.',
      'Find the step where you lose control: that’s where you need to work, not further on.',
    ],
    tips: [
      'If your arm trembles, slow down a notch: tremolo is all about relaxation.',
      'Ten clean repetitions are worth more than one long tense series.',
    ],
  },
  'tremolo-melody-ode': {
    title: 'Tremolo on a simple melody (Ode to Joy)',
    goal: 'Make a melody sing in tremolo: each one-beat note is repeated four times in sixteenth notes.',
    how: [
      'Melody: B B C D | D C B A (eight one-beat notes), on the B string, then the G string for the final A.',
      'Each note is played as four sixteenth notes ↓ ↑ ↓ ↑; the picking hand never stops between notes.',
      'The fretting hand changes note exactly on the first ↓ of each beat.',
      'Listen to the melody: it should sound connected, as if each note were sustained.',
    ],
    tips: [
      'The hardest part is synchronisation: work the fretting hand alone, then both hands slowly.',
      'Don’t accent the first stroke of each note: everything should stay even.',
    ],
  },
  'tremolo-arpeggio-a-minor': {
    title: 'Tremolo with string changes: A minor arpeggio',
    goal: 'Keep the picking hand moving continuously while changing string on every beat.',
    how: [
      'A minor chord: finger 1 on fret 1 of the B string, finger 2 on fret 2 of the D string, finger 3 on fret 2 of the G string.',
      'Each string gets four sixteenth notes: A (string 5), E (string 4), A (string 3), C (string 2), E (string 1), then back down C, A, E.',
      'The picking hand moves down one string per beat, without interrupting the ↓ ↑ back-and-forth.',
      'Unplayed strings stay silent; aim for the right string on each new ↓.',
    ],
    tips: [
      'Don’t look at the strings: the gesture must be automatic; look at the fretting hand if you need to.',
      'Stay supple: the picking hand stays very light, especially as you approach the thin strings.',
    ],
  },
  'tremolo-riff-e-g-a': {
    title: 'Tremolo on the low string: E, G, A, G',
    goal: '“Rock” tremolo on the low string, changing note every beat.',
    how: [
      'String 6: open E, G (fret 3, finger 1), A (fret 5, finger 3), G (fret 3, finger 1).',
      'Four sixteenth notes per note, ↓ ↑ ↓ ↑; the left hand jumps from one fret to the other on the first ↓ of each beat.',
      'Look for a dense, even sound: don’t leave “holes” between the notes.',
      'Then add a light palm mute for a drier sound, as in a riff.',
    ],
    tips: [
      'On the low string the pick must go deeper: adapt your attack without changing the movement.',
      'The jump from 3 to 5 is short: double-check finger 3 on fret 5.',
    ],
  },
  'tremolo-sextuplets-one-note': {
    title: 'Fast tremolo: sextuplets on one note',
    goal: 'Reach true tremolo: six notes per beat on one string, without tension.',
    how: [
      'Open high E string: twenty-four sextuplets (six notes per beat), four beats.',
      'Very relaxed wrist, tiny movement, pick almost parallel to the string.',
      'Start at 50 BPM (5 notes per second) and go up in steps of 3 BPM, never faster than you can stay relaxed.',
      'Alternate two minutes of work with one minute of rest: tremolo is practised in short sets.',
    ],
    tips: [
      'A tense tremolo isn’t tremolo: if you squeeze, you lose speed.',
      'Also try keeping your pinky resting on the guitar’s top to steady your hand.',
    ],
  },
  'tremolo-arpeggio-e-minor-sextuplets': {
    title: 'E minor arpeggio in sextuplets',
    goal: 'Very fast tremolo with a string change on every beat, on a four-string chord.',
    how: [
      'E minor chord: finger 2 on fret 2 of string 5, finger 3 on fret 2 of string 4, strings 6 and 3 open.',
      'Four notes, one per beat: E (string 6), B (string 5), E (string 4), G (string 3), each as six sixteenth notes.',
      'Move from one string to the next during the back-and-forth without ever interrupting it.',
      'Start with the one-note exercise, then add the string changes one at a time.',
    ],
    tips: [
      'The open strings help: nothing to do on the left, concentrate on the picking hand.',
      'Stay locked to the pulse: tremolo is a rhythm, not a blur.',
    ],
  },
};
