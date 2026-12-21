import type { ReactNode } from 'react';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, Photos, GoTo } from './blocks';
import { AmpPanelFigure, PedalOrderFigure, SignalChainFigure } from './figures/amps';

/** Version anglaise du cours « Les amplis » (corps JSX). Contenu de matériel : indicatif. */
export const AMPS_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  role: {
    title: 'What an amp is for',
    goal: 'Understand what an amp does and the path of the sound, from the guitar to the speaker.',
    body: (
      <>
        <p>
          An electric guitar on its own makes almost no noise: its steel strings barely move the air. It is the <b>pickups</b> that sense
          that vibration and turn it into a <b>very weak electrical signal</b>. The <b>amp</b> boosts that signal so that a <b>speaker</b>{' '}
          can turn it into audible sound.
        </p>
        <Figure caption="The path of the signal. The amp is the middle piece, but the speaker matters just as much.">
          <SignalChainFigure />
        </Figure>
        <p>
          One important idea to keep: <b>the amp is part of the instrument</b>. Many guitarists say the amp is “half the sound”. The same
          player, with the same guitar, will sound different through two different amps. An amp does more than turn up the volume: it
          colours the sound, and it responds to the way you play.
        </p>
        <Callout title="The jack cable">
          <p>
            The cable that connects the guitar to the amp is a <b>mono</b> <b>jack</b> cable (6.35 mm, ¼ inch), shielded (it protects the
            fragile signal from interference). It is not a headphone cable: don’t mix them up.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'How a guitar amp works, for beginners',
              query: 'how does an electric guitar amp work beginner',
            },
            {
              label: 'Plugging in your electric guitar for the first time',
              query: 'how to plug in electric guitar amp first time beginner',
            },
          ]}
        />
      </>
    ),
  },
  types: {
    title: 'Types of amps',
    goal: 'Tell tubes, solid-state and modelling apart, combos and heads, and know what suits a beginner.',
    body: (
      <>
        <h4>By technology</h4>
        <SymbolTable
          head={['Type', 'Principle', 'Strengths / limits']}
          rows={[
            [
              'Tube (valve)',
              'Amplification with glass tubes',
              'Lively response to your playing, much-loved distortion. More expensive, heavier, fragile, runs hot, tubes need replacing one day.',
            ],
            [
              'Solid-state',
              'Amplification with electronic components',
              'Sturdy, light, affordable, a very good clean sound. Its distortion is often judged less warm, but that depends a lot on the model.',
            ],
            [
              'Modelling',
              'A digital processor imitates amps and effects',
              'Lots of sounds and effects in one box, headphone output, often easy recording. There can be many settings; the feel under your fingers is more or less close to a real amp depending on the model.',
            ],
          ]}
        />
        <Callout title="“Tubes = better”?">
          <p>
            Not necessarily. Many pros use tubes, but good solid-state or modelling amps are widely used too. To start, what matters is an
            amp you can <b>really use at home</b> and that you feel like switching on.
          </p>
        </Callout>
        <h4>By format</h4>
        <ul>
          <li>
            <b>Combo</b>: the amp and the speaker are in the same cabinet. Simple, the classic choice.
          </li>
          <li>
            <b>Head + cabinet</b>: the “head” holds the electronics, the “cabinet” holds the speakers. They are joined by a speaker cable.
            Bulkier and more expensive; mostly found with experienced players.
          </li>
          <li>
            <b>Mini practice amp</b>: small, low-powered, sometimes battery-powered, with a <b>headphone socket</b> on many models. Ideal
            for practising without disturbing anyone.
          </li>
        </ul>
        <Callout title="Playing with headphones">
          <p>
            A headphone socket mutes the speaker: only you hear yourself. It is handy in the evening, but headphones should also be listened
            to at a moderate volume (see the safety lesson).
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Tube, solid-state or digital amp: the differences',
              query: 'tube vs solid state vs modeling guitar amp differences',
            },
            { label: 'Combo or head and cabinet: what’s the difference', query: 'guitar combo amp vs head and cabinet difference' },
          ]}
        />
      </>
    ),
  },
  power: {
    title: 'Power and speaker',
    goal: 'Know what watts really change and what power to aim for depending on use.',
    body: (
      <>
        <p>
          An amp’s power is measured in <b>watts (W)</b>. A very common misconception: “twice the watts = twice the volume”. In reality you
          need about <b>ten times more power</b> for the sound to seem roughly <b>twice as loud</b> to your ear. Going from 15 W to 30 W is
          noticeable, but less than you would imagine.
        </p>
        <p>
          What power mostly changes is the <b>headroom</b>: the reserve before the sound starts to distort. A powerful amp stays clean at
          high volume; a low-powered amp starts to break up earlier, which can be exactly what you want.
        </p>
        <Callout title="Ballpark figures (indicative)">
          <ul>
            <li>
              <b>At home</b>: an amp of 1 to 20 W is plenty. A small amp sounds good at a reasonable volume; a very big amp often needs to
              be pushed to sound good.
            </li>
            <li>
              <b>Rehearsal</b> with a drummer: around 30 to 50 W is often enough, more if the band plays very loud.
            </li>
            <li>
              <b>On stage</b>: often amplified through the PA; the amp then acts as the guitarist’s monitor. Many gigs are done with 20 to
              50 W, but it depends on the venue and the style.
            </li>
          </ul>
        </Callout>
        <p>
          The <b>speaker</b> plays a huge role in the tone. Its size (often 8, 10 or 12 inches, 12 being very common) and its type change
          the colour of the sound. A combo with a single 12-inch speaker is already a reference point. Models with two or four speakers are
          more imposing and heavier.
        </p>
        <p>
          Finally, remember: an amp is <b>made to be heard at a certain level</b>. A tube amp in particular often sounds its best fairly
          loud; you will find one with a “master” knob that lets you push it into distortion without deafening everyone.
        </p>
        <VideoLinks
          items={[
            { label: 'How many watts for a guitar amp', query: 'how many watts do I need electric guitar amp' },
            { label: 'Amp headroom and power, explained', query: 'guitar amp wattage headroom explained' },
          ]}
        />
      </>
    ),
  },
  panel: {
    title: 'The amp front panel',
    goal: 'Know what each knob on a classic amp does.',
    body: (
      <>
        <p>
          Every amp is different, but you almost always find the same controls. Here is a typical front panel (your amp probably won’t have
          everything, or will have it in a different order).
        </p>
        <Photos>
          <Photo id="ampSmall" caption="A small practice amp." />
          <Photo id="ampPanel" caption="A more complete panel, with effects." />
        </Photos>
        <Figure caption="A typical front panel. Look for these names on your amp; they are often written in English.">
          <AmpPanelFigure />
        </Figure>
        <SymbolTable
          head={['Control', 'In plain words', 'What it does']}
          rows={[
            ['Input', 'Input socket', 'The socket where you plug in the jack cable coming from the guitar.'],
            [
              'Gain / Drive',
              'Gain, distortion',
              'Sets how much distortion the sound has. Low = clean sound; high = “dirty” sound (crunch, distortion).',
            ],
            [
              'Volume / Master',
              'Volume',
              'Sets the amp’s loudness. On some amps there are two knobs: gain (distortion) and master (final volume).',
            ],
            ['Bass', 'Low end', 'The lows: roundness and depth. Too much: the sound gets muddy.'],
            [
              'Mid',
              'Midrange',
              'The “body” of the sound, what makes it stand out in a band. Too little: a hollow sound; too much: a honky sound.',
            ],
            ['Treble', 'High end', 'Brightness and attack. Too much: an aggressive sound that tires the ear.'],
            [
              'Presence',
              'Presence',
              'Adds brightness in the very high frequencies, differently from “Treble”. A bit like a final touch of light.',
            ],
            ['Reverb', 'Reverb', 'Simulates the echo of a room. A little gives space, a lot drowns the sound.'],
            ['Channel', 'Channels', 'Several stored “sounds”. Typically: clean, crunch (slightly distorted), lead (heavily distorted).'],
            ['Standby', 'Standby', 'On tube amps: holds back the high voltage while the tubes warm up or during breaks.'],
          ]}
        />
        <Callout title="A dial from 0 to 10">
          <p>
            Knobs are marked from 0 to 10 (or 1 to 10), but this is <b>not a standard unit</b>: “5” doesn’t mean the same thing from one amp
            to another. They are reference marks for you, not absolute values.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Guitar amp knobs explained',
              query: 'electric guitar amp knobs explained gain volume bass mid treble',
            },
            { label: 'Setting up the clean and crunch channels of an amp', query: 'guitar amp clean crunch lead channels how to use' },
          ]}
        />
      </>
    ),
  },
  setup: {
    title: 'First connections and safety',
    goal: 'Plug in and switch on an amp safely, for the amp and for your ears.',
    body: (
      <>
        <h4>Step by step</h4>
        <ol>
          <li>
            With the <b>amp off</b>, set the <b>volume (master) to 0</b> and the gain low.
          </li>
          <li>
            Plug the jack cable into the <b>guitar</b>, then into the amp’s <b>Input</b>. Set the guitar’s volume to about halfway too.
          </li>
          <li>
            Plug the amp into the mains and <b>switch it on</b> (Power). If it is a tube amp, let it <b>warm up for a minute or two</b>,
            then switch Standby to “on” if your amp has one.
          </li>
          <li>
            Play a few notes and <b>turn the volume up very gradually</b> to a comfortable level.
          </li>
          <li>
            When you finish: <b>turn the volume down</b>, set Standby to hold (if there is one), then switch the amp off. Unplug the cable
            from the guitar before putting it away.
          </li>
        </ol>
        <Callout title="Safety rules never to forget">
          <ul>
            <li>
              <b>A tube amp must never run without a speaker (or load) connected</b>: it can seriously damage it. Check the speaker cable of
              a head, and don’t switch it on “just to see”.
            </li>
            <li>
              <b>Never touch the inside</b> of an amp, even when it is off and unplugged: the capacitors in a tube amp can hold a dangerous
              voltage. Have a technician do it.
            </li>
            <li>
              Let a tube amp <b>cool down</b> before moving it, and don’t cover it (it gets hot).
            </li>
            <li>A damaged jack cable can crackle or cut out: replace it at the first doubt.</li>
            <li>Avoid extension leads and overloaded sockets; keep the amp away from liquids.</li>
          </ul>
        </Callout>
        <Callout title="Protect your ears">
          <p>
            Damage caused by loud sound is <b>permanent</b> and often invisible at first (ringing, a feeling of “blocked” ears after a
            rehearsal). Play at a <b>moderate volume</b>, take breaks, and use <b>earplugs</b> designed for music at rehearsals or gigs. You
            should be able to talk normally next to the amp.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Switching a tube amp on and off (standby)', query: 'tube amp standby switch how to turn on and off' },
            { label: 'Protecting your ears as a musician: earplugs', query: 'musician earplugs hearing protection rehearsal' },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  tone: {
    title: 'Dialling in a sound',
    goal: 'Start from a basic setting to get a clean, crunch or distorted sound, then adjust by ear.',
    body: (
      <>
        <p>
          There is <b>no universal right setting</b>: the amp, the guitar, the room and your taste change everything. Here are some{' '}
          <b>starting points</b> on a dial from 0 to 10, to be corrected by ear. Always start at a moderate volume.
        </p>
        <SymbolTable
          head={['Sound', 'Gain', 'Bass / Mid / Treble']}
          rows={[
            ['Clean', 'Low (1–3)', 'Around 5 / 5 / 5, a little reverb. Treble slightly more open if the sound is dull.'],
            [
              'Crunch',
              'Medium (4–6)',
              'Bass 4–5, mid 5–6, treble 5. The sound “bites” when you pick hard and cleans up when you play softly.',
            ],
            ['Distorted', 'High (7–9)', 'Bass 4, mid 5–6, treble 5. Avoid too much bass: the distortion turns muddy.'],
          ]}
        />
        <Callout title="Tone-shaping by subtracting">
          <p>
            When you don’t like a sound, your first reflex may be to <i>add</i> (more treble, more bass). Try <b>taking away</b> instead: a
            sound too harsh? Turn down the treble rather than turning up the bass. A muddy sound? Turn down the bass. A honky sound? Turn
            down the mids. You end up with a clearer sound that is easier on the ears.
          </p>
        </Callout>
        <h4>Don’t neglect your guitar</h4>
        <ul>
          <li>
            The <b>guitar’s volume knob</b> affects the distortion: turn it down a little and a distorted sound cleans up, turn it up and it
            gets dirtier. The same amp setting thus gives you several sounds.
          </li>
          <li>
            The <b>pickup selector</b> changes the colour: neck pickup = rounder and warmer, bridge pickup = more biting and bright, middle
            position = a compromise.
          </li>
          <li>
            The way you <b>play</b> (soft or hard attack) matters as much as the knobs.
          </li>
        </ul>
        <Callout title="Method">
          <p>
            Set the gain first, then the volume, then the EQ. Adjust <b>one knob at a time</b>, and listen with a song you know well. If
            possible, check the sound at a volume close to the one you will use at rehearsal.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Setting a clean tone on your amp', query: 'how to set clean tone electric guitar amp beginner' },
            { label: 'Setting a crunch and distorted tone', query: 'how to dial in crunch and distortion guitar amp settings' },
          ]}
        />
      </>
    ),
  },
  pedals: {
    title: 'Effects pedals: the basics',
    goal: 'Recognise the common pedals and know the classic order of the chain.',
    body: (
      <>
        <p>
          A pedal sits between the guitar and the amp: you plug one jack cable into one side (from the guitar), another into the other (to
          the amp), and switch it on with your foot. Here are the most common ones.
        </p>
        <SymbolTable
          head={['Pedal', 'Also called', 'What it does']}
          rows={[
            [
              'Drive',
              'Overdrive / Distortion',
              'Adds distortion. Overdrive is softer, distortion more aggressive; the names vary from brand to brand.',
            ],
            ['Delay', 'Echo', 'Repeats the notes, like an echo: one control sets the speed, another the number of repeats.'],
            ['Reverb', 'Reverb', 'Simulates the acoustics of a room, from a small space to a cathedral.'],
            ['Chorus', 'Chorus', 'Slightly doubles the sound to thicken it and make it “shimmer”.'],
            ['Wah', 'Wah-wah', 'A rocking pedal that sweeps the frequencies and gives a “wah” effect. An expressive pedal.'],
            ['Tuner', 'Tuner', 'A tuner in the chain: you switch it on to tune and it mutes the sound (useful on stage).'],
          ]}
        />
        <Photo id="pedalboard" caption="A real pedalboard: the pedals are laid out in signal order." />
        <Figure caption="The most common order. It is not a law: some players swap them for a particular sound, and you can experiment.">
          <PedalOrderFigure />
        </Figure>
        <p>
          Why this order? Effects that <b>change the colour</b> (wah, drive) come first; <b>space</b> effects (delay, reverb) come last, so
          that the echo repeats the sound that is already distorted, not the other way round. A delay placed before a drive gives a messier
          result.
        </p>
        <Callout title="The effects loop">
          <p>
            Many amps have an <b>effects loop</b> (Send / Return): you put delay and reverb there, <i>after</i> the preamp, so they are not
            squashed by the amp’s distortion. You don’t need one to get started.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'Effects pedals for beginners', query: 'guitar effects pedals for beginners explained' },
            { label: 'Guitar pedal order', query: 'guitar pedal order signal chain' },
          ]}
        />
      </>
    ),
  },
  care: {
    title: 'Care, troubleshooting and your first purchase',
    goal: 'Solve common little problems and choose a first amp methodically.',
    body: (
      <>
        <h4>Simple troubleshooting</h4>
        <SymbolTable
          head={['Symptom', 'Likely cause', 'What to do']}
          rows={[
            [
              'Hum, buzzing',
              'Interference (lighting, screen, mains), poor-quality cable, single-coil pickups',
              'Move away from the screen or lamp, change the cable or the socket; the noise often drops when you turn the guitar.',
            ],
            [
              'Crackling when you move the cable',
              'Worn jack or cable, poor contact',
              'Change the cable; clean the socket or have it checked if the problem persists.',
            ],
            ['Crackle when turning a knob', 'Dirty potentiometer', 'Have a technician clean it.'],
            ['No sound', 'Cable unplugged, volume at 0, amp on standby', 'Check these three things, then try another cable.'],
            [
              'Sound fading, making stray noises (tube amp)',
              'Tubes wearing out',
              'Tubes are consumables: have a technician check or replace them.',
            ],
          ]}
        />
        <Callout title="When to stop">
          <p>
            Burning smell, smoke, sparks, a loud pop: <b>switch off and unplug</b>, then see a technician. Don’t take anything apart
            yourself.
          </p>
        </Callout>
        <p>
          Day to day: dust with a dry cloth, don’t put anything on top, store cables without bending them too tightly, and protect the amp
          from damp and heat.
        </p>
        <h4>Choosing your first amp</h4>
        <ul>
          <li>
            <b>Where will you play?</b> At home: a small amp (a few watts up to about 20 W) is enough.
          </li>
          <li>
            <b>Headphone socket</b>: handy if you play in the evening or in a flat.
          </li>
          <li>
            <b>A good clean sound</b> and a decent distorted sound: try both.
          </li>
          <li>
            <b>Simple controls</b>: gain, volume, three EQ knobs. The many menus are for later.
          </li>
          <li>
            <b>Try it with a guitar</b> in a shop, at a realistic volume, and compare at least two or three models.
          </li>
          <li>
            <b>Budget</b>: prefer a second-hand or a serious entry-level model over the lowest price at any cost. Check the condition before
            buying second-hand.
          </li>
        </ul>
        <VideoLinks
          items={[
            { label: 'Choosing your first electric guitar amp', query: 'how to choose your first electric guitar amp beginner' },
            { label: 'Amp noise and hum: what to do', query: 'guitar amp noise hum buzz fix' },
          ]}
        />
      </>
    ),
  },
};
