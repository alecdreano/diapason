import { Suspense, lazy, useState } from 'react';
import './ear.css';
import { useI18n } from '@/i18n';
import { Segmented } from '@/ui/Controls';
import { IntervalDiscover } from './IntervalDiscover';

// Le jeu se charge à la demande, comme sur l'accueil.
const RecognizeGame = lazy(() => import('@/modules/home/games/RecognizeGame').then((m) => ({ default: m.RecognizeGame })));

/** Module « Intervalles » (`#/intervalles`) : fiches à explorer (avec exemples à écouter) et entraînement à les reconnaître. */
export function IntervalsModule() {
  const [tab, setTab] = useState<'discover' | 'train'>('discover');
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t('ear.title')}</h1>
        <Segmented
          label={t('ear.section')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'discover', label: t('ear.tab.discover') },
            { value: 'train', label: t('ear.tab.train') },
          ]}
        />
      </div>
      <div className="ear-stage" key={tab}>
        <Suspense fallback={<p className="muted">{t('ear.loading')}</p>}>{tab === 'discover' ? <IntervalDiscover /> : <RecognizeGame focus="intervals" />}</Suspense>
      </div>
    </>
  );
}
