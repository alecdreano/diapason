import { useState } from 'react';
import { PHOTOS, UNCAPTIONED_PHOTOS } from '@/data/photos';
import { useI18n } from '@/i18n';

/** Attribution des photos montrées sans légende (obligatoire : licences CC BY / CC BY-SA). Replié dans les réglages. */
export function PhotoCredits() {
  const { t, l } = useI18n();
  const [open, setOpen] = useState(false); // la liste n'est montée qu'une fois dépliée
  return (
    <details className="st-credits" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{t('app.settings.credits')}</summary>
      <p>{t('app.settings.creditsNote')}</p>
      {open && (
        <ul>
          {UNCAPTIONED_PHOTOS.map((id) => {
            const p = PHOTOS[id];
            return (
              <li key={id}>
                <a href={p.source} target="_blank" rel="noreferrer">
                  {l<string>(p.alt)}
                </a>
                {' : '}
                {l<string>(p.author)},{' '}
                <a href={p.licenseUrl} target="_blank" rel="noreferrer">
                  {l<string>(p.license)}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </details>
  );
}
