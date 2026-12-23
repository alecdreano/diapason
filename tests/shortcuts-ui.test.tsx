// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { Shortcuts } from '@/modules/home/Shortcuts';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  stopAll: vi.fn(),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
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
beforeEach(() => memory.clear());
afterEach(cleanup);

const saved = () => JSON.parse(memory.get('diapason.shortcuts') ?? 'null') as string[] | null;
const show = (onOpen = vi.fn()) => {
  render(<Shortcuts icons={{}} onOpen={onOpen} />, { wrapper: PreferencesProvider });
  return onOpen;
};
const row = () => within(screen.getByRole('list'));

describe('raccourcis de l’accueil (interface)', () => {
  it('par défaut : Accordeur, Métronome, Reconnaître · Intervalles, Alex’s mode', () => {
    show();
    const names = row()
      .getAllByRole('button')
      .map((b) => b.getAttribute('aria-label'));
    expect(names).toEqual(['Accordeur', 'Métronome', 'Reconnaître · Intervalles', 'Alex’s mode']);
  });

  it('un appui ouvre directement la fenêtre, avec son sous-choix', () => {
    const onOpen = show();
    fireEvent.click(screen.getByRole('button', { name: 'Alex’s mode' }));
    expect(onOpen).toHaveBeenLastCalledWith('alex', undefined);
    fireEvent.click(screen.getByRole('button', { name: 'Reconnaître · Intervalles' }));
    expect(onOpen).toHaveBeenLastCalledWith('recognize', 'intervals');
    fireEvent.click(screen.getByRole('button', { name: 'Accordeur' }));
    expect(onOpen).toHaveBeenLastCalledWith('tuner', undefined);
  });

  it('on retire un raccourci, puis on en ajoute un autre ; tout est sauvegardé', () => {
    const onOpen = show();
    fireEvent.click(screen.getByRole('button', { name: 'Modifier' }));
    fireEvent.click(screen.getByRole('button', { name: 'Retirer « Métronome »' }));
    expect(saved()).toEqual(['tuner', 'recognize-intervals', 'alex']);
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }));
    // le choix : ce qui est déjà présent n'est pas proposé une seconde fois
    const option = (re: RegExp) => [...document.querySelectorAll<HTMLButtonElement>('.sc-opt')].find((b) => re.test(b.textContent ?? ''))!;
    expect(option(/Accordeur/).disabled).toBe(true);
    fireEvent.click(option(/^Gammes/));
    expect(saved()).toEqual(['tuner', 'recognize-intervals', 'alex', 'scales']);
    expect(screen.queryByRole('button', { name: 'Ajouter' })).toBeNull(); // 4 raccourcis : plein
    expect(onOpen).not.toHaveBeenCalled(); // en mode « Modifier », les appuis ne lancent rien
  });

  it('on change un raccourci individuellement', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Modifier' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer le raccourci « Accordeur »' }));
    fireEvent.click([...document.querySelectorAll<HTMLButtonElement>('.sc-opt')].find((b) => /^Manche/.test(b.textContent ?? ''))!);
    expect(saved()).toEqual(['fretboard', 'metronome', 'recognize-intervals', 'alex']);
  });

  it('une liste vide sauvegardée est respectée (tout supprimé) et propose d’ajouter', () => {
    memory.set('diapason.shortcuts', '[]');
    show();
    expect(row().getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Ajouter' })).toBeTruthy();
  });
});
