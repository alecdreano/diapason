import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/**
 * Garde-fou : tout son passe par `src/audio/` (voir `.claude/rules/audio.md`). Un son créé ailleurs échappe à la surveillance et à
 * la réparation, donc peut se couper pour de bon sur iPhone.
 */
const root = fileURLToPath(new URL('..', import.meta.url));
const files = (dir: string): string[] =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : /\.(tsx?|html)$/.test(e.name) ? [join(dir, e.name)] : [],
  );
const sources = [...files('src'), 'index.html'];

const offenders = (pattern: RegExp, allowed: (file: string) => boolean): string[] =>
  sources.filter((f) => !allowed(relative('.', f)) && pattern.test(readFileSync(join(root, f), 'utf8')));

const inAudio = (f: string) => f.startsWith('src/audio/');

describe('garde-fou du son', () => {
  it('un seul endroit crée le contexte audio de lecture', () => {
    expect(offenders(/new\s+\(?\s*(window\.)?(webkit)?AudioContext|webkitAudioContext/, (f) => f === 'src/audio/context.ts')).toEqual([]);
  });

  it('aucun lecteur <audio> hors de la session iOS', () => {
    expect(offenders(/new\s+Audio\s*\(|<audio[\s>]|createElement\(['"]audio/, (f) => f === 'src/audio/unlock.ts')).toEqual([]);
  });

  it('aucun nœud ni sortie audio manipulé hors de src/audio', () => {
    const nodes = /\.create(Oscillator|BufferSource|MediaElementSource|Convolver|DynamicsCompressor)\b|\b(ctx|c|context)\.destination\b/;
    expect(offenders(nodes, inAudio)).toEqual([]);
  });

  it('le micro ne s’ouvre qu’à un endroit (il change la session audio d’iOS)', () => {
    expect(offenders(/getUserMedia\s*\(/, (f) => f === 'src/modules/tools/useMicrophonePitch.ts')).toEqual([]);
  });
});
