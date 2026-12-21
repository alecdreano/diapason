import { useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { Segmented } from '@/ui/Controls';
import { useI18n } from '@/i18n';
import './manche.css';
import { Explorer } from './Explorer';
import { Quiz } from './Quiz';

type Mode = 'explore' | 'quiz';
const ZONES = [7, 12] as const;

export function MancheModule() {
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>('explore');
  const [maxFret, setMaxFret] = useState<number>(() => {
    const saved = loadJson<number>('manche.zone', 12);
    if ((ZONES as readonly number[]).includes(saved)) return saved;
    return saved < 12 ? 7 : 12; // ancienne zone 0-5 : on passe à 0-7
  });
  const changeZone = (z: number) => {
    setMaxFret(z);
    saveJson('manche.zone', z);
  };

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
          <div className="mn-zone">
            <span className="eyebrow">{t('fretboard.zone')}</span>
            <Segmented
              label={t('fretboard.zoneAria')}
              value={maxFret}
              onChange={changeZone}
              options={ZONES.map((z) => ({ value: z, label: t('fretboard.frets', { max: z }) }))}
            />
          </div>
        </div>
      </div>
      {mode === 'explore' ? <Explorer maxFret={maxFret} /> : <Quiz maxFret={maxFret} />}
    </>
  );
}
