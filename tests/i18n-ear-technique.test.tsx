// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PreferencesProvider } from '@/app/preferences';
import { EarModule } from '@/modules/ear/EarModule';
import { TechniqueModule } from '@/modules/technique/TechniqueModule';
import { EXERCISES, TECHNIQUES, exerciseText } from '@/data/exercises';
import { INTERVAL_LESSONS, lessonView } from '@/data/intervalLessons';
import { FINGER_PATTERNS, fingerPatternText } from '@/data/fingerPatterns';

vi.mock('@/audio/engine', () => ({
  playNote: vi.fn(),
  playChord: vi.fn(),
  playSequence: vi.fn(),
  scheduleClick: vi.fn(),
  audioNow: () => 0,
  startTone: vi.fn(),
  stopTone: vi.fn(),
  stopAll: vi.fn(),
  isSounding: () => false,
  onActivity: () => () => {},
  setBusy: vi.fn(),
  onStopAll: () => () => {},
  remainingMs: () => 0,
  getAudioContext: vi.fn(),
}));

const memory = new Map<string, string>();
beforeEach(() => {
  memory.clear();
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => memory.get(k) ?? null,
      setItem: (k: string, v: string) => void memory.set(k, v),
      removeItem: (k: string) => void memory.delete(k),
      clear: () => memory.clear(),
    },
  });
});
afterEach(cleanup);

const english = () => memory.set('diapason.locale', '"en"');
const withPrefs = (ui: React.ReactElement) => <PreferencesProvider>{ui}</PreferencesProvider>;
const FRENCH_MARKS = /[éèêàçùôî]|\b(le|la|les|une|des|ton|ta|tes|corde|doigt)\b/i;

describe('Oreille et Technique en anglais', () => {
  it('la page Oreille est en anglais', () => {
    english();
    render(withPrefs(<EarModule />));
    expect(screen.getByRole('heading', { name: 'Ear training' })).toBeTruthy();
    expect(screen.getByText('Intervals')).toBeTruthy();
    expect(screen.queryByText('Intervalles')).toBeNull();
  });
  it('la page Oreille reste en français par défaut', () => {
    render(withPrefs(<EarModule />));
    expect(screen.getByRole('heading', { name: 'L’oreille' })).toBeTruthy();
    expect(screen.getByText('Intervalles')).toBeTruthy();
  });
  it('les fiches d’intervalles (Explorer) sont en anglais', () => {
    english();
    render(withPrefs(<EarModule section="intervalles" />));
    expect(screen.getByRole('heading', { name: 'Major third' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Ascending/ })).toBeTruthy();
    expect(screen.getByText('How to recognise it')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Practise' }));
  });
  it('la page Technique est en anglais, exercice ouvert compris', () => {
    english();
    render(withPrefs(<TechniqueModule technique="legato" />));
    expect(screen.getByRole('heading', { name: 'Technique' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Chord changes' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Trill 5–7, fingers 1-3/ }));
    expect(screen.getByRole('button', { name: /Listen/ })).toBeTruthy();
    expect(screen.getByText(/Suggested starting tempo/)).toBeTruthy();
  });
  it('chaque exercice, technique, fiche et motif a un texte anglais distinct du français', () => {
    for (const e of EXERCISES) {
      const en = exerciseText('en', e);
      expect(en.title, e.id).not.toBe(e.title);
      expect(en.how.length, e.id).toBe(e.how.length);
      expect(en.title + en.goal + en.how.join(' ') + en.tips.join(' '), e.id).not.toMatch(/[éèêàçùôî]/i);
    }
    for (const t of TECHNIQUES) expect(t.en.title.trim().length, t.id).toBeGreaterThan(2);
    for (const l of INTERVAL_LESSONS) {
      const v = lessonView('en', l);
      expect(v.examples.length).toBe(l.examples.length);
      expect(v.summary + v.character, l.id).not.toMatch(FRENCH_MARKS);
    }
    for (const p of FINGER_PATTERNS) expect(fingerPatternText('en', p).summary, p.id).not.toMatch(FRENCH_MARKS);
  });
});
