import { useI18n } from '@/i18n';
import { ExerciseLibrary } from './ExerciseLibrary';

/** Page Technique : une seule liste d'exercices ; le strumming et l'arpège sont des techniques comme les autres. `sub` = technique ouverte. */
export function TechniqueModule({ sub }: { sub?: string }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t('technique.title')}</h1>
      </div>
      <ExerciseLibrary initial={sub} />
    </>
  );
}
