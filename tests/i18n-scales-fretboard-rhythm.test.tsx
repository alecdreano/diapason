// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { ScalesModule } from '@/modules/scales/ScalesModule';
import { MancheModule } from '@/modules/manche/MancheModule';
import { RhythmModule } from '@/modules/rhythm/RhythmModule';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  startTone: vi.fn(),
  stopTone: vi.fn(),
  stopAll: vi.fn(),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
  onStopAll: () => () => {},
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

const renderIn = (locale: 'fr' | 'en', ui: React.ReactNode) => {
  window.localStorage.setItem('diapason.locale', JSON.stringify(locale));
  return render(<PreferencesProvider>{ui}</PreferencesProvider>);
};

beforeEach(() => {
  window.localStorage.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

describe('gammes / manche / rythme : langue', () => {
  it('Gammes en anglais', () => {
    renderIn('en', <ScalesModule />);
    expect(screen.getByRole('heading', { name: 'Scales' })).toBeTruthy();
    expect(screen.getByText('Hear it in real songs', { exact: false })).toBeTruthy();
    expect(screen.getByText('Whole fretboard')).toBeTruthy();
  });
  it('Gammes en français', () => {
    renderIn('fr', <ScalesModule />);
    expect(screen.getByRole('heading', { name: 'Les gammes' })).toBeTruthy();
    expect(screen.getByText('Tout le manche')).toBeTruthy();
  });
  it('Le manche en anglais', () => {
    renderIn('en', <MancheModule />);
    expect(screen.getByRole('heading', { name: 'The fretboard' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Practise' })).toBeTruthy();
  });
  it('Le rythme en anglais', () => {
    renderIn('en', <RhythmModule />);
    expect(screen.getByRole('heading', { name: 'Rhythm' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Start/ })).toBeTruthy();
  });
});
