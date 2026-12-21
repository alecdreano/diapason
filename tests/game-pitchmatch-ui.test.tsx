// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { PitchMatchGame } from '@/modules/home/games/PitchMatchGame';
import { startTone, stopTone, setToneFrequency } from '@/audio/engine';
import { LISTEN_MS, GAP_MS, ROUNDS } from '@/modules/home/games/pitchMatchLogic';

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

describe('Retrouver la hauteur : déroulé', () => {
  it('écoute les cinq sons dans l’ordre, puis passe au réglage, sans son avant le premier geste', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    for (let i = 1; i <= ROUNDS; i++) {
      expect(screen.getByText(`Son ${i} sur ${ROUNDS}`)).toBeTruthy();
      expect(startTone).toHaveBeenCalledTimes(i);
      act(() => void vi.advanceTimersByTime(LISTEN_MS + GAP_MS));
    }
    expect(screen.getByText(`1 / ${ROUNDS}`)).toBeTruthy();
    expect(screen.getByText('Fais glisser vers le haut ou le bas')).toBeTruthy();
    expect(startTone).toHaveBeenCalledTimes(ROUNDS); // rien de plus tant qu'on n'a pas touché
  });

  it('un geste lance le son continu, glisser change la fréquence, valider donne un score et la cible', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    act(() => void vi.advanceTimersByTime((LISTEN_MS + GAP_MS) * ROUNDS));
    pad().setPointerCapture = vi.fn();
    const before = vi.mocked(startTone).mock.calls.length;
    fireEvent.pointerDown(pad(), { pointerId: 1, clientY: 400 });
    expect(startTone).toHaveBeenCalledTimes(before + 1);
    fireEvent.pointerMove(pad(), { pointerId: 1, clientY: 360 });
    expect(setToneFrequency).toHaveBeenCalled();
    fireEvent.pointerUp(pad(), { pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
    expect(stopTone).toHaveBeenCalled();
    expect(document.querySelector('.g-pitch-score-num')?.textContent).toMatch(/^\d{1,3},\d$/);
    expect(document.querySelector('.g-pitch-target')?.getAttribute('data-shown')).toBe('true');
    expect(screen.getByRole('button', { name: 'Écouter la cible' })).toBeTruthy();
  });

  it('cinq manches puis le score final, sauvegardé comme record', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    act(() => void vi.advanceTimersByTime((LISTEN_MS + GAP_MS) * ROUNDS));
    for (let i = 0; i < ROUNDS; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Valider' }));
      fireEvent.click(screen.getByRole('button', { name: i + 1 < ROUNDS ? 'Manche suivante' : 'Voir le résultat' }));
    }
    expect(screen.getByText('Ton score')).toBeTruthy();
    expect(document.querySelectorAll('.g-pitch-rounds li')).toHaveLength(ROUNDS);
    expect([...memory.keys()].some((k) => k.startsWith('diapason.game.pitch.best.'))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Rejouer' }));
    expect(screen.getByText(`Son 1 sur ${ROUNDS}`)).toBeTruthy();
  });

  it('les flèches du clavier règlent la hauteur, Entrée valide', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }));
    act(() => void vi.advanceTimersByTime((LISTEN_MS + GAP_MS) * ROUNDS));
    const hz = () => document.querySelectorAll('.g-pitch-hz')[1]!.textContent;
    const start = hz();
    fireEvent.keyDown(pad(), { key: 'ArrowUp', shiftKey: true });
    expect(hz()).not.toBe(start);
    fireEvent.keyDown(pad(), { key: 'Enter' });
    expect(document.querySelector('.g-pitch-score-num')).toBeTruthy();
  });
});
