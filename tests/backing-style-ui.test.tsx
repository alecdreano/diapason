// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/preferences';
import { BackingTrack } from '@/modules/home/tools/BackingTrack';

vi.mock('@/audio/backing', () => ({
  preloadBacking: () => {},
  createBackingPlayer: () => ({ start: () => {}, stop: () => {} }),
}));

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => data.set(k, v),
    removeItem: (k: string) => data.delete(k),
    clear: () => data.clear(),
  });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const open = () =>
  render(
    <PreferencesProvider>
      <BackingTrack />
    </PreferencesProvider>,
  );
const marked = () => [...document.querySelectorAll('.bk-card.sel b')].map((b) => b.textContent);

describe('choix du style', () => {
  it('n’entoure aucune carte avant un choix, puis le style choisi', () => {
    open();
    expect(marked()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: /^Rock/ }));
    cleanup();
    open();
    expect(marked()).toEqual(['Rock']);
  });
});
