// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Faux contexte audio : compte les sources démarrées et laisse décider quand le décodage se termine. */
const started: { when: number }[] = [];
let gateOpen = false;
const waiters: (() => void)[] = [];
const openGate = () => {
  gateOpen = true;
  waiters.splice(0).forEach((w) => w());
};

class FakeParam {
  value = 1;
  setValueAtTime() {}
  linearRampToValueAtTime() {}
  cancelScheduledValues() {}
}
class FakeNode {
  gain = new FakeParam();
  playbackRate = new FakeParam();
  connect<T>(n: T): T {
    return n;
  }
}
class FakeCtx {
  state = 'running';
  currentTime = 0;
  destination = new FakeNode();
  createGain() {
    return new FakeNode();
  }
  createBufferSource() {
    const n = new FakeNode() as FakeNode & { buffer: unknown; start: (t: number) => void; stop: () => void; addEventListener: () => void };
    n.start = (when: number) => started.push({ when });
    n.stop = () => {};
    n.addEventListener = () => {};
    return n;
  }
  decodeAudioData(): Promise<unknown> {
    const buffer = { duration: 3, numberOfChannels: 1, getChannelData: () => new Float32Array([0.5, -0.5]) };
    return new Promise((resolve) => {
      if (gateOpen) resolve(buffer);
      else waiters.push(() => resolve(buffer));
    });
  }
  resume() {
    return Promise.resolve();
  }
}

beforeEach(() => {
  vi.resetModules();
  started.length = 0;
  gateOpen = false;
  waiters.length = 0;
  (window as unknown as { AudioContext: unknown }).AudioContext = FakeCtx;
  globalThis.fetch = vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) })) as unknown as typeof fetch;
});

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

describe('moteur audio : sons enregistrés', () => {
  it("ne joue rien tant que le son n'est pas chargé, puis joue la note", async () => {
    const engine = await import('@/audio/engine');
    engine.playNote(60);
    await flush();
    expect(started).toHaveLength(0);
    openGate();
    await flush();
    expect(started.length).toBe(1);
  });

  it('la coupure générale annule les notes qui attendaient le chargement', async () => {
    const engine = await import('@/audio/engine');
    engine.playNote(60);
    engine.stopAll();
    await flush();
    openGate();
    await flush();
    expect(started).toHaveLength(0);
  });

  it('un son déjà chargé joue immédiatement, et une note hors de la banque est transposée depuis la plus proche', async () => {
    const engine = await import('@/audio/engine');
    const ready = engine.loadVoice('concert');
    await flush();
    openGate();
    expect(await ready).toBe(true);
    engine.playNote(30); // plus grave que Mi2 : pas de synthèse, mais la note voisine ralentie
    engine.playNote(100); // plus aiguë que Mi6
    expect(started).toHaveLength(2);
  });

  it("signale l'échec quand aucun fichier n'est disponible (hors-ligne)", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('hors ligne');
    }) as unknown as typeof fetch;
    const engine = await import('@/audio/engine');
    expect(await engine.loadVoice('nylon')).toBe(false);
  });
});
