import type { ReactNode } from 'react';
import { Callout, Figure, SymbolTable, VideoLinks, GoTo } from './blocks';
import { ActionFigure, NeckReliefFigure, TrussRodFigure } from './figures/care';

/** Version anglaise du cours « Entretenir sa guitare » (corps JSX). Contenu de matériel : indicatif. */
export const CARE_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  enemies: {
    title: 'A guitar’s enemies',
    goal: 'Know what damages a guitar and the right reflex for each threat.',
    body: (
      <>
        <p>
          A guitar is mostly <b>thin wood</b>, glued and varnished. It copes very well with being played; what it copes with badly is{' '}
          <b>sudden changes</b> and knocks.
        </p>
        <SymbolTable
          head={['Enemy', 'What it causes', 'The right reflex']}
          rows={[
            [
              'Air that is too dry',
              'The wood shrinks: fret ends sticking out, the top sinking, cracks.',
              'Keep the guitar in its case with a humidifier in winter (lesson 2).',
            ],
            [
              'Air that is too damp',
              'The wood swells: a muffled sound, strings that rust faster, sometimes glue joints that shift.',
              'Avoid the cellar and the bathroom; use a case with a moisture-absorbing product if needed.',
            ],
            [
              'Heat and sun',
              'Blistering varnish, failing glue, a neck that moves.',
              'Never near a radiator, behind a window or in a car in the sun.',
            ],
            [
              'Knocks and falls',
              'Cracks, a broken headstock, a bridge coming unstuck.',
              'A stable stand or the case closed; never leaning “balanced” against a wall.',
            ],
            [
              'Sweat',
              'Strings that rust, a fingerboard that gets grimy, varnish that wears.',
              'Wash your hands, wipe strings and neck after playing (lesson 3).',
            ],
            [
              'Transport',
              'Knocks, sudden changes in temperature and humidity.',
              'A hard case or a good gig bag; wait before taking it out (lesson 4).',
            ],
          ]}
        />
        <Callout title="The reflex that fixes almost everything">
          <p>
            When you are not playing, the guitar has <b>two safe places</b>: <b>in its case</b> (closed: the air inside changes slowly), or
            on a <b>stable stand or wall hanger</b>, away from a window and a radiator. Avoid laying it flat on a sofa or leaning it against
            a piece of furniture.
          </p>
        </Callout>
        <p>
          <b>Rapid changes</b> are worse than a slightly imperfect but stable climate: a guitar used to a room adapts to it; it is going
          from one extreme to the other that makes it “work”.
        </p>
        <VideoLinks
          items={[
            { label: 'Mistakes that damage a guitar', query: 'mistakes that damage an acoustic guitar beginner tips' },
            { label: 'Where to store your guitar at home', query: 'where to store your guitar at home wall hanger stand case' },
          ]}
        />
      </>
    ),
  },
  humidity: {
    title: 'Humidity',
    goal: 'Know how to measure the humidity of the room and recognise a guitar that is short of moisture.',
    body: (
      <>
        <p>
          Wood absorbs and releases water depending on the surrounding air. <b>Acoustic</b> guitars (thin top, solid wood) are the most
          sensitive; a solid-body electric suffers less, but the neck and fingerboard react too.
        </p>
        <Callout title="The reasonable range">
          <p>
            Aim for about <b>40 to 60% relative humidity</b>, and a normal room temperature. These figures are common ballparks: some makers
            give a slightly different range (check your guitar’s manual).
          </p>
        </Callout>
        <p>
          To know where you stand, buy a small <b>hygrometer</b> (a simple model will do) and put it in the room, or better still,{' '}
          <b>in the case</b>. In winter, with the heating on, the air in a flat easily drops below 40%.
        </p>
        <h3>Signs of dryness</h3>
        <ul>
          <li>
            <b>Fret ends stick out</b> along the edges of the neck: running a fingernail along the side, you feel “teeth”. It is the neck
            wood that has shrunk, not the frets.
          </li>
          <li>
            <b>The top sinks</b>: it looks hollowed behind the bridge, or the back of the bridge lifts.
          </li>
          <li>
            The strings are suddenly <b>lower</b> and buzz; a <b>fine crack</b> appears along the wood.
          </li>
        </ul>
        <h3>What to do?</h3>
        <ul>
          <li>
            A <b>case humidifier</b> (sponge or gel, in the soundhole or the case): refill it regularly following the instructions. It must
            never drip into the body.
          </li>
          <li>Raise the humidity of the room (a bowl of water, an air humidifier), especially in winter.</li>
          <li>Don’t dry the guitar out “all at once” by a heater, and don’t re-humidify it too fast either.</li>
        </ul>
        <Callout title="If you see a crack or a bridge that is lifting">
          <p>
            Do <b>not glue it yourself</b>. Bring the guitar back to a good humidity gently and show it to a luthier: a small crack dealt
            with early stays a small repair.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Humidity and acoustic guitars: the basics', query: 'acoustic guitar humidity hygrometer humidifier case' },
            { label: 'Recognising a guitar that is too dry', query: 'dry acoustic guitar fret sprout sunken top signs' },
          ]}
        />
      </>
    ),
  },
  cleaning: {
    title: 'Cleaning your guitar',
    goal: 'Know how to clean the body, neck, strings and hardware without damaging anything.',
    body: (
      <>
        <p>
          The principle: <b>gentle, little, and dry</b>. A clean cloth does 90% of the work; products are for the last 10%.
        </p>
        <h3>After every session</h3>
        <ul>
          <li>
            Wipe the <b>strings</b> with a dry cloth: pinch them between the fabric and slide along each string. Sweat and grease are what
            make them die (and rust).
          </li>
          <li>Wipe the neck (back and fingerboard), the body where your arm rests, the headstock.</li>
        </ul>
        <h3>Now and then</h3>
        <SymbolTable
          head={['Area', 'How', 'Avoid']}
          rows={[
            [
              'Body (finish)',
              'A clean microfibre cloth; if needed, a product made for your type of finish (gloss, satin or oiled).',
              'Household detergents, alcohol, solvents; rubbing hard on a delicate finish.',
            ],
            [
              'Neck (back)',
              'A dry cloth, or barely damp. On a varnished neck, same principle as the body.',
              'Greasy products that would make the neck sticky.',
            ],
            [
              'Fingerboard (bare wood)',
              'Remove the grime with a cloth; now and then, a thin coat of a product suited to bare-wood fingerboards, then wipe off the excess.',
              'Flooding the wood; cooking oils; finish products on bare wood.',
            ],
            [
              'Strings',
              'Regular wiping; a string-care product in small amounts, on the cloth.',
              'Spraying onto the guitar: the product runs under the strings and into the frets.',
            ],
            ['Tuners, bridge, jack', 'Dry cloth or cotton bud; wipe off the dust.', 'Oiling everything; some products attack plastics.'],
          ]}
        />
        <Callout title="Never flood it">
          <p>
            Always spray <b>onto the cloth</b>, never onto the guitar. Water or product that seeps along the fingerboard, under the frets or
            into the soundhole damages the glue and the wood. If you are unsure about a product: test it on a discreet spot, or ask a
            luthier.
          </p>
        </Callout>
        <p>
          The <b>best time</b> for a more careful clean: <b>when you change the strings</b>, since the fingerboard is clear. The string
          change itself is covered in <a href="#/bases/strings">Strings</a>.
        </p>
        <VideoLinks
          items={[
            { label: 'Cleaning your acoustic guitar', query: 'how to clean an acoustic guitar body neck fretboard' },
            { label: 'Cleaning and conditioning the fingerboard', query: 'clean fretboard rosewood ebony guitar conditioner care' },
          ]}
        />
      </>
    ),
  },
  storage: {
    title: 'Storing and transporting',
    goal: 'Choose the right case, travel without nasty surprises, and know what to do with the strings.',
    body: (
      <>
        <SymbolTable
          head={['Protection', 'Who it’s for', 'What it does']}
          rows={[
            ['Hard case', 'Trips, public transport', 'The best protection from knocks; heavier and bulkier.'],
            [
              'Padded gig bag',
              'Getting about on foot, rehearsals',
              'Light and practical; protects from dust and small knocks, much less from a real crushing. The thicker the better.',
            ],
            ['Thin cover', 'Stopgap', 'Mostly protects from dust: not enough for the road.'],
          ]}
        />
        <h3>Car, train, plane</h3>
        <ul>
          <li>
            <b>Car</b>: <b>never</b> leave the guitar in a hot car (sun, summer) or in a very cold one: heat melts the glue and blisters the
            varnish; cold makes the finish crack.
          </li>
          <li>
            <b>After a big temperature swing</b> (winter → heated room): <b>leave the guitar in its closed case</b> for an hour or two
            before opening it, so it adjusts gently.
          </li>
          <li>
            <b>Train</b>: keep it with you, not in a luggage rack where it takes knocks.
          </li>
          <li>
            <b>Plane</b>: the rules vary by airline, and you are not always allowed to take a guitar into the cabin. Find out before you
            travel. In the hold, a <b>hard case</b> is almost essential; some guitarists loosen the strings a little, but not too much, and
            slip padding around the neck and headstock.
          </li>
        </ul>
        <Callout title="Loosen the strings or not?">
          <p>
            For a guitar put away for <b>a few days or weeks</b>: don’t loosen them, it’s pointless and the strings are already stable. For{' '}
            <b>long storage of several months</b>, some people loosen the strings a little (without taking them all off at once); others
            prefer to leave it in tune. What really matters: a case, correct humidity, and no big swings.
            <b> Taking off all the strings at once</b> on some guitars can change the tension on the neck: do it string by string.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Flying with a guitar', query: 'flying with a guitar cabin hold case tips' },
            { label: 'Choosing a case or a gig bag', query: 'hard case vs gig bag acoustic guitar difference' },
          ]}
        />
      </>
    ),
  },
  'small-fixes': {
    title: 'Small, safe adjustments',
    goal: 'Do the simple, risk-free jobs yourself, and spot what needs a pro.',
    body: (
      <>
        <p>These jobs need only the right screwdriver and a gentle touch, and they don’t change the structure of the guitar.</p>
        <h3>To tighten gently</h3>
        <ul>
          <li>
            <b>The tuner nut</b> (around the base of the tuner, on the headstock): if it is loose, the tuner “creaks” or wobbles. A light
            turn with the right wrench, <b>without forcing</b>.
          </li>
          <li>
            <b>The tuner screws</b> (on the back of the headstock): tighten without damaging the wood.
          </li>
          <li>
            <b>The jack nut</b>: if the socket moves in the body, the nut has come loose.
          </li>
          <li>
            <b>Plate screws</b> (the scratchplate, the cover over the electronics on an electric) and <b>strap buttons</b>.
          </li>
        </ul>
        <Callout title="Golden rule">
          <p>
            A small quarter turn at a time. If a screw spins freely, <b>stop</b>: the hole is damaged, and that is a repair to have done (a
            toothpick and wood glue by a pro, for example).
          </p>
        </Callout>
        <h3>Hunting down a rattle</h3>
        <p>A buzz or a “bzzz” often has a simple cause. Work by elimination:</p>
        <ul>
          <li>
            <b>A single string</b>: played open, then fretted. If the noise disappears when you press down, it comes from the <b>fret</b> or
            from the string height (lesson 6).
          </li>
          <li>
            <b>All the strings, open</b>: look at the headstock (loose tuners) and the <b>nut</b> (a worn slot).
          </li>
          <li>
            <b>Something vibrating</b>: tuners, plate, strap, a <b>case lying near the guitar</b>, or even a piece of jewellery or a belt
            buckle. Put your hand on the various parts while playing to find the culprit.
          </li>
          <li>
            <b>Tired or badly fitted strings</b>: they lack intonation and sound “dead”. See <a href="#/bases/strings">Strings</a>.
          </li>
        </ul>
        <h3>Spotting a bridge that is coming unstuck</h3>
        <p>
          On an acoustic, the bridge is <b>glued</b> to the top. Look from the side: if you can slip a <b>sheet of paper or a thin card</b>{' '}
          between the bridge and the top, even on one side only, it is lifting. Don’t pull on it: <b>slacken the strings</b> and see a
          luthier <b>quickly</b>.
        </p>
        <VideoLinks
          items={[
            { label: 'Finding a rattle (buzz)', query: 'guitar buzzing rattle how to find the cause' },
            { label: 'Tightening jack nuts and tuners', query: 'tighten guitar tuners jack nut simple maintenance' },
          ]}
        />
      </>
    ),
  },
  setup: {
    title: 'A luthier’s set-up',
    goal: 'Understand what gets adjusted on a guitar, and why the truss rod is left to a pro.',
    body: (
      <>
        <p>
          A <b>set-up</b>: the luthier brings the guitar to its best playability. Many off-the-shelf new guitars have strings that are too
          high or average intonation: a good set-up changes how enjoyable it is to play, especially for a beginner.
        </p>
        <h3>What gets adjusted</h3>
        <ul>
          <li>
            <b>The action</b>: the height of the strings above the frets. Too high and playing is tiring; too low and it buzzes.
          </li>
          <li>
            <b>The neck curve</b> (“relief”), set by the truss rod.
          </li>
          <li>
            <b>The intonation</b>: accuracy all along the neck. A guitar that is in tune open but off at the 12th fret has an intonation
            problem (position of the bridge / saddle).
          </li>
          <li>
            <b>The frets</b>: worn or uneven, they cause buzzing; they are sanded, levelled or, as a last resort, replaced.
          </li>
          <li>
            <b>The nut</b>: if its slots are too high, the first frets are hard to play; too low or worn, the strings buzz when open.
          </li>
        </ul>
        <h3>The truss rod: don’t touch it without knowing</h3>
        <Figure caption="The truss rod is a metal rod hidden in the neck. Its nut is visible under a cover on the headstock, or in the soundhole, or at the base of the neck depending on the guitar. Points 1 to 5 are the areas to check regularly.">
          <TrussRodFigure />
        </Figure>
        <p>
          The strings pull constantly on the neck and tend to <b>bend it forwards</b>. The truss rod, a steel rod, <b>counterbalances</b>{' '}
          it: tightening it straightens the neck; loosening it allows more bow. So it sets the <b>curve</b>. Turning the wrench a few
          degrees is sometimes enough.
        </p>
        <Callout title="Why you are advised not to touch it alone">
          <p>
            Over-tightening or forcing it can <b>break the rod, crack the fingerboard or damage the neck</b>: an expensive repair. You need
            to know which way to turn, by how much, and to have the right wrench. If the neck seems badly set,{' '}
            <b>have a luthier check it</b> rather than trying yourself.
          </p>
        </Callout>
        <h3>Checking the neck curve yourself</h3>
        <p>
          You can <b>check</b> (without adjusting anything):
        </p>
        <ol>
          <li>Tune the guitar to its normal pitch.</li>
          <li>
            Press the 6th string with one finger at the <b>1st fret</b>, and with your other hand at the <b>14th fret</b> (or where the neck
            meets the body).
          </li>
          <li>
            Look at the gap between the string and the fret around the <b>7th–8th fret</b>.
          </li>
        </ol>
        <Figure caption="The string pressed at both ends acts as a straight edge. In between, you should see a tiny gap (about the thickness of a thin sheet of card, a few tenths of a millimetre).">
          <NeckReliefFigure />
        </Figure>
        <h3>String height at the 12th fret</h3>
        <Figure caption="Measuring the action: between the top of the 12th fret and the underside of the string. On an acoustic, you often find around 2 mm on the 1st string and a little more (about 2.5 mm) on the 6th, but it depends on playing style and model.">
          <ActionFigure />
        </Figure>
        <h3>What you can ask for</h3>
        <p>
          You can ask for a <b>“full set-up”</b>: action, relief, intonation, nut, cleaning the fingerboard, checking the frets, changing
          the strings. Say what your style is (chords, fingers, pick) and what bothers you (“it buzzes on the 3rd string”, “it’s hard at the
          start of the neck”). It is usually done <b>once a year</b>, or when the seasons make the wood move.
        </p>
        <VideoLinks
          items={[
            { label: 'The truss rod explained', query: 'truss rod explained guitar neck relief beginner' },
            {
              label: 'Checking neck relief and string height',
              query: 'check neck relief and string action acoustic guitar',
            },
            { label: 'What is a guitar set-up?', query: 'guitar setup luthier action intonation explained' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  checklist: {
    title: 'Checklist and when to see a luthier',
    goal: 'Have a small care ritual and recognise when to consult a pro.',
    body: (
      <>
        <SymbolTable
          head={['When', 'What', 'Detail']}
          rows={[
            ['After every session', 'Wipe', 'Strings, neck, body; put it in its case or on a stable stand.'],
            ['Every week', 'A quick look', 'Hygrometer (mostly in winter); does the case humidifier need refilling?'],
            ['Every month', 'Quick check', 'Tuners and jack nut tight; bridge well glued; fret ends sticking out? Clean the fingerboard.'],
            [
              'Every 1 to 3 months depending on playing',
              'Strings',
              'Change when they sound dull or no longer hold the tuning. See the “Strings” course.',
            ],
            ['Once a year', 'Set-up', 'A set-up at a luthier (lesson 6), especially if the season or the climate changes.'],
          ]}
        />
        <h3>When to consult without waiting</h3>
        <ul>
          <li>
            A <b>bridge coming unstuck</b> (light showing under the edge).
          </li>
          <li>
            A <b>crack</b> in the top, the sides or the back.
          </li>
          <li>
            A guitar that <b>won’t stay in tune</b> even with new strings.
          </li>
          <li>
            Strings that <b>buzz</b> everywhere or have become very hard to play.
          </li>
          <li>A neck that moves or twists from one season to the next.</li>
          <li>
            After a <b>knock or a fall</b>, even if nothing seems visible.
          </li>
        </ul>
        <Callout title="Choosing your luthier">
          <p>
            Ask what is included in a set-up <b>before</b> handing over the guitar. A good luthier explains what they do and shows you the
            result. If you are unsure about your own guitar, the courses <a href="#/bases/guitars">Choosing a guitar</a> and{' '}
            <a href="#/bases/strings">Strings</a> give you the vocabulary.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'A guitar care routine', query: 'acoustic guitar maintenance routine after every session monthly' },
            { label: 'When to go to a luthier', query: 'when to take your guitar to a luthier tech signs setup' },
          ]}
        />
      </>
    ),
  },
};
