import { useI18n } from '@/i18n';
import '../learn/learn.css';
import { MinorChordLesson } from './MinorChordLesson';
import './theorie.css';

/**
 * Module Théorie — PROTOTYPE : une seule leçon témoin (« L'accord mineur »), à faire valider avant d'écrire le parcours
 * (voir docs/THEORIE_PLAN.md). Adresse `#/theorie`, volontairement absente des menus et de la visite guidée.
 */
export function TheorieModule() {
  const { t } = useI18n();
  return (
    <>
      <div className="page-title th-title">
        <p className="eyebrow">{t('theorie.eyebrow')}</p>
        <h1>{t('theorie.title')}</h1>
      </div>
      <MinorChordLesson />
    </>
  );
}
