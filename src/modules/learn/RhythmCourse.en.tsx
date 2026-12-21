import type { ReactNode } from 'react';
import { R } from '@/data/courseRhythm';
import { Callout, RhythmPlayer, SymbolTable, GoTo } from './blocks';

/** Version anglaise des leçons « Le rythme », par identifiant de leçon. */
export const RHYTHM_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  pulse: {
    title: 'The pulse',
    goal: 'Feel the beat and understand what “BPM” means.',
    body: (
      <>
        <p>
          Under almost all music there is a steady <b>pulse</b>: the one you follow when you tap your foot. Each pulse is called a{' '}
          <b>beat</b>. Rhythm is what you play <i>on top of</i> that pulse.
        </p>
        <p>
          The <b>tempo</b> says how fast it beats, in <b>BPM</b> (beats per minute): 60 BPM = one beat per second; 120 BPM = two beats per
          second. A calm ballad tempo sits around 70, a driving folk song around 100–120.
        </p>
        <RhythmPlayer
          pattern={R.quarters}
          bpm={70}
          ariaLabel="Eight steady strums, one per beat"
          caption="One strum per beat, two bars. Tap your foot along: that’s the pulse."
        />
        <Callout title="The habit to build">
          <p>
            Before playing anything, <b>tap the pulse with your foot</b>. If your foot stays steady, your rhythm will hold. If it stops,
            everything falls apart.
          </p>
        </Callout>
        <GoTo to={['home', 'ear-tempo']} />
      </>
    ),
  },
  bar: {
    title: 'The bar: counting 1-2-3-4',
    goal: 'Group beats into bars and recognise the strong beat.',
    body: (
      <>
        <p>
          Beats are grouped into packets: <b>bars</b> (or measures). In most songs there are <b>four</b> of them in a bar (“four beats to
          the bar”, written 4/4): <b>1</b>-2-3-4, <b>1</b>-2-3-4… The first is the <b>downbeat</b>: it’s what gives the feeling of “starting
          over”.
        </p>
        <RhythmPlayer
          pattern={R.accentOne}
          bpm={80}
          ariaLabel="Two bars of four beats, accent on the first beat"
          caption="The high click marks the 1, and the first strum is stronger. The vertical lines separate the beats; each row is a bar."
        />
        <ul>
          <li>
            A song usually changes chord <b>on beat 1</b> of a bar.
          </li>
          <li>Counting out loud is the best tool for not getting lost.</li>
        </ul>
        <Callout>
          <p>
            In tabs, the <b>vertical lines</b> separate the bars: the rhythm you read here carries over (see the tablature course).
          </p>
        </Callout>
      </>
    ),
  },
  durations: {
    title: 'Note lengths: whole, half, quarter',
    goal: 'Know how long each note lasts.',
    body: (
      <>
        <p>
          A note can last longer or shorter. We count its length <b>in beats</b>. The <b>quarter note</b> is the reference: it lasts 1 beat.
        </p>
        <SymbolTable
          head={['Name', 'Length', 'With 4 beats per bar']}
          rows={[
            ['Whole note', '4 beats', 'one note per bar'],
            ['Half note', '2 beats', 'two notes per bar'],
            ['Quarter note', '1 beat', 'four notes per bar'],
            ['Eighth note', '½ beat', 'eight notes per bar'],
            ['Sixteenth note', '¼ beat', 'sixteen notes per bar'],
          ]}
        />
        <p>
          In the grids below, “—” means <b>“the note keeps ringing”</b>.
        </p>
        <RhythmPlayer
          pattern={R.whole}
          bpm={80}
          ariaLabel="One whole note per bar"
          caption="A whole note: one strum, four beats of ringing."
        />
        <RhythmPlayer pattern={R.halves} bpm={80} ariaLabel="Two half notes per bar" caption="Half notes: one strum every two beats." />
        <RhythmPlayer
          pattern={R.quarters}
          bpm={80}
          ariaLabel="Four quarter notes per bar"
          caption="Quarter notes: one strum on every beat."
        />
      </>
    ),
  },
  eighths: {
    title: 'Eighth notes: 1 and 2 and…',
    goal: 'Split the beat in two and count “and”.',
    body: (
      <>
        <p>
          To play faster than the pulse without speeding up, you <b>split each beat in two</b>: these are <b>eighth notes</b>. You count
          them <b>“1 and 2 and 3 and 4 and”</b>, written 1 & 2 & 3 & 4 &.
        </p>
        <RhythmPlayer
          pattern={R.eighths}
          bpm={70}
          ariaLabel="Eight eighth notes per bar, down then up"
          caption="Eight eighth notes per bar. ↓ on the beat, ↑ on the “and”: that’s the movement of your right hand, going back and forth without stopping."
        />
        <Callout title="The golden rule of the strumming arm">
          <p>
            Keep your arm moving <b>↓ ↑ ↓ ↑</b> all the time, even when you’re not hitting the strings: strokes on the beats are
            downstrokes, strokes on the “ands” are upstrokes. You “miss” a string, but never the rhythm.
          </p>
        </Callout>
        <p>You can mix quarter notes and eighth notes. Listen, and count out loud:</p>
        <RhythmPlayer
          pattern={R.mixed}
          bpm={70}
          ariaLabel="A mix of quarter notes and eighth notes"
          caption="1 · 2 and · 3 · 4 and: quarter, two eighths, quarter, two eighths."
        />
      </>
    ),
  },
  rests: {
    title: 'Rests',
    goal: 'Understand that not playing is part of the rhythm.',
    body: (
      <>
        <p>
          A <b>rest</b> lasts as long as the note of the same name: a quarter rest lasts one beat, an eighth rest half a beat. Staying
          silent at the right moment gives the music as much shape as the note itself.
        </p>
        <SymbolTable
          head={['Rest', 'Length', 'Equivalent']}
          rows={[
            ['Whole rest', '4 beats', 'a whole note’s silence'],
            ['Half rest', '2 beats', 'a half note’s silence'],
            ['Quarter rest', '1 beat', 'a quarter note’s silence'],
            ['Eighth rest', '½ beat', 'an eighth note’s silence'],
          ]}
        />
        <RhythmPlayer
          pattern={R.rests}
          bpm={70}
          ariaLabel="A rhythm with a rest on an “and”"
          caption="The dot “·” marks a rest: your hand still keeps swinging back and forth, it just doesn’t touch the strings."
        />
      </>
    ),
  },
  offbeat: {
    title: 'Offbeats and syncopation',
    goal: 'Play between the beats, where rhythm comes alive.',
    body: (
      <>
        <p>
          So far we played <i>on</i> the beats. Playing the <b>offbeat</b> means playing <b>on the “ands”</b>, between the beats. It’s the
          heart of reggae and of many songs.
        </p>
        <RhythmPlayer
          pattern={R.offbeat}
          bpm={80}
          ariaLabel="Strums only on the “ands”"
          caption="Only “ands”: the click marks the beats you don’t play. It’s harder than it sounds!"
        />
        <p>
          <b>Syncopation</b> goes further: a note starts on an “and” and <b>carries over onto the next beat</b>. The strong beat is “stepped
          over”, which creates a swaying feel.
        </p>
        <RhythmPlayer
          pattern={R.syncope}
          bpm={70}
          ariaLabel="Syncopated rhythm: a note starts on an “and” and lasts until the next beat"
          caption="A strum on 1; one on the “and” of 2, held until the “and” of 3; then one on that “and”, held to the end of the bar. No strum on beats 2, 3 and 4."
        />
        <Callout title="To practise">
          <p>Foot on the beats, voice on “1 and 2 and…”, hand on the “ands”. Slow down until it feels easy.</p>
        </Callout>
        <GoTo to="rhythm" />
      </>
    ),
  },
  triplets: {
    title: 'Triplets and shuffle',
    goal: 'Split the beat in three and recognise swing.',
    body: (
      <>
        <p>
          You can also split a beat into <b>three</b> equal parts: that’s a <b>triplet</b>, counted “1 trip-let, 2 trip-let…”. The pulse
          stays the same, but it sounds rounder, more “rolling”.
        </p>
        <RhythmPlayer pattern={R.triplets} bpm={60} ariaLabel="Eighth-note triplets" caption="Three strums per beat, evenly." />
        <p>
          The <b>shuffle</b> (or swing, or “blues feel”) plays the <b>first two thirds</b> of the triplet together, then the last one:
          long-short, long-short. It’s the sway of the blues and of rock ’n’ roll.
        </p>
        <RhythmPlayer
          pattern={R.shuffle}
          bpm={70}
          ariaLabel="Shuffle: long-short"
          caption="↓ held for two thirds of a beat, then ↑ on the last third. Listen to the sway."
        />
      </>
    ),
  },
  sixteenths: {
    title: 'Sixteenth notes',
    goal: 'Split the beat in four: 1 e & a.',
    body: (
      <>
        <p>
          To go even finer, you split each beat into <b>four</b>: these are <b>sixteenth notes</b>. You count them <b>“1 e and a”</b>,
          written 1 e & a. Fast funk and rock rhythms use them a lot.
        </p>
        <RhythmPlayer
          pattern={R.sixteenths}
          bpm={60}
          ariaLabel="Sixteen sixteenth notes, alternating down and up"
          caption="Four strums per beat. Start very slowly (50–60 BPM): your arm must never tense up."
        />
        <Callout>
          <p>Same movement as for eighth notes, but twice as fast: your arm repeats ↓ ↑ ↓ ↑ smoothly, and you choose which notes to hit.</p>
        </Callout>
      </>
    ),
  },
  signatures: {
    title: 'Other time signatures: 3/4 and 6/8',
    goal: 'Recognise a waltz and 6/8 at first listen.',
    body: (
      <>
        <p>
          The two numbers at the start of a piece (the <b>time signature</b>) tell you how to count: the top number = beats per bar; the
          bottom number = which note lasts one beat (4 = the quarter note).
        </p>
        <p>
          <b>3/4</b>: three beats per bar, “1-2-3”. That’s the <b>waltz</b>. Bass note on 1, a light chord on 2 and 3.
        </p>
        <RhythmPlayer
          pattern={R.waltz}
          bpm={90}
          ariaLabel="Three bars of waltz in 3/4"
          caption="One-two-three, one-two-three: the first beat is more emphasised."
        />
        <p>
          <b>6/8</b>: six eighth notes per bar, grouped <b>in threes</b>: “<b>1</b> 2 3 <b>4</b> 5 6”. You feel <b>two big beats</b>, each
          split in three: it’s the rhythm of many ballads and lullabies.
        </p>
        <RhythmPlayer
          pattern={R.sixEight}
          bpm={50}
          ariaLabel="Two bars of 6/8"
          caption="Accents on 1 and 4. The click follows the two big beats."
        />
      </>
    ),
  },
  folk: {
    title: 'In practice: a folk strumming pattern',
    goal: 'Read a pattern written with arrows and play it.',
    body: (
      <>
        <p>
          Everything we’ve seen shows up in <b>strumming patterns</b>: a series of ↓ and ↑ arrows on a grid of eighth notes. The most common
          one in folk is: <b>↓ ↓ ↑ · ↑ ↓ ↑</b>.
        </p>
        <RhythmPlayer
          pattern={R.folk}
          bpm={80}
          ariaLabel="Folk pattern: down, down-up, up-down-up"
          caption="1: ↓ · 2: ↓ · “and” of 2: ↑ · “and” of 3: ↑ · 4: ↓ · “and” of 4: ↑. Your arm never stops; your hand swings down without hitting the strings on beat 3."
        />
        <Callout title="What you’re recognising">
          <ul>
            <li>
              The foot <b>pulse</b>, 4 beats to the bar.
            </li>
            <li>
              <b>Eighth notes</b> (↓ ↑) and a held “and”: a slightly syncopated feel.
            </li>
            <li>
              A beat <b>with no strum</b> (the 3): your hand swings down through the air, without touching the strings.
            </li>
          </ul>
        </Callout>
        <GoTo to="rhythm">Dozens of rhythms to listen to and play, with a metronome and a chord change.</GoTo>
      </>
    ),
  },
};
