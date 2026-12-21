import { useEffect, useRef, useState } from 'react';
import { Segmented } from '@/ui/Controls';
import { playChord, preloadVoice } from '@/audio/engine';
import { getVoice, setVoice, VOICES, type Voice } from '@/audio/voice';
import { usePreferences } from './preferences';

/** Menu « Réglages » en haut à droite : notation des notes et mode expert. */
export function SettingsMenu() {
  const { notation, setNotation, expert, setExpert } = usePreferences();
  const [open, setOpen] = useState(false);
  const [voice, setVoiceState] = useState<Voice>(getVoice());
  // Accord de Sol (graves → aigus) pour entendre le son choisi.
  const listen = () => playChord([43, 47, 50, 55, 59, 67], { strumMs: 35 });
  const chooseVoice = (v: Voice) => {
    setVoice(v);
    setVoiceState(v);
    preloadVoice();
    listen();
  };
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
            <span className="eyebrow" id="voice-label">
              Son de la guitare
            </span>
            <div className="voice-list" role="radiogroup" aria-labelledby="voice-label">
              {VOICES.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={voice === v.id}
                  className="voice-item"
                  onClick={() => chooseVoice(v.id)}
                >
                  <span className="voice-name">{v.name}</span>
                  <span className="voice-hint">{v.hint}</span>
                </button>
              ))}
            </div>
            <p className="settings-help">
              Notes enregistrées : banque FluidR3_GM (Frank Wen),{' '}
              <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
                CC BY 3.0
              </a>
              , via midi-js-soundfonts. Touche un son pour l’entendre.
            </p>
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
