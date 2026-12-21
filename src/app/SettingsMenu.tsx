import { useEffect, useRef, useState } from 'react';
import { Segmented } from '@/ui/Controls';
import { usePreferences } from './preferences';

/** Menu « Réglages » en haut à droite : notation des notes et mode expert. */
export function SettingsMenu() {
  const { notation, setNotation, expert, setExpert } = usePreferences();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="settings" ref={root}>
      <button type="button" className="settings-btn" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        >
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
        Réglages
        {expert && <span className="settings-dot" title="Mode expert activé" />}
      </button>
      {open && (
        <div className="settings-pop" role="dialog" aria-label="Réglages">
          <div className="settings-row">
            <span className="eyebrow">Notation des notes</span>
            <Segmented
              label="Notation des notes"
              value={notation}
              onChange={setNotation}
              options={[
                { value: 'fr', label: 'Do Ré Mi' },
                { value: 'en', label: 'C D E' },
              ]}
            />
          </div>
          <div className="settings-row">
            <span className="eyebrow">Mode expert</span>
            <button type="button" role="switch" aria-checked={expert} className="switch" onClick={() => setExpert(!expert)}>
              <span className="switch-knob" />
              <span className="switch-label">{expert ? 'Activé' : 'Désactivé'}</span>
            </button>
            <p className="settings-help">
              Débride l’appli : tous les types d’accords (sus, add9, diminués, neuvièmes…), les modes des gammes, les rythmiques et arpèges
              avancés, les accordages alternatifs de l’accordeur.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
