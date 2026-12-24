import type { ReactNode } from 'react';
import { Callout, ChordFigure, Figures, SymbolTable, GoTo } from './blocks';

/** Version anglaise des leçons « Lire les accords », par identifiant de leçon. */
export const CHORD_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  diagram: {
    title: 'The chord diagram',
    goal: 'Know what a diagram shows and read it from left to right.',
    body: (
      <>
        <p>
          A chord diagram is the <b>neck seen head-on</b>, held upright, as if you were standing it in front of you with the headstock at
          the top.
        </p>
        <ul>
          <li>
            The <b>6 vertical lines</b> are the strings: the <b>lowest</b> (E, the thickest) on the left, the <b>highest</b> (E) on the
            right.
          </li>
          <li>
            The <b>horizontal lines</b> are the frets, the first one at the top. The thick bar at the very top is the nut.
          </li>
          <li>
            A <b>dot</b> tells you where to put a finger: on which string, in which fret space.
          </li>
        </ul>
        <Figures>
          <ChordFigure id="G" caption="Six strings, three fingers" />
          <ChordFigure id="Em" caption="Only two fingers" />
        </Figures>
        <Callout title="Try it">
          <p>Click a string on the diagram to hear its note, or click “Listen” to hear the strummed chord.</p>
        </Callout>
      </>
    ),
  },
  symbols: {
    title: 'Open, muted, fretted',
    goal: 'Understand the three things you can find above the strings and in the frets.',
    body: (
      <>
        <p>
          For each string, the diagram answers one question: <i>what do I do with this string?</i>
        </p>
        <SymbolTable
          head={['Symbol', 'Where', 'What you do']}
          rows={[
            ['○', 'above the string', 'Open string: you strum it without fretting anything.'],
            ['✕', 'above the string', 'Unplayed string: you avoid it (or mute it with a finger lightly touching it).'],
            ['●', 'in a fret space', 'You press the string just behind the fret, with the finger shown.'],
          ]}
        />
        <Figures>
          <ChordFigure id="D" caption="✕ on the two low strings: you don’t play them" />
          <ChordFigure id="A" caption="✕ on the low string, ○ on the 5th and the 1st" />
          <ChordFigure id="Am" caption="An open string (○) at each end" />
        </Figures>
        <Callout title="Why avoid some strings?">
          <p>
            Because their note isn’t part of the chord: it would sound wrong. D major contains D, F♯, A; the open low E string would spoil
            the sound.
          </p>
        </Callout>
      </>
    ),
  },
  fingers: {
    title: 'The fingers',
    goal: 'Match each number to a finger of your left hand.',
    body: (
      <>
        <p>
          The numbers inside the dots tell you <b>which finger</b> to use. They are counted from the index finger:
        </p>
        <SymbolTable
          head={['Number', 'Finger', 'Note']}
          rows={[
            ['1', 'Index', 'The most used, also for barre chords.'],
            ['2', 'Middle', ''],
            ['3', 'Ring', ''],
            ['4', 'Pinky', 'Often lazy at first: it gets trained.'],
            ['p i m a', 'Right hand', 'Thumb, index, middle, ring: for arpeggios, not for diagrams.'],
          ]}
        />
        <Figures>
          <ChordFigure id="C" caption="3 on string 5, 2 on string 4, 1 on string 2" />
          <ChordFigure id="Em" caption="2 on string 5, 3 on string 4" />
        </Figures>
        <p>
          Your left thumb stays behind the neck, never opposite your fingers. Your fingers arrive <b>from above</b>, well curved, so they
          don’t touch the neighbouring strings.
        </p>
        <Callout>
          <p>
            The fingerings shown are conventions: if another one suits you better, keep it. What matters is that every note rings cleanly.
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  barre: {
    title: 'The barre chord',
    goal: 'Recognise a barre on a diagram and know what it asks of you.',
    body: (
      <>
        <p>
          When a curved line runs across the diagram, it’s a <b>barre</b>: one finger, often the index, presses{' '}
          <b>several strings at once</b> on the same fret. It works like a movable nut.
        </p>
        <Figures>
          <ChordFigure id="F" caption="The index finger bars all 6 strings at fret 1" />
          <ChordFigure id="Cm" caption="Partial barre: from string 5 to string 1, at fret 3" />
        </Figures>
        <ul>
          <li>The barre covers every string from the left end to the right end of the line; the other fingers go down afterwards.</li>
          <li>
            Press with the <b>side</b> of your index finger, near the bone, rather than flat: it’s easier and cleaner.
          </li>
          <li>Don’t panic if it buzzes at first: barre chords take weeks of practice.</li>
        </ul>
        <Callout title="The big advantage of the barre">
          <p>
            The shape moves along the neck without changing: that’s what lets you play <i>any</i> chord with just a few shapes (next
            lesson).
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  position: {
    title: 'Higher up the neck',
    goal: 'Understand the “fr” number next to the diagram.',
    body: (
      <>
        <p>
          The diagram only shows five frets. When a chord is played higher up, the diagram shifts and a number tells you which fret it
          starts from: <b>“8fr”</b> means the first fret drawn is fret 8.
        </p>
        <Figures>
          <ChordFigure id="C8" title="C major, fret 8" caption="Same shape as F major, moved up 7 frets" />
          <ChordFigure id="F" title="F major, fret 1" caption="The starting shape (nut visible)" />
        </Figures>
        <p>
          When the thick bar of the nut disappears, the diagram is no longer “open”: no string rings open, everything is fretted. That’s why
          barre chords can move: shift the shape up one fret and the root rises by a semitone.
        </p>
        <Callout title="Going further">
          <p>
            The <b>Chords</b> module shows every chord in all its positions, open and barre, for all 12 roots.
          </p>
        </Callout>
      </>
    ),
  },
  notes: {
    title: 'Which notes does a chord play?',
    goal: 'See that a chord is a stack of notes and work out which ones.',
    body: (
      <>
        <p>
          A chord is <b>several notes played together</b>. C major contains three different notes: C, E, G. Yet you strum five strings: some
          notes are doubled, at different pitches.
        </p>
        <Figures>
          <ChordFigure id="C" labels="notes" caption="C – E – G – C – E (the root is in vermilion)" />
          <ChordFigure id="G" labels="notes" caption="G – B – D – G – D – G" />
        </Figures>
        <p>
          The note that gives the chord its name is the <b>root</b> (in red on the diagrams). The others are stacked above it in thirds.
        </p>
        <Callout title="A useful rule">
          <p>
            Your root decides the name; your <b>lowest note</b> decides the bass. Usually they’re the same note — we’ll see the opposite
            case with inversions.
          </p>
        </Callout>
      </>
    ),
  },
  minor: {
    title: 'Major or minor: the third',
    goal: 'Hear and see the only note that changes between a major and a minor chord.',
    body: (
      <>
        <p>
          The two most common families of chords differ by just <b>one note</b>: the third, the second note of the chord. A major third (4
          semitones above the root) gives an <i>open, bright</i> sound; a minor third (3 semitones) gives a <i>darker</i> one.
        </p>
        <Figures>
          <ChordFigure id="A" labels="degrees" caption="The third (3) is on string 2, at fret 2" />
          <ChordFigure id="Am" labels="degrees" caption="It drops one fret: ♭3 at fret 1" />
        </Figures>
        <p>
          On the diagram, the numbers under the strings are <b>degrees</b>: <b>1</b> = root, <b>3</b> = third, <b>5</b> = fifth. The{' '}
          <b>♭</b> sign means “one semitone lower than in the major scale”. Compare the two diagrams: only one string changes.
        </p>
        <Callout title="By ear">
          <p>Listen to the two chords one after the other: same basic colour, different mood.</p>
        </Callout>
      </>
    ),
  },
  degrees: {
    title: 'Degrees and sevenths',
    goal: 'Read 1, 3, 5, ♭7, 7 and understand why we add a note.',
    body: (
      <>
        <p>
          <b>Degrees</b> count the notes from the root, following the letters of the scale: 1 (root), 2, 3, 4, 5, 6, 7. A basic chord uses
          degrees <b>1 – 3 – 5</b>; you can add others to colour it.
        </p>
        <Figures>
          <ChordFigure id="C" labels="degrees" caption="C major: 1 – 3 – 5" />
          <ChordFigure id="C7" labels="degrees" caption="C7: we add ♭7 (B♭), a tension that pulls towards F" />
          <ChordFigure id="Cmaj7" labels="degrees" caption="C maj7: we add 7 (B), a soft, slightly dreamy sound" />
        </Figures>
        <SymbolTable
          head={['Degree', 'Name', 'In C']}
          rows={[
            ['1', 'Root', 'C'],
            ['3', 'Major third', 'E'],
            ['5', 'Perfect fifth', 'G'],
            ['♭7', 'Minor seventh', 'B♭'],
            ['7', 'Major seventh', 'B'],
            ['9', 'Ninth (= 2 an octave higher)', 'D'],
          ]}
        />
        <p>
          In a four-note chord, the fifth can sometimes be missing (as in this C7): it’s the least important note, and we drop it when your
          fingers run out of room.
        </p>
      </>
    ),
  },
  inversions: {
    title: 'Inversions',
    goal: 'Read a chord “over” another bass note: C/E, C/G, G/B.',
    body: (
      <>
        <p>
          A chord can be played with a <b>note other than the root in the bass</b> (the lowest note). We say it’s <b>inverted</b>. The notes
          are the same; only the bottom note changes, and so does the character of the chord: it becomes lighter, or more fluid.
        </p>
        <Figures>
          <ChordFigure id="C" labels="degrees" caption="Root in the bass (root position)" />
          <ChordFigure id="CoverE" labels="degrees" caption="The third in the bass: 1st inversion" />
          <ChordFigure id="CoverG" labels="degrees" caption="The fifth in the bass: 2nd inversion" />
        </Figures>
        <p>
          The name is written <b>chord / bass</b>: “C/E” reads “C over E” — a C major chord with E in the bass. These are called{' '}
          <i>slash chords</i>. Under the diagram, the bass degree is underlined in red.
        </p>
        <Callout title="What is it for?">
          <p>
            To make the bass walk <b>stepwise</b>: C – C/B – A minor, or G – G/B – C. The bass line holds together by itself and the changes
            flow. Listen to G/B between G and C.
          </p>
        </Callout>
        <Figures>
          <ChordFigure id="GoverB" labels="degrees" caption="G/B: the third in the bass" />
          <ChordFigure id="DoverFs" labels="degrees" caption="D/F♯: thumb over the neck, or a barred index finger" />
        </Figures>
      </>
    ),
  },
  names: {
    title: 'Reading a chord name',
    goal: 'Decode Am7, Cmaj7, Dsus4, G/B… on a chord chart.',
    body: (
      <>
        <p>
          A chord name is always read in the same order: <b>root</b> first, then <b>colour</b> (the suffix), then possibly <b>/bass</b>.
        </p>
        <SymbolTable
          head={['Suffix', 'Reads as', 'Notes (on C)']}
          rows={[
            ['C', 'C major', 'C E G'],
            ['Cm', 'C minor', 'C E♭ G'],
            ['C7', 'C seven (dominant)', 'C E G B♭'],
            ['Cmaj7', 'C major seven', 'C E G B'],
            ['Cm7', 'C minor seven', 'C E♭ G B♭'],
            ['Csus2 / Csus4', 'C suspended', 'C D G / C F G (the third is replaced)'],
            ['Cadd9', 'C add nine', 'C E G D'],
            ['C5', 'C power chord', 'C G (neither major nor minor)'],
            ['C6', 'C six', 'C E G A'],
            ['C°', 'C diminished', 'C E♭ G♭'],
            ['Cm7♭5', 'C half-diminished', 'C E♭ G♭ B♭'],
            ['C/E', 'C over E', 'C E G, E in the bass'],
          ]}
        />
        <Callout title="Notes as letters or as Do-Re-Mi">
          <p>
            On many chord charts, notes are written as letters: <b>C D E F G A B</b> = Do Ré Mi Fa Sol La Si. You can switch between the two
            in the <b>Settings</b> menu, top right.
          </p>
        </Callout>
        <p>
          You can now read a diagram, understand what it plays, and decode the names. Next: practise in <b>Chords</b> and <b>Technique</b>.
        </p>
        <GoTo to={['chords', 'ear-chords', 'theory-chords']} />
      </>
    ),
  },
};
