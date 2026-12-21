import { useI18n } from '@/i18n';
import { ExerciseLibrary } from './ExerciseLibrary';

export function TechniqueModule({ technique }: { technique?: string }) {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t('technique.title')}</h1>
      </div>
      <ExerciseLibrary initial={technique} />
    </>
  );
}
