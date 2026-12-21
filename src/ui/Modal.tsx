import { type ReactNode, useEffect, useId, useRef } from 'react';
import { useI18n } from '@/i18n';
import './modal.css';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'md' | 'lg';
  /** Hauteur constante : la fenêtre ne change pas de taille quand son contenu change. */
  fixed?: boolean;
  children: ReactNode;
}

/**
 * Fenêtre modale basée sur l'élément natif <dialog> : focus piégé, Échap, fond inerte et retour du focus sont gérés par le navigateur.
 * Se ferme par la croix, Échap ou un clic sur le fond.
 */
export function Modal({ open, onClose, title, size = 'md', fixed = false, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { t } = useI18n();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
      document.documentElement.classList.add('modal-open');
    }
    if (!open && d.open) {
      if (typeof d.close === 'function') d.close();
      else d.removeAttribute('open');
    }
    if (!open) document.documentElement.classList.remove('modal-open');
    return () => document.documentElement.classList.remove('modal-open');
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      data-size={size}
      data-fixed={fixed || undefined}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="modal-panel">
          <header className="modal-head">
            <h2 id={titleId} className="modal-sr">
              {title}
            </h2>
            <button type="button" className="modal-close" onClick={onClose} aria-label={t('ui.close')}>
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </header>
          <div className="modal-body">{children}</div>
        </div>
      )}
    </dialog>
  );
}
