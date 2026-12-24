// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreferencesProvider } from '@/app/preferences';
import { THEORY_COURSES } from '@/data/theorie';
import { TheorieModule } from '@/modules/theorie/TheorieModule';

vi.mock('@/audio/engine', async (original) => ({
  ...(await original<typeof import('@/audio/engine')>()),
  playNote: vi.fn(),
  playChord: vi.fn(),
  stopAll: vi.fn(),
}));

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
  });
  Object.defineProperty(window, 'localStorage', { value: globalThis.localStorage, configurable: true });
});
afterEach(cleanup);

const show = (courseId?: string, lessonId?: string) =>
  render(
    <PreferencesProvider>
      <TheorieModule courseId={courseId} lessonId={lessonId} />
    </PreferencesProvider>,
  );

describe('module Théorie', () => {
  it('liste les quatre parcours', () => {
    show();
    expect(screen.getAllByRole('link')).toHaveLength(THEORY_COURSES.length);
  });

  it('chaque leçon se parcourt carte par carte et se retient comme terminée', () => {
    for (const course of THEORY_COURSES) {
      for (const lesson of course.lessons) {
        show(course.id, lesson.id);
        for (let i = 1; i < lesson.cards.length; i++) fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
        expect(screen.getByRole('heading', { level: 2 }).textContent, `${course.id}/${lesson.id}`).toBe('À retenir');
        cleanup();
      }
      const saved = JSON.parse(window.localStorage.getItem(`diapason.theorie.${course.id}`)!);
      expect(saved.done, course.id).toHaveLength(course.lessons.length);
    }
  });

  it('« construis-le » réussi marque la leçon comme acquise', () => {
    show('accords', 'triade');
    for (let i = 0; i < 3; i++) fireEvent.click(screen.getByRole('button', { name: /Suivant/ }));
    for (const n of ['Do', 'Mi', 'Sol']) fireEvent.click(screen.getByRole('button', { name: n }));
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier' }));
    expect(screen.getByRole('status').textContent).toContain('Exactement');
    expect(JSON.parse(window.localStorage.getItem('diapason.theorie.accords')!).passed).toEqual(['triade']);
  });
});
