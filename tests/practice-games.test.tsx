// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/preferences';
import { ArpeggioGame } from '@/modules/home/games/ArpeggioGame';
import { RhythmGame } from '@/modules/home/games/RhythmGame';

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

// Aucun son dans les tests : seul l'état de lecture nous intéresse.
vi.mock('@/audio/kit', () => ({
  loadKit: () => Promise.resolve(true),
  playHit: () => undefined,
  playHitOnMaster: () => undefined,
  isKitReady: () => true,
}));
vi.mock('@/audio/metronome', () => ({
  Metronome: class {
    start() {}
    stop() {}
    update() {}
  },
}));

afterEach(cleanup);

const button = (name: string) => screen.getByRole('button', { name });

describe.each([
  ['rythme', RhythmGame],
  ['arpèges', ArpeggioGame],
])('%s : un nouveau tirage conserve l’état de lecture', (_, Game) => {
  const open = () =>
    render(
      <PreferencesProvider>
        <Game />
      </PreferencesProvider>,
    );

  it('arrêté, il le reste', () => {
    open();
    fireEvent.click(button('Autre tirage'));
    expect(button('Jouer').getAttribute('aria-pressed')).toBe('false');
    expect(button('Écouter').getAttribute('aria-pressed')).toBe('false');
  });

  it.each(['Jouer', 'Écouter'])('en cours (%s), la lecture repart dans le même mode', (name) => {
    const { container } = open();
    fireEvent.click(button(name));
    fireEvent.click(button('Autre tirage'));
    const pressed = container.querySelectorAll('.pr-actions [aria-pressed="true"]');
    expect(pressed).toHaveLength(1);
    expect(pressed[0]!.textContent).toBe('Arrêter');
    expect(pressed[0]).toBe(container.querySelectorAll('.pr-actions button')[name === 'Écouter' ? 0 : 1]);
  });
});
