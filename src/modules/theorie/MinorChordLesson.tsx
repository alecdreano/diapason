import { useState } from 'react';
import { playChord, playNote, stopAll } from '@/audio/engine';
import { usePreferences } from '@/app/preferences';
import { href } from '@/app/router';
import { loadJson, saveJson } from '@/app/storage';
import { MINOR_LESSON_CHORDS as CHORDS, RECIPE_ROOT, RECIPE_ROOT_MIDI } from '@/data/theorie/minorChord';
import { useI18n } from '@/i18n';
import { PlayButton } from '@/ui/PlayButton';
import { CHORD_TYPES, voicingMidi } from '@/theory';
import { EarQuiz, NeckQuiz } from './exercises';
import { LessonDeck, type Card } from './LessonDeck';
import { ChordCard, SemitoneLadder } from './parts';
import { EAR_PASS, EAR_ROUNDS, type Quality } from './quizLogic';

/** Accroche : deux accords, lequel est le plus sombre ? */
function Hear() {
  const { t } = useI18n();
  // Position du mineur tirée une fois par visite de la carte.
  const [minorAt] = useState(() => (Math.random() < 0.5 ? 1 : 2));
  const [pick, setPick] = useState<number | null>(null);
  return (
    <div className="th-quiz">
      <div className="th-answers">
        {[1, 2].map((n) => (
          <div key={n} className="th-pad">
            <PlayButton
              className="btn ghost th-big"
              start={() => playChord(voicingMidi((n === minorAt ? CHORDS.Am : CHORDS.A).voicing), { strumMs: 40 })}
            >
              {t('theorie.hear.chord', { n })}
            </PlayButton>
            <button type="button" className="chip" aria-pressed={pick === n} onClick={() => setPick(n)}>
              {t('theorie.hear.pick', { n })}
            </button>
          </div>
        ))}
      </div>
      <p className="th-verdict" role="status" data-ok={pick === minorAt}>
        {pick !== null && t(pick === minorAt ? 'theorie.hear.right' : 'theorie.hear.wrong', { n: minorAt })}
      </p>
    </div>
  );
}

function Recipe() {
  const { t } = useI18n();
  const intervals = CHORD_TYPES.minor.intervals;
  const midis = intervals.map((iv) => RECIPE_ROOT_MIDI + iv.semitones);
  return (
    <>
      <SemitoneLadder root={RECIPE_ROOT} rootMidi={RECIPE_ROOT_MIDI} intervals={intervals} />
      <div className="th-gaps" aria-hidden="true">
        <span style={{ ['--span' as string]: 3 }}>{t('theorie.recipe.semitones', { n: 3 })}</span>
        <span style={{ ['--span' as string]: 4 }}>{t('theorie.recipe.semitones', { n: 4 })}</span>
      </div>
      <div className="play-row th-center">
        <PlayButton className="btn ghost" start={() => midis.forEach((m, i) => playNote(m, { delay: i * 0.5 }))}>
          {t('theorie.recipe.arpeggio')}
        </PlayButton>
        <PlayButton start={() => playChord(midis)}>{t('theorie.recipe.chord')}</PlayButton>
      </div>
    </>
  );
}

function Switch() {
  const { t } = useI18n();
  const [quality, setQuality] = useState<Quality>('major');
  const chord = quality === 'major' ? CHORDS.A : CHORDS.Am;
  const choose = (q: Quality) => {
    stopAll();
    setQuality(q);
    playChord(voicingMidi((q === 'major' ? CHORDS.A : CHORDS.Am).voicing));
  };
  return (
    <>
      <div className="th-toggle" role="group" aria-label={t('theorie.switch.group')}>
        {(['major', 'minor'] as const).map((q) => (
          <button key={q} type="button" className="chip" aria-pressed={q === quality} onClick={() => choose(q)}>
            {t(`theorie.switch.${q}`)}
          </button>
        ))}
      </div>
      <SemitoneLadder root={RECIPE_ROOT} rootMidi={RECIPE_ROOT_MIDI} intervals={CHORD_TYPES[quality].intervals} />
      <div className="th-chords">
        <ChordCard chord={chord} />
      </div>
    </>
  );
}

function Recap() {
  const { t } = useI18n();
  return (
    <div className="th-recap">
      <p className="th-formula">{t('theorie.recap.line')}</p>
      <p>{t('theorie.recap.text')}</p>
      <p>
        <b>{t('theorie.recap.done')}</b>
      </p>
      <a className="goto-link" href={href('/accords')}>
        {t('theorie.recap.more')}
      </a>
    </div>
  );
}

const PROGRESS_KEY = 'theorie.accords';

export function MinorChordLesson() {
  const { t } = useI18n();
  const { fmt } = usePreferences();
  const cards: Card[] = [
    { id: 'hear', title: t('theorie.hear.title'), text: t('theorie.hear.text'), body: <Hear /> },
    { id: 'recipe', title: t('theorie.recipe.title'), text: t('theorie.recipe.text'), body: <Recipe /> },
    { id: 'switch', title: t('theorie.switch.title'), text: t('theorie.switch.text'), body: <Switch /> },
    {
      id: 'shapes',
      title: t('theorie.shapes.title'),
      text: t('theorie.shapes.text'),
      body: (
        <div className="th-chords">
          {[CHORDS.Am, CHORDS.Em, CHORDS.Dm].map((c) => (
            <ChordCard key={fmt(c.root)} chord={c} />
          ))}
        </div>
      ),
    },
    { id: 'ear', title: t('theorie.ear.title'), text: t('theorie.ear.text', { total: EAR_ROUNDS, pass: EAR_PASS }), body: <EarQuiz /> },
    { id: 'neck', title: t('theorie.neck.title'), body: <NeckQuiz /> },
    { id: 'recap', title: t('theorie.recap.title'), body: <Recap /> },
  ];
  const finish = () => {
    const p = loadJson<{ done: string[] }>(PROGRESS_KEY, { done: [] });
    if (!p.done.includes('mineur')) saveJson(PROGRESS_KEY, { ...p, done: [...p.done, 'mineur'] });
  };
  return <LessonDeck cards={cards} onFinish={finish} />;
}
