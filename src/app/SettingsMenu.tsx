import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useI18n, LOCALES } from '@/i18n';
import { Segmented } from '@/ui/Controls';
import { Dropdown } from '@/ui/Dropdown';
import { repairAudio } from '@/audio/context';
import { loadVoice, playChord, stopAll } from '@/audio/engine';
import { getVoice, setVoice, VOICES, type Voice } from '@/audio/voice';
import { href } from './router';
import { ShareRow } from './ShareRow';
import { InstallSection } from './InstallSection';
import { PhotoCredits } from './PhotoCredits';
import { OPEN_SETTINGS_EVENT } from './InstallInvite';
import { usePreferences } from './preferences';
import type { Level } from '@/data/levels';

function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      className="st-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Menu « Réglages » en haut à droite : niveau, notation, son de guitare. Volontairement minimal. */
export function SettingsMenu() {
  const { notation, setNotation, level, setLevel, theme, setTheme, locale, setLocale } = usePreferences();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [voice, setVoiceState] = useState<Voice>(getVoice());
  // Accord de Sol (graves → aigus) pour entendre le son choisi.
  const listen = () => playChord([43, 47, 50, 55, 59, 67], { strumMs: 35 });
  const [loadingVoice, setLoadingVoice] = useState<Voice | null>(null);
  const [failed, setFailed] = useState(false);
  // On change de son, on attend qu'il soit chargé (indicateur sur la carte), puis on joue l'accord : jamais un autre son à sa place.
  const chooseVoice = async (v: Voice) => {
    const previous = voice;
    setFailed(false);
    setVoice(v);
    setVoiceState(v);
    setLoadingVoice(v);
    const ok = await loadVoice(v);
    setLoadingVoice((cur) => (cur === v ? null : cur));
    if (!ok) {
      setVoice(previous);
      setVoiceState(previous);
      setFailed(true);
    } else if (getVoice() === v) listen();
  };
  const root = useRef<HTMLDivElement>(null);
  const installRef = useRef<HTMLDetailsElement>(null);
  const [scrollToInstall, setScrollToInstall] = useState(false);

  // « Voir comment » (invitation à installer) ouvre les réglages directement sur la section d'installation.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const { detail } = e as CustomEvent;
      setOpen(detail !== 'close'); // la visite guidée ouvre puis referme le panneau
      setScrollToInstall(detail === 'install');
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, onOpen);
  }, []);
  useEffect(() => {
    if (open && scrollToInstall) {
      if (installRef.current) installRef.current.open = true;
      installRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      setScrollToInstall(false);
    }
  }, [open, scrollToInstall]);
  const pop = useRef<HTMLDivElement>(null);
  /** Repart d'un contexte audio neuf, puis joue un accord pour que l'oreille confirme. */
  const repair = () => {
    stopAll();
    repairAudio();
    playChord([48, 52, 55, 60]);
  };
  const btn = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Clavier / lecteur d'écran : le focus entre dans le panneau à l'ouverture et revient au bouton à la fermeture.
  useEffect(() => {
    if (open) pop.current?.focus({ preventScroll: true });
    else if (wasOpen.current) btn.current?.focus({ preventScroll: true });
    wasOpen.current = open;
    // Feuille plein bas sur téléphone : la page derrière ne défile pas.
    document.documentElement.classList.toggle('sheet-open', open);
    return () => document.documentElement.classList.remove('sheet-open');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('.tour')) return; // la bulle de la visite ne referme pas le panneau qu'elle montre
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
      <button
        type="button"
        ref={btn}
        className="settings-btn"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t('app.settings.button')}
        onClick={() => setOpen((v) => !v)}
      >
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
        <span className="settings-label">{t('app.settings.button')}</span>
      </button>
      {open && (
        <>
          <div className="settings-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />
          <div className="settings-pop" role="dialog" aria-label={t('app.settings.button')} tabIndex={-1} ref={pop}>
            <div className="settings-head">
              <span className="settings-title">{t('app.settings.button')}</span>
              <button type="button" className="settings-close" onClick={() => setOpen(false)} aria-label={t('shell.settings.close')}>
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
            </div>
            <div className="st-row">
              <Icon>
                <path d="M5 19V13M12 19V8M19 19V4" />
              </Icon>
              <label htmlFor="st-level">{t('app.settings.level')}</label>
              <Dropdown
                id="st-level"
                label={t('app.settings.level')}
                value={level}
                onChange={(l) => setLevel(l as Level)}
                options={([1, 2, 3] as const).map((l) => ({ value: l, label: t(`app.level.${l}`) }))}
              />
            </div>
            <div className="st-row">
              <Icon>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
              </Icon>
              <span id="st-theme">{t('app.settings.theme')}</span>
              <div className="st-icons" role="group" aria-labelledby="st-theme">
                {(
                  [
                    ['system', 'app.settings.theme.system', <path key="a" d="M4 5h16v11H4zM9 20h6M12 16v4" />],
                    [
                      'light',
                      'app.settings.theme.light',
                      <path
                        key="l"
                        d="M12 8a4 4 0 100 8 4 4 0 000-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"
                      />,
                    ],
                    ['dark', 'app.settings.theme.dark', <path key="d" d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />],
                  ] as const
                ).map(([id, key, glyph]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={theme === id}
                    aria-label={t(key)}
                    title={t(key)}
                    onClick={() => setTheme(id)}
                  >
                    <Icon size={16}>{glyph}</Icon>
                  </button>
                ))}
              </div>
            </div>
            <div className="st-row">
              <Icon>
                <path d="M4 18V6l8 12V6M16 6h4M16 12h3M16 18h4" />
              </Icon>
              <span id="st-notation">{t('app.settings.notation')}</span>
              <Segmented
                label={t('app.settings.notationLabel')}
                value={notation}
                onChange={setNotation}
                options={[
                  { value: 'fr', label: t('app.settings.notation.fr') },
                  { value: 'en', label: t('app.settings.notation.en') },
                ]}
              />
            </div>
            <div className="st-row">
              <Icon>
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
              </Icon>
              <span id="st-lang">{t('app.settings.language')}</span>
              <Segmented
                label={t('app.settings.language')}
                value={locale}
                onChange={setLocale}
                options={LOCALES.map((l) => ({ value: l.id, label: l.name }))}
              />
            </div>
            <div className="st-row">
              <Icon>
                <path d="M9 18V6l10-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM19 16a3 3 0 11-6 0 3 3 0 016 0z" />
              </Icon>
              <label htmlFor="st-voice">{t('app.settings.voice')}</label>
              <div className="st-voice">
                <Dropdown
                  id="st-voice"
                  label={t('app.settings.voice')}
                  value={voice}
                  busy={loadingVoice !== null}
                  onChange={(v) => void chooseVoice(v as Voice)}
                  options={VOICES.map((v) => ({ value: v.id, label: t(`app.voice.${v.id}.name`) }))}
                />
                {loadingVoice ? (
                  <span className="voice-spinner" role="status" aria-label={t('app.settings.loading')} />
                ) : (
                  <button
                    type="button"
                    className="st-play"
                    onClick={listen}
                    aria-label={t('app.settings.voiceListen')}
                    title={t('app.settings.voiceListen')}
                  >
                    ▶
                  </button>
                )}
              </div>
            </div>
            <div className="st-row">
              <Icon>
                <path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6" />
              </Icon>
              <span className="st-sound-label">{t('app.sound.trouble')}</span>
              <div className="st-sound">
                <button type="button" className="btn ghost" onClick={repair}>
                  {t('app.sound.repair')}
                </button>
                <a href={href('/diagnostic')} onClick={() => setOpen(false)}>
                  {t('app.sound.diagnostic')}
                </a>
              </div>
            </div>
            <div className="st-about">
              <ShareRow />
              <InstallSection ref={installRef} />
              <a className="st-link" href="#/retours" onClick={() => setOpen(false)}>
                <Icon>
                  <path d="M4 5h16v11H9l-5 4z" />
                </Icon>
                <span>{t('app.settings.feedback')}</span>
                <span className="st-chev" aria-hidden="true">
                  →
                </span>
              </a>
              <PhotoCredits />
            </div>
            {failed && (
              <p className="settings-error" role="alert">
                {t('app.settings.voiceFailed')}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
