import { useEffect, useState } from 'react';
import { splashActive, whenSplashDone } from './splash';
import './onboarding.css';
import { loadVoice, playChord } from '@/audio/engine';
import { VOICES, getVoice, setVoice, type Voice } from '@/audio/voice';
import { type Level } from '@/data/levels';
import { LOCALES, useI18n } from '@/i18n';
import { Modal } from '@/ui/Modal';
import { ONBOARDED_KEY, PENDING_KEY, readNeedsOnboarding } from './firstVisit';
import { usePreferences } from './preferences';
import { removeKey, saveJson } from './storage';
import type { ThemeChoice } from './theme';

const STEPS = ['language', 'theme', 'voice', 'level', 'done'] as const;
type Step = (typeof STEPS)[number];
const THEMES: readonly ThemeChoice[] = ['system', 'light', 'dark'];
const LEVELS: readonly Level[] = [1, 2, 3];

/** Petit parcours d'accueil, à la toute première visite : langue → thème → son de guitare → niveau. Tout reste modifiable dans Réglages. */
export function Onboarding({ onTour }: { onTour: () => void }) {
  const { t } = useI18n();
  const { locale, setLocale, theme, setTheme, level, setLevel } = usePreferences();
  const [open, setOpen] = useState(readNeedsOnboarding);
  // Une fenêtre modale passe au-dessus de tout : elle attend la fin de l'écran d'ouverture.
  const [ready, setReady] = useState(() => !splashActive());
  const [step, setStep] = useState<Step>('language');
  const [voice, setVoiceState] = useState<Voice>(getVoice());
  const [loading, setLoading] = useState<Voice | null>(null);
  const idx = STEPS.indexOf(step);
  // Rien n'est surligné tant qu'on n'a pas choisi, pour ne pas orienter les choix ; les valeurs par défaut s'appliquent quand même.
  const [chosen, setChosen] = useState<ReadonlySet<Step>>(new Set<Step>());
  const choose = (s: Step) => setChosen((cur) => new Set(cur).add(s));
  const isSel = <T,>(s: Step, current: T, value: T) => chosen.has(s) && current === value;

  useEffect(() => {
    if (open) saveJson(PENDING_KEY, true);
  }, [open]);

  useEffect(() => (ready ? undefined : whenSplashDone(() => setReady(true))), [ready]);

  if (!open || !ready) return null;

  const finish = (tour = false) => {
    saveJson(ONBOARDED_KEY, true);
    removeKey(PENDING_KEY);
    // Réglages par défaut non touchés : on les enregistre pour qu'ils soient « choisis » (et que le parcours ne revienne pas).
    setLocale(locale);
    setTheme(theme);
    setLevel(level);
    setOpen(false);
    if (tour) onTour();
  };
  const next = () => setStep(STEPS[Math.min(STEPS.length - 1, idx + 1)]!);
  const back = () => setStep(STEPS[Math.max(0, idx - 1)]!);

  const chooseVoice = async (v: Voice) => {
    setVoice(v);
    setVoiceState(v);
    choose('voice');
    setLoading(v);
    const ok = await loadVoice(v);
    setLoading((cur) => (cur === v ? null : cur));
    if (ok && getVoice() === v) playChord([43, 47, 50, 55, 59, 67], { strumMs: 35 });
  };

  return (
    <Modal open onClose={() => finish()} title={t('onboarding.title')}>
      <div className="ob">
        <header className="ob-top">
          {idx > 0 && step !== 'done' ? (
            <button type="button" className="btn ghost" onClick={back}>
              ← {t('onboarding.back')}
            </button>
          ) : (
            <span />
          )}
          <ol className="ob-dots" aria-label={t('onboarding.progress')}>
            {STEPS.map((s, i) => (
              <li key={s} className={i === idx ? 'on' : i < idx ? 'done' : ''} />
            ))}
          </ol>
          {step !== 'done' ? (
            <button type="button" className="btn ghost ob-skip" onClick={() => finish()}>
              {t('onboarding.skip')}
            </button>
          ) : (
            <span />
          )}
        </header>

        <div className="ob-step" key={step}>
          {step === 'language' && (
            <>
              <p className="ob-brand">Diapason</p>
              <h3 className="ob-title">{t('onboarding.welcome')}</h3>
              <div className="ob-cards ob-row">
                {LOCALES.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={'ob-card' + (isSel('language', locale, l.id) ? ' sel' : '')}
                    aria-pressed={isSel('language', locale, l.id)}
                    onClick={() => {
                      setLocale(l.id);
                      choose('language');
                      next();
                    }}
                  >
                    <b>{l.name}</b>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 'theme' && (
            <>
              <h3 className="ob-title">{t('onboarding.theme')}</h3>
              <div className="ob-cards ob-row">
                {THEMES.map((th) => (
                  <button
                    key={th}
                    type="button"
                    className={'ob-card ob-theme ' + th + (isSel('theme', theme, th) ? ' sel' : '')}
                    aria-pressed={isSel('theme', theme, th)}
                    onClick={() => {
                      setTheme(th);
                      choose('theme');
                    }}
                  >
                    <span className="ob-swatch" aria-hidden="true" />
                    <b>{t(`app.settings.theme.${th}`)}</b>
                  </button>
                ))}
              </div>
              <button type="button" className="btn primary ob-cta" onClick={next}>
                {t('onboarding.next')}
              </button>
            </>
          )}

          {step === 'voice' && (
            <>
              <h3 className="ob-title">{t('onboarding.voice')}</h3>
              <p className="ob-sub">{t('onboarding.voiceHint')}</p>
              <div className="ob-cards ob-grid" role="radiogroup" aria-label={t('onboarding.voice')}>
                {VOICES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={isSel('voice', voice, v.id)}
                    aria-busy={loading === v.id}
                    className={'ob-card' + (isSel('voice', voice, v.id) ? ' sel' : '')}
                    onClick={() => void chooseVoice(v.id)}
                  >
                    <b>{t(`app.voice.${v.id}.name`)}</b>
                    <span>{loading === v.id ? t('app.settings.loading') : t(`app.voice.${v.id}.hint`)}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn primary ob-cta" onClick={next}>
                {t('onboarding.next')}
              </button>
            </>
          )}

          {step === 'level' && (
            <>
              <h3 className="ob-title">{t('onboarding.level')}</h3>
              <p className="ob-sub">{t('onboarding.levelHint')}</p>
              <div className="ob-cards ob-grid ob-levels">
                {LEVELS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={'ob-card' + (isSel('level', level, l) ? ' sel' : '')}
                    aria-pressed={isSel('level', level, l)}
                    onClick={() => {
                      setLevel(l);
                      choose('level');
                    }}
                  >
                    <b>{t(`app.level.${l}`)}</b>
                    <span>{t(`onboarding.level-${l}`)}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="btn primary ob-cta" onClick={next}>
                {t('onboarding.next')}
              </button>
            </>
          )}

          {step === 'done' && (
            <>
              <h3 className="ob-title">{t('onboarding.tourTitle')}</h3>
              <p className="ob-sub">{t('onboarding.tourHint')}</p>
              <button type="button" className="btn primary ob-cta" onClick={() => finish(true)}>
                {t('onboarding.tour')}
              </button>
              <button type="button" className="btn ghost ob-cta" onClick={() => finish()}>
                {t('onboarding.noTour')}
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
