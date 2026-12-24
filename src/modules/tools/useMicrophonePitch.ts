import { useCallback, useEffect, useRef, useState } from 'react';
import { getAudioContext } from '@/audio/engine';
import { beginCapture, endCapture } from '@/audio/unlock';
import { type PitchResult, detectPitch } from '@/audio/pitch';

export type MicStatus = 'idle' | 'starting' | 'listening' | 'denied' | 'unavailable' | 'error';

const FRAME_MS = 40; // ~25 analyses par seconde
const HOLD_MS = 700; // on garde la dernière note affichée un court instant après qu'elle s'éteint
const MEDIAN = 3; // lissage : médiane des dernières mesures

/** Écoute le micro et fournit la hauteur détectée en continu (pour l'accordeur). */
export function useMicrophonePitch() {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [detail, setDetail] = useState('');
  const [reading, setReading] = useState<PitchResult | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const unmounted = useRef(false);
  /** Numéro de la demande en cours : un arrêt pendant l'attente de l'autorisation doit quand même libérer le micro. */
  const request = useRef(0);
  const pending = useRef(false);

  const stop = useCallback(() => {
    request.current++;
    pending.current = false;
    cleanup.current?.();
    cleanup.current = null;
    setReading(null);
    setStatus('idle');
  }, []);

  const start = useCallback(async () => {
    if (cleanup.current || pending.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable');
      return;
    }
    setStatus('starting');
    setDetail('');
    // Tout ce qui exige un geste de l'utilisateur se fait AVANT l'attente de l'autorisation (sinon iPhone le refuse) :
    // session audio en « enregistrement » et contexte audio créé / réveillé.
    beginCapture();
    pending.current = true;
    const mine = ++request.current;
    let ctx = getAudioContext();
    let opened: MediaStream | null = null;
    try {
      // Pas de traitements automatiques : ils déforment la hauteur mesurée.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      opened = stream;
      if (unmounted.current || mine !== request.current) {
        // Fenêtre fermée ou écoute annulée pendant la demande d'autorisation : on libère le micro tout de suite.
        stream.getTracks().forEach((t) => t.stop());
        endCapture();
        return;
      }
      if (ctx.state !== 'running') await ctx.resume().catch(() => undefined);
      const connect = () => {
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 4096;
        source.connect(analyser);
        return { source, analyser };
      };
      let { source, analyser } = connect();
      const buffer = new Float32Array(analyser.fftSize);
      const recent: number[] = [];
      let lastGood = 0;
      let lastFrame = 0;
      let raf = 0;
      let alive = true;

      const loop = (now: number) => {
        if (!alive) return;
        raf = requestAnimationFrame(loop);
        if (now - lastFrame < FRAME_MS) return;
        lastFrame = now;
        const latest = getAudioContext();
        if (latest !== ctx) {
          // Contexte audio remplacé : on rebranche le micro sur le nouveau.
          ctx = latest;
          ({ source, analyser } = connect());
        }
        analyser.getFloatTimeDomainData(buffer);
        const r = detectPitch(buffer, ctx.sampleRate, { minFrequency: 40 });
        if (r) {
          recent.push(r.frequency);
          if (recent.length > MEDIAN) recent.shift();
          const sorted = [...recent].sort((a, b) => a - b);
          lastGood = now;
          setReading({ frequency: sorted[Math.floor(sorted.length / 2)]!, clarity: r.clarity });
        } else if (now - lastGood > HOLD_MS) {
          recent.length = 0;
          setReading(null);
        }
      };
      raf = requestAnimationFrame(loop);
      cleanup.current = () => {
        alive = false;
        cancelAnimationFrame(raf);
        source.disconnect();
        stream.getTracks().forEach((t) => t.stop());
        endCapture();
      };
      pending.current = false;
      setStatus('listening');
    } catch (e) {
      opened?.getTracks().forEach((t) => t.stop());
      endCapture();
      if (mine !== request.current) return;
      pending.current = false;
      const name = e instanceof DOMException || e instanceof Error ? e.name : '';
      setDetail(name);
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotFoundError' ? 'unavailable' : 'error');
    }
  }, []);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      pending.current = false;
      cleanup.current?.();
      cleanup.current = null;
    };
  }, []);
  return { status, detail, reading, start, stop };
}
