import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useI18n } from '@/i18n';
import './param-pill.css';

/**
 * Paramètre replié : une pastille « Étiquette · valeur ▾ » qui ouvre le choix complet à la demande
 * (petite fenêtre sous la pastille sur ordinateur, feuille en bas de l'écran sur mobile).
 * `children` reçoit `close` pour se refermer après un choix.
 */
export function ParamPill({
  label,
  value,
  hideLabel = false,
  children,
}: {
  label: string;
  /** Ne montre que la valeur sur la pastille (gain de place) ; l'étiquette reste lue par les lecteurs d'écran et en tête du choix. */
  hideLabel?: boolean;
  value: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="pp" ref={root}>
      <button
        ref={btn}
        type="button"
        className="pp-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
        aria-label={hideLabel ? label : undefined}
      >
        {!hideLabel && <span className="pp-label">{label}</span>}
        <span className="pp-value">{value}</span>
        <span className="pp-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <>
          {/* Sur téléphone le fond est dans la pastille : un appui dessus (hors de la feuille) referme sans rien changer */}
          <div className="pp-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />
          <div className="pp-pop" id={id} role="dialog" aria-label={label}>
            <div className="pp-head">
              <span className="eyebrow">{label}</span>
              <button type="button" className="pp-close" onClick={() => setOpen(false)} aria-label={t('ui.close')}>
                ×
              </button>
            </div>
            {children(() => setOpen(false))}
          </div>
        </>
      )}
    </div>
  );
}
