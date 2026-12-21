import { describe, expect, it } from 'vitest';
import { needsOnboarding } from '@/app/firstVisit';

const store = (keys: string[]) => ({ getItem: (k: string) => (keys.includes(k) ? 'x' : null) });

describe('parcours d’accueil', () => {
  it('s’affiche à la toute première visite', () => {
    expect(needsOnboarding(store([]))).toBe(true);
    // des clés techniques (visites, installation…) ne comptent pas comme des réglages
    expect(needsOnboarding(store(['diapason.install.visits']))).toBe(true);
  });
  it('ne s’affiche pas une fois terminé ou passé', () => {
    expect(needsOnboarding(store(['diapason.onboarded']))).toBe(false);
  });
  it('ne s’affiche pas aux personnes qui avaient déjà réglé l’app', () => {
    for (const k of ['locale', 'theme', 'voice', 'level', 'notation', 'expert']) expect(needsOnboarding(store(['diapason.' + k]))).toBe(false);
  });
  it('reprend au début si le parcours a été interrompu', () => {
    expect(needsOnboarding(store(['diapason.onboarding.pending', 'diapason.level', 'diapason.theme']))).toBe(true);
  });
});
