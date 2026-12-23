import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import './tour.css';
import { useI18n } from '@/i18n';
import { isCompact } from './layout';
import { saveJson } from './storage';
import { clampStep, layoutTour, swipeDirection, TOUR_KEY, tourStepsFor, type Box, type TourLayout, type TourStatus } from './tourLogic';

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
/** Éléments visés par un sélecteur (plusieurs = leur rectangle englobant), ou null si aucun. */
const targetsOf = (sel: string): HTMLElement[] | null => {
  const els = [...document.querySelectorAll<HTMLElement>(sel)];
  return els.length ? els : null;
};
function unionRect(els: HTMLElement[]): DOMRect {
  const rs = els.map((e) => e.getBoundingClientRect());
  const left = Math.min(...rs.map((r) => r.left));
  const top = Math.min(...rs.map((r) => r.top));
  return new DOMRect(left, top, Math.max(...rs.map((r) => r.right)) - left, Math.max(...rs.map((r) => r.bottom)) - top);
}
const currentRoute = () => window.location.hash.replace(/^#/, '') || '/';

/** Attend (au plus `ms`) que `find` renvoie quelque chose. */
async function until<T>(find: () => T | null, ms: number): Promise<T | null> {
  for (let waited = 0; waited <= ms; waited += 40) {
    const v = find();
    if (v) return v;
    await sleep(40);
  }
  return null;
}

/**
 * Tutoriel : une balade dans la vraie app. Chaque étape ouvre une page, met une zone en lumière (halo + flèche) et dit en une phrase
 * ce qu'on y gagne. Se quitte à tout moment (croix, Échap, « Passer ») ; la page de départ est alors restaurée.
 */
export function Tour({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone?: () => void }) {
  const { t } = useI18n();
  const [i, setI] = useState(0);
  const [layout, setLayout] = useState<TourLayout | null>(null);
  const [cardH, setCardH] = useState(200);
  const origin = useRef('/');
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const rectOf = useRef<() => DOMRect | null>(() => null);
  const [steps, setSteps] = useState(() => tourStepsFor(true));
  const last = i === steps.length - 1;
  const step = steps[i]!;

  const cardHRef = useRef(cardH);
  cardHRef.current = cardH;
  const hole = useRef<Box>({ top: window.innerHeight / 2, left: window.innerWidth / 2, width: 0, height: 0 }); // dernière zone montrée : le halo s'y replie / en repart
  const moving = useRef(false);
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const place = useCallback(() => {
    const r = rectOf.current();
    setLayout(
      layoutTour(
        r && { top: r.top, left: r.left, width: r.width, height: r.height },
        window.innerWidth,
        window.innerHeight,
        cardHRef.current,
      ),
    );
  }, []);

  // À l'ouverture : on retient la page de départ et on fige le défilement de la page.
  useEffect(() => {
    if (!open) return;
    origin.current = currentRoute();
    setSteps(tourStepsFor(isCompact())); // le parcours suit la disposition au moment du lancement
    setI(0);
    document.documentElement.classList.add('tour-open');
    document.querySelectorAll('.wrap, .tabbar').forEach((el) => el.setAttribute('inert', ''));
    return () => {
      document.documentElement.classList.remove('tour-open');
      document.querySelectorAll('.wrap, .tabbar').forEach((el) => el.removeAttribute('inert'));
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open && card.current) setCardH(card.current.offsetHeight);
  }, [open, i, t]);

  // Chaque étape : le halo se replie, la page change (ou défile en douceur), puis le halo s'ouvre sur la nouvelle zone et la bulle glisse.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    moving.current = true;
    void (async () => {
      const sel = step.target;
      const routeChange = currentRoute() !== step.route;
      let el = !routeChange && sel ? targetsOf(sel) : null;
      const probe = layoutTour(null, window.innerWidth, window.innerHeight, cardHRef.current);
      const needsScroll = (e: HTMLElement[]) => {
        const r = unionRect(e);
        return r.top < 8 || r.bottom > probe.cardTop - 40;
      };
      if (routeChange || !el || needsScroll(el)) {
        setLayout((l) => l && { ...l, spot: null }); // le halo se replie avant de changer de décor
        await sleep(reduced() ? 0 : 220);
        if (cancelled) return;
      }
      if (routeChange) {
        window.location.hash = '#' + step.route;
        await until(() => (currentRoute() === step.route ? true : null), 600);
        await sleep(80); // le temps que la page se dessine
      }
      el = sel ? await until(() => targetsOf(sel), 1500) : null;
      if (cancelled) return;
      if (el && needsScroll(el)) {
        window.scrollBy({ top: unionRect(el).top - 16, behavior: reduced() ? 'auto' : 'smooth' });
        let still = 0;
        for (let prev = -1, n = 0; still < 3 && n < 30; n++) {
          await sleep(40);
          still = window.scrollY === prev ? still + 1 : 0;
          prev = window.scrollY;
        }
        if (cancelled) return;
      }
      rectOf.current = el ? () => unionRect(el) : () => null;
      moving.current = false;
      place();
      next.current?.focus({ preventScroll: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [open, step, place]);

  // La bulle change de hauteur d'une étape à l'autre : on la replace sans tout refaire.
  useEffect(() => {
    if (open && !moving.current) place();
  }, [open, cardH, place]);

  useEffect(() => {
    if (!open) return;
    const on = () => {
      if (!moving.current) place();
    };
    window.addEventListener('resize', on);
    window.addEventListener('scroll', on, { passive: true });
    return () => {
      window.removeEventListener('resize', on);
      window.removeEventListener('scroll', on);
    };
  }, [open, place]);

  const close = (status: TourStatus) => {
    saveJson(TOUR_KEY, status);
    if (currentRoute() !== origin.current) window.location.hash = '#' + origin.current; // on rend l'utilisateur là où il était
    onClose();
    if (status === 'done') onDone?.();
  };
  const go = (to: number) => setI(clampStep(to));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('skipped');
      if (e.key === 'ArrowRight' && !last) go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;

  const onDown = (e: ReactPointerEvent) => {
    start.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: ReactPointerEvent) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const d = swipeDirection(e.clientX - s.x, e.clientY - s.y);
    if (d === 1 && last) return;
    if (d) go(i + d);
  };
  const sp = layout?.spot;
  if (sp) hole.current = sp;
  const h = sp ?? {
    ...hole.current,
    left: hole.current.left + hole.current.width / 2,
    top: hole.current.top + hole.current.height / 2,
    width: 0,
    height: 0,
  };

  return (
    <div className="tour" aria-live="off">
      <div
        className="tour-dim"
        style={{
          clipPath: `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${h.left}px ${h.top}px, ${h.left}px ${h.top + h.height}px, ${h.left + h.width}px ${h.top + h.height}px, ${h.left + h.width}px ${h.top}px, ${h.left}px ${h.top}px)`,
        }}
      />
      <div className={'tour-spot' + (sp ? '' : ' off')} style={{ top: h.top, left: h.left, width: h.width, height: h.height }} />
      <div
        ref={card}
        className="tour-card"
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.title')}
        style={{
          ['--card-top' as string]: `${layout?.cardTop ?? 9999}px`,
          ['--card-h' as string]: `${cardH}px`,
          left: layout?.cardLeft,
          width: layout?.cardWidth,
        }}
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (start.current = null)}
      >
        {sp && (
          <svg className="tour-arrow" style={{ left: layout!.arrowLeft }} viewBox="0 0 24 32" aria-hidden="true">
            <path d="M12 30V4M4 12l8-8 8 8" />
          </svg>
        )}
        <header className="tour-top">
          <span className="tour-count" aria-live="polite">
            {i + 1} / {steps.length}
          </span>
          <ol className="tour-bar" aria-hidden="true">
            {steps.map((s, k) => (
              <li key={s.id} className={k <= i ? 'on' : ''} />
            ))}
          </ol>
          <button type="button" className="tour-x" onClick={() => close('skipped')} aria-label={t('ui.close')}>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>
        <div className="tour-body" key={step.id}>
          <svg
            className="tour-icon"
            viewBox="0 0 24 24"
            width="28"
            height="28"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={step.icon} />
          </svg>
          <div>
            {step.where.length > 0 && <p className="tour-where">{step.where.map((k) => t(k)).join(' › ')}</p>}
            <p className="tour-text">{t(step.textKey ?? `tour.${step.id}.text`)}</p>
          </div>
        </div>
        <footer className="tour-foot">
          {!last ? (
            <button type="button" className="btn ghost" onClick={() => close('skipped')}>
              {t('tour.skip')}
            </button>
          ) : (
            <span />
          )}
          <span className="tour-nav">
            {i > 0 && (
              <button type="button" className="btn ghost tour-back" onClick={() => go(i - 1)} aria-label={t('onboarding.back')}>
                ←
              </button>
            )}
            <button ref={next} type="button" className="btn primary tour-cta" onClick={() => (last ? close('done') : go(i + 1))}>
              {last ? t('tour.finish') : t('onboarding.next')}
            </button>
          </span>
        </footer>
      </div>
    </div>
  );
}
