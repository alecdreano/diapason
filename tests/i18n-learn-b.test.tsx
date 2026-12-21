// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { AMPS_COURSE } from '@/modules/learn/AmpsCourse';
import { CARE_COURSE } from '@/modules/learn/CareCourse';
import { GUITARS_COURSE } from '@/modules/learn/GuitarsCourse';
import { PICK_COURSE } from '@/modules/learn/PickCourse';
import { POSTURE_COURSE } from '@/modules/learn/PostureCourse';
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

const COURSES = [AMPS_COURSE, CARE_COURSE, GUITARS_COURSE, PICK_COURSE, POSTURE_COURSE];
const ZONES = ['learn-amps', 'learn-care', 'learn-guitars', 'learn-posture', 'learn-pick'];
const FRENCH = /[éèêàùçôîœ]|\b(des|une|pour|avec|sans|dans|vers)\b/i;

describe('Les bases (zone B) : anglais', () => {
  it('chaque leçon a un titre, un objectif et un corps anglais', () => {
    for (const c of COURSES)
      for (const l of c.lessons) {
        expect(l.en?.title, `${c.id}/${l.id}`).toBeTruthy();
        expect(l.en?.goal, `${c.id}/${l.id}`).toBeTruthy();
        expect(l.en?.body, `${c.id}/${l.id}`).toBeTruthy();
      }
  });
  it('les dictionnaires FR et EN ont les mêmes clés', () => {
    for (const z of ZONES) {
      expect(Object.keys(DICTIONARIES.en[z]!).sort(), z).toEqual(Object.keys(DICTIONARIES.fr[z]!).sort());
    }
  });
  it('rendu anglais : aucune leçon ne contient de français (texte et aria-label)', () => {
    memory.set('diapason.locale', '"en"');
    for (const c of COURSES)
      for (const l of c.lessons) {
        const { container, unmount } = render(<PreferencesProvider>{l.en!.body}</PreferencesProvider>);
        const labels = [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label'));
        const text = [container.textContent ?? '', ...labels].join(' ');
        expect(text.match(FRENCH)?.[0], `${c.id}/${l.id}`).toBeUndefined();
        unmount();
      }
  });
  it('les figures sont en français par défaut', () => {
    const { container } = render(<PreferencesProvider>{POSTURE_COURSE.lessons[1]!.body}</PreferencesProvider>);
    expect(container.textContent).toContain('Guitare sur la cuisse droite');
  });
});
