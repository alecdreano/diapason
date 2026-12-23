import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STYLES, STYLE_ORDER, bassMidi, keysVoicing } from '@/data/backing';
import { BASS_GAIN, KEYS_GAIN, KEYS_VOICE, PAD_LAYER_GAIN, STYLE_SOUNDS, instrumentsOf } from '@/data/backingSounds';
import { CHORD_TYPES, COMMON_ROOTS, pitchClass } from '@/theory';
import { HIDDEN_VOICES, SAMPLE_RANGES, type Voice, sampleNotes } from '@/audio/voice';
import { voicesFor } from '@/audio/backing';
import { KIT_FILES } from '@/audio/kit';
import fr from '@/i18n/fr/backing';
import en from '@/i18n/en/backing';

const SOUNDS = join(__dirname, '..', 'public', 'sounds');
const ALL_VOICES = Object.keys(SAMPLE_RANGES) as Voice[];

describe('backing — instruments par style', () => {
  it('chaque style a ses instruments, et la basse / le clavier choisis existent', () => {
    for (const id of STYLE_ORDER) {
      const s = STYLE_SOUNDS[id];
      expect(s, id).toBeDefined();
      expect(BASS_GAIN[s.bass]).toBeGreaterThan(0);
      expect(KEYS_GAIN[s.keys].soft).toBeGreaterThan(0);
      for (const v of voicesFor(id)) expect(SAMPLE_RANGES[v], `${id} → ${v}`).toBeDefined();
    }
    expect(Object.keys(STYLE_SOUNDS).sort()).toEqual([...STYLE_ORDER].sort());
  });
  it('la contrebasse et le piano restent le son du jazz (références inchangées)', () => {
    expect(STYLE_SOUNDS.jazz).toEqual({ bass: 'upright', keys: 'piano' });
    expect(voicesFor('jazz')).toEqual(['upright', 'concert']);
  });
  it('chaque style a une identité : seules les familles acoustiques (jazz, country, ballade) partagent contrebasse + piano', () => {
    const groups = new Map<string, string[]>();
    for (const id of STYLE_ORDER) {
      const s = STYLE_SOUNDS[id];
      const key = `${s.bass}/${s.keys}`;
      groups.set(key, [...(groups.get(key) ?? []), id]);
    }
    for (const [key, ids] of groups)
      if (ids.length > 1) expect(key === 'upright/piano' && ids.every((i) => ['jazz', 'country', 'ballad'].includes(i)), key).toBe(true);
  });
  it('un clavier synthétisé n’a pas de banque ; les autres pointent vers une banque connue', () => {
    for (const voice of Object.values(KEYS_VOICE)) if (voice) expect(SAMPLE_RANGES[voice]).toBeDefined();
    expect(KEYS_VOICE.organ).toBeNull();
    expect(KEYS_VOICE.pad).toBeNull();
  });
  it('les niveaux de mixage restent prudents (< 0,4 par note de clavier, < 0,9 pour les basses)', () => {
    for (const g of Object.values(BASS_GAIN)) expect(g).toBeLessThan(0.9);
    for (const g of Object.values(KEYS_GAIN)) {
      expect(g.soft).toBeLessThan(0.4);
      expect(g.hit).toBeLessThan(0.4);
    }
    expect(PAD_LAYER_GAIN).toBeLessThan(0.15);
    for (const id of STYLE_ORDER) {
      const lp = STYLE_SOUNDS[id].drumLowpass;
      if (lp !== undefined) expect(lp).toBeGreaterThan(2000);
    }
  });
  it('les petites percussions des styles ne sont écrites que pour des coups du kit', () => {
    for (const id of STYLE_ORDER) {
      const s = STYLES[id];
      if (s.clap) expect(KIT_FILES.some((f) => f.startsWith('clap-'))).toBe(true);
      if (s.shaker) expect(KIT_FILES.some((f) => f.startsWith('shaker-'))).toBe(true);
    }
  });
});

describe('backing — les banques couvrent ce que le lecteur demande', () => {
  it('la basse de chaque style reste dans la tessiture de sa banque (12 tonalités, tous types d’accords, toutes les notes)', () => {
    const kinds = ['root', 'third', 'fifth', 'sixth', 'seventh', 'octave', 'approach'] as const;
    for (const id of STYLE_ORDER) {
      const { lo, hi, step } = SAMPLE_RANGES[STYLE_SOUNDS[id].bass];
      for (const root of COMMON_ROOTS)
        for (const type of Object.keys(CHORD_TYPES) as (keyof typeof CHORD_TYPES)[])
          for (const kind of kinds) {
            const m = bassMidi(kind, { pc: pitchClass(root), type }, { pc: (pitchClass(root) + 5) % 12 });
            expect(m, `${id} ${kind}`).toBeGreaterThanOrEqual(lo - step / 2);
            // contrebasse et basse au doigt (banques plus anciennes, jusqu'à Mi3) : une octave rarement jouée peut être décalée de 4 demi-tons
            expect(m, `${id} ${kind}`).toBeLessThanOrEqual(hi + (hi === 52 ? 4 : step / 2));
          }
    }
  });
  it('les voicings du clavier restent dans la tessiture des claviers enregistrés', () => {
    for (const kind of ['rhodes', 'wurli', 'pianet'] as const) {
      const { lo, hi, step } = SAMPLE_RANGES[kind];
      for (const root of COMMON_ROOTS)
        for (const type of Object.keys(CHORD_TYPES) as (keyof typeof CHORD_TYPES)[])
          for (const m of keysVoicing({ pc: pitchClass(root), type })) {
            expect(m).toBeGreaterThanOrEqual(lo - step / 2);
            expect(m).toBeLessThanOrEqual(hi + step / 2);
          }
    }
  });
  it('la liste de notes d’une banque suit son pas', () => {
    expect(sampleNotes('rhodes')).toEqual([48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78]);
    expect(sampleNotes('upright')).toHaveLength(25);
    expect(sampleNotes('concert')).toHaveLength(49);
  });
});

describe('backing — fichiers, poids, licences', () => {
  it('chaque fichier déclaré existe (banques de notes et batterie)', () => {
    for (const v of ALL_VOICES) for (const m of sampleNotes(v)) expect(existsSync(join(SOUNDS, v, `${m}.mp3`)), `${v}/${m}.mp3`).toBe(true);
    for (const f of KIT_FILES) expect(existsSync(join(SOUNDS, 'drums', `${f}.mp3`)), f).toBe(true);
  });
  it('aucun fichier orphelin dans les dossiers du backing', () => {
    for (const v of ['bassround', 'bassmute', 'rhodes', 'wurli', 'pianet', 'upright', 'ebass'] as const) {
      const files = readdirSync(join(SOUNDS, v)).sort();
      expect(files).toEqual(
        sampleNotes(v)
          .map((m) => `${m}.mp3`)
          .sort(),
      );
    }
    expect(readdirSync(join(SOUNDS, 'drums')).sort()).toEqual(KIT_FILES.map((f) => `${f}.mp3`).sort());
  });
  it('le poids des sons du backing reste raisonnable pour une appli hors-ligne (< 3 Mo en tout, < 400 Ko par banque de basse ou de clavier)', () => {
    let total = 0;
    for (const v of ['drums', 'bassround', 'bassmute', 'rhodes', 'wurli', 'pianet', 'upright', 'ebass']) {
      const size = readdirSync(join(SOUNDS, v)).reduce((a, f) => a + statSync(join(SOUNDS, v, f)).size, 0);
      total += size;
      if (v !== 'drums') expect(size, v).toBeLessThan(400_000);
    }
    expect(total).toBeLessThan(3_000_000);
  });
  it('chaque banque enregistrée du backing est créditée (licence) dans LICENSE.txt et la source dans le README', () => {
    const lic = readFileSync(join(SOUNDS, 'LICENSE.txt'), 'utf8');
    const readme = readFileSync(join(__dirname, '..', 'README.md'), 'utf8');
    for (const v of HIDDEN_VOICES) if (v !== 'salon') expect(lic, `LICENSE.txt : ${v}`).toMatch(new RegExp(`\\b${v}\\b`));
    for (const key of [
      'Virtuosity Drums',
      'Black And Blue Basses',
      'jRhodes3d',
      'Greg Sullivan',
      'Dim Cabasa',
      'body_percussion',
      'Sneaky Bass',
      'dsmolken',
    ]) {
      expect(lic, `LICENSE.txt : ${key}`).toContain(key);
      expect(readme, `README : ${key}`).toContain(key);
    }
    for (const l of ['CC0', 'CC BY 4.0', 'CC BY 3.0']) expect(lic).toContain(l);
  });
});

describe('backing — textes des instruments (FR / EN)', () => {
  it('chaque instrument affiché a son nom dans les deux langues, et les crédits sont présents', () => {
    const dictFr = fr as Record<string, string>;
    const dictEn = en as Record<string, string>;
    for (const id of STYLE_ORDER)
      for (const inst of instrumentsOf(id)) {
        expect(dictFr[`inst-${inst}`], `fr inst-${inst}`).toBeTruthy();
        expect(dictEn[`inst-${inst}`], `en inst-${inst}`).toBeTruthy();
      }
    for (const k of ['sounds', 'credits']) {
      expect(dictFr[k]).toBeTruthy();
      expect(dictEn[k]).toBeTruthy();
    }
    expect(dictFr.credits).toContain('CC BY');
  });
  it('la liste d’un style annonce batterie, basse et clavier (drone : pas de batterie)', () => {
    expect(instrumentsOf('jazz')).toEqual(['drums', 'upright', 'piano']);
    expect(instrumentsOf('drone')).toEqual(['ebass', 'pad']);
    expect(instrumentsOf('bossa')).toContain('shaker');
    expect(instrumentsOf('lofi')).toContain('clap');
  });
});
