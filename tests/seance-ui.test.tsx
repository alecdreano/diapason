// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { Seance } from '@/modules/home/seance/Seance';
import { SeanceLauncher } from '@/modules/home/seance/SeanceLauncher';
import { dayKey } from '@/app/seanceLogic';

const stopAll = vi.fn();
vi.mock('@/audio/engine', () => ({ stopAll: () => stopAll(), playChord: vi.fn() }));
// Les exercices eux-mêmes (sons, micro) sont testés à part : ici on teste l'enchaînement.
vi.mock('@/modules/home/seance/SeanceSteps', async () => ({
  FootContext: (await import('react')).createContext(null),
  StepView: ({ spec }: { spec: { id: string } }) => <p>exercice {spec.id}</p>,
  stepHint: () => null,
  stepTitleKey: (s: { id: string; family?: string }) =>
    s.id === 'recognize' ? `seance.step-recognize-${s.family}` : `seance.step-${s.id}`,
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
  stopAll.mockClear();
});
afterEach(cleanup);

const skipAll = () => {
  for (let i = 0; i < 30 && screen.queryByLabelText('Passer cette étape'); i++)
    fireEvent.click(screen.getByLabelText('Passer cette étape'));
};
const streak = () => JSON.parse(memory.get('diapason.seance.streak') ?? 'null');

describe('Séance (interface)', () => {
  it('oreille seule : pas de question d’accordage, « Passer » toujours visible, et finir en passant tout compte pour la série', () => {
    render(<Seance />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Oreille'));
    expect(screen.queryByText('On s’accorde ?')).toBeNull();
    expect(screen.getByText(/^exercice /)).toBeTruthy();
    expect(screen.getByText(/Étape 1 sur 6/)).toBeTruthy();
    expect(screen.getByLabelText('Passer cette étape')).toBeTruthy();
    skipAll();
    expect(screen.getByText('Belle séance !')).toBeTruthy();
    expect(streak()).toMatchObject({ current: 1, last: dayKey(new Date()) });
    expect(stopAll).toHaveBeenCalled();
  });

  it('pratique : demande l’accordage, et le met en premier si oui', () => {
    render(<Seance />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Pratique'));
    expect(screen.getByText('Oui')).toBeTruthy();
    fireEvent.click(screen.getByText('Oui'));
    expect(screen.getByText('exercice tuner')).toBeTruthy();
  });

  it('les deux : message de transition entre la pratique et l’oreille ; une seconde séance le même jour ne change pas la série', () => {
    render(<Seance />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Les deux'));
    fireEvent.click(screen.getByText('Non'));
    for (let i = 0; i < 12 && !screen.queryByText('Pratique terminée !'); i++) fireEvent.click(screen.getByLabelText('Passer cette étape'));
    expect(screen.getByText('Pratique terminée !')).toBeTruthy();
    expect(streak()).toBeNull(); // rien n'est compté avant la fin
    fireEvent.click(screen.getByText('À l’oreille !'));
    expect(screen.getByText(/^exercice /)).toBeTruthy();
    skipAll();
    expect(streak().current).toBe(1);
    fireEvent.click(screen.getByText('Refaire une séance'));
    fireEvent.click(screen.getByText('Oreille'));
    skipAll();
    expect(screen.getByText(/déjà comptée/)).toBeTruthy();
    expect(streak()).toMatchObject({ current: 1, total: 1 });
  });

  it('on peut revenir à l’étape d’avant, et la première étape n’a pas de retour', () => {
    render(<Seance />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Oreille'));
    expect((screen.getByLabelText('Précédent') as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByLabelText('Passer cette étape'));
    expect(screen.getByText(/Étape 2 sur 6/)).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Précédent'));
    expect(screen.getByText(/Étape 1 sur 6/)).toBeTruthy();
  });

  it('quitter avant la fin ne compte pas', () => {
    const { unmount } = render(<Seance />, { wrapper: PreferencesProvider });
    fireEvent.click(screen.getByText('Oreille'));
    fireEvent.click(screen.getByLabelText('Passer cette étape'));
    unmount();
    expect(streak()).toBeNull();
  });

  it('l’entrée de l’accueil est un simple bouton play ; la série n’y est que dans son nom accessible', () => {
    memory.set('diapason.seance.streak', JSON.stringify({ current: 4, best: 6, last: dayKey(new Date()), total: 10 }));
    render(<SeanceLauncher />, { wrapper: PreferencesProvider });
    expect(screen.getByLabelText(/4 jours/)).toBeTruthy();
    expect(screen.queryByText('4')).toBeNull();
  });

  it('une série vieille de plusieurs jours n’est plus affichée', () => {
    memory.set('diapason.seance.streak', JSON.stringify({ current: 4, best: 6, last: '2020-01-01', total: 10 }));
    render(<SeanceLauncher />, { wrapper: PreferencesProvider });
    expect(screen.getByLabelText('Lancer la séance du jour')).toBeTruthy();
  });
});
