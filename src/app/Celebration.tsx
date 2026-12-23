import { useEffect, useRef, useState } from 'react';
import './celebration.css';
import { playChord, stopAll } from '@/audio/engine';
import { useI18n } from '@/i18n';
import { CELEBRATION_CHORD, CELEBRATION_MS, PLUCK_GAP_MS, sparkAlpha, spawnSparks, stringOffset, type Spark } from './celebrationLogic';

const LINK = 84; // distance (px) sous laquelle deux étoiles se relient

/** Fin de la visite : les six cordes sont pincées (arpège joué), leurs vibrations libèrent étoiles et notes qui se relient en constellation. Un appui l'ignore. */
export function Celebration({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    playChord([...CELEBRATION_CHORD], { strumMs: PLUCK_GAP_MS });
    const fade = window.setTimeout(() => setLeaving(true), reduced ? 1400 : CELEBRATION_MS - 400);
    const end = window.setTimeout(() => done.current(), reduced ? 1700 : CELEBRATION_MS);
    let raf = 0;
    const cv = canvas.current;
    const ctx = !reduced && cv ? cv.getContext('2d') : null;
    if (cv && ctx) {
      const css = getComputedStyle(document.documentElement);
      const color = (n: string) => css.getPropertyValue(n).trim() || '#e4472b';
      const tones = [color('--accent'), color('--accent-deep'), color('--ink')];
      const ink = color('--ink');
      const display = css.getPropertyValue('--font-display').trim() || 'serif';
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.scale(dpr, dpr);
      const gap = Math.min(22, h / 22);
      const y0 = h * 0.62; // corde grave (en bas) ; les aiguës sont au-dessus
      const yOf = (i: number) => y0 - i * gap;
      const sparks: Spark[] = [];
      const plucked = new Set<number>();
      const t0 = performance.now();
      const frame = (nowMs: number) => {
        const now = nowMs - t0;
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < 6; i++) {
          const at = i * PLUCK_GAP_MS;
          if (now >= at && !plucked.has(i)) {
            plucked.add(i);
            sparks.push(...spawnSparks(w * 0.12, w * 0.76, yOf(i), now, 16));
          }
          const age = now - at;
          const live = age > 0 && age < 1500;
          ctx.beginPath();
          const steps = 48;
          for (let k = 0; k <= steps; k++) {
            const u = k / steps;
            const y = yOf(i) + stringOffset(age, u, 10 - i * 0.6);
            if (k === 0) ctx.moveTo(0, y);
            else ctx.lineTo(u * w, y);
          }
          ctx.lineWidth = 1.2 + (5 - i) * 0.35;
          ctx.strokeStyle = live ? tones[0]! : ink;
          ctx.globalAlpha = live ? 0.95 : 0.35;
          ctx.stroke();
        }
        // étoiles : points + traits de constellation entre voisines
        const stars = sparks.filter((s) => s.kind === 'star' && now - s.born < s.life);
        const at = (s: Spark) => {
          const dt = (now - s.born) / 1000;
          return { x: s.x + s.vx * dt, y: s.y + s.vy * dt * Math.exp(-dt * 0.9) };
        };
        const pos = stars.map(at);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = tones[0]!;
        for (let a = 0; a < stars.length; a++) {
          for (let b = a + 1; b < stars.length; b++) {
            const d = Math.hypot(pos[a]!.x - pos[b]!.x, pos[a]!.y - pos[b]!.y);
            if (d < LINK) {
              ctx.globalAlpha =
                (1 - d / LINK) *
                0.55 *
                Math.min(sparkAlpha(now - stars[a]!.born, stars[a]!.life), sparkAlpha(now - stars[b]!.born, stars[b]!.life));
              ctx.beginPath();
              ctx.moveTo(pos[a]!.x, pos[a]!.y);
              ctx.lineTo(pos[b]!.x, pos[b]!.y);
              ctx.stroke();
            }
          }
        }
        ctx.textAlign = 'center';
        for (const s of sparks) {
          const age = now - s.born;
          const al = sparkAlpha(age, s.life);
          if (al <= 0) continue;
          const p = at(s);
          ctx.globalAlpha = al;
          ctx.fillStyle = tones[s.tone]!;
          if (s.kind === 'star') {
            ctx.beginPath();
            ctx.arc(p.x, p.y, s.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.font = `${s.size}px ${display}`;
            ctx.fillText(s.tone === 2 ? '♫' : '♪', p.x, p.y);
          }
        }
        ctx.globalAlpha = 1;
        if (now < CELEBRATION_MS) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(end);
      cancelAnimationFrame(raf);
      stopAll();
    };
  }, []);

  return (
    <div className={'cel' + (leaving ? ' out' : '')} onPointerDown={() => done.current()} role="status">
      <canvas ref={canvas} className="cel-canvas" aria-hidden="true" />
      <p className="cel-word">{t('tour.celebrate')}</p>
    </div>
  );
}
