// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PhotoCredits } from '@/app/PhotoCredits';
import { PreferencesProvider } from '@/app/preferences';
import { PHOTOS, UNCAPTIONED_PHOTOS } from '@/data/photos';
import { RestringGuide } from '@/modules/home/tools/restring/RestringGuide';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  startTone: vi.fn(),
  stopTone: vi.fn(),
  stopAll: vi.fn(),
  onStopAll: () => () => {},
}));

const memory = new Map<string, string>();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, String(v)),
    removeItem: (k: string) => void memory.delete(k),
    clear: () => memory.clear(),
  },
});
beforeEach(() => memory.clear());
afterEach(cleanup);

const show = () => render(<RestringGuide />, { wrapper: PreferencesProvider });
const next = () => fireEvent.click(screen.getByRole('button', { name: /^(Suivant|Comment les poser)$/ }));
const title = () => screen.getByRole('heading', { level: 3 }).textContent;

describe('changer ses cordes (interface)', () => {
  it('classique : du type à l’accordeur, réglé sur l’accordage choisi', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: /^Classique/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Polyvalent/ }));
    expect(title()).toBe('Quelles cordes ?');
    expect(screen.getByText('Augustine')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '−½ ton' }));
    for (let i = 0; i < 7; i++) next();
    expect(title()).toBe('On s’accorde');
    fireEvent.click(screen.getByRole('button', { name: 'Ouvrir l’accordeur' }));
    expect(JSON.parse(memory.get('diapason.tools.tuner')!)).toMatchObject({ tuning: 'standard', shift: -1 });
  });

  it('électrique Floyd Rose : le cours s’arrête', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: /^Électrique/ }));
    next(); // tête
    fireEvent.click(screen.getByRole('button', { name: 'Floyd Rose' }));
    next();
    fireEvent.click(screen.getByRole('button', { name: /^Polyvalent/ }));
    next();
    expect(title()).toBe('Floyd Rose : pas ici');
    expect(screen.queryByRole('button', { name: 'Suivant' })).toBeNull();
  });

  it('on reprend là où on s’était arrêté, et « Recommencer » revient au type', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: /^Folk/ }));
    next();
    fireEvent.click(screen.getByRole('button', { name: /^Polyvalent/ }));
    next();
    cleanup();
    show();
    expect(title()).toBe('Retirer l’ancienne corde');
    fireEvent.click(screen.getByRole('button', { name: 'Recommencer' }));
    expect(title()).toBe('Quelle guitare ?');
  });
});

describe('crédits des photos sans légende (Réglages)', () => {
  it('cite l’auteur et la licence de chacune', () => {
    render(<PhotoCredits />, { wrapper: PreferencesProvider });
    const details = document.querySelector('details')!;
    details.open = true;
    fireEvent(details, new Event('toggle'));
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(UNCAPTIONED_PHOTOS.length);
    for (const id of UNCAPTIONED_PHOTOS) expect(details.textContent).toContain(String(PHOTOS[id].author));
  });
});
