import { describe, expect, it } from 'vitest';
import { DICTIONARIES, fill, pluralForm, translate, translatePlural } from '@/i18n/translate';
import { pick } from '@/i18n/locale';

const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
const tags = (s: string) => [...s.matchAll(/<\/?[a-z0-9]+\s*\/?>/g)].map((m) => m[0]).sort();

describe('i18n : mécanique', () => {
  it('remplace les variables et laisse visible une variable absente', () => {
    expect(fill('Salut {nom}', { nom: 'Ana' })).toBe('Salut Ana');
    expect(fill('Salut {nom}', {})).toBe('Salut {nom}');
  });
  it('repli : clé inconnue renvoyée telle quelle', () => {
    expect(translate('en', 'zzz.inconnue')).toBe('zzz.inconnue');
  });
  it('pluriels : 0 et 1 singulier en français, seul 1 en anglais', () => {
    expect([0, 1, 2].map((n) => pluralForm('fr', n))).toEqual(['one', 'one', 'other']);
    expect([0, 1, 2].map((n) => pluralForm('en', n))).toEqual(['other', 'one', 'other']);
    expect(typeof translatePlural('fr', 'zzz.x', 2)).toBe('string');
  });
  it('pick choisit la langue', () => {
    expect(pick('en', { fr: 'a', en: 'b' })).toBe('b');
    expect(pick('fr', 'brut')).toBe('brut');
  });
});

describe('i18n : dictionnaires FR/EN', () => {
  const zones = new Set([...Object.keys(DICTIONARIES.fr), ...Object.keys(DICTIONARIES.en)]);
  it.each([...zones])('zone %s : mêmes clés, mêmes variables, mêmes balises, aucun texte vide', (zone) => {
    const fr = DICTIONARIES.fr[zone];
    const en = DICTIONARIES.en[zone];
    expect(fr, `dictionnaire fr/${zone}.ts manquant`).toBeDefined();
    expect(en, `dictionnaire en/${zone}.ts manquant`).toBeDefined();
    expect(Object.keys(en!).sort()).toEqual(Object.keys(fr!).sort());
    for (const key of Object.keys(fr!)) {
      expect(en![key]!.trim(), `${zone}.${key} (en) vide`).not.toBe('');
      expect(vars(en![key]!), `${zone}.${key} : variables`).toEqual(vars(fr![key]!));
      expect(tags(en![key]!), `${zone}.${key} : balises`).toEqual(tags(fr![key]!));
    }
  });
});
