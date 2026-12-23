import { describe, expect, it } from 'vitest';
import { clampStep, layoutTour, swipeDirection, tourSeen, tourStepsFor, TOUR_STEPS } from '@/app/tourLogic';

describe('tutoriel : logique', () => {
  it('reste court : 4 à 10 étapes, une idée chacune', () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(4);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(11);
    expect(new Set(TOUR_STEPS.map((s) => s.id)).size).toBe(TOUR_STEPS.length);
    for (const s of TOUR_STEPS) expect(s.route.startsWith('/')).toBe(true);
  });
  it('borne l’étape', () => {
    expect(clampStep(-1)).toBe(0);
    expect(clampStep(99)).toBe(TOUR_STEPS.length - 1);
  });
  it('balayage : gauche = suivant, droite = précédent, court ou vertical = rien', () => {
    expect(swipeDirection(-80, 5)).toBe(1);
    expect(swipeDirection(80, -5)).toBe(-1);
    expect(swipeDirection(-20, 0)).toBe(0);
    expect(swipeDirection(-60, 90)).toBe(0);
  });
  it('mémorise vu / ignoré', () => {
    expect(tourSeen('done')).toBe(true);
    expect(tourSeen('skipped')).toBe(true);
    expect(tourSeen(null)).toBe(false);
  });
});

describe('tutoriel : mobile et ordinateur', () => {
  it('sur ordinateur : pas de page Dictionnaires / Leçons, mais le menu du haut', () => {
    const web = tourStepsFor(false);
    expect(web.map((s) => s.id).sort()).toEqual(TOUR_STEPS.map((s) => s.id).sort());
    expect(web.some((s) => s.route === '/dictionnaires' || s.route === '/lecons')).toBe(false);
    expect(web.find((s) => s.id === 'dictionaries')!.target).toContain('.hdr nav');
    expect(web.find((s) => s.id === 'lessons')!.textKey).toBe('tour.lessons.text-web');
    expect(web.findIndex((s) => s.id === 'bases')).toBeLessThan(web.findIndex((s) => s.id === 'lessons'));
  });
  it('sur mobile : les étapes d’origine', () => {
    expect(tourStepsFor(true)).toBe(TOUR_STEPS);
    expect(TOUR_STEPS.find((s) => s.id === 'dictionaries')!.route).toBe('/dictionnaires');
  });
});

describe('tutoriel : mise en page du halo et de la bulle', () => {
  const vw = 390;
  const vh = 844;
  it('petite zone : la bulle se place juste dessous, la flèche vise la zone', () => {
    const l = layoutTour({ top: 100, left: 20, width: 200, height: 100 }, vw, vh, 200);
    expect(l.spot).not.toBeNull();
    expect(l.cardTop).toBeGreaterThan(l.spot!.top + l.spot!.height);
    expect(l.cardTop + 200).toBeLessThanOrEqual(vh);
    expect(l.arrowLeft).toBeGreaterThanOrEqual(28);
    expect(l.arrowLeft).toBeLessThanOrEqual(l.cardWidth - 28);
  });
  it('grande zone : le halo est rogné pour ne jamais passer sous la bulle', () => {
    const l = layoutTour({ top: 10, left: 12, width: 366, height: 2000 }, vw, vh, 200);
    expect(l.spot!.top + l.spot!.height).toBeLessThanOrEqual(l.cardTop);
    expect(l.cardTop + 200).toBeLessThanOrEqual(vh);
  });
  it('zone absente ou hors écran : pas de halo, bulle en bas', () => {
    expect(layoutTour(null, vw, vh, 200).spot).toBeNull();
    expect(layoutTour({ top: 3000, left: 0, width: 100, height: 50 }, vw, vh, 200).spot).toBeNull();
    expect(layoutTour(null, vw, vh, 200).cardTop).toBe(vh - 200 - 12);
  });
  it('la bulle reste dans la largeur de l’écran', () => {
    const l = layoutTour(null, 320, 600, 180);
    expect(l.cardLeft).toBeGreaterThanOrEqual(0);
    expect(l.cardLeft + l.cardWidth).toBeLessThanOrEqual(320);
  });
  it('l’étape de la séance vient juste avant les raccourcis, sur mobile comme sur ordinateur', () => {
    for (const compact of [true, false]) {
      const ids = tourStepsFor(compact).map((st) => st.id);
      expect(ids.indexOf('session')).toBe(ids.indexOf('shortcuts') - 1);
    }
  });
});
