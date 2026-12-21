// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { TempoGame } from '@/modules/home/games/TempoGame';

vi.mock('@/audio/engine', () => ({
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
beforeEach(() => memory.clear());
afterEach(cleanup);

describe('TempoGame (interface)', () => {
  it('devine : on écrit le tempo à la main, on envoie, puis on peut enchaîner ou changer de mode', () => {
    render(<TempoGame />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Devine le tempo'));
    expect(screen.getByText('?')).toBeTruthy();
    const input = screen.getByLabelText(/estimation/);
    fireEvent.change(input, { target: { value: '100' } });
    fireEvent.click(screen.getByText('Envoyer'));
    expect(screen.getByRole('status').textContent).toMatch(/BPM/);
    expect(screen.getByText('Continuer')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Changer de mode de jeu'));
    expect(screen.getByText('Quel exercice ?')).toBeTruthy();
  });
  it('tape : le tempo est affiché dès le début, sans clic', () => {
    render(<TempoGame />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Tape le tempo'));
    expect(screen.getByLabelText(/Zone de tap/)).toBeTruthy();
    expect(screen.getByText('BPM')).toBeTruthy();
  });
  it('reproduis : le jeu démarre avec 4 temps de guide', () => {
    render(<TempoGame />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Reproduis le tempo'));
    expect(screen.getByText(/Écoute les 4 temps/)).toBeTruthy();
  });

  it('s’affiche en anglais quand la langue est « en »', () => {
    memory.set('diapason.locale', JSON.stringify('en'));
    render(<TempoGame />, { wrapper: PreferencesProvider });
    expect(screen.getByText('Which exercise?')).toBeTruthy();
    expect(screen.getByText('Guess the tempo')).toBeTruthy();
  });
});
