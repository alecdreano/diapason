import { fireEvent } from '@testing-library/react';

/** Ouvre la pastille de paramètre (`ParamPill`) dont l'étiquette commence par `label` ; sans effet si elle est déjà ouverte. */
export function openPill(label: string): void {
  const btn = Array.from(document.querySelectorAll<HTMLButtonElement>('.pp-btn')).find((b) =>
    (b.querySelector('.pp-label')?.textContent ?? '').startsWith(label),
  );
  if (!btn) throw new Error(`Pastille introuvable : ${label}`);
  if (btn.getAttribute('aria-expanded') !== 'true') fireEvent.click(btn);
}
