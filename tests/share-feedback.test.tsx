// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/preferences';
import { Feedback } from '@/app/Feedback';
import { ShareRow, shareUrl } from '@/app/ShareRow';

afterEach(cleanup);
const wrap = (ui: React.ReactElement) => render(<PreferencesProvider>{ui}</PreferencesProvider>);

describe('partager l’app', () => {
  it('l’adresse partagée est celle du site, sans le « # » de la page courante', () => {
    expect(shareUrl({ origin: 'https://alexdreano.github.io', pathname: '/diapason/' })).toBe('https://alexdreano.github.io/diapason/');
  });
  it('copie le lien et l’annonce quand le partage système n’existe pas', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    wrap(<ShareRow />);
    fireEvent.click(screen.getByRole('button', { name: /Partager l’app/ }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(shareUrl()));
    await waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/copié/));
  });
});

describe('page « un mot de l’auteur »', () => {
  it('a un titre, la signature et l’invitation à trinquer', () => {
    wrap(<Feedback />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toMatch(/Un retour/);
    expect(screen.getByText('Alexandre Dreano')).toBeTruthy();
    expect(screen.getByText(/Guinness/)).toBeTruthy();
  });
});
