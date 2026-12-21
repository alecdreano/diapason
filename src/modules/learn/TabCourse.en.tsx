import type { ReactNode } from 'react';
import * as T from '@/data/courseTabs';
import { Callout, SymbolTable, TabPlayer, GoTo } from './blocks';

/** Version anglaise des leçons « Lire les tablatures », par identifiant de leçon. */
export const TAB_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  what: {
    title: 'What is tablature for?',
    goal: 'Understand what a tab says and what it doesn’t.',
    body: (
      <>
        <p>
          <b>Tablature</b> (“tab”) is a way of writing guitar music <b>without reading standard notation</b>: instead of telling you which
          note to play, it tells you <b>where to put your fingers</b>. It’s a map of the neck.
        </p>
        <ul>
          <li>
            <b>Six lines</b> = the six strings. At the top, the high string (high E); at the bottom, the low string (low E): on the page,
            “higher” means “higher-pitched”.
          </li>
          <li>
            A <b>number</b> on a line = the fret to press on that string.
          </li>
          <li>
            You read from <b>left to right</b>, like text.
          </li>
        </ul>
        <TabPlayer
          steps={T.OPEN_STRINGS}
          bpm={70}
          ariaLabel="Tablature: the six open strings, from lowest to highest"
          caption="The six open strings, from low to high. Listen: the higher up the page, the higher the pitch."
        />
        <Callout title="What a tab doesn’t (always) tell you">
          <p>
            The <b>rhythm</b>, sometimes which fingers to use, sometimes the intention. In a book, rhythm stems are written under the
            numbers; online, people often rely on the recording. The next lessons teach you to decode everything.
          </p>
        </Callout>
      </>
    ),
  },
  numbers: {
    title: 'The numbers: frets',
    goal: 'Read a number and understand why the same note can be written in several ways.',
    body: (
      <>
        <p>
          <b>0</b> means “open string”. <b>1</b> means “press in the first fret space” (just before the first fret wire). <b>5</b> means
          “press in the fifth fret space”. Each fret higher up the neck = one <b>semitone</b> higher.
        </p>
        <TabPlayer
          steps={T.CLIMB}
          bpm={90}
          ariaLabel="Tablature: a climb on the G string, from fret 0 to fret 5"
          caption="On the G string: 0, 1, 2, 3, 4, 5. Six notes, each a semitone above the previous one."
        />
        <p>
          On a guitar, the same note exists in several places. These six numbers all play <b>the same A</b> (in different octaves):
        </p>
        <TabPlayer
          steps={T.SAME_NOTE}
          bpm={70}
          ariaLabel="Tablature: the note A played in six places on the neck"
          caption="Fret 5 of the low string = the open A string. That’s how you tune by ear."
        />
      </>
    ),
  },
  time: {
    title: 'Time and bars',
    goal: 'Know what the vertical lines and the spacing tell you about rhythm.',
    body: (
      <>
        <p>
          The <b>vertical lines</b> separate the <b>bars</b> (also called measures): small groups of beats, like sentences. In most songs a
          bar has four beats (“4/4”): you can tap your foot counting 1-2-3-4.
        </p>
        <p>
          A simple tab doesn’t write the length of each number. In books, small stems under the tab (like on a staff) give it; elsewhere
          it’s the spacing, or your ear. Here, we show the length in beats under each note:
        </p>
        <TabPlayer
          steps={T.DURATIONS}
          bars={T.DURATIONS_BARS}
          footer={T.DURATIONS_FOOTER}
          bpm={80}
          ariaLabel="Tablature with durations: 1, 1, 2, then ½, ½, ½, ½, 2"
          caption="Under the notes: the length in beats. ½ = two notes per beat (eighth notes). Listen and tap your foot."
        />
        <Callout title="Reading tip">
          <p>
            Start by reading <b>without worrying about rhythm</b>, just the notes. Once you know them, play along with the recording or with
            the metronome (on the <a href="#/">home page</a>).
          </p>
        </Callout>
      </>
    ),
  },
  together: {
    title: 'Several notes at once',
    goal: 'Read stacked numbers: chords, arpeggios, bass + melody.',
    body: (
      <>
        <p>
          Numbers <b>lined up vertically</b> are played <b>together</b>: it’s a chord. In the example, read from bottom to top: a 3 on the A
          string, a 2 on the D string, an open G string, a 1 on the B string, an open high E. That’s C major.
        </p>
        <TabPlayer
          steps={T.CHORD_STRUM}
          bpm={80}
          ariaLabel="Tablature: a strummed C major chord"
          caption="A strummed chord, all the numbers at the same time."
        />
        <p>
          The same notes, but <b>one after another</b>: that’s an <b>arpeggio</b>. The numbers are no longer stacked but spread out.
        </p>
        <TabPlayer
          steps={T.CHORD_ARPEGGIO}
          bpm={90}
          ariaLabel="Tablature: a C major arpeggio, up then down"
          caption="A C major arpeggio: up from the low string to the high one, then back down."
        />
        <p>
          Above the tab you’ll often find the <b>chord name</b> (C, G…). It’s the same chord as in a diagram: the <b>Chords</b> module gives
          you the fingering.
        </p>
      </>
    ),
  },
  song: {
    title: 'A first tune: Frère Jacques',
    goal: 'Read a whole melody, bar by bar, and play it.',
    body: (
      <>
        <p>
          Let’s put everything together with a tune you already know (public domain; in English it’s “Are You Sleeping?” or “Brother John”).
          It’s played on the three high strings: no finger difficulty, just reading. The <b>bar lines</b> separate bars of 4 beats.
        </p>
        <TabPlayer
          steps={T.FRERE_JACQUES_1}
          bars={T.FRERE_JACQUES_1_BARS}
          bpm={100}
          ariaLabel="Tablature of Frère Jacques, first line"
          caption="Bars 1 to 4: “Are you sleeping, are you sleeping, Brother John? Brother John?”"
        />
        <TabPlayer
          steps={T.FRERE_JACQUES_2}
          bars={T.FRERE_JACQUES_2_BARS}
          bpm={100}
          ariaLabel="Tablature of Frère Jacques, second line"
          caption="Bars 5 to 8: “Morning bells are ringing, morning bells are ringing, ding, dang, dong”"
        />
        <Callout title="To practise">
          <p>
            Play slowly at first (60 BPM), without rushing. The key movement: going from the B string (frets 1 and 3) to the high E string,
            without looking.
          </p>
        </Callout>
      </>
    ),
  },
  legato: {
    title: 'Hammer-ons and pull-offs',
    goal: 'Read h and p: play two notes with a single pick attack.',
    body: (
      <>
        <p>
          <b>Slurs</b> link two notes on the same string. You only pick the first one with your right hand; the second is played by your
          left hand alone.
        </p>
        <ul>
          <li>
            <b>h</b> as in <i>hammer-on</i>: you <b>drop</b> a finger onto a higher fret, with enough force to make the string ring.
          </li>
          <li>
            <b>p</b> as in <i>pull-off</i>: you <b>pull</b> the finger sideways as you leave the string, which makes it sound on the lower
            fret that is already held down.
          </li>
        </ul>
        <TabPlayer
          steps={T.HAMMER_PULL}
          bpm={80}
          ariaLabel="Tablature: 5 h 8 p 5 on the B string"
          caption="5h8p5: a single attack for three notes. The second and third notes sound softer."
        />
        <Callout>
          <p>
            In a tab, these slurs are written on the string’s line: <b>5h8</b>, <b>8p5</b>. In standard notation, it’s a curved tie between
            the two notes.
          </p>
        </Callout>
        <GoTo to="technique-legato" />
      </>
    ),
  },
  slides: {
    title: 'Slides, bends, vibrato',
    goal: 'Read / \\ b r ~: slide or bend a note.',
    body: (
      <>
        <p>
          These symbols change the pitch of a note <b>without re-picking the string</b>.
        </p>
        <SymbolTable
          head={['Symbol', 'Name', 'What you do']}
          rows={[
            ['/', 'Slide up', 'You slide the finger towards the high end, without lifting it off the string.'],
            ['\\', 'Slide down', 'The same towards the low end.'],
            [
              'b',
              'Bend',
              'You push the string sideways to raise the note. The number is the target fret: 7b9 = bend from fret 7 up to the pitch of fret 9.',
            ],
            ['r', 'Release', 'You let the string return to its pitch.'],
            ['~', 'Vibrato', 'You make the note oscillate, by shaking the string or the finger.'],
          ]}
        />
        <TabPlayer
          steps={T.SLIDES}
          bpm={80}
          ariaLabel="Tablature: slide up from 5 to 9, then down from 9 to 5"
          caption="Slide 5/9 then slide 9\5: the note glides, with no “steps”."
        />
        <TabPlayer
          steps={T.BEND_RELEASE}
          bpm={80}
          ariaLabel="Tablature: bend from 7 to 9 then release"
          caption="7b9r7: you bend the note up to the pitch of fret 9, then release it."
        />
        <TabPlayer
          steps={T.VIBRATO}
          bpm={70}
          ariaLabel="Tablature: note 7 with vibrato"
          caption="7~: the note vibrates for its whole length."
        />
        <GoTo to="technique-slides" />
      </>
    ),
  },
  muted: {
    title: 'Dead notes, palm mute, harmonics',
    goal: 'Read x, P.M., (5) and <12>: the sounds that aren’t pure notes.',
    body: (
      <>
        <SymbolTable
          head={['Symbol', 'Name', 'What you do']}
          rows={[
            ['x', 'Dead note', 'You touch the string without pressing it down: it doesn’t ring, you only hear a rhythmic “click”.'],
            ['P.M.', 'Palm mute', 'You rest the edge of your right palm near the bridge: the sound becomes short and muffled.'],
            ['(5)', 'Ghost note', 'Barely played, very soft, almost implied.'],
            [
              '<12>',
              'Natural harmonic',
              'You lightly touch the string above fret 12 (or 7, or 5), without pressing, and strum: a glassy, chiming sound.',
            ],
          ]}
        />
        <TabPlayer
          steps={T.DEAD_NOTES}
          bpm={80}
          ariaLabel="Tablature: bass note and muted x chord alternating"
          caption="The x’s only make a clicking sound: that’s the “percussion” effect, common in folk."
        />
        <TabPlayer
          steps={T.PALM_MUTE}
          bpm={90}
          ariaLabel="Tablature: palm-muted notes"
          caption="P.M.: the sound is dull and tight. At the end, the last note rings freely."
        />
        <TabPlayer
          steps={T.GHOST}
          bpm={90}
          ariaLabel="Tablature: ghost notes in parentheses"
          caption="The notes in parentheses are barely touched."
        />
        <TabPlayer
          steps={T.HARMONICS}
          bpm={60}
          ariaLabel="Tablature: harmonics at frets 12, 7 and 5"
          caption="Harmonics sound much higher than the open string: at fret 12, an octave higher."
        />
        <GoTo to="technique-muting" />
      </>
    ),
  },
  riff: {
    title: 'Putting it together: a short riff',
    goal: 'Decipher a phrase that mixes several symbols.',
    body: (
      <>
        <p>
          Here is a short riff, written for the occasion. Read it <b>symbol by symbol</b>, using the previous lesson as a guide. It strings
          together palm mute, hammer-on, pull-off, slide and a held note.
        </p>
        <TabPlayer
          steps={T.RIFF}
          bars={T.RIFF_BARS}
          bpm={110}
          ariaLabel="Tablature: a riff mixing palm mute, hammer-on, pull-off and slide"
          caption="Palm mute on the bass notes, then a hammer-on (2h4), a pull-off (4p2), a slide (3/5), and we finish on the open high string."
        />
        <Callout title="Method">
          <ol>
            <li>Spot the bars (bar lines).</li>
            <li>Read the numbers, string by string.</li>
            <li>Add the symbols one at a time: slurs first, then effects.</li>
            <li>Only then, speed up.</li>
          </ol>
        </Callout>
        <GoTo to="songs" />
      </>
    ),
  },
  glossary: {
    title: 'Cheat sheet: all the symbols',
    goal: 'A table to keep handy so you can decode any tab.',
    body: (
      <>
        <h3 className="sub-title" style={{ marginTop: 0 }}>
          On the lines
        </h3>
        <SymbolTable
          head={['Symbol', 'Name', 'What it means']}
          rows={[
            ['0 … 24', 'Fret', 'The fret to press. 0 = open string.'],
            ['h', 'Hammer-on', 'Drop a finger onto the higher fret.'],
            ['p', 'Pull-off', 'Pull the finger off to sound the lower fret.'],
            ['/ \\', 'Slide', 'Slide towards the high end (/) or the low end (\\).'],
            ['b', 'Bend', 'Push the string to raise the note.'],
            ['r', 'Release', 'Release a bend.'],
            ['~', 'Vibrato', 'Make the note oscillate.'],
            ['x', 'Dead note', 'A click with no pitch.'],
            ['( )', 'Ghost note', 'Barely played.'],
            ['< >', 'Harmonic', 'Lightly touch the string (frets 5, 7, 12).'],
            ['P.M.', 'Palm mute', 'Right palm on the strings: a dull sound.'],
            ['t', 'Tapping', 'Hit the string with your right hand (advanced technique).'],
          ]}
        />
        <h3 className="sub-title">Around the tab</h3>
        <SymbolTable
          head={['Marking', 'Name', 'What it means']}
          rows={[
            ['|', 'Bar line', 'Separates two bars.'],
            ['|: :|', 'Repeat', 'Play again what is between the two signs.'],
            ['1. 2.', 'Endings', 'The first time you play ending 1, the second time ending 2.'],
            ['↓ ↑', 'Pick strokes', '↓ downstroke (low strings towards high), ↑ upstroke.'],
            ['p i m a', 'Right-hand fingers', 'Thumb, index, middle, ring: for arpeggios.'],
            ['Capo 2', 'Capo', 'Put the capo on fret 2: all frets are counted from there.'],
            ['D A D G B E', 'Tuning', 'If the tuning isn’t E A D G B E (e.g. Drop D), it’s written at the start.'],
            ['♩ = 90', 'Tempo', 'Number of quarter notes per minute.'],
            ['let ring', 'Let ring', 'Don’t cut the notes off: let them ring together.'],
          ]}
        />
        <p>This table stays available in this lesson: come back whenever a symbol baffles you.</p>
      </>
    ),
  },
};
