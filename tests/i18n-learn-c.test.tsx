// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { FIRST_CHORDS_COURSE } from '@/modules/learn/FirstChordsCourse';
import { HARMONY_COURSE } from '@/modules/learn/HarmonyCourse';
import { NOTES_COURSE } from '@/modules/learn/NotesCourse';
import { STRINGS_COURSE } from '@/modules/learn/StringsCourse';
import { TUNING_COURSE } from '@/modules/learn/TuningCourse';
import { DICTIONARIES } from '@/i18n/translate';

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
beforeEach(() => memory.clear());
afterEach(cleanup);

const COURSES = [FIRST_CHORDS_COURSE, HARMONY_COURSE, NOTES_COURSE, STRINGS_COURSE, TUNING_COURSE];
const ZONES = ['learn-first', 'learn-harmony', 'learn-notes', 'learn-strings', 'learn-tuning'];
const FRENCH = /[éèêàùçôîœ]|\b(des|une|pour|avec|sans|dans|vers|les|corde|cordes|accord|accords)\b/i;

describe('Les bases (zone C) : anglais', () => {
  it('chaque leçon a un titre et un objectif anglais', () => {
    for (const c of COURSES)
      for (const l of c.lessons) {
        expect(l.en?.title, `${c.id}/${l.id}`).toBeTruthy();
        expect(l.en?.goal, `${c.id}/${l.id}`).toBeTruthy();
      }
  });
  it('les dictionnaires FR et EN ont les mêmes clés', () => {
    for (const z of ZONES) expect(Object.keys(DICTIONARIES.en[z]!).sort(), z).toEqual(Object.keys(DICTIONARIES.fr[z]!).sort());
  });
  it('rendu anglais : ni clé brute ni français (texte et aria-label)', () => {
    memory.set('diapason.locale', '"en"');
    for (const c of COURSES)
      for (const l of c.lessons) {
        const { container, unmount } = render(<PreferencesProvider>{l.en?.body ?? l.body}</PreferencesProvider>);
        const labels = [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'));
        // Le tableau « Do Ré Mi » de la leçon des notes contient légitimement les noms français.
        const text = [container.textContent ?? '', ...labels].join(' ').replace(/Ré|Les Paul/g, '');
        expect(text.match(/learn[-.][\w.-]+\.[\w-]+/)?.[0], `${c.id}/${l.id} clé brute`).toBeUndefined();
        expect(text.match(FRENCH)?.[0], `${c.id}/${l.id}`).toBeUndefined();
        unmount();
      }
  });
  it('rendu français : aucune clé brute', () => {
    for (const c of COURSES)
      for (const l of c.lessons) {
        const { container, unmount } = render(<PreferencesProvider>{l.body}</PreferencesProvider>);
        expect(container.textContent?.match(/learn-[a-z]+\.[\w.-]+/)?.[0], `${c.id}/${l.id}`).toBeUndefined();
        unmount();
      }
  });
  it('le français reste le défaut', () => {
    const { container } = render(<PreferencesProvider>{TUNING_COURSE.lessons[1]!.body}</PreferencesProvider>);
    expect(container.textContent).toContain('82,41 Hz');
  });
});
