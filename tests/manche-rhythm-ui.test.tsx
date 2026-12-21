// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { Quiz } from '@/modules/manche/Quiz';
import { RhythmModule } from '@/modules/rhythm/RhythmModule';
import { ScalesModule } from '@/modules/scales/ScalesModule';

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
beforeEach(() => memory.clear());
afterEach(cleanup);

const wrap = (ui: React.ReactElement) => render(<PreferencesProvider>{ui}</PreferencesProvider>);

describe('quiz du manche (interface)', () => {
  it('affiche Justes / Série / Meilleure et joue à l’infini : une réponse donne un retour puis on continue', () => {
    wrap(<Quiz maxFret={5} />);
    expect(screen.getByText('Justes')).toBeTruthy();
    expect(screen.getByText('Série')).toBeTruthy();
    expect(screen.getByText('Meilleure')).toBeTruthy();
    const group = screen.getByRole('group', { name: 'Quelle est cette note ?' });
    fireEvent.click(group.querySelector('button')!);
    expect(screen.getByRole('status').textContent).toMatch(/Juste|Faux/);
    expect(screen.queryByText(/bilan/i)).toBeNull();
  });
});

describe('rythme (interface)', () => {
  it('le tempo se saisit à la main et se borne', () => {
    wrap(<RhythmModule />);
    const input = screen.getByLabelText('Tempo en battements par minute') as HTMLInputElement;
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '120' } });
    fireEvent.blur(input);
    expect(input.value).toBe('120');
    fireEvent.click(screen.getByLabelText('Plus 5 BPM'));
    expect(input.value).toBe('125');
  });
});

describe('gammes (interface)', () => {
  it('utilise le sélecteur de fondamentale partagé', () => {
    wrap(<ScalesModule />);
    fireEvent.click(screen.getByRole('button', { name: /Fondamentale/ }));
    expect(screen.getByRole('group', { name: 'Altération' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Note' })).toBeTruthy();
  });
});
