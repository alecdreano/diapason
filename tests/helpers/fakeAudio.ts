/** Faux Web Audio pilotable : chaque panne d'iPhone se simule en changeant `state`, `frozen` ou `advance`. */
export class FakeParam {
  value = 1;
  setValueAtTime() {}
  linearRampToValueAtTime() {}
  exponentialRampToValueAtTime() {}
  setTargetAtTime() {}
  cancelScheduledValues() {}
}

export class FakeNode {
  gain = new FakeParam();
  playbackRate = new FakeParam();
  frequency = new FakeParam();
  detune = new FakeParam();
  Q = new FakeParam();
  threshold = new FakeParam();
  knee = new FakeParam();
  ratio = new FakeParam();
  attack = new FakeParam();
  release = new FakeParam();
  type = '';
  buffer: unknown = null;
  disconnected = false;
  private ended: (() => void)[] = [];
  constructor(readonly context: FakeContext) {}
  connect<T extends FakeNode | FakeParam>(n: T): T {
    if (n instanceof FakeNode && n.context !== this.context) throw new Error('InvalidAccessError');
    return n;
  }
  disconnect() {
    this.disconnected = true;
  }
  start(when = 0) {
    this.context.started.push({ when, node: this });
  }
  stop() {}
  addEventListener(_: string, f: () => void) {
    this.ended.push(f);
  }
}

export class FakeContext {
  static all: FakeContext[] = [];
  /** État des contextes à leur création (« suspended » simule une création hors d'un geste). */
  static born: string = 'running';
  state: string = FakeContext.born;
  frozen = false;
  /** `resume()` sans effet : le contexte « zombie » d'iOS. */
  dead = false;
  sampleRate = 44100;
  started: { when: number; node: FakeNode }[] = [];
  private time = 0;
  private since = Date.now();
  destination: FakeNode;
  constructor() {
    this.destination = new FakeNode(this);
    FakeContext.all.push(this);
  }
  get currentTime() {
    const now = Date.now();
    if (!this.frozen && this.state === 'running') this.time += (now - this.since) / 1000;
    this.since = now;
    return this.time;
  }
  createGain() {
    return new FakeNode(this);
  }
  createOscillator() {
    return new FakeNode(this);
  }
  createBufferSource() {
    return new FakeNode(this);
  }
  createBiquadFilter() {
    return new FakeNode(this);
  }
  createDynamicsCompressor() {
    return new FakeNode(this);
  }
  createWaveShaper() {
    return new FakeNode(this);
  }
  createConvolver() {
    return new FakeNode(this);
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length);
    return { duration: 1, getChannelData: () => data };
  }
  decodeAudioData() {
    return Promise.resolve({ duration: 3, numberOfChannels: 1, getChannelData: () => new Float32Array([0.5]) });
  }
  addEventListener() {}
  resume() {
    if (!this.dead && this.state !== 'closed') this.state = 'running';
    return Promise.resolve();
  }
  suspend() {
    this.state = 'suspended';
    return Promise.resolve();
  }
  close() {
    this.state = 'closed';
    return Promise.resolve();
  }
}
