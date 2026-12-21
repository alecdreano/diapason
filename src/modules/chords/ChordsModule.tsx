import { useEffect, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { Segmented } from '@/ui/Controls';
import { ChordExplorer } from './ChordExplorer';
import { ChordGallery } from './ChordGallery';
import { ChordPractice } from './ChordPractice';
import { KeysTool } from '@/modules/keys/KeysTool';
import { COMMON_ROOTS } from '@/theory';
import './chords.css';
import { INITIAL_SELECTION, SIMPLE_TYPES, type Selection } from './selection';

type Mode = 'explore' | 'gallery' | 'keys' | 'practice';

export function ChordsModule({ initialMode = 'explore' }: { initialMode?: Mode }) {
  const { expert } = usePreferences();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [selection, setSelection] = useState<Selection>(INITIAL_SELECTION);

  // Si le mode expert est désactivé alors qu'un type avancé est affiché, on revient à « majeur ».
  useEffect(() => {
    if (!expert && !SIMPLE_TYPES.includes(selection.type)) setSelection((cur) => ({ ...cur, type: 'major', positionId: null, from: null }));
  }, [expert, selection.type]);

  // Quand on change de type depuis l'explorateur, on retient l'ancien pour montrer « ce qui change ».
  const select = (patch: Partial<Selection>) =>
    setSelection((cur) => {
      const next = { ...cur, ...patch };
      if (patch.type !== undefined && patch.type !== cur.type && patch.from === undefined) next.from = cur.type;
      return next;
    });

  return (
    <>
      <div className="page-title">
        <h1>Les accords</h1>
        <Segmented
          label="Section"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'explore', label: 'Explorer' },
            { value: 'gallery', label: 'Galerie' },
            { value: 'practice', label: 'S’entraîner' },
            { value: 'keys', label: 'Tonalités' },
          ]}
        />
      </div>
      {mode === 'explore' && <ChordExplorer selection={selection} onSelect={select} />}
      {mode === 'gallery' && (
        <ChordGallery
          onOpen={(pc, type, positionId) => {
            setSelection({ root: COMMON_ROOTS[pc]!, type, positionId, from: null });
            setMode('explore');
          }}
        />
      )}
      {mode === 'keys' && <KeysTool />}
      {mode === 'practice' && <ChordPractice />}
    </>
  );
}
