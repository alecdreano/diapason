import { type ReactNode, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import './sheet.css';

/**
 * Au-dessous de ces tailles, un choix s'ouvre en feuille et non en petite fenêtre : mêmes largeurs que la barre du bas
 * (`COMPACT_QUERY`, app/layout.ts), plus les téléphones en paysage (même seuil de hauteur que modal.css).
 */
export const SHEET_LAYOUT_QUERY = '(max-width: 860px), (max-height: 520px)';

const subscribe = (notify: () => void) => {
  const mq = window.matchMedia?.(SHEET_LAYOUT_QUERY);
  mq?.addEventListener?.('change', notify);
  return () => mq?.removeEventListener?.('change', notify);
};
const matches = () => window.matchMedia?.(SHEET_LAYOUT_QUERY).matches ?? false;

/** `true` quand les choix doivent s'ouvrir en feuille (téléphone, petite tablette). */
export const useSheetLayout = (): boolean => useSyncExternalStore(subscribe, matches);

/**
 * Feuille posée en bas de l'écran. C'est un `<dialog>` modal : il vit dans la couche supérieure du navigateur, donc
 * au-dessus de la barre du bas, des messages flottants et d'une fenêtre déjà ouverte, sans jouer des `z-index`,
 * et aucun conteneur (défilement, transformation, empilement) ne peut le couper.
 * Se ferme par Échap, le retour du système ou un appui sur le fond.
 */
export function Sheet({ id, label, onClose, children }: { id?: string; label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (typeof d.showModal === 'function') d.showModal();
    else d.setAttribute('open', '');
    // Le focus va à la feuille, pas à sa première commande (qui afficherait un anneau parasite).
    d.focus({ preventScroll: true });
    return () => {
      // Fermer avant de retirer l'élément : le navigateur rend alors le focus à la pastille.
      if (typeof d.close === 'function') d.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      id={id}
      className="sheet"
      tabIndex={-1}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation(); // React ferait remonter l'annulation jusqu'à la fenêtre qui contient la feuille
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
