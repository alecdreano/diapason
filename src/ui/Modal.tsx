import { type PointerEvent as ReactPointerEvent, type ReactNode, useEffect, useId, useRef } from 'react';
import { useI18n } from '@/i18n';
import './modal.css';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  /** Hauteur constante : la fenêtre ne change pas de taille quand son contenu change. */
  fixed?: boolean;
  /** Fenêtre « scène » : fond sombre plein cadre, sans cadre ni poignée visibles (jeux, Alex's mode). */
  scene?: boolean;
  children: ReactNode;
}

/** Même condition que la feuille plein écran de modal.css. */
const SHEET_QUERY = '(max-width: 640px), (max-height: 520px)';
/** Glisser la poignée au-delà de cette distance (px), ou assez vite, ferme la feuille. */
const CLOSE_DISTANCE = 110;
const CLOSE_VELOCITY = 0.6; // px/ms

/**
 * Fenêtre modale basée sur l'élément natif <dialog> : focus piégé, Échap, fond inerte et retour du focus sont gérés par le navigateur.
 * Se ferme par la croix, Échap, un clic sur le fond ; sur téléphone (feuille), aussi en tirant la poignée vers le bas.
 */
export function Modal({ open, onClose, title, size = 'md', fixed = false, scene = false, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; lastY: number; lastT: number; velocity: number; dy: number } | null>(null);
  const { t } = useI18n();

  // Glisser vers le bas depuis l'en-tête (poignée) : la feuille suit le doigt, puis se ferme ou revient.
  const onDragStart = (e: ReactPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('.modal-close')) return;
    if (!window.matchMedia(SHEET_QUERY).matches) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, velocity: 0, dy: 0 };
    panelRef.current?.style.setProperty('transition', 'none');
  };
  const onDragMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.velocity = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    d.dy = Math.max(0, e.clientY - d.startY); // on ne remonte pas au-dessus de sa place
    panelRef.current?.style.setProperty('transform', `translateY(${d.dy}px)`);
  };
  const onDragEnd = () => {
    const d = drag.current;
    drag.current = null;
    const panel = panelRef.current;
    if (!d || !panel) return;
    const close = d.dy > CLOSE_DISTANCE || (d.velocity > CLOSE_VELOCITY && d.dy > 24);
    panel.style.setProperty('transition', 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)');
    panel.style.setProperty('transform', close ? 'translateY(100%)' : 'translateY(0)');
    if (close) window.setTimeout(onClose, 200);
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
      // Le focus initial va à la fenêtre elle-même (pas à la croix, qui afficherait un anneau parasite) ; Tab atteint ensuite les commandes.
      d.focus({ preventScroll: true });
      document.documentElement.classList.add('modal-open');
    }
    if (!open && d.open) {
      if (typeof d.close === 'function') d.close();
      else d.removeAttribute('open');
    }
    if (!open && !document.querySelector('dialog[open]')) document.documentElement.classList.remove('modal-open');
    return () => {
      if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('modal-open');
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      tabIndex={-1}
      data-size={size}
      data-fixed={fixed || undefined}
      data-scene={scene || undefined}
      aria-labelledby={titleId}
      onScroll={(e) => {
        // Filet de sécurité (Safari ancien sans « overflow: clip ») : le cadre ne doit jamais défiler.
        if (e.currentTarget.scrollTop) e.currentTarget.scrollTop = 0;
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className={scene ? 'modal-panel on-scene' : 'modal-panel'} ref={panelRef}>
          <header
            className="modal-head"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
          >
            <span className="modal-grab" aria-hidden="true" />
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
