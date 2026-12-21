import { useState } from 'react';
import { panWindow } from '@/ui/neckWindow';
import { Segmented } from '@/ui/Controls';
import { useI18n } from '@/i18n';
import './manche.css';
import { Explorer } from './Explorer';
import { Quiz } from './Quiz';

type Mode = 'explore' | 'quiz';
export function MancheModule() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>('explore');
  const [start, setStart] = useState(0);
  const { minFret, maxFret } = panWindow(start);

  return (
    <>
      <div className="page-title">
        <h1>{t('fretboard.title')}</h1>
        <div className="page-nav">
          <Segmented
            label={t('fretboard.section')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'explore', label: t('fretboard.explore') },
              { value: 'quiz', label: t('fretboard.quiz') },
            ]}
          />
        </div>
      </div>
      {mode === 'explore' ? <Explorer minFret={minFret} maxFret={maxFret} onPan={setStart} /> : <Quiz minFret={minFret} maxFret={maxFret} onPan={setStart} />}
    </>
  );
}
