import { type ReactNode, useState } from 'react';
import '../../metro.css';
import { Section } from '../../MetronomeSettings';
import { useI18n } from '@/i18n';
import './kit.css';

/** Rangée de puces à choix unique (même rendu que les réglages du métronome). */
export function Choices<T extends string | number>({
  label,
  value,
  options,
  onChange,
  cols = 2,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  cols?: 2 | 3;
}) {
  return (
    <div className={`ms-chips c${cols}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Puces à choix multiples (au moins une reste toujours cochée : à gérer par l'appelant). */
export function MultiChoices<T extends string | number>({
  label,
  value,
  options,
  onToggle,
  cols = 3,
}: {
  label: string;
  value: readonly T[];
  options: { value: T; label: ReactNode }[];
  onToggle: (v: T) => void;
  cols?: 2 | 3;
}) {
  return (
    <div className={`ms-chips c${cols}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={value.includes(o.value)} onClick={() => onToggle(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export interface SettingsRow {
  id: string;
  title: string;
  /** Valeur actuelle, lisible sans ouvrir la ligne. */
  summary: ReactNode;
  body: ReactNode;
  hint?: string;
}

/**
 * Écran de réglages commun à tous les jeux : il remplace le jeu (comme celui du métronome), une ligne par réglage
 * (nom + valeur actuelle), une seule ouverte à la fois, « Terminé » en bas.
 */
export function GameSettings({
  title,
  rows,
  onDone,
  onReset,
}: {
  title: string;
  rows: SettingsRow[];
  onDone: () => void;
  onReset?: () => void;
}) {
  const { t } = useI18n();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <section className="ms gk-settings" aria-label={title}>
      <header className="ms-head">
        <button type="button" className="ms-back" onClick={onDone} aria-label={t('game-kit.settings-back')}>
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
        <h3>{title}</h3>
      </header>
      {rows.map((r) => (
        <Section
          key={r.id}
          id={r.id}
          title={r.title}
          summary={r.summary}
          hint={r.hint}
          open={openId === r.id}
          onToggle={() => setOpenId((o) => (o === r.id ? null : r.id))}
        >
          {r.body}
        </Section>
      ))}
      {onReset && (
        <button type="button" className="btn ghost gk-reset" onClick={onReset}>
          {t('game-kit.reset-stats')}
        </button>
      )}
      <button type="button" className="btn ms-done" onClick={onDone}>
        {t('game-kit.done')}
      </button>
    </section>
  );
}
