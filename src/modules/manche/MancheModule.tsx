import { useState } from 'react';
import { loadJson, saveJson } from '@/app/storage';
import { Segmented } from '@/ui/Controls';
import './manche.css';
import { Explorer } from './Explorer';
import { Quiz } from './Quiz';

type Mode = 'explore' | 'quiz';
const ZONES = [5, 7, 12] as const;

export function MancheModule() {
  const [mode, setMode] = useState<Mode>('explore');
  const [maxFret, setMaxFret] = useState<number>(() => {
    const saved = loadJson<number>('manche.zone', 12);
    return (ZONES as readonly number[]).includes(saved) ? saved : 12;
  });
  const changeZone = (z: number) => {
    setMaxFret(z);
    saveJson('manche.zone', z);
  };

  return (
    <>
      <div className="page-title">
        <h1>Le manche</h1>
        <div className="page-nav">
          <Segmented
            label="Section"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'explore', label: 'Explorer' },
              { value: 'quiz', label: 'S’entraîner' },
            ]}
          />
          <div className="mn-zone">
            <span className="eyebrow">Zone</span>
            <Segmented
              label="Zone du manche"
              value={maxFret}
              onChange={changeZone}
              options={ZONES.map((z) => ({ value: z, label: `Frettes 0–${z}` }))}
            />
          </div>
        </div>
      </div>
      {mode === 'explore' ? <Explorer maxFret={maxFret} /> : <Quiz maxFret={maxFret} />}
    </>
  );
}
