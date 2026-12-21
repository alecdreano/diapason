import { type ReactNode, type Ref } from 'react';
import './gameActions.css';

interface Props {
  /** Action principale (Continuer, Valider…) : toujours la plus visible. */
  primary?: { label: string; onClick: () => void; disabled?: boolean; autoFocus?: boolean; ref?: Ref<HTMLButtonElement> };
  /** Actions secondaires (réécouter…), placées avant l'action principale. */
  children?: ReactNode;
}

/** Barre d'actions commune à tous les jeux : « Continuer » (ou « Valider ») en avant, au même endroit partout. Quitter = croix de la fenêtre ou lien de retour. */
export function GameActions({ primary, children }: Props) {
  return (
    <div className="g-actions">
      {children}
      {primary && (
        <button
          type="button"
          className="btn g-actions-primary"
          ref={primary.ref}
          onClick={primary.onClick}
          disabled={primary.disabled}
          autoFocus={primary.autoFocus}
        >
          {primary.label}
        </button>
      )}
    </div>
  );
}
