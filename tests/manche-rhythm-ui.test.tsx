// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { Quiz } from '@/modules/manche/Quiz';
import { ExerciseLibrary } from '@/modules/technique/ExerciseLibrary';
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
  it('affiche Série / Meilleure / Réussite et joue à l’infini : une réponse donne un retour puis « Continuer »', () => {
    wrap(<Quiz maxFret={5} />);
    expect(screen.getByText('Réussite')).toBeTruthy();
    expect(screen.getByText('Série')).toBeTruthy();
    expect(screen.getByText('Meilleure')).toBeTruthy();
    const group = screen.getByRole('group', { name: 'Quelle est cette note ?' });
    fireEvent.click(group.querySelector('button')!);
    expect(screen.getByRole('status').textContent).toMatch(/Juste|Faux/);
    fireEvent.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.getByRole('status').textContent).toBe('');
    expect(screen.queryByText(/bilan/i)).toBeNull();
  });
});

describe('strumming (interface)', () => {
  it('chaque rythmique est une carte repliable, avec tempo et clic', () => {
    wrap(<ExerciseLibrary initial="strumming" />);
    const cards = screen.getAllByRole('article');
    expect(cards.length).toBeGreaterThan(3);
    fireEvent.click(cards[0]!.querySelector('button.ex-head')!);
    expect(screen.getByLabelText('Tempo de l’exercice')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Lancer|Démarrer|Start/ })).toBeTruthy();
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
