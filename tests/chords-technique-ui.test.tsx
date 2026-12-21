// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openPill } from './helpers/pills';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const stopListeners = new Set<() => void>();
vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  startTone: vi.fn(),
  stopTone: vi.fn(),
  stopAll: () => stopListeners.forEach((f) => f()),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
  onStopAll: (f: () => void) => {
    stopListeners.add(f);
    return () => stopListeners.delete(f);
  },
  remainingMs: () => 0,
  getAudioContext: vi.fn(),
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

import { playChord } from '@/audio/engine';
import { PreferencesProvider } from '@/app/preferences';
import { ChordPractice } from '@/modules/chords/ChordPractice';
import { ExerciseLibrary } from '@/modules/technique/ExerciseLibrary';
import { LEVEL_NAME, LevelBadge } from '@/modules/shared/levels';

beforeEach(() => {
  memory.clear();
  stopListeners.clear();
  vi.useFakeTimers();
  vi.mocked(playChord).mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Accords / S’entraîner : lecture de la grille', () => {
  it('joue les 4 accords, se coupe au second clic', () => {
    render(
      <PreferencesProvider>
        <ChordPractice />
      </PreferencesProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Écouter la grille/ }));
    expect(playChord).toHaveBeenCalledTimes(4);
    const stop = screen.getByRole('button', { name: /Couper/ });
    expect(stop.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(stop);
    expect(screen.getByRole('button', { name: /Écouter la grille/ })).toBeTruthy();
  });
  it('en boucle, la grille repart après la dernière mesure', () => {
    render(
      <PreferencesProvider>
        <ChordPractice />
      </PreferencesProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Boucle' }));
    fireEvent.click(screen.getByRole('button', { name: /Écouter la grille/ }));
    act(() => void vi.advanceTimersByTime(4 * 1500 + 10));
    expect(vi.mocked(playChord).mock.calls.length).toBe(8);
  });
  it('les degrés s’affichent en chiffres romains', () => {
    render(
      <PreferencesProvider>
        <ChordPractice />
      </PreferencesProvider>,
    );
    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(4);
    expect(within(cards[0]!).getByRole('button').textContent).toMatch(/^[iIvV]+/);
  });
});

describe('Niveaux', () => {
  it('trois niveaux, mêmes libellés', () => {
    expect(Object.values(LEVEL_NAME)).toEqual(['Débutant', 'Intermédiaire', 'Avancé']);
    render(
      <PreferencesProvider>
        <LevelBadge level={2} named />
      </PreferencesProvider>,
    );
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Niveau 2 sur 3');
  });
  it('Technique : le filtre de niveau restreint la liste', () => {
    render(
      <PreferencesProvider>
        <ExerciseLibrary />
      </PreferencesProvider>,
    );
    const all = screen.getAllByRole('article').length;
    openPill('Filtrer par niveau');
    fireEvent.click(within(screen.getByRole('group', { name: 'Filtrer par niveau' })).getByRole('button', { name: 'Débutant' }));
    expect(screen.getAllByRole('article').length).toBeLessThanOrEqual(all);
    expect(window.localStorage.getItem('diapason.technique.level')).toBe('1');
  });
});
