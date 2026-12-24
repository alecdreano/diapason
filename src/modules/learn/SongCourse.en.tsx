import type { ReactNode } from 'react';
import { COURSE_CHORDS } from '@/data/courseChords';
import { R } from '@/data/courseRhythm';
import { REPERTOIRE_TEMPLATES, SONG_FORM, SONG_GRID, SONG_RHYTHMS, VERSE_BARS } from '@/data/courseSong';
import { Callout, ChordFigure, Figure, Figures, RhythmPlayer, SymbolTable, VideoLinks, GoTo } from './blocks';
import { ChangeTimeline, GridAnatomy, SongStructure } from './figures/song';
import { GridPlayer } from './SongGrid';

const Next = ({ to, children }: { to: string; children: ReactNode }) => <a href={`#/bases/${to}`}>{children}</a>;

/** Version anglaise des leçons « Accompagner une chanson », par identifiant de leçon. */
export const SONG_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  anatomy: {
    title: 'What a song is made of',
    goal: 'Recognise the sections of a song and its layout.',
    body: (
      <>
        <p>
          A song is a plan. The same pieces come back in a certain order, and being able to spot it saves you from learning the song bar by
          bar: you learn <b>a few blocks</b>, then chain them together.
        </p>
        <Figure caption="A very common layout. The verses share the same music, the chorus comes back identical.">
          <SongStructure />
        </Figure>
        <SymbolTable
          head={['Section', 'Role', 'To the ear']}
          rows={[
            ['Intro', 'Set the mood and the tempo', 'Often without singing, sometimes the chorus riff'],
            ['Verse', 'Tell the story: the music returns, the lyrics change', 'Calmer, lower'],
            ['Chorus', 'The heart of the song, the part everyone remembers and sings along to', 'Louder, higher, same lyrics'],
            ['Bridge', 'Change the scenery once, to re-energise before the last chorus', 'Different chords, different energy'],
            ['Outro', 'Wrap up: slow down, repeat or stop dead', 'Last chord held'],
          ]}
        />
        <Callout title="The habit to build">
          <p>
            Listen to a song noting only the <b>layout</b>: “intro, verse, chorus, verse, chorus, outro”. You have just divided the work by
            three, because both verses are the same music.
          </p>
        </Callout>
        <p>For the rest of the course we will use an example song, composed for the occasion: an intro, a verse, a chorus and an outro.</p>
        <VideoLinks
          items={[
            { label: 'Song structure: verse, chorus, bridge', query: 'song structure verse chorus bridge explained' },
            {
              label: 'Spotting the parts of a song by ear',
              query: 'identify verse chorus bridge by ear listening song guitar',
            },
          ]}
        />
      </>
    ),
  },
  chart: {
    title: 'Reading a chord chart',
    goal: 'Read a chart: chords per bar, “%”, repeat signs.',
    body: (
      <>
        <p>
          A <b>chord chart</b> is the accompanist’s memory aid: <b>one box per bar</b>, with the chord name inside. No lyrics, no notes:
          just what you have to play and when to change.
        </p>
        <Figure caption="A chart of four bars. The names are written as letters: G, C, D, Am.">
          <GridAnatomy />
        </Figure>
        <ul>
          <li>
            <b>One chord in a box</b>: you play it for the whole bar, which is 4 beats in 4/4.
          </li>
          <li>
            <b>Two chords in a box</b>: they share the bar, 2 beats each.
          </li>
          <li>
            <b>“%”</b>: play the previous bar again. That is all.
          </li>
          <li>
            <b>Repeat signs</b> (two dots next to a thick bar line): the enclosed section is played again.
          </li>
        </ul>
        <p>
          Here is the verse of our example song, <b>composed for this course</b>. The chords are those of the key of G major. Listen to it
          while following the box that lights up.
        </p>
        <GridPlayer name="Verse (8 bars)" bars={VERSE_BARS} bpm={72} />
        <Figures>
          <ChordFigure id="G" />
          <ChordFigure id="Em" />
          <ChordFigure id="C" />
          <ChordFigure id="Am" />
          <ChordFigure id="D" />
        </Figures>
        <p>And the chorus, which uses almost the same chords in a different order:</p>
        <GridPlayer name="Chorus (8 bars)" bars={SONG_GRID.find((s) => s.id === 'chorus')!.bars} bpm={72} />
        <Callout title="Reading in song order">
          <p>
            The complete layout of the example song is: {SONG_FORM.map((id) => SONG_GRID.find((s) => s.id === id)!.name.en).join(' → ')}.
            You read each section once, but you <b>replay</b> it whenever the layout brings it back.
          </p>
        </Callout>
        <p>
          Need a refresher on reading a diagram? The <Next to="chords">Reading chords</Next> course explains everything. To practise on a
          random chart, open <a href="#/jouer/chord-practice">Chords to play</a> on the home page.
        </p>
      </>
    ),
  },
  rhythm: {
    title: 'Choosing a rhythm and playing with dynamics',
    goal: 'Adapt your strumming to the tempo and energy of the song.',
    body: (
      <>
        <p>
          There is no single “right” rhythm for a song: there is a rhythm <b>that holds up</b> at the tempo you chose. To find yours, start
          from the speed.
        </p>
        <SymbolTable
          head={['Song', 'Starting rhythm', 'Why']}
          rows={[
            ['Slow (a ballad)', 'Gentle quarter or half notes', 'Few strums: the chord rings and lets the voice breathe'],
            ['Medium', 'Eighth notes with one strum missing', 'Enough movement, without the hand running away'],
            ['Fast', 'Steady eighth notes', 'The picking hand keeps going non-stop: you can hold on to it'],
          ]}
        />
        <p>From calmest to most energetic, at the same tempo:</p>
        <RhythmPlayer
          pattern={R.quarters}
          bpm={72}
          ariaLabel="Four downstrokes per bar, over two bars"
          caption="Quarter notes: one strum per beat. The simplest, and very effective for a slow song."
        />
        <RhythmPlayer
          pattern={SONG_RHYTHMS.verse}
          bpm={72}
          ariaLabel="A verse rhythm: three downstrokes and a small down-up"
          caption="A verse rhythm: few strums, a little touch of movement on beat 3."
        />
        <RhythmPlayer
          pattern={R.folk}
          bpm={72}
          ariaLabel="The folk eighth-note rhythm, with an accent on beat 1"
          caption="The folk rhythm: the most widely used for a chorus that drives forward."
        />
        <h3>Dynamics: the same song, louder or softer</h3>
        <p>
          <b>Dynamics</b> means volume. A simple rule: <b>softer verses, louder chorus</b>. Nothing changes in the chords; you just play
          closer to the low strings, fuller, and with a wider motion in the chorus.
        </p>
        <RhythmPlayer
          pattern={SONG_RHYTHMS.chorus}
          bpm={72}
          ariaLabel="A chorus rhythm: continuous eighth notes, accent on beats 1 and 3"
          caption="A full chorus: continuous eighth notes. The accent is on beats 1 and 3 (4/4 bar)."
        />
        <ul>
          <li>
            <b>Soft</b>: strum with a smaller motion, touch only the low strings or the top of the chord, or rest the edge of your picking
            hand near the bridge.
          </li>
          <li>
            <b>Loud</b>: a wider motion, all the strings, a freer arm.
          </li>
        </ul>
        <Callout title="Tip">
          <p>
            A song played at the same strength from start to finish sounds flat. A small difference between verse and chorus is already
            enough. All the detail on rhythms is in the <Next to="rhythm">Rhythm</Next> course.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Choosing a strumming pattern to accompany a song',
              query: 'which strumming pattern to choose to accompany a song guitar',
            },
            { label: 'Playing softer, playing louder: dynamics', query: 'guitar dynamics soft verse loud chorus strumming' },
          ]}
        />
        <GoTo to="rhythm" />
      </>
    ),
  },
  changes: {
    title: 'Changing chords on time',
    goal: 'Keep the rhythm going through the chord change.',
    body: (
      <>
        <p>
          The biggest challenge in accompanying is not knowing the chords: it is <b>chaining them without stopping the rhythm</b>. Four
          rules do most of the work.
        </p>
        <Figure caption="The change happens during the last beat; the new chord lands on the first beat of the next bar.">
          <ChangeTimeline />
        </Figure>
        <ol>
          <li>
            <b>Look ahead.</b> Check the next chord <i>before</i> the end of the bar, not when it is already here.
          </li>
          <li>
            <b>Move during the last beat.</b> Your fingers have all of beat 4 to travel: let go of the old chord, aim for the new one.
          </li>
          <li>
            <b>Keep strumming.</b> Even if the fingering is not ready, the picking hand <b>never</b> stops. A slightly wrong chord that
            lands in time sounds better than a perfect chord that comes late.
          </li>
          <li>
            <b>A fallback chord.</b> If you cannot manage it, play a simpler version in the meantime: just the three high strings, or a
            version without a barre.
          </li>
        </ol>
        <p>
          Example: the barre F (<b>F</b>) stops a lot of beginners. In the meantime, play it on just the <b>four high strings</b>, with the
          index finger across the two thinnest ones.
        </p>
        <Figures>
          <ChordFigure id="F" title="F (full barre)" caption="the full version, to aim for later" />
        </Figures>
        <Callout title="To practise">
          <p>
            Take two chords (G and C) and play 4 bars of each <b>without stopping</b>, very slowly. When it is smooth, go to 2 bars, then 1.
            The <a href="#/technique">Technique</a> module offers guided chord changes with a one-minute challenge.
          </p>
        </Callout>
        <p>
          For the general method, see <Next to="first">First chords</Next> and <Next to="practice">Practising</Next>.
        </p>
        <VideoLinks
          items={[
            { label: 'Changing chords without stopping', query: 'change guitar chords without stopping beginner exercise' },
            { label: 'Simplified fallback chords for beginners', query: 'simplified guitar chords beginner easy version barre' },
          ]}
        />
        <GoTo to="technique" />
      </>
    ),
  },
  sing: {
    title: 'Singing while playing',
    goal: 'Coordinate voice and guitar, and find a comfortable key.',
    body: (
      <>
        <p>
          Singing while playing seems natural, but it is the moment when beginners fall apart: each task needs attention, and you have to do
          them at the same time. The answer is to <b>build in stages</b>, like scaffolding.
        </p>
        <ol>
          <li>
            <b>Voice alone.</b> Sing the melody while tapping the pulse with your foot. If you cannot sing it without the guitar, you will
            not sing it with it.
          </li>
          <li>
            <b>Picking hand alone, on autopilot.</b> Play the chart and its rhythm until your hand no longer needs you: you can talk while
            playing.
          </li>
          <li>
            <b>Together.</b> Start very slowly, with a single phrase. Then lengthen it.
          </li>
        </ol>
        <Callout title="The classic trap">
          <p>
            The voice follows its own rhythmic logic: it does not sing “one note per strum”. Sometimes it falls between two strums,
            sometimes it rests while the hand keeps strumming. Do not try to synchronise them stroke by stroke: keep the pulse (your foot)
            as the <b>common reference</b> for both.
          </p>
        </Callout>
        <h3>Finding your key</h3>
        <p>
          A song can be played higher or lower without losing anything: that is the <b>key</b>. If your voice strains in the high notes or
          fades in the low ones, change key. Two solutions:
        </p>
        <ul>
          <li>
            <b>Transpose</b> all the chords (longer, but you can play in G, C, D: these are the easiest chords).
          </li>
          <li>
            <b>Use a capo</b>: you keep the same chord shapes but everything sounds higher. With G shapes, a capo on fret 2 has you singing
            in A; on fret 3, in B♭.
          </li>
        </ul>
        <p>
          The <Next to="harmony">Keys, degrees and capo</Next> course details the method, and the{' '}
          <a href="#/accords/explorer">chord explorer</a> works out the chords and the capo for you.
        </p>
        <VideoLinks
          items={[
            { label: 'Singing and playing guitar at the same time', query: 'sing and play guitar at the same time beginner' },
            { label: 'Choosing your key with a capo', query: 'capo choose the key for your voice guitar' },
          ]}
        />
      </>
    ),
  },
  learn: {
    title: 'Learning a song step by step',
    goal: 'Follow a clear method and find chords by ear.',
    body: (
      <>
        <p>Learning a song does not mean playing it on a loop and hoping it sinks in. Here is a method that works every time.</p>
        <ol>
          <li>
            <b>Listen</b> to it several times, without playing. Sing it in your head.
          </li>
          <li>
            <b>Find the key</b> and the chords, in a chart you found or wrote yourself.
          </li>
          <li>
            <b>Note the layout</b>: intro, verse, chorus, and so on.
          </li>
          <li>
            <b>Learn section by section</b>, not from start to finish in one go.
          </li>
          <li>
            <b>Loop the hard parts</b>: 2 or 4 bars, on repeat.
          </li>
          <li>
            <b>Slow down</b>: a tempo where you do not make mistakes, then speed up in steps.
          </li>
          <li>
            <b>Record yourself</b> with your phone: it is the best mirror, it shows what you cannot hear while playing.
          </li>
        </ol>
        <Callout title="Your checklist before saying “I know it”">
          <ul>
            <li>I know the layout of the song by heart.</li>
            <li>I play each section without looking at the chart.</li>
            <li>I change chords without stopping at every bar.</li>
            <li>I get through the song from start to finish without interrupting myself.</li>
            <li>I can sing along at the same time, at least one verse.</li>
          </ul>
        </Callout>
        <h3>Finding chords by ear</h3>
        <p>You do not always have the chart. In most simple songs, three clues are enough:</p>
        <ul>
          <li>
            <b>The last chord</b> of the song is almost always <b>the chord of the key</b> (“home”). The first one often is too.
          </li>
          <li>
            <b>The bass note</b>: sing the lowest note of each change, then find it on the low string. It is the root of the chord, in most
            cases.
          </li>
          <li>
            <b>Major or minor?</b> A major chord sounds open and bright; a minor one sounds darker. Try both.
          </li>
        </ul>
        <p>
          In a key you only have a handful of possible chords (see <Next to="harmony">Harmony</Next>): this narrows the search enormously.
          To train your ear, the <a href="#/intervalles">Intervals</a> module and the ear games on the home page help you recognise
          intervals and chord qualities.
        </p>
        <VideoLinks
          items={[
            { label: 'Learning a song on guitar efficiently', query: 'how to learn a song on guitar efficient method' },
            {
              label: 'Finding a song’s chords by ear',
              query: 'figure out chords of a song by ear guitar beginner',
            },
            { label: 'Slowing a song down to learn it', query: 'slow down a song to learn it on guitar' },
          ]}
        />
      </>
    ),
  },
  perform: {
    title: 'Playing for other people',
    goal: 'Prepare to play in front of people, and see it through to the end.',
    body: (
      <>
        <p>
          Playing for other people is not the same as playing alone. Even a song you know perfectly can go off the rails in front of an
          audience, and that is normal: stage fright is proof that it matters to you.
        </p>
        <h3>Stage fright</h3>
        <ul>
          <li>Play for one person first, then two, before a group.</li>
          <li>Breathe slowly before starting, and count 4 beats in your head.</li>
          <li>
            Pick a tempo <b>slower</b> than usual. Nerves speed you up.
          </li>
          <li>
            Pick a song you <b>master at 120%</b>: your fingers will tremble a little.
          </li>
        </ul>
        <h3>The golden rule: finish the song</h3>
        <Callout title="Whatever happens, you keep going">
          <p>
            Wrong chord? You <b>keep going</b>. Forgot a lyric? You <b>hum</b> or just strum. Nobody noticed the mistake; people will only
            remember that you stopped. Find the chord again on the next 1 and the song picks up.
          </p>
        </Callout>
        <h3>A small three-song repertoire</h3>
        <p>
          You do not need a hundred songs. Three well-rehearsed ones are enough for an evening: a <b>slow</b> one, a <b>medium</b> one, and
          a <b>more upbeat</b> one. Here are templates to fill in with your own songs:
        </p>
        <SymbolTable
          head={['Type', 'Possible chords', 'Suggested rhythm']}
          rows={REPERTOIRE_TEMPLATES.map((t) => [t.name.en, t.chords.map((c) => COURSE_CHORDS[c].id).join(' · '), t.rhythm.en] as const)}
        />
        <h3>Playing with another guitarist or a singer</h3>
        <ul>
          <li>
            <b>Agree on the layout, the tempo and the key</b> before starting. Say “one, two, three, four” out loud to start together.
          </li>
          <li>
            <b>With a singer</b>: play more softly and leave them room. Be ready to go up or down a tone (capo).
          </li>
          <li>
            <b>With two guitars</b>: one holds the accompaniment, the other plays a motif or arpeggios, or strums a different rhythm. Avoid
            playing exactly the same thing.
          </li>
          <li>Look at each other: a nod of the head is enough to signal the end.</li>
        </ul>
        <p>
          To practise keeping the pulse, the metronome on the <a href="#/">home page</a> will accompany you. For the practice routine, see{' '}
          <Next to="practice">Practising</Next>; for first chords, <Next to="first">First chords</Next>.
        </p>
        <VideoLinks
          items={[
            {
              label: 'Handling stage fright when playing guitar in front of people',
              query: 'dealing with stage fright playing guitar in front of people',
            },
            {
              label: 'Playing guitar around a campfire: tips',
              query: 'playing guitar around a campfire tips easy songs',
            },
            { label: 'Accompanying a singer on guitar', query: 'how to accompany a singer on guitar tips' },
          ]}
        />
        <GoTo to={['songs', 'home']} />
      </>
    ),
  },
};
