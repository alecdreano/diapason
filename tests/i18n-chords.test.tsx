// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openPill } from './helpers/pills';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { ChordsModule } from '@/modules/chords/ChordsModule';
import { positionLabel, describeChanges } from '@/modules/chords/view';
import { typeLabel } from '@/modules/chords/selection';
import { compareChordTypes, CHORD_TYPES, note } from '@/theory';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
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
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const show = () =>
  render(
    <PreferencesProvider>
      <ChordsModule />
    </PreferencesProvider>,
  );

describe('Accords : localisation', () => {
  it('français par défaut', () => {
    show();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Les accords');
    expect(screen.getByRole('button', { name: 'Galerie' })).toBeTruthy();
  });
  it('anglais : titre, sections, types, réglages', () => {
    memory.set('diapason.locale', '"en"');
    show();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Chords');
    for (const name of ['Explore', 'Gallery', 'Keys']) expect(screen.getByRole('button', { name })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Explore' }));
    openPill('Chord type');
    const types = within(screen.getByRole('group', { name: 'Chord type' })).getAllByRole('button');
    expect(types[0]!.textContent).toBe('Major');
    expect(screen.getByText('Hear the chord')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Minor' }));
    expect(screen.getByText(/Compared with/)).toBeTruthy();
  });
  it('libellés de positions et de changements', () => {
    const fmt = (n: { letter: number }) => String(n.letter);
    expect(typeLabel('dominant7')).toBe('Septième');
    expect(typeLabel('dominant7', 'en')).toBe('Seventh');
    const open = { id: 'o', kind: 'open' } as never;
    expect(positionLabel(open, fmt as never)).toBe('Position ouverte');
    expect(positionLabel(open, fmt as never, false, 'en')).toBe('Open position');
    const ch = compareChordTypes(CHORD_TYPES.major, CHORD_TYPES.minor);
    const f = (n: unknown) => String((n as { letter: number }).letter);
    expect(describeChanges(note(0), ch, f as never)[0]).toMatch(/^La tierce passe de/);
    expect(describeChanges(note(0), ch, f as never, 'en')[0]).toMatch(/^The third changes from/);
  });
});
