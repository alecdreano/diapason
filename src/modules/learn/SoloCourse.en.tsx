import type { ReactNode } from 'react';
import * as S from '@/data/courseSolo';
import { SCALES } from '@/theory';
import { Callout, Figure, TabPlayer, VideoLinks, GoTo } from './blocks';
import { BoxMapFigure, PhraseShapeFigure } from './figures/solo';
import {
  BLUES,
  BluesTable,
  Box2Fretboard,
  BoxFretboard,
  BoxesTable,
  Grid4,
  GridTable,
  KeysTable,
  PENTA,
  PentaTable,
  ScaleListen,
} from './SoloParts';

/** Version anglaise des leçons « La pentatonique et les premiers solos », par identifiant de leçon. */
export const SOLO_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  what: {
    title: 'What is a solo?',
    goal: 'Understand that improvising means choosing notes from a scale over a sequence of chords.',
    body: (
      <>
        <p>
          A <b>solo</b> is a moment when <b>a melody</b> steps forward over the accompaniment. To <b>improvise</b> is to invent it on the
          spot, instead of reading it. You do not need to be fast or virtuosic: a few well-chosen, well-placed notes already make a real
          solo.
        </p>
        <p>There are three ingredients. This course gives you the first, teaches you to use the second, and helps you refine the third:</p>
        <ul>
          <li>
            <b>A scale</b>: the “palette” of notes you pick from. Here, the <b>minor pentatonic</b> (only five notes).
          </li>
          <li>
            <b>A harmonic backdrop</b>: a sequence of chords going round in a loop (a chord chart), played by you, a friend or a recording.
          </li>
          <li>
            <b>A rhythm</b>: when you play, for how long, and when you stay silent.
          </li>
        </ul>
        <p>
          Here is a very simple first idea: <b>a question</b> (bar 1) and <b>an answer</b> (bar 2). Six notes, all from the A minor
          pentatonic scale, and it already sounds like a little melody. The numbers above are the degrees (we explain them in the next
          lesson).
        </p>
        <TabPlayer
          steps={S.FIRST_IDEA}
          bpm={72}
          bars={S.barLines(S.FIRST_IDEA)}
          ariaLabel="Tab: a two-bar phrase in A minor pentatonic, a question then an answer that descends to the root"
          caption="Question: E – G – A. Answer: C – D – low A, which settles on the root."
        />
        <Callout title="What you need first">
          <p>
            Being able to read a tab (<a href="#/bases/tabs">“Tablature” course</a>) and knowing the names of the notes on the neck (
            <a href="#/bases/notes">“Notes and the major scale” course</a>). For the rest, we start from zero.
          </p>
        </Callout>
        <Callout title="“Won’t I play wrong notes?”">
          <p>
            With the pentatonic scale, it is hard to sound really out of tune: that is exactly why we start with it. But you can sound{' '}
            <b>flat</b> (too many notes, no rests). The rest of the course teaches you how to avoid that.
          </p>
        </Callout>
      </>
    ),
  },
  scale: {
    title: 'The minor pentatonic scale',
    goal: 'Know the five notes and the formula, and understand why this scale works so often.',
    body: (
      <>
        <p>
          “Penta” means five: the <b>minor pentatonic</b> has only <b>five notes</b> per octave. Its formula, in degrees:{' '}
          <b>1 – ♭3 – 4 – 5 – ♭7</b>. In other words: the root, the minor third, the fourth, the fifth, the minor seventh.
        </p>
        <p>
          In <b>A minor</b> (the course’s key), that gives:
        </p>
        <PentaTable />
        <ScaleListen scale={PENTA} label="Listen to the A minor pentatonic scale" />
        <p>
          Compare with the “full” A minor scale (natural minor), which has seven notes: here the <b>second</b> (B) and the{' '}
          <b>minor sixth</b> (F) are missing. These are precisely the two notes that clash most with the usual chords: take them out and you
          are left with five notes that blend easily.
        </p>
        <Callout title="Why it sounds good almost everywhere">
          <ul>
            <li>
              It contains <b>no semitone</b>: the gaps between neighbouring notes are 3, 2, 2, 3 and then 2 semitones. No “tense” notes that
              demand a resolution.
            </li>
            <li>
              It contains the <b>root</b> and the <b>fifth</b>, the two most stable notes.
            </li>
            <li>
              In a chord chart in A minor (Am, G, F…), every note of the scale is a note of the key: it is up to you to choose the ones that
              sound good on each chord, which we deal with in lesson 5.
            </li>
          </ul>
        </Callout>
        <p>
          The formula is the same for any key: in E minor, it would be E – G – A – B – D. Only the root changes, and you move the same shape
          (lesson 8).
        </p>
        <VideoLinks
          items={[
            {
              label: 'The minor pentatonic scale explained for beginners',
              query: 'minor pentatonic scale guitar beginner explained',
            },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
  box1: {
    title: 'Box 1 on the neck',
    goal: 'Play the A minor pentatonic at frets 5 to 8, going up and down.',
    body: (
      <>
        <p>
          On the neck, you do not play the scale “in a line”: you play it in a <b>box</b>, a small four-fret zone where the hand stays in
          place. The best known is called <b>box 1</b>. For A, it runs from <b>fret 5 to fret 8</b>, with <b>two notes per string</b>. The
          solid dots are As (the root).
        </p>
        <BoxFretboard
          positions={S.boxPositions(S.PENTA_BOXES[0]!)}
          scale={PENTA}
          ariaLabel="Box 1 of the A minor pentatonic scale, frets 5 to 8, two notes per string"
        />
        <h3>The fingers</h3>
        <p>
          Place your hand facing fret 5: the <b>index (1)</b> covers fret 5, the <b>ring finger (3)</b> fret 7 and the{' '}
          <b>little finger (4)</b> fret 8. Each string has two notes: <b>5 and 7</b> on strings 3, 4, 5 (G, D, A), and <b>5 and 8</b> on
          strings 1, 2, 6 (high E, B, low E). One simple rule: one finger per fret, the hand does not move.
        </p>
        <h3>Up, then down</h3>
        <p>
          Listen, then play slowly, one note per beat. The degrees are written above: you can see the formula 1 – ♭3 – 4 – 5 – ♭7 repeat.
        </p>
        <TabPlayer
          steps={S.BOX1_UP}
          bpm={72}
          ariaLabel="Tab: box 1 of A minor pentatonic going up, from string 6 fret 5 to string 1 fret 8"
          caption="Ascending: twelve notes, from the low E string to the high E string (from A2 to C5)."
        />
        <TabPlayer
          steps={S.BOX1_DOWN}
          bpm={72}
          ariaLabel="Tab: box 1 of A minor pentatonic going down"
          caption="Descending: the same notes backwards. Do it as much as the ascent."
        />
        <Callout title="How to practise">
          <ul>
            <li>
              Start at <b>60 BPM</b> with the metronome (on the <a href="#/">home page</a>), one note per beat. Only speed up when it is
              clean.
            </li>
            <li>
              Say the notes (or the degrees) out loud as you play them: that is what gets the scale into your ear, not just your fingers.
            </li>
            <li>
              Close your eyes towards the end: the aim is to know the shape “without looking”. The “
              <a href="#/bases/practice">Practising</a>” course explains how to organise your sessions.
            </li>
          </ul>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Box 1 of the minor pentatonic scale on guitar',
              query: 'minor pentatonic box 1 guitar beginner A minor',
            },
            { label: 'Pentatonic fingerings, simple exercises', query: 'pentatonic exercises guitar beginner fingerings' },
          ]}
        />
      </>
    ),
  },
  major: {
    title: 'The major pentatonic, in brief',
    goal: 'Know that the major version exists, and that it uses the same notes as the minor of the “relative” key.',
    body: (
      <>
        <p>
          The <b>major pentatonic</b> also has five notes, with the formula <b>1 – 2 – 3 – 5 – 6</b>. In A major: A, B, C♯, E, F♯. It sounds
          more <b>open and cheerful</b>, and is used on songs in a major key.
        </p>
        <Callout title="The secret: the relative">
          <p>
            <b>A minor pentatonic = C major pentatonic.</b> The five notes are exactly the same (A, C, D, E, G); only the “centre” changes.
            Look at box 1 played from <b>C to C</b>: it is C major, with the degrees 1 – 2 – 3 – 5 – 6 – 1.
          </p>
        </Callout>
        <TabPlayer
          steps={S.C_TO_C_UP}
          bpm={72}
          ariaLabel="Tab: the notes C, D, E, G, A, C in box 1, which form the C major pentatonic"
          caption="Same fingers as box 1, but we start on C (string 6, fret 8) and stop on C: the ear hears major."
        />
        <p>
          To play in <b>A major</b> (A, B, C♯, E, F♯), put the same shape <b>three frets lower</b>: it is the shape of box 1 of F♯ minor,
          frets 2 to 5.
        </p>
        <BoxFretboard
          positions={S.windowPositions(SCALES.pentatonicMajor, S.ROOT, S.MAJOR_BOX.from, S.MAJOR_BOX.to)}
          scale={SCALES.pentatonicMajor}
          mode="degrees"
          ariaLabel="A major pentatonic, frets 2 to 5, with the degrees 1, 2, 3, 5 and 6"
        />
        <TabPlayer
          steps={S.MAJOR_A_UP}
          bpm={72}
          ariaLabel="Tab: the A major pentatonic, frets 2 to 5, going up"
          caption="A major pentatonic, from string 6 to string 1. The first “6” is F♯."
        />
        <p>
          Nothing more to remember for now: on a <b>minor</b> song, the minor; on a <b>major</b> song, the major (or the minor with a blues
          colour, see lesson 6). To know which key you are in, see the <a href="#/bases/harmony">Keys and capo</a> course.
        </p>
      </>
    ),
  },
  backing: {
    title: 'Improvising over a chord chart',
    goal: 'Play your first notes over looping chords, in A minor or in a blues.',
    body: (
      <>
        <p>
          You always improvise <b>over something</b>. To start, take an easy chart: <b>Am – G – F – G</b>, one chord per bar, on a loop. All
          these chords belong to A minor: the A minor pentatonic therefore “works” everywhere.
        </p>
        <Grid4 />
        <h3>Finding a backing</h3>
        <ul>
          <li>
            <b>Record yourself</b> with your phone playing the chords, then play over the top while listening back. It is the simplest
            method (the “<a href="#/bases/recording">Recording</a>” course explains how).
          </li>
          <li>
            <b>Play with someone</b>: one holds the chart, the other improvises, then swap.
          </li>
          <li>
            <b>Use a metronome</b> to keep the tempo (on the <a href="#/">home page</a>): without a steady rhythm, everything floats. For
            the accompaniment, the <a href="#/rythme">Rhythm</a> module offers patterns to play on the chords (see also the “
            <a href="#/bases/song">Accompanying a song</a>” course).
          </li>
          <li>
            There is <b>no audio backing track provided</b> in the app: a chart you play yourself, even slowly, is better than a backing you
            do not understand.
          </li>
        </ul>
        <h3>Where to land?</h3>
        <p>
          On each chord, some notes of the scale are also notes of the chord: these are <b>safe targets</b> to end a phrase on. The
          calculation, chord by chord:
        </p>
        <GridTable />
        <p>
          At first, aim for <b>the root A</b> on Am. It is “home”: you come back to it often, especially at the end of a phrase. On G, G and
          D sound good; on F, A and C.
        </p>
        <h3>And the 12-bar blues?</h3>
        <p>It is the classic improvisation chart. It is made of three seventh chords, on degrees I, IV and V (A7, D7 and E7 in A):</p>
        <BluesTable />
        <p>
          You can play the A minor pentatonic <b>over the whole chart</b>, even over “major” chords: the small rub between the C of the
          scale (minor third) and the C♯ of the A7 chord (major third) is precisely the colour of the blues.
        </p>
        <Callout title="An exercise to get started">
          <p>
            Over Am – G – F – G, play <b>a single note per bar</b> (a safe target from the table above), on the first beat. When that is
            easy, add a second note, then a three-note phrase. Your ear decides the rest.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Improvising over an A minor chord chart', query: 'improvise guitar A minor Am G F G beginner backing' },
            { label: 'The 12-bar blues on guitar', query: '12 bar blues guitar beginner in A' },
          ]}
        />
        <GoTo to="rhythm" />
      </>
    ),
  },
  blues: {
    title: 'The blue note and the blues',
    goal: 'Add the “blue note” (♭5) to box 1 and hear it ring.',
    body: (
      <>
        <p>
          To give a <b>blues</b> flavour, you add a sixth note to the pentatonic scale: the <b>blue note</b>, the diminished fifth (♭5). In
          A, it is <b>E♭</b>, one fret between D and E. The resulting scale is called the <b>blues scale</b>:{' '}
          <b>1 – ♭3 – 4 – ♭5 – 5 – ♭7</b>.
        </p>
        <BoxFretboard
          positions={S.windowPositions(BLUES, S.ROOT, S.PENTA_BOXES[0]!.from, S.PENTA_BOXES[0]!.to)}
          scale={BLUES}
          mode="degrees"
          highlightBlue
          ariaLabel="A blues scale, frets 5 to 8: box 1 plus the blue note ♭5, in colour, on string 5 (fret 6) and string 3 (fret 8)"
        />
        <p>
          In box 1, the blue note is added <b>on the A string (fret 6)</b> and <b>on the G string (fret 8)</b>. Listen to the full ascent:
        </p>
        <TabPlayer
          steps={S.BLUES_UP}
          bpm={80}
          ariaLabel="Tab: box 1 of the A blues scale going up, with the blue note E flat (♭5)"
          caption="Fourteen notes. The “♭5”s are the blue notes: they sound “tense”, and that is intended."
        />
        <Callout title="How to use it">
          <ul>
            <li>
              The blue note is a <b>passing note</b>: you slide <i>through</i> it (D → E♭ → E, or the other way round), and rarely stop on
              it. If you rest on it for long, it sounds “wrong”: that is normal, it creates tension.
            </li>
            <li>
              You get it by playing the fret, or by pulling the string (<i>bend</i>), sliding or with a hammer-on: these techniques are
              covered in the “<a href="#/bases/techniques">Guitar techniques</a>” course.
            </li>
            <li>
              It sounds good on the <b>blues</b> (lesson 5); on a very soft chart, it may seem out of place.
            </li>
          </ul>
        </Callout>
        <p>
          Here is a little blues lick over two bars: we climb from D to E with hammer-ons (<b>h</b>) through the blue note, then come back
          down with pull-offs (<b>p</b>) and land on the A.
        </p>
        <TabPlayer
          steps={S.BLUES_LICK}
          bpm={76}
          bars={S.barLines(S.BLUES_LICK)}
          ariaLabel="Tab: a blues lick in A, with hammer-ons and pull-offs through the blue note, ending on the root"
          caption="“h”: you strike the note with the finger without picking. “p”: you lift the finger off, pulling the string downwards. End on the A, like coming home."
        />
        <VideoLinks
          items={[
            { label: 'The blue note explained', query: 'blues scale blue note guitar beginner A minor' },
            { label: 'First blues licks on guitar', query: 'beginner blues licks guitar pentatonic blue note' },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
  phrasing: {
    title: 'Phrasing: talk rather than run',
    goal: 'Build short phrases, with a repeated motif, rests, and an ending on the root.',
    body: (
      <>
        <p>
          Knowing the notes is not enough: a solo is like a <b>spoken sentence</b>. There are short words, pauses, repetitions, an ending.
          Five habits that change everything:
        </p>
        <ol>
          <li>
            <b>Short phrases.</b> Two to five notes, not twenty. Too many notes in a row is a scale, not a phrase.
          </li>
          <li>
            <b>A motif, repeated.</b> Reuse the same idea, then change it slightly: that is what makes it memorable.
          </li>
          <li>
            <b>Play with rhythm.</b> Mix short and long notes, sometimes play off the beat. The <a href="#/bases/rhythm">Rhythm</a> course
            helps you count, and the <a href="#/rythme">Rhythm</a> module lets you try out patterns.
          </li>
          <li>
            <b>Leave rests.</b> Silence is part of the music: it lets things breathe, and makes people wait for what comes next.
          </li>
          <li>
            <b>End on the root.</b> Finishing on the A (over Am) gives the impression of a “closed” phrase. Ending elsewhere leaves it open,
            which can be intended: that will be your question.
          </li>
        </ol>
        <p>Here is a four-bar phrase that applies them all: a three-note motif, repeated, varied, then an answer.</p>
        <TabPlayer
          steps={S.PHRASE}
          bpm={80}
          bars={S.barLines(S.PHRASE)}
          ariaLabel="Tab: a four-bar phrase in A minor pentatonic, with a repeated motif, rests, a variation and an ending on the root"
          caption="Bars 1 and 2: the motif. Bar 3: the last note goes up. Bar 4: the answer, which descends and ends on A, held long."
        />
        <Figure caption="The shape of the phrase: notes (bars) and rests (light areas). The As are in red: the phrase ends on the lowest one.">
          <PhraseShapeFigure steps={S.PHRASE} />
        </Figure>
        <Callout title="A trick that works">
          <p>
            <b>Sing the phrase before playing it</b> (even out of tune, even quietly). If you can sing it, your hand will know how to play
            it. If you can only play it by rushing, it is probably too complicated.
          </p>
        </Callout>
        <p>
          To practise: take the Am – G – F – G chart and invent <b>one phrase per bar</b>, with at least one rest. Record yourself and
          listen back: what you hear when you are not playing is your best teacher. To vary your “colours”, you can add bends, slides and
          legato (“<a href="#/bases/techniques">Guitar techniques</a>” course).
        </p>
        <VideoLinks
          items={[
            { label: 'Phrasing in improvisation', query: 'phrasing improvisation guitar beginner short phrases space' },
            { label: 'Question and answer in a solo', query: 'call and response guitar improvisation pentatonic' },
          ]}
        />
        <GoTo to={['technique-bends', 'ear-melody']} />
      </>
    ),
  },
  boxes: {
    title: 'The other boxes, and moving around',
    goal: 'Know that the scale covers the whole neck in five linked boxes, and be able to play it in another key.',
    body: (
      <>
        <p>
          Box 1 covers <b>four frets</b>. To play across the whole neck, you chain <b>five boxes</b>: each starts a little higher and
          overlaps the next. After box 5, you find box 1 again, twelve frets higher.
        </p>
        <Figure caption="The five boxes of the A minor pentatonic. The dots mark the note A: it is your landmark for finding each box.">
          <BoxMapFigure />
        </Figure>
        <BoxesTable />
        <p>
          Here is <b>box 2</b> (frets 7 to 10), with box 1 faintly shown: they share notes, and you move from one to the other by sliding
          along a string.
        </p>
        <Box2Fretboard />
        <Callout title="One at a time">
          <p>
            Do not try to learn them all at once: box 1 well known, then 2, then link them. You can also explore every box, as notes or as
            degrees, in the <a href="#/gammes">Scales</a> module (choose “Minor pentatonic” and a neck zone).
          </p>
        </Callout>
        <h3>Changing key</h3>
        <p>
          A box is a <b>shape</b>: to change key, you <b>slide</b> it along the neck so that the root (strings 6 and 1) lands on the right
          note. For box 1, the fret of the root on the low E string tells you everything:
        </p>
        <KeysTable />
        <p>
          With a <b>capo</b>, you do the same thing without changing shape (“<a href="#/bases/harmony">Keys and capo</a>” course). To learn
          the notes on each fret, go back to the “<a href="#/bases/notes">Notes and the major scale</a>” course.
        </p>
        <h3>What next?</h3>
        <ul>
          <li>Learn one box a week, each time playing it over a chord chart.</li>
          <li>
            Listen to solos you like and try to find their notes by ear (the ear games on the home page and the <a href="#/intervalles">Intervals</a> module can train you for this).
          </li>
          <li>
            Add techniques: bends, slides, legato (“<a href="#/bases/techniques">Techniques</a>” course).
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'The 5 pentatonic positions', query: 'the 5 pentatonic positions minor guitar beginner' },
            { label: 'Connecting the pentatonic boxes', query: 'connect pentatonic positions guitar neck' },
          ]}
        />
        <GoTo to="scales" />
      </>
    ),
  },
};
