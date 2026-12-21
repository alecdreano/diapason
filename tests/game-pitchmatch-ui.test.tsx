// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { PitchMatchGame } from '@/modules/home/games/PitchMatchGame';
import { startTone, stopTone, setToneFrequency } from '@/audio/engine';
import { LISTEN_MS, GAP_MS } from '@/modules/home/games/pitchMatchLogic';

vi.mock('@/audio/engine', () => ({
  startTone: vi.fn(),
  stopTone: vi.fn(),
  setToneFrequency: vi.fn(),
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
// jsdom : pas de canvas ni de ResizeObserver.
HTMLCanvasElement.prototype.getContext = (() => null) as never;
beforeEach(() => {
  memory.clear();
  vi.useFakeTimers();
  vi.clearAllMocks();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const show = () => render(<PitchMatchGame />, { wrapper: PreferencesProvider });
const pad = () => document.querySelector('.g-pitch-pad') as HTMLElement;

describe('Retrouver la hauteur : manches sans fin', () => {
  const toAdjust = () => {
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    expect(startTone).toHaveBeenCalledTimes(1); // le son à retenir
    // La réponse ne doit jamais s'afficher pendant l'écoute : ni fréquence ni note.
    expect(document.querySelector('.g-pitch-hz')).toBeNull();
    expect(document.querySelector('.g-pitch-scene')?.textContent).not.toMatch(/\d/);
    act(() => void vi.advanceTimersByTime(LISTEN_MS + GAP_MS));
  };

  it('écoute un son, puis passe au réglage, sans son avant le premier geste', () => {
    show();
    toAdjust();
    expect(screen.getByText('Fais glisser vers le haut ou le bas')).toBeTruthy();
    expect(startTone).toHaveBeenCalledTimes(1);
  });

  it('un geste lance le son continu, glisser change la fréquence, valider donne un score et la cible', () => {
    show();
    toAdjust();
    pad().setPointerCapture = vi.fn();
    fireEvent.pointerDown(pad(), { pointerId: 1, clientY: 400 });
    expect(startTone).toHaveBeenCalledTimes(2);
    fireEvent.pointerMove(pad(), { pointerId: 1, clientY: 360 });
    expect(setToneFrequency).toHaveBeenCalled();
    fireEvent.pointerUp(pad(), { pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(stopTone).toHaveBeenCalled();
    expect(document.querySelector('.g-pitch-score-num')?.textContent).toMatch(/^\d{1,3},\d$/);
    expect(document.querySelector('.g-pitch-target')?.getAttribute('data-shown')).toBe('true');
  });

  it('on enchaîne les manches : « Son suivant » rejoue un nouveau son', () => {
    show();
    toAdjust();
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
      fireEvent.click(screen.getByRole('button', { name: 'Son suivant' }));
      expect(document.querySelector('.g-pitch-progress')).toBeTruthy();
      act(() => void vi.advanceTimersByTime(LISTEN_MS + GAP_MS));
    }
    expect(screen.getByRole('button', { name: 'Valider' })).toBeTruthy();
  });

  it('les flèches du clavier règlent la hauteur, Entrée valide', () => {
    show();
    toAdjust();
    const hz = () => document.querySelectorAll('.g-pitch-hz')[1]!.textContent;
    const start = hz();
    fireEvent.keyDown(pad(), { key: 'ArrowUp', shiftKey: true });
    expect(hz()).not.toBe(start);
    fireEvent.keyDown(pad(), { key: 'Enter' });
    expect(document.querySelector('.g-pitch-score-num')).toBeTruthy();
  });
});
