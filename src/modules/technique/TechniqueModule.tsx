import { useState } from 'react';
import { useI18n } from '@/i18n';
import { Segmented } from '@/ui/Controls';
import { RhythmModule } from '@/modules/rhythm/RhythmModule';
import { ChangesTool } from './ChangesTool';
import { ExerciseLibrary } from './ExerciseLibrary';
import { FingerpickingTool } from './FingerpickingTool';

export type TechniqueSection = 'exercises' | 'changes' | 'strumming' | 'fingerpicking';
const SECTIONS: readonly string[] = ['changes', 'strumming', 'fingerpicking'];

/** Adresse `/technique/<x>` : une section (changes, strumming, fingerpicking) ou une technique d'exercices. */
export function TechniqueModule({ sub }: { sub?: string }) {
  const { t } = useI18n();
  const [section, setSection] = useState<TechniqueSection>(sub && SECTIONS.includes(sub) ? (sub as TechniqueSection) : 'exercises');
  return (
    <>
      <div className="page-title">
        <h1>{t('technique.title')}</h1>
        <Segmented
          label={t('technique.section')}
          value={section}
          onChange={setSection}
          options={[
            { value: 'exercises', label: t('technique.section.exercises') },
            { value: 'changes', label: t('technique.changes') },
            { value: 'strumming', label: t('technique.section.strumming') },
            { value: 'fingerpicking', label: t('technique.section.fingerpicking') },
          ]}
        />
      </div>
      {section === 'exercises' && <ExerciseLibrary initial={sub} />}
      {section === 'changes' && <ChangesTool />}
      {section === 'strumming' && <RhythmModule embedded />}
      {section === 'fingerpicking' && <FingerpickingTool />}
    </>
  );
}
