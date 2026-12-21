// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { PRACTICE_COURSE } from '@/modules/learn/PracticeCourse';
import { RECORDING_COURSE } from '@/modules/learn/RecordingCourse';
import { SOLO_COURSE } from '@/modules/learn/SoloCourse';
import { SONG_COURSE } from '@/modules/learn/SongCourse';
import { TECHNIQUES_COURSE } from '@/modules/learn/TechniquesCourse';
import type { CourseDef } from '@/modules/learn/Course';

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

const COURSES: CourseDef[] = [PRACTICE_COURSE, RECORDING_COURSE, SOLO_COURSE, SONG_COURSE, TECHNIQUES_COURSE];
/** Mots et accents qui n'ont rien à faire dans une page anglaise. */
const FRENCH = /[éèêàùçœ]|\b(les|des|une|avec|pour|dans|tu|ton|ta|est|sur|que|qui)\b/i;
const SUBSTR_OK = /Ré|Écouter/;

afterEach(() => {
  cleanup();
  memory.clear();
});

it('le cours Pratique (dictionnaire) s’affiche en anglais, et en français par défaut', () => {
  memory.set('diapason.locale', '"en"');
  const en = render(<PreferencesProvider>{PRACTICE_COURSE.lessons[0]!.body}</PreferencesProvider>);
  expect(en.container.textContent).toContain('Building the habit');
  cleanup();
  memory.clear();
  const fr = render(<PreferencesProvider>{PRACTICE_COURSE.lessons[0]!.body}</PreferencesProvider>);
  expect(fr.container.textContent).toContain('Installer l’habitude');
});

describe('cours Pratique, Enregistrer, Solo, Chanson, Techniques : anglais', () => {
  for (const course of COURSES)
    it(`${course.id} : chaque leçon a une version anglaise et ne contient plus de français`, () => {
      memory.set('diapason.locale', '"en"');
      for (const l of course.lessons) {
        expect(l.en?.title, `${course.id}/${l.id} title`).toBeTruthy();
        expect(l.en?.goal, `${course.id}/${l.id} goal`).toBeTruthy();
        const body = l.en?.body ?? l.body;
        const { container } = render(<PreferencesProvider>{body}</PreferencesProvider>);
        const text = container.textContent ?? '';
        expect(text.length, `${course.id}/${l.id}`).toBeGreaterThan(100);
        expect(text + container.innerHTML, `${course.id}/${l.id} clé de dictionnaire manquante`).not.toMatch(/learn-[a-z]+\.[\w.]+/);
        const labels = [...container.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' | ');
        for (const [where, s] of [
          ['text', text],
          ['aria', labels],
        ] as const) {
          const m = FRENCH.exec(s.replace(SUBSTR_OK, ''));
          expect(
            m,
            `${course.id}/${l.id} ${where} : « ${m?.[0]} » dans « ${m ? s.slice(Math.max(0, m.index - 30), m.index + 40) : ''} »`,
          ).toBeNull();
        }
        cleanup();
      }
    });
});

describe('dictionnaires des cours : mêmes clés, mêmes variables en français et en anglais', () => {
  const vars = (v: string) =>
    [...v.matchAll(/\{(\w+)\}|<\/?(\w+)>/g)]
      .map((m) => m[1] ?? m[2])
      .sort()
      .join(',');
  for (const zone of ['learn-practice', 'learn-recording', 'learn-solo', 'learn-song', 'learn-techniques'])
    it(zone, async () => {
      const fr = (await import(`../src/i18n/fr/${zone}.ts`)).default as Record<string, string>;
      const en = (await import(`../src/i18n/en/${zone}.ts`)).default as Record<string, string>;
      expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
      for (const k of Object.keys(fr)) expect(vars(en[k]!), `${zone}.${k}`).toBe(vars(fr[k]!));
    });
});
