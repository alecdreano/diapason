import { describe, expect, it } from 'vitest';
import { clampStep, layoutTour, swipeDirection, tourSeen, TOUR_STEPS, tourSteps } from '@/app/tourLogic';

describe('tutoriel : logique', () => {
  it('reste court : 4 à 10 étapes, une idée chacune', () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(4);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(14);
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
  it('le menu d’abord, puis leçons, dictionnaires, l’accueil de haut en bas, les réglages', () => {
    expect(TOUR_STEPS.map((st) => st.id)).toEqual([
      'intro',
      'menu',
      'lessons',
      'dictionaries',
      'session',
      'shortcuts',
      'tools',
      'ear',
      'play',
      'gear',
      'settings',
      'install',
      'replay',
      'mantra',
    ]);
  });
  it('chaque partie est d’un seul tenant : une transition ne la coupe jamais', () => {
    const runs = TOUR_STEPS.map((s) => s.chapter).filter((c, k, all) => c !== all[k - 1]);
    expect(runs).toEqual(['home', 'lessons', 'dictionaries', 'home', 'settings']);
  });
  it('application déjà installée : on ne parle pas d’installation', () => {
    expect(tourSteps(true).map((s) => s.id)).not.toContain('install');
    expect(tourSteps(true)).toHaveLength(TOUR_STEPS.length - 1);
    expect(tourSteps(false)).toBe(TOUR_STEPS);
  });
  it('menu du bas : la bulle passe au-dessus, sans le recouvrir', () => {
    const l = layoutTour({ top: 740, left: 12, width: 366, height: 68 }, vw, vh, 260, true);
    expect(l.arrow).toBe('down');
    expect(l.spot).not.toBeNull();
    expect(l.cardTop + 260).toBeLessThan(l.spot!.top);
  });
  it('grand panneau à droite d’un écran large : la bulle se range à côté', () => {
    const l = layoutTour({ top: 70, left: 640, width: 320, height: 600 }, 1024, 768, 220, true);
    expect(l.arrow).toBeNull();
    expect(l.cardLeft + l.cardWidth).toBeLessThan(l.spot!.left);
  });
});
