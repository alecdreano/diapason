// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openPill } from './helpers/pills';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { SongsModule } from '@/modules/songs/SongsModule';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  stopAll: vi.fn(),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
  onStopAll: () => () => {},
  remainingMs: () => 0,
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
beforeEach(() => {
  memory.clear();
  memory.set('diapason.notation', '"en"');
});
afterEach(cleanup);

const ui = (id?: string) => (
  <PreferencesProvider>
    <SongsModule songId={id} />
  </PreferencesProvider>
);

describe('module Morceaux', () => {
  it('la liste filtre par recherche', () => {
    render(ui());
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Les morceaux');
    const all = screen.getAllByRole('link').length;
    fireEvent.change(screen.getByLabelText('Chercher un morceau'), { target: { value: 'zombie' } });
    expect(screen.getAllByRole('link').length).toBeLessThan(all);
    expect(screen.getByText('Zombie')).toBeTruthy();
  });

  it('la page d’un morceau : grille, capo, degrés, transposition, « Je le joue »', () => {
    render(ui('wonderwall'));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Wonderwall');
    // Capo 2 conseillé : on lit les formes à jouer.
    expect(screen.getAllByText('Em7').length).toBeGreaterThan(0);
    expect(screen.getAllByText('A7sus4').length).toBeGreaterThan(0);
    // Sans capo : accords sonores.
    openPill('Capodastre');
    fireEvent.click(screen.getByRole('button', { name: '—' }));
    expect(screen.getAllByText('F♯m7').length).toBeGreaterThan(0);
    // Degrés.
    openPill('Affichage');
    fireEvent.click(screen.getByRole('button', { name: 'Accords et degrés' }));
    expect(screen.getAllByText('i7').length).toBeGreaterThan(0);
    // Mémorisation.
    const box = screen.getByLabelText('Je le joue') as HTMLInputElement;
    fireEvent.click(box);
    expect(window.localStorage.getItem('diapason.songs.known')).toBe('["wonderwall"]');
  });

  it('lecture : un clic lance, un second coupe', () => {
    render(ui('zombie'));
    const b = screen.getByRole('button', { name: /Écouter la grille/ });
    act(() => void fireEvent.click(b));
    expect(screen.getByRole('button', { name: /Couper/ })).toBeTruthy();
    act(() => void fireEvent.click(screen.getByRole('button', { name: /Couper/ })));
    expect(screen.getByRole('button', { name: /Écouter la grille/ })).toBeTruthy();
  });

  it('morceau inconnu', () => {
    render(ui('nope'));
    expect(screen.getByText('Morceau introuvable')).toBeTruthy();
  });
});

describe('module Morceaux en anglais', () => {
  it('liste et page sont en anglais', () => {
    memory.set('diapason.locale', '"en"');
    const { unmount } = render(ui());
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Songs');
    expect(screen.getByLabelText('Search for a song')).toBeTruthy();
    expect(screen.getByText('Open chords only')).toBeTruthy();
    unmount();
    render(ui('no-woman-no-cry'));
    expect(screen.getByRole('button', { name: /Play the chart/ })).toBeTruthy();
    expect(screen.getByText('Suggested strumming')).toBeTruthy();
    expect(screen.getByText(/The chords land on the off-beats/)).toBeTruthy();
    expect(screen.getByText('Loop (verse and chorus)')).toBeTruthy();
  });
});
