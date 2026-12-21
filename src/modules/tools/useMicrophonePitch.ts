import { useCallback, useEffect, useRef, useState } from 'react';
import { getAudioContext } from '@/audio/engine';
import { type PitchResult, detectPitch } from '@/audio/pitch';

export type MicStatus = 'idle' | 'starting' | 'listening' | 'denied' | 'unavailable' | 'error';

const FRAME_MS = 40; // ~25 analyses par seconde
const HOLD_MS = 700; // on garde la dernière note affichée un court instant après qu'elle s'éteint
const MEDIAN = 3; // lissage : médiane des dernières mesures

/** Écoute le micro et fournit la hauteur détectée en continu (pour l'accordeur). */
export function useMicrophonePitch() {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [reading, setReading] = useState<PitchResult | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const unmounted = useRef(false);

  const stop = useCallback(() => {
    cleanup.current?.();
    cleanup.current = null;
    setReading(null);
    setStatus('idle');
  }, []);

  const start = useCallback(async () => {
    if (cleanup.current) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable');
      return;
    }
    setStatus('starting');
    try {
      // Pas de traitements automatiques : ils déforment la hauteur mesurée.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (unmounted.current) {
        // Fenêtre fermée pendant la demande d'autorisation : on libère le micro tout de suite.
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const ctx = getAudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);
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
      };
      setStatus('listening');
    } catch (e) {
      const name = e instanceof DOMException ? e.name : '';
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : name === 'NotFoundError' ? 'unavailable' : 'error');
    }
  }, []);

  useEffect(() => {
    unmounted.current = false;
    return () => {
      unmounted.current = true;
      cleanup.current?.();
    };
  }, []);
  return { status, reading, start, stop };
}
