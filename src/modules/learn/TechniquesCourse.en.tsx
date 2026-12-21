import type { ReactNode } from 'react';
import * as T from '@/data/courseTechniques';
import { Callout, Figure, SymbolTable, TabPlayer, VideoLinks, GoTo } from './blocks';
import { HarmonicNodes, PickDirections } from './figures/techniques';

const en = T.englishAbove;

/** Version anglaise des leçons « Les techniques de guitare », par identifiant de leçon. */
export const TECHNIQUES_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  'right-hand': {
    title: 'Getting the picking hand started',
    goal: 'Know how to hold the pick, tell ↓ from ↑, and choose between “one note” and “the whole chord”.',
    body: (
      <>
        <p>
          <b>Course order.</b> We go from the most fundamental to the most specific: first the <b>picking hand</b> (pick, strumming,
          fingers), because it is what produces the sound; then <b>muting</b> (making strings fall silent); then the <b>fretting hand</b>,
          which adds expression (legato, slides, bends, vibrato); finally <b>harmonics</b>, and a glimpse of advanced techniques. At each
          step you get something to play and an exercise. You can stop whenever you have had enough: each lesson is useful on its own.
        </p>
        <p>
          With your picking hand you do two different things: <b>strum</b> (several strings at once, to accompany) and <b>pick</b> (one note
          at a time, for a melody or a riff). Both can be done with a pick, and with the fingers too.
        </p>
        <h4>The two directions of the pick</h4>
        <Figure caption="Downstroke ↓: from the low string (6) towards the high one (1). Upstroke ↑: back again.">
          <PickDirections />
        </Figure>
        <SymbolTable
          head={['Symbol', 'Name', 'Movement']}
          rows={[
            ['↓', 'Downstroke', 'The pick moves towards the floor: it crosses the strings from lowest to highest.'],
            ['↑', 'Upstroke', 'It comes back towards the ceiling: it crosses the high strings first.'],
          ]}
        />
        <h4>How to do it</h4>
        <ul>
          <li>
            Hold the pick between the <b>thumb and the side of the index finger</b>, with the tip sticking out a few millimetres. No need to
            squeeze hard.
          </li>
          <li>
            The movement comes from the <b>wrist</b> (like turning a door handle), not from the whole arm or the fingers.
          </li>
          <li>For a single note, the pick just brushes the string: only enough to get past it, without digging in.</li>
        </ul>
        <Callout title="Common mistakes">
          <ul>
            <li>Gripping the pick too tightly: the wrist tenses up and the sound is harsh.</li>
            <li>Digging too deep into the strings: you lose speed and accuracy.</li>
            <li>Keeping the wrist still and playing with the whole arm.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercise (2 min)</b>: on an open string, play “↓ ↑” in steady eighth notes, very slowly, watching your hand. Goal: the same
          volume for ↓ and for ↑.
        </p>
        <TabPlayer
          steps={T.ALT_OPEN}
          bpm={70}
          ariaLabel="Eight eighth notes on the open G string, alternating downstroke and upstroke"
          caption="Open G string: ↓ ↑ ↓ ↑… The arrows are written above each note."
        />
        <VideoLinks items={[{ label: 'Holding your pick and strumming well', query: 'how to hold a guitar pick beginner' }]} />
        <GoTo to="technique" />
      </>
    ),
  },
  alternate: {
    title: 'Alternate picking',
    goal: 'Play notes in a row alternating ↓ ↑, evenly, then discover economy picking.',
    body: (
      <>
        <p>
          <b>Alternate picking</b> is the basis of almost everything played fast: you alternate ↓ ↑ ↓ ↑ without ever stopping,{' '}
          <b>even when you skip a string or a beat</b>. The picking hand makes a continuous back-and-forth; only the notes it touches
          change. Strong beats generally fall on a ↓, offbeats on a ↑.
        </p>
        <h4>Why it is useful</h4>
        <p>
          A continuous motion is faster, more economical and more even than a hand that decides “up or down?” on every note. Evenness (same
          length, same volume) matters more than speed.
        </p>
        <h4>Exercise: the 1-2-3-4</h4>
        <p>One finger per fret (index on fret 1, middle on 2, ring on 3, little on 4), on one string, then back. All in strict ↓ ↑.</p>
        <TabPlayer
          steps={T.ALT_CHROMATIC}
          bpm={72}
          ariaLabel="Chromatic exercise 1-2-3-4 then 4-3-2-1 on the A string, then on the low E string, in alternate picking"
          caption="Start at 60 BPM. Only speed up if every note sounds clean and even. The click in the Technique module’s exercises helps you stay steady."
          bars={[8]}
        />
        <h4>Economy picking</h4>
        <p>
          When you change string, strict alternation sometimes forces you to “jump over” the next string. <b>Economy picking</b> does the
          opposite: if the motion is already going the right way, you play two strokes in the same direction to change string. Here, a G
          major scale (D E F♯ | G A B):
        </p>
        <TabPlayer
          steps={T.ALT_STRICT}
          bpm={80}
          ariaLabel="G major scale on two strings in strict alternation"
          caption="Strict alternation: ↓ ↑ ↓ ↑ ↓ ↑, including at the string change."
        />
        <TabPlayer
          steps={T.ECONOMY}
          bpm={80}
          ariaLabel="Same scale with economy picking: two downstrokes in a row at the string change"
          caption="Economy: at the string change, two ↓ in a row (F♯ then G), which avoids the string skip."
        />
        <Callout title="Alternate or economy?">
          <p>
            No need to pick a side: strict alternation is the foundation to master first; economy is a handy tool afterwards. Plenty of
            guitarists mix both.
          </p>
        </Callout>
        <Callout title="Common mistakes">
          <ul>
            <li>Playing only ↓ to go faster: you hit a ceiling quickly.</li>
            <li>Speeding up too soon: you record mistakes instead of fixing them.</li>
            <li>Too big a movement: the pick should only just clear the strings, not travel away from them.</li>
          </ul>
        </Callout>
        <GoTo to={['technique-picking', 'technique-economy']} />
      </>
    ),
  },
  strumming: {
    title: 'Strumming',
    goal: 'Chain ↓ and ↑ continuously on a chord, letting your hand “move all the time”.',
    body: (
      <>
        <p>
          Strumming is the same back-and-forth as alternate picking, but across several strings at once. The key idea: the hand{' '}
          <b>never stops</b>. It goes down on each beat and comes back up between beats, whether it touches the strings or not. A “ghost”
          stroke (you pass without touching) is just as important as a stroke that sounds.
        </p>
        <TabPlayer
          steps={en(T.STRUM_C)}
          bpm={80}
          ariaLabel="A strumming pattern on a C chord: downstrokes on all strings, upstrokes on the three high strings"
          caption={
            <>
              A simple pattern on C. The ↓ catch almost all the strings, the ↑ only the three or four high strings: the upstroke is
              naturally lighter.
            </>
          }
        />
        <ul>
          <li>Keep the wrist loose and the stroke light; the forearm moves little.</li>
          <li>Vary the force to add shape: a little louder on the strong beats.</li>
          <li>Count out loud “1 and 2 and 3 and 4 and”: the ↓ land on the numbers, the ↑ on the “ands”.</li>
        </ul>
        <Callout title="Going further">
          <p>
            Strumming patterns, reading the arrows and working on rhythm are developed in the <a href="#/bases/rhythm">Rhythm course</a>.
          </p>
        </Callout>
        <p>
          <b>Common mistakes</b>: stopping the hand to “reposition” a stroke, strumming every string every time (even the low ones that are
          not in the chord), speeding up when it gets hard instead of slowing down.
        </p>
        <GoTo to="rhythm" />
      </>
    ),
  },
  fingerpicking: {
    title: 'Fingerpicking and arpeggios',
    goal: 'Play a chord note by note with the thumb and fingers, then discover the principle of Travis picking.',
    body: (
      <>
        <p>
          In <b>fingerpicking</b>, you play with the fingers of the picking hand, which are named: <b>p</b> (thumb), <b>i</b> (index),{' '}
          <b>m</b> (middle), <b>a</b> (ring). Each finger has “its” string: <b>p</b> on the low strings (6, 5, 4), <b>i</b> on the 3rd,{' '}
          <b>m</b> on the 2nd, <b>a</b> on the 1st. An <b>arpeggio</b> is a chord played note by note instead of strummed.
        </p>
        <TabPlayer
          steps={T.ARPEGGIO_PIMA}
          bpm={84}
          ariaLabel="A p i m a m i arpeggio on a C chord, repeated twice"
          caption="Arpeggio on C: p-i-m-a-m-i, twice. Hold the C chord with your fretting hand and let it ring."
          bars={[6]}
        />
        <h4>Travis picking</h4>
        <p>
          <b>Travis picking</b> is the basic style of country and folk: the thumb <b>alternates two bass notes continuously</b> (never
          stopping) while the index and middle fingers play the melody on top. The thumb is the “metronome”; the fingers come in afterwards.
          Here is an original pattern on C then G:
        </p>
        <TabPlayer
          steps={T.TRAVIS}
          bpm={88}
          ariaLabel="A Travis picking pattern: the thumb alternates two bass notes, the index and middle play the high strings, on C then G"
          caption="Thumb alone first: bass, bass, bass… Add i and m afterwards. Bar 1: C. Bar 2: G."
          bars={[8]}
        />
        <Callout title="Method">
          <ol>
            <li>Play only the thumb’s bass notes (strings 5 and 4 on C) until it is automatic.</li>
            <li>Add the index on string 1, then the middle on string 2.</li>
            <li>Slow the tempo down at each chord change.</li>
          </ol>
        </Callout>
        <p>
          <b>Common mistakes</b>: tensing the hand (wrist moving, fingers flapping), letting the thumb stop, not letting the chord notes
          ring. <b>Exercise</b>: the arpeggio above, 5 minutes a day, adding a new chord each week (G, A minor…).
        </p>
        <VideoLinks items={[{ label: 'Travis picking for beginners', query: 'travis picking folk guitar beginner lesson' }]} />
        <GoTo to="technique-fingerstyle" />
      </>
    ),
  },
  muting: {
    title: 'Muting: palm mute, dead notes',
    goal: 'Silence the strings at will: palm mute, dead notes, and muting with the fretting hand.',
    body: (
      <>
        <p>
          Knowing how to <b>stop</b> the sound is as important as knowing how to produce it. Muting adds shape and rhythm, and keeps stray
          strings from ringing.
        </p>
        <h4>Palm mute (P.M.)</h4>
        <p>
          You rest the <b>edge of the palm</b> of your picking hand on the strings, right next to the bridge. The sound becomes short, dull
          and percussive. It is a typical sound of rock, rhythmic folk and metal. Written “P.M.” on the tab.
        </p>
        <TabPlayer
          steps={en(T.PALM_MUTE)}
          bpm={100}
          ariaLabel="Four palm-muted eighth notes on the low E string, then four open eighth notes"
          caption="Four muted notes, then four open ones. Hear the difference in length."
          bars={[4]}
        />
        <ul>
          <li>Too much pressure or hand too far towards the neck: the sound is flat, with no pitch. Too far from the bridge: no muting.</li>
          <li>Move the hand a millimetre at a time until the note keeps its pitch but is short.</li>
        </ul>
        <h4>Dead notes (x)</h4>
        <p>
          A <b>dead</b> note is a “click” with no pitch: the fretting hand brushes the strings without pressing them down, and the picking
          hand strums. It replaces the “snare hit” in strumming: on beats 2 and 4, you strum the muted chord.
        </p>
        <TabPlayer
          steps={en(T.DEAD_CHUCK)}
          bpm={80}
          ariaLabel="A C chord on beats 1 and 3, a muted strum on beats 2 and 4"
          caption="Chord, click, chord, click: this is called a “chuck”, or a percussive attack."
        />
        <h4>Muting with the fretting hand and the picking hand</h4>
        <ul>
          <li>
            <b>Fretting hand</b>: easing off the pressure (without lifting the fingers) cuts the note instantly. The flat of the fingers
            touching neighbouring strings stops them vibrating.
          </li>
          <li>
            <b>Picking hand</b>: rest your palm or fingers on the strings you do not want to ring, especially the low ones in an arpeggio.
          </li>
        </ul>
        <Callout title="Common mistakes">
          <ul>
            <li>Letting open strings ring that are not part of the chord.</li>
            <li>Laying the whole palm flat: it is the edge of the hand, at the bridge, that mutes.</li>
          </ul>
        </Callout>
        <GoTo to="technique-muting" />
      </>
    ),
  },
  legato: {
    title: 'Legato: hammer-ons, pull-offs, trills',
    goal: 'Play two notes with a single pick attack, using only the fretting hand.',
    body: (
      <>
        <p>
          <b>Legato</b> means “tied”: you pick only the first note, and the fretting hand makes the following ones sound. The sound is
          smoother and softer. Two basic moves:
        </p>
        <SymbolTable
          rows={[
            ['h', 'Hammer-on', 'A fretting-hand finger drops onto a higher fret, on a string that is already vibrating.'],
            ['p', 'Pull-off', 'A finger leaves the fret, pulling the string slightly downwards; the lower note (already in place) sounds.'],
          ]}
        />
        <h4>Hammer-on</h4>
        <p>Pick a string (open here), then “drop” a finger onto fret 2, just behind the fret, with some snap.</p>
        <TabPlayer
          steps={T.HAMMER_ON}
          bpm={80}
          ariaLabel="Open B string, then a hammer-on to fret 2, twice"
          caption="Only the first note of each pair is picked. The second is “dropped” by the finger."
        />
        <h4>Pull-off</h4>
        <p>
          Before pulling, <b>both fingers must be in place</b>: the one that is about to leave the string (fret 3) and, below it, the one
          holding the final note. When you release the finger while pulling down, the string is already ready to sound.
        </p>
        <TabPlayer
          steps={T.PULL_OFF}
          bpm={80}
          ariaLabel="Pull-off from fret 3 to the open string, twice"
          caption="Pick fret 3, then pull the finger off: the open string sounds."
        />
        <h4>The trill</h4>
        <p>
          A <b>trill</b> alternates very quickly between two notes, with a hammer-on and a pull-off repeating: you only pick once.
        </p>
        <TabPlayer
          steps={T.TRILL}
          bpm={80}
          ariaLabel="Trill between frets 5 and 7 of the B string, a single attack"
          caption="One attack, then h-p-h-p-h-p. Keep the fret 5 finger pressed down throughout."
        />
        <Callout title="Common mistakes">
          <ul>
            <li>Hammer-on too soft: the note comes out weak. Strike with the fingertip pad, square to the string.</li>
            <li>A pull-off that “drags”: remember to pull slightly downwards to pluck the string as you leave.</li>
            <li>Uneven volume between notes: legato takes finger strength; practise a few minutes a day.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercise</b>: the trill between two close frets, on each string, listening for an even volume on every note.
        </p>
        <GoTo to="technique-legato" />
      </>
    ),
  },
  slides: {
    title: 'Slides',
    goal: 'Move from one fret to another without releasing the string, upwards or downwards.',
    body: (
      <>
        <p>
          A <b>slide</b> means moving the finger along the same string without lifting it, keeping the pressure. It is written <b>/</b> for
          a slide up and <b>\</b> for a slide down.
        </p>
        <TabPlayer
          steps={T.SLIDES}
          bpm={70}
          ariaLabel="Slide up from fret 2 to 5 on the G string, down from 5 to 2, then two chained slides on the B string"
          caption="Hear the string “sing” as it passes through all the notes in between."
        />
        <ul>
          <li>Pick the first note, then slide the finger towards the target fret.</li>
          <li>Keep firm, steady pressure: just enough that the string does not die on the way.</li>
          <li>
            Aim for the arrival fret: <b>stop right behind it</b>, not on it or beyond.
          </li>
          <li>The fretting-hand thumb follows the movement without squeezing.</li>
        </ul>
        <Callout title="Common mistakes">
          <ul>
            <li>Letting go of the pressure while sliding: the note dies before it arrives.</li>
            <li>Pressing too hard: the finger drags and squeaks, and the movement gets slow.</li>
            <li>Misjudging the distance: look at the neck at first, then trust your hand’s landmarks.</li>
          </ul>
        </Callout>
        <p>
          <b>Exercise</b>: pick a string, slide from fret 3 to 5, then from 5 to 8, aiming accurately, eyes on the neck at first, then
          without looking.
        </p>
        <GoTo to="technique-slides" />
      </>
    ),
  },
  bends: {
    title: 'Bends and vibrato',
    goal: 'Raise a note by pulling the string, release it, and give it life with vibrato.',
    body: (
      <>
        <p>
          A <b>bend</b> means pushing the string sideways to raise its pitch. A <b>semitone</b> corresponds to one fret higher, a{' '}
          <b>whole tone</b> to two frets. It is written “b” (the target note is written next), and “r” for the <b>release</b> that brings
          the note back.
        </p>
        <TabPlayer
          steps={en(T.BENDS)}
          bpm={70}
          ariaLabel="Whole-tone bend then release, semitone bend then release, on the B string, fret 8"
          caption="Fret 8, a whole-tone bend (as if you were playing fret 10), released; then a semitone (like fret 9)."
        />
        <h4>The movement</h4>
        <ul>
          <li>
            Use <b>several fingers</b>: if you bend with the ring finger (fret 8), also press with the index and middle fingers on the frets
            below. More strength, less risk of a wrong note.
          </li>
          <li>
            The movement comes from the <b>rotation of the wrist</b> (like turning a key), not only from the fingers.
          </li>
          <li>
            Push the string <b>at a right angle to the neck</b>, without touching the neighbouring string: leave it room to move.
          </li>
          <li>Check the pitch by ear: play the target note normally, then try to reach it by bending.</li>
        </ul>
        <h4>Vibrato</h4>
        <p>
          <b>Vibrato</b> makes the pitch of a held note oscillate slightly: a small bend, repeated evenly. On the tab: <b>~</b>. It is the
          “voice” of lead guitar.
        </p>
        <TabPlayer
          steps={en(T.VIBRATO)}
          bpm={60}
          ariaLabel="Two held notes with vibrato, on the B and high E strings"
          caption="A gentle, even rocking: neither too wide nor too fast."
        />
        <Callout title="Common mistakes">
          <ul>
            <li>Bend too low (under-bent): the note sounds out of tune. Compare with the real note.</li>
            <li>A “failed” bend because the hand is too tense: relax the thumb, drop the shoulder.</li>
            <li>Vibrato too fast or uneven: start very slowly, like a rocking motion.</li>
          </ul>
        </Callout>
        <p>
          <b>A word of caution</b>: the thin strings (1, 2) are easier to bend; on folk guitar, with heavier strings, it is more physical.
          Be patient and do not push until it hurts.
        </p>
        <GoTo to="technique-bends" />
      </>
    ),
  },
  harmonics: {
    title: 'Harmonics',
    goal: 'Produce crystalline sounds: natural harmonics (frets 12, 7, 5) and artificial ones.',
    body: (
      <>
        <p>
          A <b>harmonic</b> is a clear, flute-like sound obtained by <b>touching</b> the string lightly without pressing it down. The finger
          stops the string vibrating at one precise point (a “node”), and only the vibrations that pass through that point remain.
        </p>
        <h4>Natural harmonics</h4>
        <Figure caption="At frets 12, 7 and 5, the finger sits on a node: at the middle of the string, at a third, at a quarter.">
          <HarmonicNodes />
        </Figure>
        <SymbolTable
          head={['Fret', 'Pitch', 'Note']}
          rows={[
            ['12', 'One octave above the open string', 'The easiest and the most resonant.'],
            ['7', 'An octave + a fifth above', 'As clear as the 12th.'],
            ['5', 'Two octaves above', 'Very high; harder to get to ring.'],
          ]}
        />
        <p>
          On the tab, a harmonic is written between angle brackets: <b>&lt;12&gt;</b>.
        </p>
        <TabPlayer
          steps={en(T.HARMONICS_NATURAL)}
          bpm={60}
          ariaLabel="Harmonics on the low E string, at frets 12, 7 and 5"
          caption="Fret 12 (octave), fret 7 (octave + fifth), fret 5 (two octaves)."
        />
        <p>
          <b>The movement</b>: place the fretting-hand finger <b>right above the fret wire</b> (not behind it as for a normal note), very
          lightly. Strum with the picking hand and <b>lift the finger off straight away</b>: that is what frees the vibration.
        </p>
        <TabPlayer
          steps={en(T.HARMONICS_ARPEGGIO)}
          bpm={80}
          ariaLabel="Harmonics at fret 12 on all six strings, from lowest to highest"
          caption="All six strings at fret 12: each one sounds an octave above its open note."
        />
        <h4>Artificial harmonics</h4>
        <p>
          With an <b>artificial harmonic</b>, you can produce a harmonic on <b>any note</b>. The fretting hand presses a note normally; the
          picking hand touches the string <b>12 frets higher</b> with the index finger, while the thumb (or ring finger) plucks the string.
          The resulting note is an octave above the fretted one. On the tab: “A.H.”, with the number of the touched fret between angle
          brackets.
        </p>
        <TabPlayer
          steps={T.HARMONICS_ARTIFICIAL}
          bpm={60}
          ariaLabel="Three artificial harmonics, each sounding an octave above the fretted note"
          caption="Fretted note at fret 2 / 3 / 0: the picking hand touches 12 frets higher; the note sounds an octave up."
        />
        <p>
          The rock <b>“pinch” harmonic</b> (the “squeal” in a solo) is a cousin: the thumb touches the string just after the pick, which
          brings out a harmonic. The movement takes practice and is easier to show than to describe.
        </p>
        <Callout title="Common mistakes">
          <ul>
            <li>Pressing the finger down as for a normal note: the string is muted and sounds dull.</li>
            <li>Staying on the string after the attack: lift the finger off straight away.</li>
            <li>Getting the position wrong: the fret 5 harmonic is very close to the fret wire, so aim carefully.</li>
          </ul>
        </Callout>
        <VideoLinks items={[{ label: 'Natural and artificial harmonics', query: 'guitar harmonics natural artificial tutorial' }]} />
        <GoTo to="technique-harmonics" />
      </>
    ),
  },
  advanced: {
    title: 'Going further, and a path to follow',
    goal: 'Recognise sweep picking, tapping and tremolo picking, and know in what order to work on the rest.',
    body: (
      <>
        <p>
          Three <b>more advanced</b> techniques you will soon meet when listening to lead guitar. You do not need to master them to play
          well: here is just enough to recognise them and know where to start.
        </p>
        <h4>Sweep picking</h4>
        <p>
          You “sweep” across the strings in a single continuous motion, like a strum, but playing <b>one note per string</b>, usually for an
          arpeggio. The pick travels down across the strings, each fretting-hand finger taking its note in turn (one finger at a time), then
          comes back up. Here is an A minor arpeggio (A E A C E) on 5 strings:
        </p>
        <TabPlayer
          steps={T.SWEEP_AM}
          bpm={60}
          ariaLabel="An A minor arpeggio on five strings, played as a sweep, up then down"
          caption="↓ on the way up, ↑ on the way back down. Play it very slowly at first: each note must be muted by the next."
        />
        <p>
          <b>Tip</b>: the fretting hand must release each note at the instant the next one sounds, otherwise it turns into a blurry chord.
        </p>
        <h4>Tapping</h4>
        <p>
          The picking hand <b>strikes</b> a fret directly with a finger (often the middle), making the note sound like a hammer-on. You
          follow with pull-offs to the fretting-hand notes. It lets you play patterns too wide or too fast for a pick. Tip: start with a
          clean sound and no effects, tap firmly with the pad of the finger, and always mute the other strings with the picking hand.
        </p>
        <h4>Tremolo picking</h4>
        <p>
          You repeat <b>the same note very fast</b> with tight back-and-forth strokes, to get a continuous, edgy sound.
        </p>
        <TabPlayer
          steps={T.TREMOLO}
          bpm={60}
          ariaLabel="Sixteen sixteenth notes repeated on the same note, alternating downstroke and upstroke"
          caption="A very small movement, from the wrist, relaxed. The goal is evenness, not force."
        />
        <Callout title="Before you dive in">
          <p>
            These three techniques already require a steady picking hand and some ease with the fretting hand. If you are unsure, go back to
            lesson 2: everything rests on it.
          </p>
        </Callout>
        <h4>The recommended path</h4>
        <p>Here is a sensible route for folk guitar, at your own pace (a few minutes a day beat one long session a week):</p>
        <ol>
          <li>
            <b>Picking hand first</b>: the ↓ ↑ back-and-forth (lessons 1 to 3). It is the foundation of strumming <i>and</i> picking.
          </li>
          <li>
            <b>Fingerpicking and arpeggios</b> (lesson 4): essential in folk.
          </li>
          <li>
            <b>Muting</b> (lesson 5): it makes your playing cleaner and more musical.
          </li>
          <li>
            <b>Legato, slides, bends, vibrato</b> (lessons 6 to 8): expressiveness, one technique at a time.
          </li>
          <li>
            <b>Harmonics</b> (lesson 9): when the rest feels comfortable; more of a pleasure than a necessity.
          </li>
          <li>
            <b>Advanced</b> (lesson 10): only if you feel like it.
          </li>
        </ol>
        <Callout title="General principle">
          <p>
            One technique at a time, slowly, with the metronome. Accuracy first, speed will follow. End every session with a little tune you
            enjoy.
          </p>
        </Callout>
        <ul>
          <li>
            To read the symbols (h, p, b, ~, x, &lt;12&gt;…): <a href="#/bases/tabs">the Reading tablature course</a>.
          </li>
          <li>
            To practise with guided exercises (chord changes, arpeggios, tabs): the <a href="#/technique">Technique</a> module.
          </li>
          <li>
            For rhythm and strumming patterns: <a href="#/bases/rhythm">the Rhythm course</a>.
          </li>
        </ul>
        <GoTo to={['technique-tremolo', 'technique-skipping', 'technique-sweep', 'technique-tapping']} />
      </>
    ),
  },
};
