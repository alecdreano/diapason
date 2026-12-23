// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { ScaleDictionary } from '@/modules/home/tools/ScaleDictionary';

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

const show = () => render(<ScaleDictionary />, { wrapper: PreferencesProvider });
const pickRoot = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pickScale = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const names = () => [...document.querySelectorAll('.ck-type b')].map((b) => b.textContent);

describe('dictionnaire de gammes : même entrée que les accords', () => {
  it('étape 1 : seulement la fondamentale (17 cases en 3 blocs), ni gamme ni résultat', () => {
    show();
    expect(screen.getByText('Quelle fondamentale ?')).toBeTruthy();
    expect(document.querySelectorAll('.rg-key')).toHaveLength(17);
    expect(document.querySelector('.ck-type')).toBeNull();
    expect(document.querySelector('.dict-name')).toBeNull();
  });

  it('étape 2 : les gammes courantes par leur seul nom (pas de notes), les autres derrière « Autres gammes »', () => {
    show();
    pickRoot('La');
    expect(screen.getByText('Quelle gamme ?')).toBeTruthy();
    expect(names()).toEqual(['Pentatonique mineure', 'Pentatonique majeure', 'Majeure', 'Mineure naturelle', 'Blues']);
    expect(document.querySelectorAll('.ck-type span')).toHaveLength(0); // pas de notes écrites
    expect(document.querySelector('.dict-name')).toBeNull();
  });

  it('le niveau ne filtre rien : toutes les gammes sont atteignables, même au niveau débutant', () => {
    window.localStorage.setItem('diapason.level', '1');
    show();
    pickRoot('La');
    fireEvent.click(screen.getByRole('button', { name: /Autres gammes/ }));
    expect(names()).toEqual(
      expect.arrayContaining(['Blues', 'Dorien', 'Phrygien', 'Lydien', 'Mixolydien', 'Locrien', 'Mineure harmonique']),
    );
    expect(names()).toHaveLength(11);
  });

  it('dès que la gamme est choisie, elle s’ouvre toute seule, avec les pastilles et la flèche de retour', () => {
    show();
    pickRoot('La');
    pickScale('Pentatonique mineure');
    expect(document.querySelector('.dict-name')?.textContent).toMatch(/La\s+pentatonique mineure/);
    expect(document.querySelectorAll('.pp-btn')).toHaveLength(2); // fondamentale et gamme ; l'affichage (notes / degrés) est une icône à droite
    expect(screen.getByRole('button', { name: /Étiquettes/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Changer de gamme' })).toBeTruthy();
  });

  it('on revient en arrière : de la gamme au choix de la gamme (fondamentale gardée), puis à la fondamentale', () => {
    show();
    pickRoot('Sol');
    pickScale('Blues');
    fireEvent.click(screen.getByRole('button', { name: 'Changer de gamme' }));
    expect(screen.getByText('Quelle gamme ?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Changer de fondamentale' }));
    expect(screen.getByText('Quelle fondamentale ?')).toBeTruthy();
    pickRoot('Mi');
    pickScale('Majeure');
    expect(document.querySelector('.dict-name')?.textContent).toMatch(/Mi\s+majeure/);
  });

  it('page de la gamme : les pastilles proposent les mêmes choix en un appui', () => {
    show();
    pickRoot('La');
    pickScale('Majeure');
    fireEvent.click(screen.getByRole('button', { name: /Fondamentale/ }));
    expect(document.querySelectorAll('.pp-pop .rg-key')).toHaveLength(17);
    fireEvent.click(document.querySelector('.pp-pop .rg-key.flat:nth-child(2)') as HTMLElement); // Mi♭
    expect(document.querySelector('.dict-name')?.textContent).toMatch(/Mi♭\s+majeure/);
    expect(document.querySelector('.pp-pop')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Gamme/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Blues' }));
    expect(document.querySelector('.dict-name')?.textContent).toMatch(/Mi♭\s+blues/);
    expect(document.querySelector('.pp-pop')).toBeNull();
  });

  it('le manche se parcourt avec des flèches (pas de 4 frettes), affichées seulement quand elles servent', () => {
    show();
    pickRoot('La');
    pickScale('Pentatonique mineure');
    const up = () => screen.queryByRole('button', { name: 'Remonter vers le sillet' });
    const down = () => screen.queryByRole('button', { name: 'Descendre vers les aigus' });
    expect(up()).toBeNull(); // on part du sillet : rien à remonter
    expect(down()).toBeTruthy();
    fireEvent.click(down()!);
    expect(up()).toBeTruthy();
    fireEvent.click(down()!);
    fireEvent.click(down()!);
    expect(down()).toBeNull(); // 3 pas × 4 frettes : bout de la touche
    fireEvent.click(up()!);
    expect(down()).toBeTruthy();
  });

  it('les notes au-dessus du manche se touchent pour les entendre, en montant depuis la fondamentale', async () => {
    const { playNote } = await import('@/audio/engine');
    vi.mocked(playNote).mockClear();
    show();
    pickRoot('La');
    pickScale('Pentatonique mineure');
    for (const note of ['La', 'Do', 'Ré', 'Mi', 'Sol']) fireEvent.click(screen.getByRole('button', { name: `Jouer ${note}` }));
    expect(vi.mocked(playNote).mock.calls.map((c) => c[0])).toEqual([57, 60, 62, 64, 67]); // La3 Do4 Ré4 Mi4 Sol4
  });

  it('positions de la gamme : « Toutes » par défaut, une position estompe les notes hors de la boîte', () => {
    show();
    pickRoot('La');
    pickScale('Pentatonique mineure');
    const strip = document.querySelector('.pos-strip') as HTMLElement;
    const buttons = [...strip.querySelectorAll('button')];
    expect(buttons[0]?.textContent).toBe('Toutes');
    expect(buttons[0]?.getAttribute('aria-pressed')).toBe('true');
    expect(buttons.length).toBeGreaterThan(2); // Toutes + au moins deux positions
    const ghostsBefore = document.querySelectorAll('[data-variant="ghost"], .fb-mark.ghost, .ghost').length;
    fireEvent.click(buttons[1]!);
    expect(buttons[1]?.getAttribute('aria-pressed')).toBe('true');
    expect(buttons[0]?.getAttribute('aria-pressed')).toBe('false');
    expect(document.querySelectorAll('[data-variant="ghost"], .fb-mark.ghost, .ghost').length).toBeGreaterThan(ghostsBefore);
    fireEvent.click(buttons[0]!);
    expect(buttons[0]?.getAttribute('aria-pressed')).toBe('true');
  });

  it('changer de gamme ramène à « Toutes » les positions', () => {
    show();
    pickRoot('La');
    pickScale('Majeure');
    const strip = () => [...document.querySelectorAll('.pos-strip button')];
    fireEvent.click(strip()[2]!);
    expect(strip()[2]?.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /Gamme/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Blues' }));
    expect(strip()[0]?.getAttribute('aria-pressed')).toBe('true');
  });
});
