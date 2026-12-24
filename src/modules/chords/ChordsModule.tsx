import { useEffect, useState } from 'react';
import { usePreferences } from '@/app/preferences';
import { useI18n } from '@/i18n';
import { Segmented } from '@/ui/Controls';
import { ChordExplorer } from './ChordExplorer';
import { ChordGallery } from './ChordGallery';
import { ChangesTool } from '@/modules/technique/ChangesTool';
import { KeysTool } from '@/modules/keys/KeysTool';
import { COMMON_ROOTS } from '@/theory';
import './chords.css';
import { INITIAL_SELECTION, availableTypes, type Selection } from './selection';

type Mode = 'explore' | 'gallery' | 'keys' | 'changes';

export function ChordsModule({ initialMode = 'gallery' }: { initialMode?: Mode }) {
  const { level } = usePreferences();
  const { t } = useI18n();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [selection, setSelection] = useState<Selection>(INITIAL_SELECTION);

  // Si le niveau baisse alors qu'un type trop avancé est affiché, on revient à « majeur ».
  useEffect(() => {
    if (!availableTypes(level).includes(selection.type)) setSelection((cur) => ({ ...cur, type: 'major', positionId: null, from: null }));
  }, [level, selection.type]);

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
        <h1>{t('chords.title')}</h1>
        {/* Sur téléphone, les quatre sections se rangent en 2 × 2 (voir chords.css). */}
        <div className="chord-sections">
          <Segmented
            label={t('chords.section')}
            value={mode}
            onChange={setMode}
            options={[
              { value: 'gallery', label: t('chords.mode.gallery') },
              { value: 'explore', label: t('chords.mode.explore') },
              { value: 'keys', label: t('chords.mode.keys') },
              { value: 'changes', label: t('chords.mode.changes') },
            ]}
          />
        </div>
      </div>
      {mode === 'explore' && <ChordExplorer selection={selection} onSelect={select} />}
      {mode === 'gallery' && (
        <ChordGallery
          onOpen={(pc, type, positionId) => {
            setSelection({ root: COMMON_ROOTS[pc]!, type, positionId, from: null });
            setMode('explore');
            // La carte touchée peut être tout en bas : l'explorateur s'ouvre depuis le haut de la page.
            document.documentElement.scrollTop = 0;
          }}
        />
      )}
      {mode === 'keys' && <KeysTool />}
      {mode === 'changes' && <ChangesTool />}
    </>
  );
}
