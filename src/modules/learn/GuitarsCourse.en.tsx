import type { ReactNode } from 'react';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, Photos, GoTo } from './blocks';
import { AcousticAnatomy, BodyShapes, DecisionMap, ElectricAnatomy } from './figures/guitars';

/** Version anglaise du cours « Choisir sa guitare » (corps JSX). Contenu de matériel : indicatif. */
export const GUITARS_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  families: {
    title: 'The three main families',
    goal: 'Tell classical, folk and electric guitars apart, and know what you need with each.',
    body: (
      <>
        <p>
          All guitars are played in roughly the same way, but there are <b>three main families</b>. What separates them most is the type of{' '}
          <b>strings</b> and the way the sound is produced.
        </p>
        <SymbolTable
          head={['Family', 'Strings and sound', 'Good to know']}
          rows={[
            [
              'Classical',
              'Nylon strings: a soft, round, warm sound.',
              'The gentlest on the fingers. A wide neck, ideal for fingerstyle. Classical, flamenco, bossa nova, gentle songs.',
            ],
            [
              'Acoustic “folk”',
              'Steel strings: a bright, powerful sound that carries.',
              'The companion of songs, strummed or arpeggiated. Strings are harder under the fingers at first. This is Diapason’s default choice.',
            ],
            [
              'Electric',
              'Steel strings, but the body is solid: the sound comes from the pickups and an amp.',
              'A slim neck, light strings, very pleasant to play. But you need an amp and a cable on top (see below).',
            ],
          ]}
        />
        <Callout title="Don’t mix up the strings">
          <p>
            Steel strings pull much harder on the neck than nylon. <b>Never</b> fit steel strings on a classical guitar: you risk damaging
            it (bridge, neck).
          </p>
        </Callout>
        <h4>What else you need</h4>
        <ul>
          <li>
            <b>Classical and folk</b>: nothing to start with, apart from a tuner, a few picks (folk) and a gig bag or a case.
          </li>
          <li>
            <b>Electric</b>: an <b>amp</b> (a small practice amp is plenty at home), a <b>jack cable</b>, a tuner and a strap. Some amps
            take headphones, handy if you have neighbours.
          </li>
        </ul>
        <h4>A few variants</h4>
        <ul>
          <li>
            <b>Electro-acoustic</b>: a folk (or classical) guitar with a built-in pickup and preamp, that you can plug into an amp or a PA.
            Useful on stage; unnecessary for starting out. Unplugged, it sounds like a normal acoustic.
          </li>
          <li>
            <b>12-string</b>: six pairs of strings, a bright and rich sound. Harder to play: a second instrument, not a first guitar.
          </li>
          <li>There is also the hollow-body jazz guitar, the resonator guitar (dobro), the bass, the ukulele… We don’t cover them here.</li>
        </ul>
        <VideoLinks
          items={[
            {
              label: 'Classical, folk or electric guitar: the differences',
              query: 'difference between classical acoustic and electric guitar beginner',
            },
            { label: 'Which first guitar should you choose?', query: 'what first guitar to buy beginner' },
          ]}
        />
      </>
    ),
  },
  anatomy: {
    title: 'Anatomy of a guitar',
    goal: 'Know the names of the parts of an acoustic and an electric guitar.',
    body: (
      <>
        <p>
          To follow the advice of a shop assistant or a luthier (and the classified ads), you need the vocabulary. Here is an acoustic
          guitar, then an electric one.
        </p>
        <Photos>
          <Photo id="acoustic" caption="A folk acoustic guitar." />
          <Photo id="electric" caption="A Stratocaster-type electric guitar." />
        </Photos>
        <Figure caption="Acoustic guitar, front view.">
          <AcousticAnatomy />
        </Figure>
        <ul>
          <li>
            <b>Top</b>: the front face of the body, the one that vibrates. It gives most of the sound.
          </li>
          <li>
            <b>Sides and back</b>: the sides and the rear of the body.
          </li>
          <li>
            <b>Soundhole</b>: the resonance hole (and the decoration around it).
          </li>
          <li>
            <b>Bridge</b>: it holds the strings on the top. The small piece of bone or plastic set into it is called the <b>saddle</b>.
          </li>
          <li>
            <b>Nut</b>: the small piece at the top of the neck that guides the strings to the headstock.
          </li>
          <li>
            <b>Neck, fingerboard, frets</b>: the neck carries the fingerboard (the board you press on), itself fitted with metal frets.
          </li>
          <li>
            <b>Headstock and tuners</b>: you tension the strings by turning the tuners.
          </li>
        </ul>
        <Figure caption="Solid-body electric guitar, front view.">
          <ElectricAnatomy />
        </Figure>
        <p>
          On an electric, the neck, fingerboard, frets and headstock are the same. The rest changes: the body is solid (no soundhole), and
          the sound is born from electrical components.
        </p>
        <ul>
          <li>
            <b>Pickups</b>: magnets wrapped in wire that sense the vibration of the strings. The pickup near the neck gives a rounder sound,
            the one near the bridge a more biting sound.
          </li>
          <li>
            <b>Selector</b>: chooses which pickup or pickups are used.
          </li>
          <li>
            <b>Potentiometers (“pots”, or knobs)</b>: volume and tone (treble).
          </li>
          <li>
            <b>Jack</b>: the socket where you plug in the cable to the amp.
          </li>
        </ul>
        <Callout title="A discreet and important part: the truss rod">
          <p>
            Inside the neck, many guitars (steel-string acoustics and electrics) have an adjustable metal rod, the <b>truss rod</b>. It is
            used to set the curve of the neck. It gets adjusted once in a while; leave it to a luthier if you are unsure.
          </p>
        </Callout>
      </>
    ),
  },
  formats: {
    title: 'Sizes and shapes',
    goal: 'Understand children’s sizes, body shapes and neck dimensions.',
    body: (
      <>
        <h4>Children’s sizes</h4>
        <p>
          A guitar that is too big is quickly discouraging: the fingers can’t reach the frets and the arm gets tired. For children, you
          mostly find <b>reduced-size classical guitars</b> (reduced folk or electric models exist, but are rarer).
        </p>
        <SymbolTable
          head={['Size', 'Approximate age', 'Note']}
          rows={[
            ['1/4', 'about 4 to 6 years', 'Very small: mostly to try things out.'],
            ['1/2', 'about 6 to 9 years', 'A child’s first real guitar.'],
            ['3/4', 'about 9 to 12 years', 'Close to an adult size.'],
            ['4/4', 'from about 12 years', 'The standard “adult” size.'],
          ]}
        />
        <Callout title="A word of caution">
          <p>
            The ages are only a guide: what counts is the <b>child’s size</b> (arm and hand size), not the date of birth. Have them try it:
            seated, they should be able to rest the left hand on the neck without stretching the arm fully. If in doubt, ask for advice in a
            shop.
          </p>
        </Callout>
        <h4>Acoustic body shapes</h4>
        <p>
          The shape of the body affects the sound (more or less bass) and the <b>comfort</b> (the bigger the body, the bulkier it feels
          against you).
        </p>
        <Figure caption="The main shapes, from smallest to largest. Rough proportions.">
          <BodyShapes />
        </Figure>
        <SymbolTable
          head={['Shape', 'In a nutshell', 'Who it’s for']}
          rows={[
            ['Parlor', 'Small body, a softer, more focused sound.', 'Smaller players, fingerstyle, playing at home.'],
            ['Concert / grand concert', 'Compact and comfortable.', 'A good choice to start, especially if you are small.'],
            ['OM / auditorium', 'Balanced, versatile.', 'Equally at ease in arpeggios and accompaniment.'],
            ['Dreadnought', 'Large, powerful bass, the classic “folk sound”.', 'Lots of strumming, singing. The most common.'],
            ['Jumbo', 'Very large, big volume.', 'Bulkier: try before you buy.'],
          ]}
        />
        <h4>Electric shapes</h4>
        <p>
          The names of famous models are trademarks, so we talk about a <b>“style”</b>. The differences are mostly in outline, pickups and
          weight.
        </p>
        <SymbolTable
          head={['Style', 'Outline', 'Character']}
          rows={[
            ['Strat-style', 'Double cutaway, contoured body.', 'Versatile, comfortable; usually 3 single-coil pickups.'],
            ['Tele-style', 'Flat body, a single cutaway.', 'A clear, incisive sound, simple and robust construction.'],
            ['Les Paul-style', 'Thick body, a single cutaway, heavier.', 'A rounder, thicker sound, suited to rock and blues.'],
            ['Slim double cutaway / “superstrat”', 'Slim neck, often a tremolo arm.', 'More hard rock and metal.'],
          ]}
        />
        <h4>Scale length, neck and nut</h4>
        <ul>
          <li>
            The <b>scale length</b> is the length of the vibrating string (from the nut to the saddle). At the same tuning, the longer it
            is, the tighter the string and the wider the fret spacing. It is usually <b>around 63 to 65 cm</b> (about 25 inches); some
            electrics have a slightly shorter scale (more comfort for small hands).
          </li>
          <li>
            The <b>neck width</b> at the nut: the classical is the widest (strings further apart, helpful for the fingers but needing more
            stretch); folk and electric are slimmer (the neck is more comfortable to grip).
          </li>
          <li>
            On acoustic guitars, the neck often joins the body at the <b>12th or 14th fret</b>: with 14 frets clear of the body, you reach
            the high notes more easily.
          </li>
        </ul>
        <VideoLinks
          items={[
            {
              label: 'Acoustic guitar body shapes: dreadnought, OM, parlor',
              query: 'acoustic guitar body shapes dreadnought OM parlor differences',
            },
            { label: 'What size guitar for a child?', query: 'what size classical guitar for a child 1/2 3/4' },
          ]}
        />
      </>
    ),
  },
  materials: {
    title: 'Materials and construction',
    goal: 'Know why two guitars of the same shape sound and cost differently.',
    body: (
      <>
        <p>
          Wood matters, but not as much as the advertising makes out. For a beginner, two points make sense: the <b>top</b> and the{' '}
          <b>quality of construction</b>.
        </p>
        <h4>Acoustic: solid or laminate?</h4>
        <ul>
          <li>
            <b>Laminate</b>: several thin layers of wood glued together, like plywood. Sturdy, stable, cheaper. The sound is decent but less
            rich.
          </li>
          <li>
            <b>Solid</b>: a single solid plank. A more open sound, which often improves over the years. A bit more fragile (humidity), more
            expensive.
          </li>
          <li>
            <b>Common compromise</b>: a <b>solid top</b> with laminate back and sides. The top is what vibrates most, so it is what changes
            the sound most.
          </li>
          <li>“All solid” (top, back, sides): more expensive and more sensitive to humidity, rarely essential at the start.</li>
        </ul>
        <h4>Some common woods</h4>
        <SymbolTable
          head={['Wood', 'Where', 'Usual effect']}
          rows={[
            ['Spruce', 'Top', 'Very widespread: a clear, lively, dynamic sound.'],
            ['Cedar', 'Top (especially classical)', 'A warmer, softer sound that responds quickly.'],
            ['Mahogany', 'Back, sides, neck; top of some folk guitars', 'A warm sound, a little more focused.'],
            ['Rosewood, maple', 'Back and sides; fingerboard', 'Rosewood: rich lows. Maple: clearer and more direct.'],
            ['Alder, ash, basswood…', 'Electric guitar bodies', 'Often a subtle difference, mostly audible when you play loud.'],
          ]}
        />
        <Callout title="Let’s be honest">
          <p>
            For the same budget, a well-built, well set-up guitar in a “plain” wood will sound and play better than an exotic guitar that is
            badly finished. Don’t fixate on the name of the wood.
          </p>
        </Callout>
        <h4>Electric: the body and the pickups</h4>
        <ul>
          <li>
            <b>Solid</b> bodies (the most common): little feedback, a precise sound, and the tone depends mostly on the <b>pickups</b> and
            the amp. Hollow or semi-hollow bodies: an airier sound, more risk of feedback at high volume.
          </li>
          <li>
            <b>Single-coil pickups</b>: a clear, bright sound, but they can produce hum. <b>Humbuckers</b>: a thicker, quieter sound. For
            rock and metal, humbuckers are often preferred.
          </li>
        </ul>
        <p>
          The price mostly reflects <b>the finish, the precision of the frets, and the quality of the tuners and nut</b>. These are what
          make a guitar pleasant and keep it in tune.
        </p>
      </>
    ),
  },
  beginner: {
    title: 'What matters for a beginner',
    goal: 'Know what to check before deciding, and avoid the traps.',
    body: (
      <>
        <p>
          The best guitar to start on is the one you <b>feel like picking up every day</b>. That almost always comes down to{' '}
          <b>playability</b>.
        </p>
        <ul>
          <li>
            <b>Comfort</b>: you should be able to hold it seated without contorting yourself. A big body (dreadnought, jumbo) can be awkward
            for a small player.
          </li>
          <li>
            <b>Action</b>: the height of the strings above the frets. Too high, and it is hard and painful; too low, and it “sounds bad”
            (buzzing strings). It can be adjusted, see below.
          </li>
          <li>
            <b>Intonation</b>: the guitar should sound in tune all along the neck. Test: the note played at the <b>12th fret</b> should be
            the octave of the open string (the same note, an octave higher). If it is too high or too low, the intonation is bad.
          </li>
          <li>
            <b>Hand size</b>: with small hands, favour a slim neck and a compact body; with large hands, a wider neck is no problem.
          </li>
          <li>
            <b>Tuners</b>: they should hold the tuning (the strings shouldn’t go out of tune on their own).
          </li>
        </ul>
        <h4>Left-handed?</h4>
        <p>
          <b>Left-handed</b> guitars exist, but the choice is more limited. You can also play a right-handed guitar, as many left-handers
          do. Don’t just reverse the order of the strings on a right-handed guitar: the nut and the bridge are cut for one particular
          direction, and the guitar will sound out of tune.
        </p>
        <h4>Budget</h4>
        <ul>
          <li>
            Avoid the very cheap “toy” guitars sold in supermarkets: often unplayable (warped neck, very high strings), they are
            discouraging.
          </li>
          <li>
            A <b>serious entry-level</b> model, well set up, is plenty to make progress for years.
          </li>
          <li>Set aside a little budget for accessories (tuner, gig bag, amp for an electric) and, if needed, a set-up.</li>
        </ul>
        <h4>New or second-hand?</h4>
        <ul>
          <li>
            <b>New</b>, from a shop: a warranty, advice, and you can ask for a set-up.
          </li>
          <li>
            <b>Second-hand</b>: often a good deal, but try it in person. Look carefully at the <b>neck</b> (is it straight?), at any lifting
            of the top or the bridge, cracks, worn frets. If you are unsure, bring a friend who plays.
          </li>
        </ul>
        <Callout title="Above all">
          <p>
            An expensive but ill-suited guitar will bore you more than a simple but pleasant one. <b>Try, compare, trust your feelings.</b>
          </p>
        </Callout>
        <GoTo to="home" />
      </>
    ),
  },
  decide: {
    title: 'My choice at a glance',
    goal: 'Choose a guitar family based on what you want to play.',
    body: (
      <>
        <p>Start from what you want to play, not from what others play. The answer fits on one chart.</p>
        <Figure caption="Depending on what you want to play, the guitar that will get you to enjoyment fastest.">
          <DecisionMap />
        </Figure>
        <h4>To help you decide</h4>
        <ul>
          <li>
            <b>Sore fingers?</b> At the start, nylon (classical) is gentler. But fingertips toughen up within a few weeks with steel too.
          </li>
          <li>
            <b>Need an instrument that sounds right away, with nothing else?</b> Classical or folk.
          </li>
          <li>
            <b>Want noise, distortion?</b> Electric and its amp: plan for that budget from the start.
          </li>
          <li>
            <b>Complete beginner and you sing?</b> Folk is a good starting point: it is also the guitar Diapason uses for its chords.
          </li>
        </ul>
        <Callout title="You can change your mind">
          <p>What you learn (chords, rhythms, reading tabs) carries over from one guitar to another. A first choice is never final.</p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Choosing your first guitar for your style', query: 'choosing your first guitar by music style' },
            {
              label: 'Electric guitar: what to buy to get started',
              query: 'electric guitar beginner amp cable what to buy',
            },
          ]}
        />
      </>
    ),
  },
  shop: {
    title: 'Trying one in a shop and looking after it',
    goal: 'Know what to check on a guitar, get yours set up and take care of it.',
    body: (
      <>
        <h4>Try-out checklist</h4>
        <ol>
          <li>
            <b>Hold it</b> seated, then standing (with a strap). Comfort, weight, arms: everything should feel right.
          </li>
          <li>
            <b>Look down the neck</b> by sighting from the headstock end: it should be <b>straight</b> (or very slightly bowed).
          </li>
          <li>
            <b>Run your thumb along the edge of the fingerboard</b>: if fret ends stick out and catch, it is badly finished.
          </li>
          <li>
            <b>Tune it</b> (or ask for it to be tuned), then play <b>every chord you know, including high up the neck</b>. The strings
            should ring out clearly, with no buzz or rattle.
          </li>
          <li>
            <b>Check the intonation</b>: play the note at the 12th fret on each string, then the open string. It is the same note, an octave
            apart.
          </li>
          <li>
            <b>Listen</b> for stray noises: a metallic rattle, a creak (something coming unstuck?), a buzz.
          </li>
          <li>
            <b>Electric</b>: plug it in and turn each knob, switch pickups with the selector: no crackling or cutting out.
          </li>
          <li>
            Play for <b>at least ten minutes</b>. A guitar you still like after ten minutes is off to a good start.
          </li>
        </ol>
        <Callout title="Ask for a set-up">
          <p>Many shops check or adjust a new guitar for free or for a small fee. Don’t hesitate to ask for it before buying.</p>
        </Callout>
        <h4>The set-up at a luthier</h4>
        <p>A set-up makes a guitar noticeably more pleasant, even a simple one. A luthier can:</p>
        <ul>
          <li>adjust the neck curve (the truss rod);</li>
          <li>lower (or raise) the string height at the nut and the saddle: that is the action;</li>
          <li>set the intonation (especially on an electric);</li>
          <li>level and polish the frets, clean the fingerboard, change the strings.</li>
        </ul>
        <h4>Basic care</h4>
        <ul>
          <li>
            <b>Humidity</b>: wood moves. Aim for a room that is neither dry nor damp (about 40 to 60% humidity). Avoid radiators, sun, a car
            in summer.
          </li>
          <li>
            <b>Storage</b>: in its case or gig bag, or on a stand away from knocks and heat.
          </li>
          <li>
            <b>Strings</b>: wipe them after use; change them when they sound dull or are hard to tune.
          </li>
          <li>
            <b>Cleaning</b>: a soft, dry cloth is enough for the body.
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'How to test a guitar before buying it', query: 'how to test and try out a guitar before buying' },
            { label: 'Guitar set-up explained', query: 'guitar setup action neck luthier explained' },
            { label: 'Guitar care and humidity', query: 'acoustic guitar care humidity storage' },
          ]}
        />
      </>
    ),
  },
};
