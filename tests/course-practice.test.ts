import { describe, expect, it } from 'vitest';
import {
  SESSION_PLANS,
  WEEK_PLAN,
  cleanRunsNeeded,
  daysWith,
  nextTempo,
  planMinutes,
  secondsPerChange,
  startTempo,
  tempoLadder,
  weeklyMinutes,
} from '@/data/coursePractice';

describe('plans de séance', () => {
  it('la somme des durées est exacte', () => {
    for (const p of SESSION_PLANS) expect(planMinutes(p)).toBe(p.total);
  });
  it('trois plans (15, 30, 60) avec les quatre blocs', () => {
    expect(SESSION_PLANS.map((p) => p.total)).toEqual([15, 30, 60]);
    for (const p of SESSION_PLANS) expect(p.blocks.map((b) => b.id)).toEqual(['warmup', 'technique', 'repertoire', 'fun']);
  });
});

describe('régularité', () => {
  it('20 min × 6 jours = 2 h, comme une séance de 2 h', () => {
    expect(weeklyMinutes(20, 6)).toBe(120);
    expect(weeklyMinutes(15, 7)).toBe(105);
  });
});

describe('progression de tempo', () => {
  it('monte de 5 en 5 jusqu’à la cible', () => {
    expect(tempoLadder(60, 80)).toEqual([60, 65, 70, 75, 80]);
  });
  it('plafonne le dernier palier à la cible', () => {
    expect(tempoLadder(60, 72)).toEqual([60, 65, 70, 72]);
    expect(tempoLadder(60, 60)).toEqual([60]);
    expect(tempoLadder(80, 60)).toEqual([]);
  });
  it('compte les passages sans erreur nécessaires', () => {
    expect(cleanRunsNeeded(60, 80)).toBe(15);
  });
  it('applique la règle des 3 réussites', () => {
    expect(nextTempo(60, 2)).toEqual({ bpm: 60, streak: 2 });
    expect(nextTempo(60, 3)).toEqual({ bpm: 65, streak: 0 });
  });
  it('tempo de départ : environ la moitié de la cible', () => {
    expect(startTempo(120)).toBe(60);
    expect(startTempo(100)).toBe(50);
    expect(startTempo(60)).toBe(40);
  });
});

describe('objectifs mesurables', () => {
  it('40 changements par minute = 1,5 s par changement', () => {
    expect(secondsPerChange(40)).toBe(1.5);
  });
});

describe('semaine de répétition espacée', () => {
  it('7 jours dont un de repos', () => {
    expect(WEEK_PLAN).toHaveLength(7);
    expect(WEEK_PLAN.filter((d) => d.items.length === 0)).toHaveLength(1);
  });
  it('le morceau nouveau revient au moins 3 fois mais pas tous les jours', () => {
    const d = daysWith('new');
    expect(d.length).toBeGreaterThanOrEqual(3);
    expect(d.length).toBeLessThan(6);
  });
  it('on ne répète pas tout dans chaque séance', () => {
    for (const day of WEEK_PLAN) expect(day.items.filter((i) => i !== 'fun').length).toBeLessThanOrEqual(3);
  });
});
