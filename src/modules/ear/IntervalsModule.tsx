import './ear.css';
import { useI18n } from '@/i18n';
import { IntervalDiscover } from './IntervalDiscover';

/** Module « Intervalles » (`#/intervalles`) : fiches à explorer, avec exemples à écouter. L'entraînement est sur l'accueil (« Reconnaître »). */
export function IntervalsModule() {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title">
        <h1>{t('ear.title')}</h1>
      </div>
      <div className="ear-stage">
        <IntervalDiscover />
      </div>
    </>
  );
}
