import type { ReactNode } from 'react';
import {
  CENTER_PAN_DB,
  EXPORT_EXAMPLE,
  bufferLatencyMs,
  bytesToMB,
  compressedSizeBytes,
  dbToAmplitude,
  dynamicRangeDb,
  pcmSizeBytes,
  roundTripLatencyMs,
} from '@/data/courseRecording';
import { Callout, Figure, SymbolTable, VideoLinks, Photo, GoTo } from './blocks';
import { LevelScaleFigure, MicPlacementFigure, SignalChainFigure } from './figures/recording';

/** Number with an English decimal point. */
const n = (x: number, digits = 1): string => x.toFixed(digits);

const WAV_3MIN = bytesToMB(pcmSizeBytes(EXPORT_EXAMPLE.rate, EXPORT_EXAMPLE.bits, EXPORT_EXAMPLE.channels, EXPORT_EXAMPLE.seconds));
const MP3_3MIN = bytesToMB(compressedSizeBytes(EXPORT_EXAMPLE.mp3Kbps, EXPORT_EXAMPLE.seconds));

/** Version anglaise des leçons « S’enregistrer sur ordinateur », par identifiant de leçon. */
export const RECORDING_EN: Record<string, { title: string; goal: string; body: ReactNode }> = {
  chain: {
    title: 'What you need',
    goal: 'Understand the path of the sound, from your guitar to your computer.',
    body: (
      <>
        <p>
          Recording means turning the sound of your guitar into a <b>file</b> on your computer. In between there is a chain of a few links.
          Once you know it, the rest of the course falls into place.
        </p>
        <Photo id="interface" caption="A USB audio interface: this is where you plug in the guitar or the microphone." />
        <Figure caption="Each link has a precise role. The audio interface is the centrepiece.">
          <SignalChainFigure />
        </Figure>
        <SymbolTable
          head={['Link', 'Role', 'Examples']}
          rows={[
            ['Source', 'produces the sound', 'steel-string acoustic, electro-acoustic, electric'],
            ['Pickup', 'turns the sound into an electrical signal', 'microphone, built-in piezo pickup, jack output'],
            ['Audio interface', 'amplifies the signal and converts it to digital', 'a small box connected by USB'],
            ['Software (DAW)', 'records, organises, mixes', 'Audacity, GarageBand, Reaper…'],
            ['Monitoring', 'lets you hear yourself', 'closed-back headphones, speakers'],
          ]}
        />
        <Callout title="The bare minimum to get started">
          <p>
            A computer, free software, a pair of <b>headphones</b>, and a way to pick up your guitar: a USB microphone, or an
            electro-acoustic / electric plugged into an interface. You do not have to buy everything at once: start small and upgrade later.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Beginner home studio: the gear to record a guitar',
              query: 'beginner home studio gear to record guitar',
            },
          ]}
        />
      </>
    ),
  },
  interface: {
    title: 'The audio interface',
    goal: 'Know what an audio interface is for and what is on its sockets.',
    body: (
      <>
        <p>
          A computer handles numbers, not vibrations. The <b>audio interface</b> is the bridge: it receives the signal from your guitar or
          microphone, <b>amplifies</b> it, then <b>converts it into numbers</b> (analogue-to-digital converter). It also does the reverse
          for your headphones.
        </p>
        <SymbolTable
          head={['Element', 'Common name', 'What it is for']}
          rows={[
            ['XLR input', 'mic input', 'plug in a microphone; it contains a mic preamp'],
            ['Hi-Z jack input', 'instrument input', 'plug an electric or electro-acoustic guitar straight in with a jack cable'],
            ['Gain knob', 'input level', 'sets how strong the signal sent to the computer is (see the lesson on levels)'],
            ['+48 V', 'phantom power', 'powers condenser microphones through the XLR cable'],
            ['Headphone output', 'headphones + volume', 'listen to what you play through a good converter'],
            ['USB', 'link to the computer', 'sends the sound to the computer and often powers the interface'],
          ]}
        />
        <Callout title="Hi-Z: why a special input?">
          <p>
            An electric guitar or a piezo delivers a <b>high-impedance</b> signal (“Hi-Z”). On a regular line or mic input, the sound
            becomes dull and weak. The <b>instrument</b> input is built for it: plug your guitar in there, not into the XLR input.
          </p>
        </Callout>
        <p>
          <b>Phantom power (+48 V)</b>: condenser microphones need it to work. It travels through the XLR cable. Switch it on{' '}
          <b>only if your mic needs it</b> (read its spec sheet), and plug the mic in <i>before</i> switching it on. Some older or ribbon
          microphones can be damaged: if in doubt, leave it off.
        </p>
        <h4>Why not the computer’s headphone socket?</h4>
        <ul>
          <li>A computer’s mic input is made for voice in video calls: poor quality, plenty of background noise.</li>
          <li>It has no good preamp, no instrument input, and no precise gain control.</li>
          <li>
            The <b>delay</b> between what you play and what you hear (latency) is often harder to control there.
          </li>
        </ul>
        <Callout title="The simple alternative: a USB microphone">
          <p>
            A <b>USB microphone</b> has the converter built in: you plug it straight into the computer, no interface needed. It is very
            handy for starting out with an acoustic guitar. The limits: one mic at a time, and you cannot plug an electric guitar into it.
            If you want to grow (several sources, electric), an interface offers more possibilities.
          </p>
        </Callout>
        <VideoLinks
          items={[
            { label: 'What is an audio interface? (beginner)', query: 'what is an audio interface what does it do beginner' },
            { label: '48V phantom power explained', query: 'phantom power 48V explained beginner' },
          ]}
        />
      </>
    ),
  },
  acoustic: {
    title: 'Recording an acoustic guitar',
    goal: 'Place a microphone and prepare the room for a natural sound.',
    body: (
      <>
        <h4>Two main families of microphones</h4>
        <SymbolTable
          head={['Type', 'In a nutshell', 'For a steel-string acoustic']}
          rows={[
            [
              'Condenser',
              'sensitive, detailed, picks up fine high frequencies; needs +48 V (except USB mics)',
              'the classic choice for an acoustic: a precise, open sound',
            ],
            [
              'Dynamic',
              'rugged, less sensitive, no phantom power',
              'less detail, but picks up less of the room; useful in an untreated room',
            ],
          ]}
        />
        <h4>Placement</h4>
        <p>
          There is no “magic” position: <b>every guitar and every room sounds different</b>. But here is a good starting point:
        </p>
        <Figure caption="Starting point: mic 15–30 cm away, aimed at where the neck meets the body (around the 12th fret).">
          <MicPlacementFigure />
        </Figure>
        <ul>
          <li>
            Place the mic <b>15 to 30 cm</b> away. Closer: more bass and detail, but more sensitive to small playing noises. Further: more
            room, an airier but more distant sound.
          </li>
          <li>
            Aim at <b>where the neck meets the body</b>, not the soundhole: right in front of the soundhole the bass builds up and the sound
            quickly turns “boomy”.
          </li>
          <li>
            <b>Experiment</b>: record ten seconds, listen on headphones, move the mic a few centimetres, repeat. It is the most useful habit
            there is.
          </li>
        </ul>
        <h4>The room</h4>
        <ul>
          <li>An empty room with bare walls gives a lot of echo (reverb): curtains, rugs, a sofa, books or cushions help.</li>
          <li>Switch off whatever makes noise: fan, heating, fridge if you can, a window open onto the street.</li>
          <li>Move the computer away from the mic if its fan is audible.</li>
        </ul>
        <Callout title="Electro-acoustic: the built-in piezo pickup">
          <p>
            Many electro-acoustics have a <b>piezo</b> pickup under the bridge. You can plug the guitar into the interface’s instrument
            (Hi-Z) input: it is very simple, with no room to worry about. The sound is more “electric” and less natural than with a mic.
            Tip: record both (mic + piezo on two tracks) and blend to taste when mixing.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Where to place the mic to record an acoustic guitar',
              query: 'acoustic guitar microphone placement home studio recording',
            },
            {
              label: 'Improving a room’s acoustics for recording (on a budget)',
              query: 'cheap acoustic treatment home studio beginner',
            },
          ]}
        />
      </>
    ),
  },
  electric: {
    title: 'Recording an electric guitar',
    goal: 'Choose between plugging in directly and miking the amp.',
    body: (
      <>
        <p>For an electric guitar, there are three main options. None is “the best”: they suit different situations.</p>
        <SymbolTable
          head={['Method', 'Principle', 'Pros / limits']}
          rows={[
            [
              'DI + amp simulator',
              'guitar → jack cable → interface Hi-Z input; the amp sound is recreated by software',
              'silent (neighbours, night-time), very simple, many sounds; the result depends on the simulator',
            ],
            [
              'Mic in front of the amp',
              'a microphone is placed in front of the amp’s speaker',
              'the “real” amp sound; you need to be able to play loud, and the room matters',
            ],
            [
              'USB multi-effects pedal',
              'some pedals are also an interface: a USB cable to the computer',
              'convenient and all-in-one; check that the model supports USB audio',
            ],
          ]}
        />
        <h4>Mic in front of the amp</h4>
        <ul>
          <li>
            Place the mic <b>very close to the speaker</b> (a few centimetres, often right against the grille).
          </li>
          <li>
            At the <b>centre</b> of the speaker (the dust cap): a brighter, more aggressive sound. Towards the <b>edge</b> of the cone:
            rounder and softer. In between: a good compromise.
          </li>
          <li>A dynamic mic is the usual choice here: it handles loud volumes.</li>
          <li>Move the mic a few centimetres: on an amp, it changes a lot.</li>
        </ul>
        <Callout title="DI and “re-amping”">
          <p>
            A pro trick that anyone can use: record the guitar <b>with no effects</b>, straight in. Later you can change the virtual amp
            sound after the fact, without replaying the take.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Recording an electric guitar straight into the interface',
              query: 'record electric guitar direct into audio interface amp simulator beginner',
            },
            {
              label: 'Miking a guitar amp: where to place the mic',
              query: 'how to mic a guitar amp speaker cone centre edge placement',
            },
          ]}
        />
      </>
    ),
  },
  daw: {
    title: 'Recording software (DAW)',
    goal: 'Know the basics: tracks, arming, click, headphones.',
    body: (
      <>
        <p>
          Recording software is called a <b>DAW</b> (“digital audio workstation”). A few examples, in no particular order:
        </p>
        <ul>
          <li>
            <b>Audacity</b>: free and open source; simple for recording and cutting.
          </li>
          <li>
            <b>GarageBand</b>: provided free with Apple computers (Mac), easy to pick up.
          </li>
          <li>
            <b>Reaper</b>: a full-featured program offered with an evaluation period; the licence is paid afterwards.
          </li>
        </ul>
        <Callout title="A word of caution">
          <p>
            Offers, versions and terms (free, trial, licence) change. Read the terms on the official website before installing, and always
            download from the publisher’s own page.
          </p>
        </Callout>
        <h4>Words to know</h4>
        <SymbolTable
          head={['Word', 'Meaning', 'Good to know']}
          rows={[
            ['Track', 'a recorded “layer”', 'one track per instrument or per take'],
            ['Arm', 'switch on recording for a track', 'a round, often red button: without it, nothing is recorded'],
            ['Input', 'the interface socket in use', 'choose it in the track settings (input 1, 2…)'],
            ['Click', 'the software’s metronome', 'keeps you in time, essential with several tracks'],
            ['Project', 'the file that holds all the tracks', 'save it regularly'],
          ]}
        />
        <p>
          In the software’s audio settings, choose your <b>interface</b> as both input <i>and</i> output, otherwise the sound comes out of
          the computer’s speakers. Wear <b>headphones</b>: if the click comes out of speakers, the mic will pick it up.
        </p>
        <VideoLinks
          items={[
            { label: 'Recording your guitar with Audacity (beginner tutorial)', query: 'Audacity record guitar tutorial beginner' },
            { label: 'Recording a guitar with GarageBand', query: 'GarageBand record acoustic guitar tutorial' },
            { label: 'Getting started with Reaper', query: 'Reaper tutorial beginner record guitar' },
          ]}
        />
      </>
    ),
  },
  levels: {
    title: 'Levels: not too loud, not too quiet',
    goal: 'Set the gain to avoid digital clipping.',
    body: (
      <>
        <p>
          <b>Gain</b> sets the strength of the signal at the input. In digital audio there is a hard limit: <b>0 dBFS</b>. Beyond it, the
          sound is <b>clipped</b>: the tips of the waveform are cut off, creating a harsh distortion that is <b>impossible to fix</b>{' '}
          afterwards.
        </p>
        <Figure caption="Aim for peaks (the loudest tips) between −12 and −6 dBFS: plenty of headroom, without too much noise.">
          <LevelScaleFigure />
        </Figure>
        <h4>The decibel (dB), without fear</h4>
        <p>
          dBFS measures the level relative to the maximum possible (0). So everything is <b>negative</b>: the closer to 0, the louder. A
          change of 6 dB doubles (or halves) the amplitude of the signal.
        </p>
        <SymbolTable
          head={['Level', 'Relative amplitude', 'Landmark']}
          rows={[
            ['0 dBFS', n(dbToAmplitude(0), 2), 'maximum: beyond it, clipping'],
            ['−6 dBFS', n(dbToAmplitude(-6), 2), 'about half the maximum'],
            ['−12 dBFS', n(dbToAmplitude(-12), 2), 'about a quarter'],
            ['−20 dBFS', n(dbToAmplitude(-20), 2), 'a tenth'],
          ]}
        />
        <Callout title="Why not as loud as possible?">
          <p>
            In 24-bit, the theoretical dynamic range is about {n(dynamicRangeDb(24), 0)} dB: a signal at −12 dBFS is still far above the
            noise floor. So you have <b>nothing to gain</b> from getting close to 0, and a lot to lose if a louder note comes along.
          </p>
        </Callout>
        <h4>How to set it</h4>
        <ol>
          <li>Play the loudest part of the song, exactly as you will really play it.</li>
          <li>
            Turn the interface’s <b>gain</b> until you see the peaks sit between −12 and −6 dBFS in the software.
          </li>
          <li>Keep some headroom: you will probably play louder “for real” than during the test.</li>
          <li>Most interfaces have a light that turns red when the signal clips: if it does, turn the gain down.</li>
        </ol>
        <VideoLinks
          items={[
            {
              label: 'Setting the input gain for recording (levels, dBFS)',
              query: 'set input gain recording levels dBFS clipping beginner',
            },
          ]}
        />
      </>
    ),
  },
  latency: {
    title: 'Latency and audio settings',
    goal: 'Understand the delay between what you play and what you hear, and reduce it.',
    body: (
      <>
        <p>
          <b>Latency</b> is the small delay between the moment you play and the moment you hear yourself in the headphones, when the sound
          goes through the computer. From around ten milliseconds it starts to bother you; beyond that, playing in time becomes a chore.
        </p>
        <h4>The buffer</h4>
        <p>
          The computer processes sound in small packets of samples: the <b>buffer</b>. The bigger it is, the more reliable the processing,
          but the more the delay grows:
        </p>
        <p>
          <b>latency (ms) = buffer size ÷ sample rate × 1000</b>
        </p>
        <SymbolTable
          head={['Buffer at 48 kHz', 'Latency of one buffer', 'Round trip (≈ input + output)']}
          rows={[
            ['64 samples', `${n(bufferLatencyMs(64, 48000))} ms`, `${n(roundTripLatencyMs(64, 48000))} ms`],
            ['128 samples', `${n(bufferLatencyMs(128, 48000))} ms`, `${n(roundTripLatencyMs(128, 48000))} ms`],
            ['256 samples', `${n(bufferLatencyMs(256, 48000))} ms`, `${n(roundTripLatencyMs(256, 48000))} ms`],
            ['1024 samples', `${n(bufferLatencyMs(1024, 48000))} ms`, `${n(roundTripLatencyMs(1024, 48000))} ms`],
          ]}
        />
        <p>Converters and the driver add a little: these are low estimates. For comparison, sound travels about 3.4 m in 10 ms.</p>
        <h4>Good starting settings</h4>
        <ul>
          <li>
            <b>Sample rate</b>: 44.1 kHz or 48 kHz is plenty. Pick one and stick with it for the whole project.
          </li>
          <li>
            <b>Bit depth</b>: 24-bit for recording (more room on levels).
          </li>
          <li>
            <b>Buffer</b>: small (64–128) for <b>recording</b>, large (512–1024) for <b>mixing</b> when you no longer have to play. If you
            hear crackles, increase it.
          </li>
        </ul>
        <Callout title="Direct monitoring">
          <p>
            Many interfaces have a <b>Direct Monitor</b> button: the sound goes in and comes straight out in your headphones,{' '}
            <b>instantly</b>, without going through the computer. No felt latency. Careful: do not also listen to the software’s track at
            the same time, or you will hear an echo.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Audio latency: buffer size and direct monitoring explained',
              query: 'audio latency buffer size direct monitoring audio interface',
            },
          ]}
        />
      </>
    ),
  },
  take: {
    title: 'Your first take, step by step',
    goal: 'Record a simple song, on several tracks if you like.',
    body: (
      <>
        <ol>
          <li>
            <b>Tune your guitar</b> (see Diapason’s tuner). An out-of-tune guitar is hard to rescue afterwards.
          </li>
          <li>
            <b>Plug everything in</b>, put on the headphones, select the interface in the software, and <b>arm</b> a track on the right
            input.
          </li>
          <li>
            <b>Set the gain</b> while playing loudly, with peaks between −12 and −6 dBFS.
          </li>
          <li>
            <b>Turn on the click</b> at a comfortable tempo (slower than you think) with one bar of count-in.
          </li>
          <li>
            <b>Record several takes</b> of the same passage, without stopping at the first mistake: count the slips, keep going, start
            again.
          </li>
          <li>
            <b>Listen back</b> on headphones, <b>keep the best one</b> and delete the rest (or keep them as spares).
          </li>
        </ol>
        <h4>Going multi-track</h4>
        <ul>
          <li>
            <b>Rhythm first</b>: chords or an arpeggio for the whole song, on one track. This is the foundation.
          </li>
          <li>
            <b>Then a solo or a melody</b> on a new track, listening to yourself play the first one.
          </li>
          <li>
            <b>Double tracking</b>: record the same rhythm part twice on two tracks, then pan them left and right. It “widens” the sound.
            The two takes will not be identical, which is precisely what creates the effect.
          </li>
        </ul>
        <Callout title="Do not chase perfection">
          <p>
            A lively take with a small imperfection beats a stiff “perfect” take redone twenty times. The goal of this first time:{' '}
            <b>finish a recording</b>. You improve by making lots of them, not by endlessly retouching the same one.
          </p>
        </Callout>
        <VideoLinks
          items={[
            {
              label: 'Recording several takes and tracks (rhythm + solo)',
              query: 'record guitar multitrack rhythm solo double tracking beginner',
            },
          ]}
        />
        <GoTo to="home" />
      </>
    ),
  },
  mix: {
    title: 'Basic mixing, exporting and pitfalls',
    goal: 'Balance your tracks, export a file and avoid common mistakes.',
    body: (
      <>
        <h4>A simple mix in four moves</h4>
        <ul>
          <li>
            <b>Volume</b>: balance each track so everything stays audible, without the total going above 0 dBFS.
          </li>
          <li>
            <b>Panning (pan)</b>: place the tracks between left and right. In the centre, a track is shared equally; with constant-power
            panning, each side gets about {n(CENTER_PAN_DB)} dB. For a double track: one take on the left, the other on the right.
          </li>
          <li>
            <b>Gentle EQ</b>: if the sound is “muddy”, cut a little bass; if it is dull, lift the highs slightly. Small changes (a few dB):
            a good mic position beats harsh EQ.
          </li>
          <li>
            <b>Light reverb</b>: a little space brings life, too much drowns the sound. When in doubt, turn it down.
          </li>
        </ul>
        <h4>Exporting</h4>
        <SymbolTable
          head={['Format', 'What it is for', 'Example: 3 min, stereo']}
          rows={[
            ['WAV', 'maximum quality, archiving, working with others', `≈ ${n(WAV_3MIN)} MB (44.1 kHz, 16-bit)`],
            ['MP3', 'sharing, sending, listening on a phone', `≈ ${n(MP3_3MIN)} MB (192 kbit/s)`],
          ]}
        />
        <p>
          WAV is uncompressed: its size is sample rate × bytes per sample × number of channels × duration. It weighs about 10.6 MB per
          minute in stereo 44.1 kHz / 16-bit. A 24-bit recording weighs one and a half times as much.
        </p>
        <Callout title="My advice">
          <p>
            Always keep a <b>WAV</b> of your final version, and make the MP3 from it for sharing.
          </p>
        </Callout>
        <h4>Common pitfalls</h4>
        <SymbolTable
          head={['Problem', 'Likely cause', 'What to do']}
          rows={[
            [
              'Background hiss',
              'fan, heating, gain too high, noisy room',
              'switch off the source, move the mic closer, turn the gain down',
            ],
            ['Buzz / hum', 'poor cable, ground loop, laptop power supply', 'change cable or socket, unplug the charger to test'],
            ['Feedback (howl)', 'mic picking up the speakers', 'listen on headphones, move the mic away'],
            ['Distorted sound', 'gain too high (clipping)', 'turn the gain down and start again'],
            ['Empty track', 'track not armed or wrong input', 'check the arming and the input'],
            ['Lost project', 'crash with no saved copy', 'save the project often, keep a backup'],
          ]}
        />
        <VideoLinks
          items={[
            {
              label: 'Basic mixing for beginners: volume, pan, EQ, reverb',
              query: 'beginner mixing guitar volume panning EQ reverb',
            },
            { label: 'WAV or MP3: which format to export', query: 'export WAV or MP3 difference quality' },
          ]}
        />
      </>
    ),
  },
};
