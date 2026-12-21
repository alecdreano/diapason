import { useState } from 'react';
import { panWindow } from '@/ui/neckWindow';
import { useI18n } from '@/i18n';
import './manche.css';
import { Explorer } from './Explorer';

export function MancheModule() {
  const { t } = useI18n();
  const [start, setStart] = useState(0);
  const { minFret, maxFret } = panWindow(start);

  return (
    <>
      <div className="page-title">
        <h1>{t('fretboard.title')}</h1>
      </div>
      <Explorer minFret={minFret} maxFret={maxFret} onPan={setStart} />
    </>
  );
}
