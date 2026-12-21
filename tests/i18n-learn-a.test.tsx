// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { LearnModule } from '@/modules/learn/LearnModule';
import { CHORD_COURSE } from '@/modules/learn/ChordCourse';
import { TAB_COURSE } from '@/modules/learn/TabCourse';
import { RHYTHM_COURSE } from '@/modules/learn/RhythmCourse';
import { INTERVAL_COURSE } from '@/modules/learn/IntervalCourse';
import { COURSES } from '@/modules/learn/catalog';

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

beforeEach(() => {
  memory.clear();
  window.scrollTo = vi.fn();
});
afterEach(cleanup);

const show = (courseId?: string) =>
  render(
    <PreferencesProvider>
      <LearnModule courseId={courseId} />
    </PreferencesProvider>,
  );

describe('Les bases (zone A) : anglais', () => {
  it('les 19 cours ont un titre et un résumé anglais', () => {
    for (const c of COURSES) expect(c.en, c.id).toBeTruthy();
  });
  it('les 4 cours de la zone A ont chaque leçon traduite', () => {
    for (const c of [CHORD_COURSE, TAB_COURSE, RHYTHM_COURSE, INTERVAL_COURSE]) {
      for (const l of c.lessons) {
        expect(l.en?.title, `${c.id}/${l.id}`).toBeTruthy();
        expect(l.en?.goal, `${c.id}/${l.id}`).toBeTruthy();
        expect(l.en?.body, `${c.id}/${l.id}`).toBeTruthy();
      }
    }
  });
  it('accueil en français par défaut', () => {
    show();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Les bases');
    expect(screen.getAllByText('Par où commencer ?').length).toBeGreaterThan(0);
  });
  it('accueil et cours en anglais', () => {
    memory.set('diapason.locale', '"en"');
    show();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('The basics');
    expect(screen.getAllByText('Reading chords').length).toBeGreaterThan(0);
    expect(screen.queryByText('Lire les accords')).toBeNull();
    cleanup();
    for (const c of [CHORD_COURSE, TAB_COURSE, RHYTHM_COURSE, INTERVAL_COURSE]) {
      cleanup();
      show(c.id);
      const nav = within(screen.getByRole('navigation', { name: 'Lessons' }));
      const buttons = nav.getAllByRole('button');
      for (const [i, b] of buttons.entries()) {
        fireEvent.click(b);
        expect(screen.getByRole('heading', { level: 2 }).textContent, `${c.id} #${i}`).toBe(c.lessons[i]!.en!.title);
        expect(screen.getByRole('article').textContent, `${c.id} #${i}`).not.toMatch(/Écouter|Tablature :|leçon/);
      }
    }
  });
});
