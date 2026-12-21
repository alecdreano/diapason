import { describe, expect, it } from 'vitest';
import { R, type RhythmPattern, countLabels, rhythmColumns, rhythmDurationMs, scheduleRhythm } from '@/data/courseRhythm';

describe('rythme du cours', () => {
  it('comptage : 1 & 2 &, 1 la li, 1 e & a', () => {
    expect(countLabels({ beatsPerBar: 2, sub: 2 })).toEqual(['1', '&', '2', '&']);
    expect(countLabels({ beatsPerBar: 1, sub: 3 })).toEqual(['1', 'la', 'li']);
    expect(countLabels({ beatsPerBar: 1, sub: 4 })).toEqual(['1', 'e', '&', 'a']);
    expect(countLabels({ beatsPerBar: 4, sub: 1 })).toEqual(['1', '2', '3', '4']);
  });
  it('chaque motif tient dans sa mesure, sans chevauchement', () => {
    for (const [name, p] of Object.entries(R) as [string, RhythmPattern][]) {
      let end = 0;
      for (const h of [...p.hits].sort((a, b) => a.at - b.at)) {
        expect(h.at, name).toBeGreaterThanOrEqual(end - 1e-9);
        end = h.at + h.beats;
      }
      expect(end, name).toBeLessThanOrEqual(p.beatsPerBar + 1e-9);
      expect(countLabels(p), name).toHaveLength(p.beatsPerBar * p.sub);
      expect(rhythmColumns(p), name).toHaveLength(p.beatsPerBar * p.sub * (p.bars ?? 1));
    }
  });
  it('les coups tombent sur une case de la grille', () => {
    for (const [name, p] of Object.entries(R) as [string, RhythmPattern][])
      for (const h of p.hits) expect(Math.abs(h.at * p.sub - Math.round(h.at * p.sub)), name).toBeLessThan(1e-9);
  });
  it('cases : coup, tenue, silence', () => {
    expect(
      rhythmColumns(R.whole)
        .slice(0, 4)
        .map((c) => c.kind),
    ).toEqual(['hit', 'held', 'held', 'held']);
    expect(
      rhythmColumns(R.rests)
        .slice(0, 8)
        .map((c) => c.kind),
    ).toEqual(['hit', 'held', 'hit', 'rest', 'hit', 'held', 'hit', 'hit']);
  });
  it('contretemps : que des coups sur les « & »', () => {
    const cols = rhythmColumns(R.offbeat).slice(0, 8);
    expect(cols.map((c) => c.kind === 'hit')).toEqual([false, true, false, true, false, true, false, true]);
  });
  it('tempo : à 60 BPM un temps dure 1 s ; clic sur chaque temps, accent sur le 1', () => {
    const ev = scheduleRhythm(R.accentOne, 60);
    const clicks = ev.filter((e) => e.kind === 'click');
    expect(clicks).toHaveLength(8);
    expect(clicks.map((c) => c.timeMs)).toEqual([0, 1000, 2000, 3000, 4000, 5000, 6000, 7000]);
    expect(clicks.filter((c) => c.accent)).toHaveLength(2);
    expect(rhythmDurationMs(R.accentOne, 60)).toBe(8000);
  });
  it('shuffle : deux coups sur trois triolets, le second à 2/3 de temps', () => {
    const hits = scheduleRhythm(R.shuffle, 60).filter((e) => e.kind === 'hit');
    expect(hits[1]!.timeMs).toBeCloseTo(667, 0);
    expect(hits).toHaveLength(16);
  });
  it('rythmique folk : bas, bas-haut, haut-bas-haut sur 4 temps', () => {
    const dirs = [...R.folk.hits].map((h) => h.dir).join('');
    expect(dirs).toBe('DDUUDU');
  });
});
