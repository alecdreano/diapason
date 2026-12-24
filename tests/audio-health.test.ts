// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeContext } from './helpers/fakeAudio';

/** Chaque test reproduit une façon de perdre le son sur iPhone, et vérifie qu'il revient tout seul. */
let engine: typeof import('@/audio/engine');
let context: typeof import('@/audio/context');
let listeners: [EventTarget, string, EventListenerOrEventListenerObject][] = [];

const last = () => FakeContext.all.at(-1)!;
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const tap = () => document.dispatchEvent(new Event('click'));
const visibility = (v: 'visible' | 'hidden') => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
  document.dispatchEvent(new Event('visibilitychange'));
};
const clicks = (c: FakeContext) => c.started.filter((s) => s.node.type === 'square').length;

beforeEach(async () => {
  vi.useFakeTimers();
  vi.resetModules();
  localStorage.clear();
  FakeContext.all = [];
  FakeContext.born = 'running';
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeContext;
  globalThis.fetch = vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })) as unknown as typeof fetch;
  // les écouteurs globaux d'un test ne doivent pas survivre au suivant
  for (const target of [document, window] as EventTarget[]) {
    const add = target.addEventListener.bind(target);
    vi.spyOn(target, 'addEventListener').mockImplementation((type, f, o) => {
      listeners.push([target, type, f!]);
      add(type, f, o);
    });
  }
  visibility('visible');
  engine = await import('@/audio/engine');
  context = await import('@/audio/context');
  await engine.loadVoice('concert');
});

afterEach(() => {
  vi.restoreAllMocks();
  for (const [target, type, f] of listeners) target.removeEventListener(type, f, { capture: true });
  for (const [target, type, f] of listeners) target.removeEventListener(type, f);
  listeners = [];
  vi.clearAllTimers();
  vi.useRealTimers();
});

describe('santé du son : chaque panne se répare', () => {
  it('contexte fermé par le système : le son suivant en ouvre un neuf', () => {
    engine.playNote(60);
    void last().close();
    engine.playNote(62);
    expect(FakeContext.all).toHaveLength(2);
    expect(last().started.length).toBeGreaterThan(0);
  });

  it('contexte suspendu qui ne repart pas : remplacé au toucher suivant', async () => {
    engine.playNote(60);
    const dead = last();
    dead.state = 'interrupted';
    dead.dead = true;
    tap();
    await wait(500);
    tap();
    expect(last()).not.toBe(dead);
    expect(last().state).toBe('running');
    expect(dead.state).toBe('closed');
  });

  it('horloge figée en « running » (sans aucun toucher) : la surveillance remplace le contexte', async () => {
    engine.playNote(60);
    const zombie = last();
    await wait(2000);
    zombie.frozen = true;
    await wait(6000);
    expect(last()).not.toBe(zombie);
  });

  it('une horloge qui avance ne provoque aucun remplacement', async () => {
    engine.playNote(60);
    await wait(20_000);
    expect(FakeContext.all).toHaveLength(1);
  });

  it('panne muette (tout a l’air normal) : après un long silence, le toucher suivant repart à neuf', async () => {
    engine.playNote(60);
    await wait(context.IDLE_REFRESH_MS + 4000);
    tap();
    expect(FakeContext.all).toHaveLength(2);
    tap();
    expect(FakeContext.all).toHaveLength(2);
  });

  it('la fin d’un défilement (touchend sans clic) ne crée pas de contexte : iOS le laisserait muet', async () => {
    engine.playNote(60);
    await wait(context.IDLE_REFRESH_MS + 4000);
    document.dispatchEvent(new Event('touchend'));
    expect(FakeContext.all).toHaveLength(1);
  });

  it('pas de remplacement pendant un son continu, même long', async () => {
    engine.startTone(440);
    await wait(context.IDLE_REFRESH_MS * 3);
    tap();
    expect(FakeContext.all).toHaveLength(1);
  });

  it('retour après une autre app : contexte neuf au premier toucher, même s’il prétend tourner', () => {
    engine.playNote(60);
    visibility('hidden');
    visibility('visible');
    tap();
    expect(FakeContext.all).toHaveLength(2);
  });

  it('après le micro de l’accordeur : la note suivante part d’un contexte neuf', async () => {
    const unlock = await import('@/audio/unlock');
    engine.playNote(60);
    unlock.beginCapture();
    unlock.endCapture();
    engine.playNote(62);
    expect(FakeContext.all).toHaveLength(2);
    expect(last().started.length).toBeGreaterThan(0);
  });

  it('erreur en programmant un son : pas définitive', () => {
    engine.playNote(60);
    const broken = last();
    broken.createBufferSource = () => {
      throw new Error('boom');
    };
    expect(() => engine.playNote(62)).not.toThrow();
    vi.advanceTimersByTime(3000);
    engine.playNote(64);
    expect(last()).not.toBe(broken);
  });

  it('la réparation manuelle repart à neuf', () => {
    engine.playNote(60);
    context.repairAudio();
    expect(FakeContext.all).toHaveLength(2);
  });

  it('les incidents sont gardés pour le diagnostic', async () => {
    const { audioLog } = await import('@/audio/log');
    engine.playNote(60);
    void last().close();
    engine.playNote(62);
    expect(audioLog().some((e) => e.event === 'nouveau contexte')).toBe(true);
  });
});

describe('santé du son : ce qui jouait continue sur le nouveau contexte', () => {
  it('le métronome reprend (son horloge repartait de zéro : il restait muet)', async () => {
    const { Metronome } = await import('@/audio/metronome');
    const metro = new Metronome(() => {});
    metro.start({ bpm: 120, beatsPerBar: 4, subdivision: 1, accent: true, volume: 1 });
    await wait(20_000);
    context.repairAudio();
    await wait(2000);
    expect(clicks(last())).toBeGreaterThanOrEqual(3);
    metro.stop();
  });

  it('la batterie des exercices Rythme / Arpèges suit le nouveau contexte', async () => {
    const { loadKit, playHitOnMaster } = await import('@/audio/kit');
    await loadKit();
    playHitOnMaster('kick', 1, engine.audioNow());
    const dead = last();
    void dead.close();
    playHitOnMaster('snare', 1, engine.audioNow());
    expect(last()).not.toBe(dead);
    expect(last().started.length).toBeGreaterThan(0);
  });

  it('Alex’s mode continue', async () => {
    const { createAlexPlayer } = await import('@/audio/alex');
    const player = createAlexPlayer({ onChord: () => {}, onStop: () => {} });
    await player.start();
    await wait(5000);
    context.repairAudio();
    await wait(10_000);
    expect(last().started.length).toBeGreaterThan(0);
    expect(player.running).toBe(true);
    player.stop();
  });

  it('le backing track continue', async () => {
    const { createBackingPlayer, voicesFor } = await import('@/audio/backing');
    const { loadKit } = await import('@/audio/kit');
    const { STYLES, GRIDS, resolveGrid } = await import('@/data/backing');
    const style = STYLES.rock;
    await loadKit();
    for (const v of voicesFor(style.id)) await engine.loadVoice(v);
    const { note } = await import('@/theory/notes');
    const bars = resolveGrid(note(0), GRIDS.blues12.bars);
    const player = createBackingPlayer({
      getPlan: () => ({ style, bars, bpm: 100, mix: { drums: true, bass: true, keys: true } }),
      onPosition: () => {},
      onStop: () => {},
    });
    player.start();
    await wait(2000);
    context.repairAudio();
    await wait(3000);
    expect(last().started.length).toBeGreaterThan(5);
    player.stop();
  });

  it('le son continu (note de référence) reprend', () => {
    engine.startTone(440);
    context.repairAudio();
    expect(last().started).toHaveLength(2); // l'image de silence qui déverrouille, puis le son
    expect(engine.isSounding()).toBe(true);
  });

  it('les sources d’un contexte mort n’affolent pas la pastille de son', () => {
    engine.playNote(60);
    expect(engine.isSounding()).toBe(true);
    context.repairAudio();
    expect(engine.isSounding()).toBe(false);
    expect(engine.remainingMs()).toBe(0);
  });

  it('une note qui attendait son chargement n’est pas repoussée par le changement d’horloge', async () => {
    await wait(10);
    engine.playNote(60);
    await wait(60_000);
    engine.playNote(60, { voice: 'nylon', delay: 0.5 });
    context.repairAudio();
    await wait(10);
    const note = last().started.at(-1)!;
    expect(note.when).toBeLessThan(2);
  });
});

describe('santé du son : téléchargements', () => {
  it('une requête qui ne répond jamais n’empêche pas de réessayer', async () => {
    globalThis.fetch = vi.fn(() => new Promise<never>(() => {})) as unknown as typeof fetch;
    const first = engine.loadVoice('nylon');
    await wait(20_000);
    expect(await first).toBe(false);
    globalThis.fetch = vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })) as unknown as typeof fetch;
    expect(await engine.loadVoice('nylon')).toBe(true);
  });
});
