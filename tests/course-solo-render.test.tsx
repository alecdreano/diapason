// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { SOLO_COURSE } from '@/modules/learn/SoloCourse';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  stopAll: vi.fn(),
  onStopAll: () => () => {},
}));

describe('cours solo : rendu', () => {
  it('chaque leçon s’affiche sans erreur', () => {
    expect(SOLO_COURSE.lessons.length).toBeGreaterThanOrEqual(5);
    for (const l of SOLO_COURSE.lessons) {
      const { container } = render(<PreferencesProvider>{l.body}</PreferencesProvider>);
      expect(container.textContent!.length, l.id).toBeGreaterThan(100);
      cleanup();
    }
  });
});
