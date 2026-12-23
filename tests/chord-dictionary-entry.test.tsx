// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { ChordDictionary } from '@/modules/home/tools/ChordDictionary';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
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

const show = () => render(<ChordDictionary />, { wrapper: PreferencesProvider });

const pickRoot = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const pickType = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe("dictionnaire d'accords : entrée en deux étapes", () => {
  it('étape 1 : seulement la fondamentale (grille de 17 cases : 7 naturelles, 5 dièses, 5 bémols), ni type ni résultat', () => {
    show();
    expect(screen.getByText('Quelle fondamentale ?')).toBeTruthy();
    expect(document.querySelectorAll('.rg-key')).toHaveLength(17);
    expect(document.querySelector('.ck-type')).toBeNull();
    expect(document.querySelector('.dict-name')).toBeNull();
  });

  it('étape 2 : la note choisie en grand, les 6 types courants avec leur symbole, et rien d’ouvert', () => {
    show();
    pickRoot('La');
    expect(screen.getByText('Quel type d’accord ?')).toBeTruthy();
    expect(document.querySelector('.ck-root')).toBeNull(); // pas de grand nom de note : elle se lit dans les symboles
    expect([...document.querySelectorAll('.ck-type b')].map((b) => b.textContent)).toEqual([
      'Majeur',
      'Mineur',
      'Septième',
      'Majeur septième',
      'Mineur septième',
      'sus4',
    ]);
    expect([...document.querySelectorAll('.ck-type span')].map((b) => b.textContent)).toEqual([
      'La',
      'Lam',
      'La7',
      'Lamaj7',
      'Lam7',
      'Lasus4',
    ]);
    expect(document.querySelector('.rg')).toBeNull();
    expect(document.querySelector('.dict-name')).toBeNull();
  });

  it('« Autres types » déplie le reste, puis le replie', () => {
    show();
    pickRoot('La');
    const before = document.querySelectorAll('.ck-type').length;
    fireEvent.click(screen.getByRole('button', { name: /Autres types/ }));
    expect(document.querySelectorAll('.ck-type').length).toBeGreaterThan(before);
    expect(screen.getByRole('button', { name: /Moins de types/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Moins de types/ }));
    expect(document.querySelectorAll('.ck-type')).toHaveLength(before);
  });

  it('dès que le type est choisi, l’accord s’ouvre tout seul, avec les pastilles pour le modifier', () => {
    show();
    pickRoot('La');
    pickType('Mineur, Lam');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Lam');
    expect(document.querySelectorAll('.pp-btn')).toHaveLength(2); // fondamentale + type : même vue qu'avant
    expect(document.querySelector('.ck')).toBeNull();
  });

  it('un type rare est atteignable via « Autres types »', () => {
    show();
    pickRoot('Sol');
    fireEvent.click(screen.getByRole('button', { name: /Autres types/ }));
    pickType('Power chord, Sol5');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Sol5');
  });

  it('on peut revenir changer de fondamentale depuis l’étape 2', () => {
    show();
    pickRoot('Do');
    fireEvent.click(screen.getByRole('button', { name: 'Changer de fondamentale' }));
    expect(screen.getByText('Quelle fondamentale ?')).toBeTruthy();
    pickRoot('Ré');
    pickType('Mineur, Rém');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Rém');
  });

  it('depuis l’accord : une flèche ramène au choix du type (même fondamentale), puis une autre à la fondamentale', () => {
    show();
    pickRoot('Sol');
    pickType('Septième, Sol7');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Sol7');
    fireEvent.click(screen.getByRole('button', { name: 'Changer de type d’accord' }));
    expect(screen.getByText('Quel type d’accord ?')).toBeTruthy();
    expect([...document.querySelectorAll('.ck-type span')][0]?.textContent).toBe('Sol'); // la fondamentale est gardée
    fireEvent.click(screen.getByRole('button', { name: 'Changer de fondamentale' }));
    expect(screen.getByText('Quelle fondamentale ?')).toBeTruthy();
    pickRoot('Mi');
    pickType('Mineur, Mim');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Mim');
  });

  it('trois blocs : bémols, naturelles, dièses (comme un piano) (les doublons sont voulus)', () => {
    show();
    const labels = (cls: string) => [...document.querySelectorAll(`.rg-key.${cls}`)].map((b) => b.textContent);
    expect(labels('natural')).toEqual(['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si']);
    expect(labels('sharp')).toEqual(['Do♯', 'Ré♯', 'Fa♯', 'Sol♯', 'La♯']);
    expect(labels('flat')).toEqual(['Ré♭', 'Mi♭', 'Sol♭', 'La♭', 'Si♭']);
    const order = [...document.querySelectorAll('.rg-group')].map((g) => g.className.replace('rg-group ', ''));
    expect(order).toEqual(['flat', 'natural', 'sharp']);
  });

  it('un dièse et son équivalent en bémol sont deux choix distincts, avec leur graphie', () => {
    show();
    pickRoot('Do♯');
    pickType('Majeur, Do♯');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Do♯');
    cleanup();
    show();
    pickRoot('Ré♭');
    pickType('Majeur, Ré♭');
    expect(document.querySelector('.dict-name')?.textContent).toBe('Ré♭');
  });

  it('page de l’accord : les pastilles proposent les mêmes choix en un appui (pas de note puis d’altération séparées)', () => {
    show();
    pickRoot('La');
    pickType('Mineur, Lam');
    // Fondamentale : la grille complète s'ouvre, un appui change la note et referme
    fireEvent.click(screen.getByRole('button', { name: /Fondamentale/ }));
    expect(document.querySelectorAll('.pp-pop .rg-key')).toHaveLength(17);
    fireEvent.click(document.querySelector('.pp-pop .rg-key.flat:nth-child(2)') as HTMLElement); // Mi♭
    expect(document.querySelector('.dict-name')?.textContent).toBe('Mi♭m');
    expect(document.querySelector('.pp-pop')).toBeNull();
    // Type : les cartes de type s'ouvrent, un appui change le type et referme
    fireEvent.click(screen.getByRole('button', { name: /Type d’accord/ }));
    expect(screen.getByRole('button', { name: 'Septième, Mi♭7' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Septième, Mi♭7' }));
    expect(document.querySelector('.dict-name')?.textContent).toBe('Mi♭7');
    expect(document.querySelector('.pp-pop')).toBeNull();
  });

  it('les notes de l’accord se touchent pour les entendre', async () => {
    const { playNote } = await import('@/audio/engine');
    vi.mocked(playNote).mockClear();
    show();
    pickRoot('La');
    pickType('Mineur, Lam');
    for (const note of ['La', 'Do', 'Mi']) fireEvent.click(screen.getByRole('button', { name: `Jouer ${note}` }));
    expect(vi.mocked(playNote).mock.calls.map((c) => c[0])).toEqual([57, 60, 64]);
  });
});
