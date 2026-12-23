import { useEffect, useRef, useState } from 'react';
import './celebration.css';
import { playChord, stopAll } from '@/audio/engine';
import { useI18n } from '@/i18n';
import { CELEBRATION_MS, pluckSchedule, sparkAlpha, spawnSparks, stringOffset, WAVES, waveNotes, type Spark } from './celebrationLogic';

/** Note de musique tracée à la main (croche, ou double croche liée) : nette quelle que soit la police, cernée de la couleur du papier pour bien se détacher. */
function drawNote(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, pair: boolean, fill: string, outline: string) {
  const r = size * 0.24; // demi-grand axe de la tête
  const stem = size * 0.95;
  const heads = pair ? [-size * 0.34, size * 0.34] : [0];
  const draw = (stroke: boolean) => {
    ctx.beginPath();
    for (const dx of heads) {
      ctx.moveTo(x + dx + r, y);
      ctx.ellipse(x + dx, y, r, r * 0.72, -0.35, 0, Math.PI * 2);
    }
    const stemX = (dx: number) => x + dx + r * 0.92;
    for (const dx of heads) {
      ctx.moveTo(stemX(dx), y - r * 0.1);
      ctx.lineTo(stemX(dx), y - stem);
    }
    if (pair) {
      ctx.moveTo(stemX(heads[0]!), y - stem);
      ctx.lineTo(stemX(heads[1]!), y - stem);
    } else {
      ctx.moveTo(stemX(0), y - stem);
      ctx.quadraticCurveTo(stemX(0) + size * 0.1, y - stem * 0.62, stemX(0) + size * 0.38, y - stem * 0.5);
    }
    if (stroke) ctx.stroke();
    else ctx.fill();
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.4, size * 0.2) + 3;
  draw(true);
  ctx.fillStyle = fill;
  ctx.strokeStyle = fill;
  ctx.lineWidth = Math.max(2.4, size * 0.2);
  draw(true);
  draw(false);
}

const LINK = 70; // distance (px) sous laquelle deux étoiles se relient

/** Fin de la visite : les six cordes sont pincées (arpège joué), leurs vibrations libèrent étoiles et notes qui se relient en constellation. Un appui l'ignore. */
export function Celebration({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const strum = (w: (typeof WAVES)[number]) => playChord(waveNotes(w), { strumMs: w.gap });
    strum(WAVES[0]!); // la première vague part tout de suite ; avec « mouvement réduit », elle seule est jouée
    const chords = reduced ? [] : WAVES.slice(1).map((w) => window.setTimeout(() => strum(w), w.at));
    const fade = window.setTimeout(() => setLeaving(true), reduced ? 1400 : CELEBRATION_MS - 500);
    const end = window.setTimeout(() => done.current(), reduced ? 1700 : CELEBRATION_MS);
    let raf = 0;
    const cv = canvas.current;
    const ctx = !reduced && cv ? cv.getContext('2d') : null;
    if (cv && ctx) {
      const css = getComputedStyle(document.documentElement);
      const color = (n: string) => css.getPropertyValue(n).trim() || '#e4472b';
      const tones = [color('--accent'), color('--accent-deep'), color('--ink')];
      const ink = color('--ink');
      const paper = color('--paper');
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
      const schedule = pluckSchedule();
      let nextPluck = 0;
      const lastPluck: number[] = Array(6).fill(-1e9);
      const t0 = performance.now();
      const frame = (nowMs: number) => {
        const now = nowMs - t0;
        ctx.clearRect(0, 0, w, h);
        while (nextPluck < schedule.length && now >= schedule[nextPluck]!.at) {
          const ev = schedule[nextPluck++]!;
          lastPluck[ev.string] = ev.at;
          sparks.push(...spawnSparks(w * 0.1, w * 0.8, yOf(ev.string), ev.at, 6));
        }
        for (let i = 0; i < 6; i++) {
          const age = now - lastPluck[i]!;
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
          return { x: s.x + s.vx * dt, y: s.y + s.vy * dt * Math.exp(-dt * 0.4) };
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
            drawNote(ctx, p.x + Math.sin(age / 520 + s.x) * 10, p.y, s.size, s.tone === 2, tones[s.tone]!, paper);
          }
        }
        ctx.globalAlpha = 1;
        if (now < CELEBRATION_MS) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }
    return () => {
      chords.forEach((c) => window.clearTimeout(c));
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
