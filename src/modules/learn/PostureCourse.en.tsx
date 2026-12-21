import type { ReactNode } from 'react';
import { Callout, Figure, SymbolTable, VideoLinks, GoTo } from './blocks';
import { BalanceTest, LeftHand, RightArm, SeatedFront, SeatedSide, StrapHeights, StrapPins, StrapSteps } from './figures/posture';

/** Version anglaise du cours « Tenir sa guitare et régler la sangle » (corps JSX). */
export const POSTURE_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  why: {
    title: 'Why posture matters',
    goal: 'Understand what good posture changes and remember the golden rules.',
    body: (
      <>
        <p>
          Good posture is not about “looking neat”: it is what lets you <b>play longer, more accurately and without pain</b>. When your body
          is tense or twisted, your fingers tighten up, chords sound bad and you tire quickly.
        </p>
        <ul>
          <li>
            <b>Comfort</b>: you can stay an hour without twisting your back or your wrist.
          </li>
          <li>
            <b>Accuracy</b>: relaxed, well-placed fingers land on the right fret more easily.
          </li>
          <li>
            <b>Prevention</b>: a bad position repeated for months can end up causing pain (shoulder, wrist, back). Repetitive strain
            problems, such as tendinitis, are not rare among musicians.
          </li>
        </ul>
        <Callout title="The four golden rules">
          <ol>
            <li>
              <b>Relax</b>: squeezing hard doesn’t give a better sound. Press just enough for the note to ring.
            </li>
            <li>
              <b>Shoulders down</b>: if they rise towards your ears, something is set up wrong (height, strap, seat).
            </li>
            <li>
              <b>Back supported</b>: straight without being stiff, resting on the chair back or steady on the seat.
            </li>
            <li>
              <b>Breaks</b>: move, breathe, shake out your hands, regularly.
            </li>
          </ol>
        </Callout>
        <p>
          There is no <b>single</b> perfect posture for everyone: bodies and guitars are different. This course gives you reference points;
          adapt them to your body, and rely on one simple rule: <b>if it pulls or hurts, it isn’t the right position</b>.
        </p>
        <VideoLinks
          items={[
            { label: 'Sitting properly with a guitar (beginner)', query: 'guitar posture beginner how to hold your guitar properly' },
            { label: 'Avoiding pain when playing guitar', query: 'guitar avoid wrist shoulder pain posture' },
          ]}
        />
      </>
    ),
  },
  seated: {
    title: 'Holding your guitar seated',
    goal: 'Choose and set up a stable seated posture: folk or classical.',
    body: (
      <>
        <p>
          To start, <b>seated</b> on a chair without armrests is the simplest: both hands are free and the body is steady. The diagrams show
          a <b>right-handed</b> guitarist (the left hand presses the strings, the right strums or plucks). For a <b>left-handed</b> player,
          reverse everything (or get a left-handed guitar).
        </p>
        <h4>The “folk” posture (the most common for an acoustic)</h4>
        <ul>
          <li>
            The guitar rests on the <b>right thigh</b>, the body (the “waist”) against your stomach and chest.
          </li>
          <li>
            The neck points to the left, <b>slightly raised</b> (not pointing at the floor).
          </li>
          <li>Both feet stay flat, knees roughly at hip height.</li>
        </ul>
        <Figure caption="Folk posture, front view: the guitar on the right thigh, the neck slightly raised.">
          <SeatedFront />
        </Figure>
        <h4>The “classical” posture</h4>
        <p>
          The <b>left</b> foot is raised (on a footstool, or with a guitar support fixed to the body), and the guitar rests on the{' '}
          <b>left thigh</b>. The neck rises more (around 45°), which brings the left hand closer to the body and opens it up: this is
          comfortable for technical passages, but less natural for strumming.
        </p>
        <Figure caption="Classical posture: left thigh, left foot on a footstool, neck raised higher.">
          <SeatedFront classical />
        </Figure>
        <h4>Side view: body landmarks</h4>
        <Figure caption="From the side: straight, supported back, shoulders down, head in line, body against your stomach.">
          <SeatedSide />
        </Figure>
        <Callout title="Tip">
          <p>
            Ask yourself: <b>does the guitar almost hold itself up</b>? It should be wedged by your body (thigh, stomach, forearm), not held
            up by your left hand. If your left hand is carrying the guitar, you will struggle to change chords.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Holding your guitar seated, folk posture', query: 'how to hold an acoustic guitar sitting down beginner' },
            { label: 'Classical posture and footstool', query: 'classical guitar posture footstool sitting position' },
          ]}
        />
      </>
    ),
  },
  left: {
    title: 'The left hand',
    goal: 'Place the thumb, wrist and fingers so you can press without effort.',
    body: (
      <>
        <p>
          The left hand (for a right-handed player) changes the notes. Its secret: <b>little force, good placement</b>.
        </p>
        <ul>
          <li>
            <b>Thumb behind the neck</b>, roughly opposite the index and middle fingers, as if gently pinching. It is a support, not a vice.
            It doesn’t stick up over the top of the neck (barring a particular technical choice).
          </li>
          <li>
            <b>Wrist barely bent</b>: try to line it up with the forearm. A sharply bent wrist tires the tendons and makes chords difficult.
          </li>
          <li>
            <b>Curved fingers</b>: they land straight down on the strings, with the <b>fingertip</b>, so as not to touch the neighbouring
            strings.
          </li>
          <li>
            <b>Close to the fret</b>: press just before the metal bar (on the body side), not in the middle of the fret space, not on the
            fret itself. The sound is cleaner and you need less force.
          </li>
          <li>
            <b>Free elbow</b>: it doesn’t stick to your body and doesn’t stick out either; it moves slightly depending on the strings you
            play.
          </li>
        </ul>
        <Figure caption="The left hand in cross-section: thumb behind, fingers curved, fingertips on the fingerboard.">
          <LeftHand />
        </Figure>
        <Callout title="Relaxation test">
          <p>
            Play a chord, then <b>ease the pressure</b> without leaving the strings: your fingers should almost float. Look for the minimum
            pressure that gives a clean sound, and stay there.
          </p>
        </Callout>
        <VideoLinks items={[{ label: 'Left-hand position on guitar', query: 'left hand position guitar thumb curved fingers beginner' }]} />
      </>
    ),
  },
  right: {
    title: 'The right hand and arm',
    goal: 'Rest the forearm, line up the wrist and hold the pick or use your fingers.',
    body: (
      <>
        <p>
          The right hand (for a right-handed player) sets the strings vibrating. Here too, everything starts from <b>good support</b> and a
          relaxed motion.
        </p>
        <ul>
          <li>
            <b>Forearm resting on the edge of the body</b>: the weight of the arm rests on the guitar, without squeezing. It is what holds
            it against your stomach.
          </li>
          <li>
            <b>Wrist in line</b> with the forearm, not bending up or down.
          </li>
          <li>
            <b>Hand over the soundhole</b> or just next to it towards the neck: this is the zone where the sound is generally the most
            balanced. Nearer the bridge it is drier; nearer the neck, rounder.
          </li>
        </ul>
        <Figure caption="The right hand seen from above: the forearm rests on the body, the wrist is straight.">
          <RightArm />
        </Figure>
        <h4>With a pick</h4>
        <p>
          Pinch it between the <b>thumb</b> and the side of the <b>index finger</b>, with only the tip showing. The other fingers are
          relaxed, not clenched in a fist. The motion comes mostly from the <b>wrist</b>, not the whole arm. The pick course covers this in
          detail.
        </p>
        <h4>With your fingers (arpeggios, fingerstyle)</h4>
        <p>
          The thumb (p) takes care of the low strings; the index (i), middle (m) and ring (a) fingers the high strings. The fingers are
          slightly curved, and pluck the string by pulling it a little towards the palm.
        </p>
        <VideoLinks
          items={[
            { label: 'Right hand: arm and wrist position', query: 'right hand guitar forearm wrist position beginner' },
            { label: 'Holding a pick correctly', query: 'how to hold a guitar pick beginner' },
          ]}
        />
      </>
    ),
  },
  strap: {
    title: 'Standing up: what a strap is for',
    goal: 'Understand the role of the strap and where it attaches on an acoustic.',
    body: (
      <>
        <p>
          When you stand, the guitar has no thigh to rest on: it is the <b>strap</b> that carries its weight and frees both your hands. It
          also sets the height at which you play. It is useful even when seated, for some guitarists.
        </p>
        <h4>The attachment points of an acoustic</h4>
        <p>
          You need <b>two attachment points</b>: one at the bottom of the body, one towards the top.
        </p>
        <Figure caption="A: button on the end of the body, at the bottom. At the top, B (cord on the headstock) or C (a second button at the neck heel).">
          <StrapPins />
        </Figure>
        <SymbolTable
          head={['Mark', 'Where', 'Good to know']}
          rows={[
            [
              'A',
              'Button on the end of the body (bottom)',
              'Most acoustics already have one. On an electro-acoustic, the jack socket is often in this button.',
            ],
            [
              'B',
              'Cord around the headstock',
              'A tool-free solution, for a guitar without a second button. The cord goes around the headstock, between the nut and the tuners, under the strings. Choose a soft, clean one so as not to damage the finish.',
            ],
            ['C', 'Second button at the neck heel', 'Sturdier and neater, but the guitar has to be drilled.'],
          ]}
        />
        <Callout title="Careful: don’t improvise">
          <p>
            Fitting or moving a strap button means <b>drilling the wood</b> of the guitar. On an instrument that matters, have it done by a{' '}
            <b>luthier</b> or a music shop: a badly placed hole can’t be undone.
          </p>
        </Callout>
        <Callout title="Safety: strap locks">
          <p>
            A <b>strap lock</b> is a locking system that stops the strap coming off the button (a simple leather loop can slip off). It is
            fitted in place of or on top of the button: again, ask for help if you are unsure. Before you trust it, pull hard on it,{' '}
            <b>with the guitar lying on a bed or a sofa</b>, to check that it holds.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Fitting a strap on an acoustic guitar', query: 'how to put a strap on an acoustic guitar' },
            { label: 'Strap locks: what are they for?', query: 'guitar strap locks how do they work' },
          ]}
        />
      </>
    ),
  },
  adjust: {
    title: 'Adjusting the strap length',
    goal: 'Find the right height, choose your strap and test the setting safely.',
    body: (
      <>
        <p>
          Adjust it <b>standing, in your playing posture</b>, not in front of the mirror looking at the guitar from a distance.
        </p>
        <h4>Two height styles</h4>
        <Figure caption="Short strap (high guitar, at the waist) or long strap (low guitar, on the hips).">
          <StrapHeights />
        </Figure>
        <SymbolTable
          head={['Style', 'Height', 'Who it’s for']}
          rows={[
            [
              'High',
              'Body at stomach height, at the waist',
              'Folk, jazz, classical, beginners: the neck is close and your fingers are comfortable.',
            ],
            ['Low', 'Body on the hips', 'A rock look: striking, but harder on the wrists; best avoided when starting.'],
          ]}
        />
        <h4>Objective criteria (they matter more than style)</h4>
        <ul>
          <li>
            <b>Reaching the neck without raising the left shoulder</b>: you reach the headstock end of the neck without lifting your
            shoulder or stretching your arm.
          </li>
          <li>
            <b>Right wrist not bent</b>: the right hand reaches the strings without bending the wrist.
          </li>
          <li>
            <b>Stable body</b>: it doesn’t rotate or drop when you move.
          </li>
        </ul>
        <h4>Setting it, step by step</h4>
        <Figure caption="1 lengthen · 2 attach · 3 shorten a notch at a time · 4 test.">
          <StrapSteps />
        </Figure>
        <h4>Width and material</h4>
        <ul>
          <li>
            A <b>wider</b> strap spreads the weight over the shoulder: more comfortable for a heavy guitar or long sessions.
          </li>
          <li>
            Fabric, leather, nylon: each has its own feel. A bit of padding helps, and a non-slip underside stops the strap sliding off your
            shoulder.
          </li>
        </ul>
        <h4>Safety: the hands-off test</h4>
        <p>
          <b>First check that the buckle holds</b>: pull hard on each attachment. Then, standing, <b>let go with both hands</b>:
        </p>
        <Figure caption="The guitar should stay roughly in place; if the headstock dives, rebalance it (attachment point, strap).">
          <BalanceTest />
        </Figure>
        <p>
          If the headstock dives, the guitar is badly balanced: the upper attachment point may be too low or badly placed (a cord on the
          headstock pulls worse than a button at the heel). A second button at the heel often solves the problem; leave it to a luthier.
        </p>
        <VideoLinks
          items={[
            { label: 'Setting your strap height properly', query: 'how to adjust guitar strap height standing position' },
            { label: 'Guitar straps: wide or narrow, which material?', query: 'how to choose a guitar strap' },
          ]}
        />
      </>
    ),
  },
  checklist: {
    title: 'Checklist, warm-up and duration',
    goal: 'Have a simple routine before playing and know when to stop.',
    body: (
      <>
        <Callout title="Checklist before playing (30 seconds)">
          <ol>
            <li>Stable seat, feet flat (or a footstool for classical).</li>
            <li>Back supported, shoulders down, head in line.</li>
            <li>Guitar wedged by the thigh, the stomach and the right forearm.</li>
            <li>Neck slightly raised, left thumb behind.</li>
            <li>Wrists lined up with the forearms.</li>
            <li>Standing: strap adjusted, buckle checked, hands-off test done.</li>
          </ol>
        </Callout>
        <h4>A gentle warm-up (2 to 5 minutes)</h4>
        <ul>
          <li>Gently roll your shoulders backwards, then let them go.</li>
          <li>Open and close your hands slowly, shake them out.</li>
          <li>Rotate your wrists in both directions.</li>
          <li>Gently stretch each arm out in front of you, palm facing forward: lightly, without forcing.</li>
          <li>Start by playing open strings or easy notes slowly.</li>
        </ul>
        <h4>Session length</h4>
        <p>
          <b>Short and regular</b> beats long and rare: 15 to 30 minutes a day is more useful than one long session a week. If you play for
          a long time, take a <b>break of about 5 minutes every 20 to 30 minutes</b> (these figures are guidelines, not a rule).
        </p>
        <Callout title="What is normal, and what isn’t">
          <p>
            At first, the fingertips of the left hand are tender: that is normal. By contrast, <b>sharp</b> pain, numbness, tingling or pain
            that <b>persists</b> at rest should not be ignored: stop playing, and if it lasts, <b>see a healthcare professional</b>. This
            course does not replace medical advice.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Warming up your hands before playing guitar',
              query: 'guitar hand warm up exercises before playing gentle',
            },
          ]}
        />
        <GoTo to={['chords', 'technique']} />
      </>
    ),
  },
};
