import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { RootGrid } from '@/modules/shared/RootGrid';
import type { Note } from '@/theory';

/** Flèche de retour des dictionnaires (entrée et page de résultat). */
export function FunnelBack({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" className="ck-back" onClick={onClick} aria-label={label}>
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M15 5l-7 7 7 7" />
      </svg>
    </button>
  );
}

/** Étape 1 de l'entrée : la fondamentale, et rien d'autre. */
export function RootStep({ onPick }: { onPick: (n: Note) => void }) {
  const { t } = useI18n();
  return (
    <div className="ck">
      <h3 className="ck-title">{t('home-tools.funnel-title-root')}</h3>
      <RootGrid label={t('home-tools.root')} onPick={onPick} />
    </div>
  );
}

/** Étape 2 de l'entrée : le titre centré, la flèche de retour à gauche, les choix dessous. */
export function ChoiceStep({
  title,
  backLabel,
  onBack,
  children,
}: {
  title: string;
  backLabel: string;
  onBack: () => void;
  children: ReactNode;
}) {
  return (
    <div className="ck ck-step2">
      <header className="ck-head">
        <FunnelBack onClick={onBack} label={backLabel} />
        <h3 className="ck-title">{title}</h3>
      </header>
      {children}
    </div>
  );
}
