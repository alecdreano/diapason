import { useEffect, useState, useSyncExternalStore } from 'react';
import { useI18n } from '@/i18n';
import { isSounding, onActivity, stopAll } from '@/audio/engine';

/**
 * Pastille flottante : apparaît quand du son est en cours (note, extrait, métronome, note de référence)
 * et le coupe d'un clic, d'où que vienne le son. On attend un instant avant de l'afficher
 * pour ne pas clignoter à chaque note isolée.
 */
export function SoundIndicator() {
  const { t } = useI18n();
  const sounding = useSyncExternalStore(onActivity, isSounding);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!sounding) {
      setVisible(false);
      return;
    }
    const id = window.setTimeout(() => setVisible(true), 700);
    return () => window.clearTimeout(id);
  }, [sounding]);

  if (!visible) return null;
  return (
    <button type="button" className="sound-pill" onClick={stopAll} aria-label={t('home.sound-all')} title={t('home.sound-cut')}>
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-label">{t('home.sound-cut')}</span>
      <span className="sound-stop" aria-hidden="true" />
    </button>
  );
}
