import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETUP,
  GUITAR_TYPES,
  SHIFTS,
  STYLES,
  advise,
  headSides,
  postTurn,
  sanitizeSetup,
  stepsFor,
  tuningLoad,
  tuningsFor,
} from '@/data/restringing';
import en from '@/i18n/en/restring';
import fr from '@/i18n/fr/restring';

const setup = (patch: object = {}) => sanitizeSetup({ ...DEFAULT_SETUP, ...patch });

describe('changer ses cordes : tirant conseillé', () => {
  it('standard, Drop D et un demi-ton plus bas gardent le tirant habituel', () => {
    for (const patch of [{}, { tuning: 'dropD' }, { shift: -1 }]) expect(tuningLoad(setup(patch))).toBe('regular');
  });

  it('accordages bas → tirant plus fort ; cordes montées → tirant plus léger', () => {
    for (const tuning of ['openG', 'openD', 'dadgad', 'openC']) expect(tuningLoad(setup({ tuning }))).toBe('heavier');
    expect(tuningLoad(setup({ shift: -2 }))).toBe('heavier');
    for (const tuning of ['openE', 'openA']) expect(tuningLoad(setup({ tuning }))).toBe('lighter');
  });

  it('chaque configuration propose trois marques différentes', () => {
    for (const guitar of GUITAR_TYPES)
      for (const preset of tuningsFor(guitar))
        for (const shift of SHIFTS)
          for (const style of STYLES) {
            const { sets, gauge } = advise(setup({ guitar, tuning: preset.id, shift, style }));
            expect(gauge).toBeTruthy();
            expect(new Set(sets.map((s) => s.brand)).size).toBe(3);
          }
  });

  it('le jeu recherché et l’accordage décalent le tirant d’un cran', () => {
    const gauge = (patch: object) => advise(setup(patch)).gauge;
    expect(['soft', 'balanced', 'firm'].map((style) => gauge({ style }))).toEqual(['11-52', '12-53', '13-56']);
    expect(gauge({ guitar: 'electric', tuning: 'standard7' })).toBe('10-56');
    expect(gauge({ guitar: 'electric', tuning: 'dropA7', style: 'soft' })).toBe('9-52');
    expect(gauge({ guitar: 'electric', style: 'soft' })).toBe('9-42');
    expect(gauge({ tuning: 'openG', style: 'firm' })).toBe('13-56');
  });

  it('une classique ne se voit jamais proposer de tirant acier', () => {
    for (const preset of tuningsFor('classical'))
      for (const style of STYLES)
        expect(['light', 'normal', 'hard']).toContain(advise(setup({ guitar: 'classical', tuning: preset.id, style })).gauge);
  });
});

describe('changer ses cordes : parcours', () => {
  it('remet en cohérence ce qui est sauvegardé', () => {
    expect(sanitizeSetup(null)).toEqual(DEFAULT_SETUP);
    const classical = sanitizeSetup({ guitar: 'classical', strings: 7, head: 'six', locking: true, floyd: true, tuning: 'standard7' });
    expect(classical).toMatchObject({ strings: 6, head: 'three', locking: false, floyd: false, tuning: 'standard' });
    expect(sanitizeSetup({ guitar: 'electric', tuning: 'dropA7' }).strings).toBe(7);
    expect(sanitizeSetup({ guitar: 'folk', tuning: 'dropA7' })).toMatchObject({ strings: 6, tuning: 'standard' });
  });

  it('le Floyd Rose arrête le cours ; les mécaniques bloquantes sautent la longueur', () => {
    expect(stepsFor(setup({ guitar: 'electric', floyd: true })).at(-1)).toBe('floyd');
    expect(stepsFor(setup({ guitar: 'electric', locking: true }))).not.toContain('length');
    expect(stepsFor(setup({ guitar: 'folk' }))).toContain('length');
    expect(stepsFor(setup({ guitar: 'classical' }))).not.toContain('setup');
    expect(stepsFor(setup()).at(-1)).toBe('tune');
  });

  it('la corde arrive par l’intérieur : sens opposés d’un côté à l’autre', () => {
    expect(postTurn('bass')).toBe('ccw');
    expect(postTurn('treble')).toBe('cw');
    expect(headSides('six')).toEqual(['bass']);
    expect(headSides('reverse')).toEqual(['treble']);
  });

  it('textes identiques en français et en anglais', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
  });
});
