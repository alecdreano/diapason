import { type CSSProperties, useState } from 'react';

export interface Choice<T extends string> {
  id: T;
  /** Le nom, mis en avant (Majeur, Pentatonique mineure…). */
  label: string;
  /** Ce qu'on obtient, en dessous (le symbole de l'accord). Absent pour les gammes : le nom suffit. */
  sub?: string;
}

/**
 * Choix en un appui parmi des cartes : le nom en avant, le résultat dessous. Une liste de choix courants,
 * et les autres derrière un bouton « Autres… ». Partagé par les dictionnaires d'accords et de gammes
 * (étape « type » de l'entrée et pastille de la page de résultat).
 */
export function ChoiceCards<T extends string>({
  common,
  others,
  current,
  onPick,
  groupLabel,
  moreLabel,
  lessLabel,
}: {
  common: readonly Choice<T>[];
  others: readonly Choice<T>[];
  current: T | null;
  onPick: (id: T) => void;
  groupLabel: string;
  moreLabel: string;
  lessLabel: string;
}) {
  // Si le choix actuel est un choix rare, on déplie d'emblée pour qu'on le voie.
  const [more, setMore] = useState(() => current !== null && others.some((o) => o.id === current));

  const shown = common.length + (more ? others.length : 0);
  const card = (c: Choice<T>) => (
    <button
      key={c.id}
      type="button"
      className="ck-type"
      aria-label={c.sub ? `${c.label}, ${c.sub}` : c.label}
      aria-pressed={current === c.id ? true : undefined}
      onClick={() => onPick(c.id)}
    >
      <b>{c.label}</b>
      {c.sub && <span>{c.sub}</span>}
    </button>
  );

  return (
    <div className="ck-choices">
      <div
        className="ck-types"
        role="group"
        aria-label={groupLabel}
        // Nombre de lignes (2 colonnes sur téléphone) : la feuille s'en sert pour réduire les cartes et tout garder à l'écran.
        style={{ '--rows': Math.ceil(shown / 2) } as CSSProperties}
      >
        {common.map(card)}
        {more && others.map(card)}
      </div>
      {others.length > 0 && (
        <button type="button" className="ck-more" aria-expanded={more} onClick={() => setMore((m) => !m)}>
          {more ? lessLabel : moreLabel}
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={more ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} />
          </svg>
        </button>
      )}
    </div>
  );
}
