import type { ReactNode } from 'react';
import { SELECTOR_START, TRIAD_AM, TRIAD_C, intervalPosition, intervalSteps, triadSteps } from '@/data/courseIntervals';
import { CharacterTable, IntervalSelector, ListenRow, NamingTable, ReferenceTable, ShapeExamples } from './IntervalParts';
import { Callout, SymbolTable, TabPlayer, GoTo } from './blocks';

/** Version anglaise des leçons « Les intervalles », par identifiant de leçon. */
export const INTERVAL_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  what: {
    title: 'What is an interval?',
    goal: 'Know what an interval is and tell “one after the other” from “together”.',
    body: (
      <>
        <p>
          An <b>interval</b> is <b>the distance between two notes</b>. Just as you measure a distance in metres, you measure it in{' '}
          <b>semitones</b> (next lesson). All music is made of intervals: a melody strings them together, a chord stacks them.
        </p>
        <p>There are two ways to hear them:</p>
        <ul>
          <li>
            <b>Melodic</b>: the two notes are played <b>one after the other</b>, like the first notes of a tune.
          </li>
          <li>
            <b>Harmonic</b>: the two notes ring <b>at the same time</b>, like two strings strummed together.
          </li>
        </ul>
        <TabPlayer
          steps={intervalSteps(intervalPosition(SELECTOR_START, 7)!, 'melodic').concat(
            intervalSteps(intervalPosition(SELECTOR_START, 7)!, 'harmonic'),
          )}
          bpm={70}
          bars={[2]}
          ariaLabel="Tablature: the open low D string then A, fret 7 of the same string, first one after the other then together"
          caption="The same interval, melodic (two columns) then harmonic (one column with two notes)."
        />
        <Callout title="Why care?">
          <p>
            Recognising and naming intervals means understanding <b>why</b> a chord sounds sad or happy, how a scale is built, and being
            able to pick out a tune by ear. And it’s less complicated than it looks.
          </p>
        </Callout>
      </>
    ),
  },
  semitones: {
    title: 'Semitones and tones, on the neck',
    goal: 'Measure a distance in semitones using the frets, and know E–F and B–C.',
    body: (
      <>
        <p>
          The <b>semitone</b> is the smallest distance in Western music. On a guitar it’s very concrete: <b>one fret = one semitone</b>. Two
          frets = one <b>tone</b> (two semitones).
        </p>
        <TabPlayer
          steps={[0, 1, 2, 3, 4].map((f) => ({ notes: [{ string: 4, fret: f }], beats: 1 }))}
          bpm={80}
          ariaLabel="Tablature: the D string, from fret 0 to fret 4, one semitone at each step"
          caption="On the D string: each fret goes up by a semitone."
        />
        <p>
          On a piano keyboard, some notes are neighbours with no black key between them. These are the only two places where two{' '}
          <b>natural</b> notes (no sharp or flat) are just <b>one semitone</b> apart:
        </p>
        <ul>
          <li>
            <b>E → F</b>
          </li>
          <li>
            <b>B → C</b>
          </li>
        </ul>
        <p>Everywhere else, it takes a whole tone to go from one natural note to the next:</p>
        <SymbolTable
          head={['Notes', 'Distance', 'On the neck']}
          rows={[
            ['C → D', 'tone (2 semitones)', '2 frets'],
            ['D → E', 'tone', '2 frets'],
            ['E → F', 'semitone', '1 fret'],
            ['F → G', 'tone', '2 frets'],
            ['G → A', 'tone', '2 frets'],
            ['A → B', 'tone', '2 frets'],
            ['B → C', 'semitone', '1 fret'],
          ]}
        />
        <TabPlayer
          steps={[
            { notes: [{ string: 1, fret: 0 }] },
            { notes: [{ string: 1, fret: 1 }] },
            { notes: [{ string: 2, fret: 0 }] },
            { notes: [{ string: 2, fret: 1 }] },
          ]}
          bpm={70}
          bars={[2]}
          footer={['E', 'F', 'B', 'C']}
          ariaLabel="Tablature: open E then F, fret 1 of string 1; open B then C, fret 1 of string 2"
          caption="E → F on string 1, B → C on string 2: each time just one fret."
        />
        <Callout title="Tip">
          <p>
            A sharp or flat note slips in between two notes a tone apart: C♯ (or D♭) sits between C and D. Between E and F (like between B
            and C) there is no note in between on the neck: a single fret separates them.
          </p>
        </Callout>
      </>
    ),
  },
  name: {
    title: 'The name: counting degrees',
    goal: 'Find the number of an interval (second, third, fourth…) by counting letters.',
    body: (
      <>
        <p>
          An interval’s <b>name</b> comes from <b>the number of notes (letters) you pass through</b>, counting the starting note as 1. From
          C to E: C (1), D (2), E (3) → it’s a <b>third</b>.
        </p>
        <SymbolTable
          head={['Degree', 'Name', 'Example from C']}
          rows={[
            ['1', 'Unison', 'C → C'],
            ['2', 'Second', 'C → D'],
            ['3', 'Third', 'C → E'],
            ['4', 'Fourth', 'C → F'],
            ['5', 'Fifth', 'C → G'],
            ['6', 'Sixth', 'C → A'],
            ['7', 'Seventh', 'C → B'],
            ['8', 'Octave', 'C → C (higher)'],
          ]}
        />
        <p>
          Careful: you count <b>letters</b>, not semitones or frets. C → E and C → E♭ are <b>both thirds</b> (C, D, E), even though they
          aren’t the same distance. The next lesson tells them apart.
        </p>
        <NamingTable />
        <Callout title="Tip">
          <p>To count, recite the musical alphabet: A B C D E F G. “C → G”? C-1, D-2, E-3, F-4, G-5: a fifth.</p>
        </Callout>
      </>
    ),
  },
  quality: {
    title: 'The quality: perfect, major, minor…',
    goal: 'Complete the name with the quality (from 0 to 12 semitones) and hear it.',
    body: (
      <>
        <p>
          The number isn’t enough: a third can be wider or narrower. The <b>quality</b> gives the exact number of semitones.
        </p>
        <SymbolTable
          head={['Quality', 'Abbreviation', 'Rule']}
          rows={[
            ['Perfect', 'P', 'Only for the unison, fourth, fifth and octave. These are the most stable “reference” intervals.'],
            ['Major', 'M', 'For seconds, thirds, sixths and sevenths: the “wide” version (the one in the major scale).'],
            ['Minor', 'm', 'One semitone smaller than major.'],
            ['Augmented', 'A', 'One semitone larger than a perfect or major interval.'],
            ['Diminished', 'd', 'One semitone smaller than a perfect or minor interval.'],
          ]}
        />
        <p>
          Try it yourself: the starting note is the <b>open low D string</b>. Pick a number of semitones, look at the matching fret on the
          same string, then listen to the interval first <b>melodically</b>, then <b>harmonically</b>.
        </p>
        <IntervalSelector />
        <Callout title="Remember">
          <p>
            6 semitones is exactly half an octave: it’s called the <b>tritone</b>. Depending on context, it’s written as an augmented fourth
            or a diminished fifth (same sound, two names). The selector shows it as an augmented fourth.
          </p>
        </Callout>
      </>
    ),
  },
  fretboard: {
    title: 'Intervals on the neck',
    goal: 'Find an interval by its shape, without counting semitones.',
    body: (
      <>
        <p>
          Like chord shapes, intervals have <b>shapes</b> on the neck that you learn to recognise at a glance.
        </p>
        <ul>
          <li>
            <b>On the same string</b>: you count frets (1 fret = 1 semitone).
          </li>
          <li>
            <b>Neighbouring strings</b>: the open strings are <b>5 semitones</b> apart (a perfect fourth), except <b>G → B</b>, which is
            only <b>4</b> (a major third). So two neighbouring strings at the same fret form a perfect fourth; between G and B, a major
            third.
          </li>
          <li>
            <b>Fifth</b>: neighbouring string, <b>two frets higher</b> (7 = 5 + 2), or on the same string 7 frets further (without crossing
            the G–B pair, see below).
          </li>
          <li>
            <b>Octave</b>: two strings over, <b>two frets higher</b> (e.g. open low E → the E on the D string, fret 2); again, if you cross
            G–B, add one fret.
          </li>
        </ul>
        <ShapeExamples />
        <Callout title="The G → B exception">
          <p>
            Standard tuning (E A D G B E) is in fourths… except between the G string and the B string. That one-fret difference “shifts”
            every shape as soon as it crosses those two strings: the same shape changes by a semitone when you move it across there.
          </p>
        </Callout>
        <GoTo to="fretboard" />
      </>
    ),
  },
  chords: {
    title: 'Intervals and chords',
    goal: 'Understand a chord as a stack of thirds, and why it is major or minor.',
    body: (
      <>
        <p>
          A basic chord (a <b>triad</b>) stacks <b>two thirds</b>: root, third, fifth. What separates major from minor is the <b>order</b>{' '}
          of those two thirds.
        </p>
        <SymbolTable
          head={['Chord', 'Stack', 'Total distance']}
          rows={[
            ['Major (e.g. C–E–G)', 'major third (4) + minor third (3)', 'perfect fifth (7)'],
            ['Minor (e.g. A–C–E)', 'minor third (3) + major third (4)', 'perfect fifth (7)'],
          ]}
        />
        <p>
          Both chords have the same perfect fifth; only the <b>third</b> (the middle note) changes: it’s what gives the happy or sad
          character.
        </p>
        <TabPlayer
          steps={triadSteps(TRIAD_C)}
          bpm={70}
          footer={['C', 'E', 'G', 'C maj.']}
          ariaLabel="Tablature: C, E, G as an arpeggio then as a block chord"
          caption="C major: C → E (major third), E → G (minor third)."
        />
        <TabPlayer
          steps={triadSteps(TRIAD_AM)}
          bpm={70}
          footer={['A', 'C', 'E', 'A min.']}
          ariaLabel="Tablature: A, C, E as an arpeggio then as a block chord"
          caption="A minor: A → C (minor third), C → E (major third)."
        />
        <Callout title="Link with the “Reading chords” course">
          <p>
            In the chords course, the numbers “1 3 5” of a chord refer to these intervals from the root: a <b>third</b> and a <b>fifth</b>.
            A <b>7</b> chord adds a minor seventh; <b>maj7</b> a major seventh; a <b>sus4</b> chord replaces the third with a perfect
            fourth; a <b>power chord</b> keeps only the fifth.
          </p>
        </Callout>
        <GoTo to="chords" />
      </>
    ),
  },
  character: {
    title: 'Consonance and dissonance',
    goal: 'Match each interval with its character: stable, sweet, tense.',
    body: (
      <>
        <p>
          Some intervals sound <b>stable</b> (<b>consonances</b>), others <b>tense</b>, as if they wanted to go somewhere (
          <b>dissonances</b>
          ). None is “wrong”: tension is what makes music move.
        </p>
        <ul>
          <li>
            <b>Perfect consonances</b>: unison, perfect fifth, octave. Very stable, almost “empty”.
          </li>
          <li>
            <b>Sweet consonances</b>: thirds and sixths, major or minor. Warm, they give chords their colour.
          </li>
          <li>
            <b>Dissonances</b>: seconds, sevenths and the tritone. Tense, they “ask” to be resolved.
          </li>
          <li>
            <b>The perfect fourth</b> sits in between: stable inside a chord (sus4), but more suspended.
          </li>
        </ul>
        <p>Listen to them from the open low D string:</p>
        <ListenRow semis={[7, 12, 4, 3, 9, 5, 1, 2, 10, 11, 6]} />
        <CharacterTable head={['Interval', 'Distance', 'Character']} />
      </>
    ),
  },
  ear: {
    title: 'Recognising them by ear',
    goal: 'Find an interval using a reference song, then practise.',
    body: (
      <>
        <p>
          A trick every musician uses: link each interval to <b>a well-known tune</b> that starts with it. It’s not about the whole song,
          only <b>two consecutive notes</b>. Sing those two notes, then compare.
        </p>
        <ReferenceTable head={['Interval', 'Name', 'Reference songs']} />
        <Callout title="A word of caution">
          <p>
            These references are quoted from memory: check them by singing them, and if one doesn’t ring a bell, pick another. What matters
            is the interval between two notes, not the key of the song. To improve, nothing beats practice: train in the{' '}
            <a href="#/intervalles">Intervals</a> module.
          </p>
        </Callout>
        <GoTo to={['ear-intervals', 'theory-intervals']} />
      </>
    ),
  },
};
