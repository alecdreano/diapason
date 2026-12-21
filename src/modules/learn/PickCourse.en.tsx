import * as P from '@/data/coursePicks';
import { R } from '@/data/courseRhythm';
import type { ReactNode } from 'react';
import { Callout, Figure, RhythmPlayer, SymbolTable, TabPlayer, VideoLinks, Photo, GoTo } from './blocks';
import { PickAngle, PickGripFront, PickMotion, PickShapes, PickThickness } from './figures/picks';

/** Version anglaise du cours « Le médiator » (corps JSX). */
export const PICK_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  why: {
    title: 'What is a pick for?',
    goal: 'Know what a pick changes about the sound, and when you can do without one.',
    body: (
      <>
        <p>
          A <b>pick</b> (or plectrum) is a small flat piece, usually plastic, that you pinch to set the strings vibrating. It replaces the
          fingernails and fingertips of your picking hand (your right hand if you are right-handed).
        </p>
        <SymbolTable
          head={['', 'Pick', 'Fingers']}
          rows={[
            ['Sound', 'Sharper, brighter, a clear attack', 'Rounder, warmer, more nuanced'],
            ['Speed', 'Fast, even notes come easily (alternate picking)', 'Needs coordination (alternating i and m)'],
            ['Strumming', 'Very comfortable: one clear stroke across all the strings', 'Possible (thumb or nails), less punchy'],
            ['Several strings at once', 'Only by strumming or a fast arpeggio', 'Arpeggios, bass + melody: very comfortable'],
          ]}
        />
        <Callout title="There is no right or wrong choice">
          <p>
            Many guitarists use both depending on the song, and some techniques even combine pick and fingers (“hybrid picking”, lesson 6).
            For <b>strumming chords</b> and <b>playing fast melodies</b>, a pick is the easiest way to start. For <b>arpeggios</b> and
            fingerpicking, your fingers feel more natural.
          </p>
        </Callout>
        <p>
          In this course: shapes and materials (lessons 2 and 3), how to hold it (4), the motion (5), techniques (6) and care, with a short
          routine (7). For an overview of all guitar techniques, head to the <a href="#/bases/techniques">techniques course</a>.
        </p>
      </>
    ),
  },
  shapes: {
    title: 'Shapes',
    goal: 'Recognise the most common pick shapes and know what they are good for.',
    body: (
      <>
        <p>
          All picks do roughly the same job, but the <b>shape</b> changes the grip and the precision. These are ballpark figures: every
          maker has its own variations.
        </p>
        <Photo id="picks" caption="Picks in all shapes, colours and thicknesses." />
        <Figure caption="Five common shapes (rough scale: a standard pick is usually about 3 cm tall).">
          <PickShapes />
        </Figure>
        <SymbolTable
          head={['Shape', 'Who is it for?', 'What it offers']}
          rows={[
            ['Standard', 'Almost everyone', 'The classic shape (often called “351”): versatile, easy to find, ideal for beginners.'],
            ['Jazz', 'Solos, precise notes', 'Smaller with a fine tip: control and speed, less to grip when strumming.'],
            ['Triangle', 'Strummers, beginners', 'Three tips: rotate it when one wears down; the grip is often wider.'],
            ['Teardrop', 'All-rounders', 'A pronounced tip and a comfortable grip; close to the standard.'],
            ['Large', 'Medium or large hands, bass', 'More surface to pinch, less risk of dropping it.'],
          ]}
        />
        <Callout title="Tip">
          <p>
            To start, get a <b>standard</b>. Once you have a feel for what you like (strumming or single notes), try other shapes: they are
            cheap, and it’s the only way to find out what suits you.
          </p>
        </Callout>
      </>
    ),
  },
  thickness: {
    title: 'Thickness, material and choosing',
    goal: 'Choose a pick to suit your style and know how to try it out.',
    body: (
      <>
        <p>
          <b>Thickness</b> changes your playing more than shape does. It is measured in millimetres (usually from under 0.5 mm to over 2 mm;
          makers also use words: “thin”, “medium”, “heavy”).
        </p>
        <Figure caption="A thin pick bends under the string; a thick one stays straight and passes all your force into the sound.">
          <PickThickness />
        </Figure>
        <SymbolTable
          head={['Thickness', 'Ballpark', 'What for?']}
          rows={[
            ['Thin', 'under about 0.6 mm', 'Strumming chords, folk: flexible, light, snappy.'],
            ['Medium', 'around 0.6 to 0.9 mm', 'The best compromise to start with, for strumming and playing notes.'],
            ['Heavy', 'over about 1 mm', 'Single notes, melodies, solos: precise, but not much give for strumming.'],
          ]}
        />
        <h4>Materials</h4>
        <ul>
          <li>
            <b>Celluloid</b>: the traditional material, a little slippery at first, scratches and wears fairly quickly; a warm attack.
          </li>
          <li>
            <b>Nylon</b>: flexible and durable, with a characteristic rubbing noise on the strings; very common and inexpensive.
          </li>
          <li>
            <b>Modern plastics</b> (engineering polymers, for example “Tortex” or “Ultem” types): wear better and sound more direct,
            sometimes brighter. Often pricier.
          </li>
          <li>
            <b>Others</b>: stone, metal, wood or bone exist, but keep them for curiosity (they wear out your strings faster).
          </li>
        </ul>
        <h4>Grip and texture</h4>
        <p>
          Some picks have a <b>rough surface</b>, dots or a coating that grips your finger better: handy if your fingers sweat or if you
          drop it often.
        </p>
        <Callout title="How to try them out">
          <ol>
            <li>Buy a small mixed pack (several thicknesses, same shape): it costs very little.</li>
            <li>Play the same song with each one for 2 or 3 minutes.</li>
            <li>
              Note which gives the best sound <i>and</i> the most comfort: they are not necessarily the same one.
            </li>
          </ol>
          <p>
            Simple rule: <b>folk strumming = thin to medium</b>; <b>single notes and solos = thicker</b>.
          </p>
        </Callout>
      </>
    ),
  },
  grip: {
    title: 'How to hold it',
    goal: 'Hold the pick without tensing up, with the right amount of tip showing.',
    body: (
      <>
        <p>
          There is no single right grip, but this one is the most common: the <b>thumb–index pinch</b>.
        </p>
        <ol>
          <li>Close your hand slightly, as if holding a coin.</li>
          <li>
            Rest the pick on the <b>side of your index finger</b> (the middle segment), tip pointing outward.
          </li>
          <li>
            Place the <b>pad of your thumb</b> on top and pinch gently.
          </li>
          <li>Your other fingers stay loose, without pressing hard against the guitar body.</li>
        </ol>
        <Figure caption="Front view of the grip. The pick sticks out only a few millimetres.">
          <PickGripFront />
        </Figure>
        <h4>How much should stick out?</h4>
        <p>
          Very little: usually <b>a few millimetres</b> (3 to 5). The more that sticks out, the more it bends and the blurrier your motion;
          too little, and your fingers rub the strings.
        </p>
        <h4>The angle of the tip</h4>
        <Figure caption="Side view. A very slight tilt makes the pick glide over the string instead of getting stuck against it.">
          <PickAngle />
        </Figure>
        <Callout title="Common mistakes">
          <ul>
            <li>
              <b>Squeezing too hard</b>: your arm tenses and your motion stiffens. Pinch just enough so it doesn’t slip away.
            </li>
            <li>
              <b>Too much pick sticking out</b>: it bends and the sound gets imprecise.
            </li>
            <li>
              <b>Holding it flat</b> against the string: scraping noise and snagging.
            </li>
            <li>
              <b>Locking your wrist</b>: the motion then comes from your whole arm and your speed drops.
            </li>
          </ul>
        </Callout>
        <VideoLinks
          items={[
            { label: 'How to hold a pick', query: 'how to hold a guitar pick beginner' },
            { label: 'Pick grip and angle', query: 'guitar pick grip and pick angle lesson' },
          ]}
        />
      </>
    ),
  },
  motion: {
    title: 'How to use it',
    goal: 'Understand the motion: range, strumming, attacking the string.',
    body: (
      <>
        <h4>Wrist or elbow?</h4>
        <Figure caption="The wrist for small, fast motions; the elbow for big strums.">
          <PickMotion />
        </Figure>
        <p>
          For most motions, the movement starts from the <b>wrist</b>, with a relaxed arm. When the motion is wider (an energetic strum),
          the forearm joins in too. A motion that comes only from the elbow tires you out quickly.
        </p>
        <h4>Strumming: ↓ and ↑</h4>
        <p>
          Strumming means sweeping the pick across several strings. In rhythm notation we write <b>↓</b> (a downstroke, towards the floor,
          from low to high strings) and <b>↑</b> (an upstroke, from high to low strings). Your arm keeps a <b>continuous</b> motion, like a
          pendulum, even when you are not touching the strings.
        </p>
        <RhythmPlayer
          pattern={R.eighths}
          bpm={70}
          ariaLabel="Eighth-note pattern: downstrokes on the beat, upstrokes between the beats"
          caption="The motion never stops: ↓ on the beat, ↑ between the beats."
        />
        <h4>Stay close to the strings</h4>
        <p>
          The further the pick moves from the strings, the further it has to travel, and the more speed and accuracy you lose. Keep your
          movements <b>economical</b>: the pick goes only a little beyond the plane of the strings, which also stops you strumming at thin
          air.
        </p>
        <h4>Attacking the string</h4>
        <ul>
          <li>
            <b>Flat</b>: the pick rubs the string, giving a “scratch” noise and a less clear sound.
          </li>
          <li>
            <b>Slightly tilted</b>: the tip glides over the string and the attack is clean. This is the starting setting.
          </li>
          <li>
            <b>Heavily tilted</b>: a more muffled sound and more risk of snagging the string; useful for certain effects.
          </li>
        </ul>
        <Callout title="Tip">
          <p>
            Do the motion slowly, in front of a mirror or on video, <b>without a guitar</b> first. If your shoulder rises or your fist
            clenches, slow down.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Picking-hand motion', query: 'guitar picking hand technique wrist beginner' },
            { label: 'Strumming with a pick', query: 'how to strum with a pick acoustic guitar lesson' },
          ]}
        />
        <GoTo to="technique-picking" />
      </>
    ),
  },
  techniques: {
    title: 'Picking techniques',
    goal: 'Discover the main ways to play notes with a pick and try them on a tab.',
    body: (
      <>
        <p>
          Above each note in the tabs below: <b>↓</b> = downstroke, <b>↑</b> = upstroke. Every example is playable: press the button, then
          repeat the motion in the air before trying it on your guitar.
        </p>
        <h4>1. All downstrokes</h4>
        <p>
          Every note is played with a downstroke. It is the simplest way to start, and the sound is powerful. The downside is that speed is
          limited: beyond a certain tempo, the motion gets tiring.
        </p>
        <TabPlayer
          steps={P.ALL_DOWN}
          bpm={70}
          ariaLabel="Tab on the A string, four notes, all played downward"
          caption="Four quarter notes, ↓ ↓ ↓ ↓."
        />
        <h4>2. Alternate picking</h4>
        <p>
          <b>↓ on the beat, ↑ in between.</b> Your arm makes a steady movement, as in strumming: it is the basic method for most guitarists
          who use a pick, and the one that lets you go the fastest.
        </p>
        <TabPlayer
          steps={P.ALTERNATE}
          bpm={60}
          ariaLabel="Eighth-note tab on the A string: downstrokes and upstrokes alternating"
          caption="Eight alternating eighth notes ↓ ↑. Count “1 and 2 and…”: ↓ on the numbers, ↑ on the “ands”."
        />
        <h4>3. Back and forth across neighbouring strings</h4>
        <p>When you change string, the motion stays the same: you keep alternating. The hardest part is not catching the next string.</p>
        <TabPlayer
          steps={P.TWO_STRINGS}
          bpm={60}
          ariaLabel="Tab on the G and B strings, alternate picking"
          caption="A, C, D, E, then back. Always ↓ ↑ ↓ ↑."
        />
        <h4>4. Economy picking</h4>
        <p>
          The principle: when you change string <b>in the direction of your stroke</b>, you keep the same direction instead of alternating.
          A downstroke travels towards the high strings (from string 6 towards string 1): so to go from string 3 to 2, then to 1, you play ↓
          ↓ ↓, and you come back with ↑ ↑ ↑. The result: fewer movements. It is mostly used for fast arpeggios.
        </p>
        <TabPlayer
          steps={P.ECONOMY}
          bpm={70}
          ariaLabel="A minor arpeggio on three strings: three downstrokes, then three upstrokes"
          caption="A minor arpeggio: ↓ ↓ ↓ going towards the high strings, ↑ ↑ ↑ on the way back."
        />
        <h4>5. Hybrid picking: pick + fingers</h4>
        <p>
          The pick plays a low note, and your free fingers (middle <b>m</b>, ring <b>a</b>) play the high strings. Handy for mixing bass and
          chord, country or folk style.
        </p>
        <TabPlayer
          steps={P.HYBRID}
          bpm={70}
          ariaLabel="C chord tab in hybrid picking: bass with the pick, high strings with fingers m and a"
          caption="Bass with the pick (↓), two high strings together with m and a."
        />
        <h4>6. Tremolo picking</h4>
        <p>
          Very fast alternating strokes on a single note, to get a sustained, shimmering sound. The motion is small, coming from the wrist,
          and must stay relaxed.
        </p>
        <TabPlayer
          steps={P.TREMOLO}
          bpm={60}
          ariaLabel="Tremolo picking tab: eight alternating sixteenth notes on the open high E string"
          caption="Eight sixteenth notes ↓ ↑ on the high E."
        />
        <Callout title="Going further: the pick scrape">
          <p>
            Rubbing the edge of the pick along a low string (especially a wound one) gives a rasping sound, much used in rock. It is not a
            “melodic” technique but a sound effect, to be used sparingly.
          </p>
          <TabPlayer
            steps={P.SCRAPE_EN}
            bpm={60}
            ariaLabel="Pick scrape example: a muted scrape, then an open note, twice"
            caption="The “x” stands for a muted scrape (simulated here with a dead note)."
          />
          <p>
            In the same family: <b>pinch harmonics</b>, where your thumb brushes the string just after the pick. An advanced technique,
            beyond the scope of a first course.
          </p>
        </Callout>
        <p>
          For an overview of guitar techniques (legato, slides, bends, muting…), see the <a href="#/bases/techniques">techniques course</a>;
          to practise step by step, head to the <a href="#/technique">Technique</a> module.
        </p>
        <VideoLinks
          items={[
            { label: 'Alternate picking', query: 'alternate picking guitar lesson' },
            { label: 'Economy picking', query: 'economy picking guitar explained' },
            { label: 'Hybrid picking', query: 'hybrid picking guitar beginner' },
            { label: 'Tremolo picking', query: 'tremolo picking guitar technique' },
          ]}
        />
        <GoTo to="technique" />
      </>
    ),
  },
  care: {
    title: 'Care, tips and routine',
    goal: 'Look after your picks and practise effectively for 5 minutes a day.',
    body: (
      <>
        <h4>Wear</h4>
        <ul>
          <li>The tip rounds off or grooves over time: the sound gets less clear. Change picks or use another corner (triangle).</li>
          <li>A pick that is too worn can also wear or “squeak” on your strings.</li>
          <li>If your hands sweat, a pick with grip stops it slipping.</li>
        </ul>
        <h4>Practical tips</h4>
        <ul>
          <li>
            <b>Always have several picks</b>: one in your pocket, one in the case, one in your gear bag.
          </li>
          <li>
            Keep one <b>in the guitar case</b>; there are also small pick holders that stick onto the body.
          </li>
          <li>A small tin or a key ring keeps you from losing them in your pockets.</li>
          <li>For a given song, stick to one thickness: you focus on playing, not on the gear.</li>
        </ul>
        <Callout title="5-minute routine">
          <ol>
            <li>
              <b>1 min</b>: grip practice with no guitar, relaxed, tip sticking out a few mm.
            </li>
            <li>
              <b>2 min</b>: alternate picking on one string, slow, with the metronome.
            </li>
            <li>
              <b>1 min</b>: the same exercise on two neighbouring strings.
            </li>
            <li>
              <b>1 min</b>: ↓ ↑ strumming on a chord, with a relaxed arm.
            </li>
          </ol>
        </Callout>
        <TabPlayer
          steps={P.SIXTEENTHS}
          bpm={50}
          ariaLabel="Exercise in alternating sixteenth notes on the A string"
          caption="For minute 2: slow tempo (50 BPM), then go up 4 BPM when it feels easy. Watch the metronome."
        />
        <p>
          Golden rule: <b>clean first, fast later</b>. Speed comes from a steady, relaxed motion, not from effort.
        </p>
        <VideoLinks
          items={[
            { label: 'Pick exercises for beginners', query: 'guitar picking exercises beginner routine' },
            { label: 'Choosing a pick', query: 'how to choose a guitar pick thickness shape' },
          ]}
        />
      </>
    ),
  },
};
