import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import './tour.css';
import { useI18n } from '@/i18n';
import { TABS } from './Hubs';
import { OPEN_SETTINGS_EVENT } from './InstallInvite';
import { saveJson } from './storage';
import {
  clampStep,
  COVER_MS,
  layoutTour,
  swipeDirection,
  TOUR_KEY,
  TOUR_STEPS,
  type Box,
  type TourChapter,
  type TourLayout,
  type TourStatus,
} from './tourLogic';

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
const setSettings = (open: boolean) => window.dispatchEvent(new CustomEvent(OPEN_SETTINGS_EVENT, { detail: open ? 'open' : 'close' }));
/** Le menu est en bas sur téléphone, dans l'en-tête ailleurs : on le regarde plutôt que de supposer d'après la largeur. */
const menuAtBottom = () => {
  const r = document.querySelector('.tabbar')?.getBoundingClientRect();
  return !!r && r.top > window.innerHeight / 2;
};
const chapterKey = (c: TourChapter) => (c === 'settings' ? 'app.settings.button' : `app.tab.${c}`);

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
  const [intro, setIntro] = useState(true); // écran d'accueil avant la première étape
  const begin = useRef<HTMLButtonElement>(null);
  const [layout, setLayout] = useState<TourLayout | null>(null);
  const [cardH, setCardH] = useState(200);
  const origin = useRef('/');
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const rectOf = useRef<() => DOMRect | null>(() => null);
  const [cover, setCover] = useState<TourChapter | null>(null);
  const [bottomMenu, setBottomMenu] = useState(false);
  const chapter = useRef<TourChapter>('home');
  const skipCover = useRef<() => void>(() => {});
  const coverRef = useRef<HTMLButtonElement>(null);
  const wantFocus = useRef(false);
  const last = i === TOUR_STEPS.length - 1;
  const step = TOUR_STEPS[i]!;

  const cardHRef = useRef(cardH);
  cardHRef.current = cardH;
  const hole = useRef<Box>({ top: window.innerHeight / 2, left: window.innerWidth / 2, width: 0, height: 0 }); // dernière zone montrée : le halo s'y replie / en repart
  const moving = useRef(false);
  const pinned = useRef(false);
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const place = useCallback(() => {
    const r = rectOf.current();
    setLayout(
      layoutTour(
        r && { top: r.top, left: r.left, width: r.width, height: r.height },
        window.innerWidth,
        window.innerHeight,
        cardHRef.current,
        pinned.current,
      ),
    );
    setBottomMenu(menuAtBottom());
  }, []);

  // À l'ouverture : on retient la page de départ et on fige le défilement de la page.
  useEffect(() => {
    if (!open) return;
    origin.current = currentRoute();
    setI(0);
    setCover(null);
    chapter.current = TOUR_STEPS[0]!.chapter;
    document.documentElement.classList.add('tour-open');
    document.querySelectorAll('.wrap').forEach((el) => el.setAttribute('inert', ''));
    return () => {
      setSettings(false);
      document.documentElement.classList.remove('tour-open', 'tour-settings');
      document.querySelectorAll('.wrap').forEach((el) => el.removeAttribute('inert'));
    };
  }, [open]);

  // La hauteur dépend aussi de la largeur, connue seulement après la première mise en page : sans cette dépendance, la première
  // bulle débordait d'une fenêtre basse.
  useLayoutEffect(() => {
    if (open && card.current) setCardH(card.current.offsetHeight);
  }, [open, intro, i, t, bottomMenu, layout?.cardWidth]);

  // Chaque étape : le halo se replie, la page change (ou défile en douceur), puis le halo s'ouvre sur la nouvelle zone et la bulle glisse.
  useEffect(() => {
    if (open && intro) begin.current?.focus({ preventScroll: true });
    if (!open || intro) return;
    let cancelled = false;
    moving.current = true;
    const html = document.documentElement;
    setCover(null);
    setBottomMenu(menuAtBottom()); // avant la première bulle, sinon son texte bascule sous les yeux
    if (!step.opensSettings) {
      setSettings(false);
      html.classList.remove('tour-settings');
    }
    void (async () => {
      const sel = step.target;
      const routeChange = currentRoute() !== step.route;
      const newChapter = chapter.current !== step.chapter;
      chapter.current = step.chapter;
      let el = !routeChange && sel ? targetsOf(sel) : null;
      const probe = layoutTour(null, window.innerWidth, window.innerHeight, cardHRef.current);
      const needsScroll = (e: HTMLElement[]) => {
        const r = unionRect(e);
        return r.top < 8 || r.bottom > probe.cardTop - 40;
      };
      if (newChapter) {
        setLayout((l) => l && { ...l, spot: null });
        setCover(step.chapter);
        await new Promise<void>((done) => {
          skipCover.current = done;
          window.setTimeout(done, COVER_MS);
        });
        if (cancelled) return;
      } else if (routeChange || !el || needsScroll(el)) {
        setLayout((l) => l && { ...l, spot: null }); // le halo se replie avant de changer de décor
        await sleep(reduced() ? 0 : 220);
        if (cancelled) return;
      }
      if (routeChange) {
        window.location.hash = '#' + step.route;
        await until(() => (currentRoute() === step.route ? true : null), 600);
        await sleep(80); // le temps que la page se dessine
      }
      if (cancelled) return;
      if (step.pinned) window.scrollTo(0, 0);
      if (step.opensSettings) {
        html.classList.add('tour-settings');
        setSettings(true);
      }
      el = sel ? await until(() => targetsOf(sel), 1500) : null;
      if (cancelled) return;
      if (step.opensSettings) await sleep(reduced() ? 0 : 320); // la feuille des réglages finit de monter
      if (el && !step.pinned && needsScroll(el)) {
        window.scrollBy({ top: unionRect(el).top - 16, behavior: reduced() || newChapter ? 'auto' : 'smooth' });
        let still = 0;
        for (let prev = -1, n = 0; still < 3 && n < 30; n++) {
          await sleep(40);
          still = window.scrollY === prev ? still + 1 : 0;
          prev = window.scrollY;
        }
        if (cancelled) return;
      }
      if (cancelled) return;
      pinned.current = !!step.pinned;
      setCover(null);
      rectOf.current = el ? () => unionRect(el) : () => null;
      moving.current = false;
      place();
      wantFocus.current = true;
    })();
    return () => {
      cancelled = true;
    };
  }, [open, intro, step, place]);

  // Pendant une transition le clavier est sur elle (Entrée la passe) ; ensuite il revient sur « Continuer ».
  useEffect(() => {
    if (cover) coverRef.current?.focus({ preventScroll: true });
    else if (wantFocus.current && layout) {
      wantFocus.current = false;
      next.current?.focus({ preventScroll: true });
    }
  }, [cover, layout]);

  // Retour du navigateur ou geste retour : la visite garde la page de l'étape.
  useEffect(() => {
    if (!open || intro) return;
    const on = () => {
      if (!moving.current && currentRoute() !== step.route) window.location.hash = '#' + step.route;
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [open, intro, step]);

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
    setIntro(true); // la prochaine ouverture repart de l'accueil
    setI(0);
    if (status === 'done') onDone?.();
  };
  const go = (to: number) => setI(clampStep(to));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('skipped');
      if (cover) return;
      if (e.key === 'ArrowRight') {
        if (intro) setIntro(false);
        else if (!last) go(i + 1);
      }
      if (e.key === 'ArrowLeft' && !intro) go(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // La hauteur de la bulle sert aussi au CSS : sur téléphone, la feuille des réglages s'arrête sous elle.
  useEffect(() => {
    document.documentElement.style.setProperty('--tour-card-h', `${cardH}px`);
  }, [cardH]);

  if (!open) return null;

  if (intro)
    return (
      <div className="tour">
        <div className="tour-intro" role="dialog" aria-modal="true" aria-labelledby="tour-intro-title">
          <div className="tour-intro-art" aria-hidden="true">
            <i />
            <i />
            <i />
            <svg viewBox="0 0 512 512">
              <path pathLength="1" d="M186 96v150a70 70 0 0 0 140 0V96M256 316v100" />
              <circle cx="256" cy="438" r="20" />
            </svg>
          </div>
          <h2 id="tour-intro-title">{t('tour.intro.title')}</h2>
          <p>{t('tour.intro.purpose')}</p>
          <p className="muted">{t('tour.intro.levels')}</p>
          <div className="tour-intro-actions">
            <button ref={begin} type="button" className="btn primary tour-cta" onClick={() => setIntro(false)}>
              {t('tour.intro.start')}
            </button>
            <button type="button" className="btn ghost" onClick={() => close('skipped')}>
              {t('tour.skip')}
            </button>
          </div>
        </div>
      </div>
    );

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
        inert={cover !== null}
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
        {sp && layout!.arrow && (
          <svg className={'tour-arrow ' + layout!.arrow} style={{ left: layout!.arrowLeft }} viewBox="0 0 24 32" aria-hidden="true">
            <path d="M12 30V4M4 12l8-8 8 8" />
          </svg>
        )}
        <header className="tour-top">
          <span className="tour-count" aria-live="polite">
            {i + 1} / {TOUR_STEPS.length}
          </span>
          <ol className="tour-bar" aria-hidden="true">
            {TOUR_STEPS.map((s, k) => (
              <li key={s.id} className={(k <= i ? 'on' : '') + (k > 0 && TOUR_STEPS[k - 1]!.chapter !== s.chapter ? ' brk' : '')} />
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
            <p className="tour-text">{t(step.id === 'menu' ? `tour.menu.${bottomMenu ? 'bottom' : 'top'}` : `tour.${step.id}.text`)}</p>
          </div>
        </div>
        {step.id === 'menu' && (
          <ul className="tour-map">
            {TABS.map((tab) => (
              <li key={tab.id}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={tab.icon} />
                </svg>
                <b>{t(`app.tab.${tab.id}`)}</b>
                <span>{t(`tour.menu.${tab.id}`)}</span>
              </li>
            ))}
          </ul>
        )}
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
      {cover && (
        <button ref={coverRef} type="button" className="tour-cover" key={cover} onClick={() => skipCover.current()}>
          <span className="tour-cover-in" role="status">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={cover === 'settings' ? TOUR_STEPS.find((s) => s.id === 'settings')!.icon : TABS.find((x) => x.id === cover)!.icon} />
            </svg>
            <span className="tour-cover-name">{t(chapterKey(cover))}</span>
          </span>
          <span className="tour-cover-tabs" aria-hidden="true">
            {cover === 'settings'
              ? t('tour.settings.where')
              : TABS.map((tab) => (
                  <span key={tab.id} className={tab.id === cover ? 'on' : ''}>
                    {t(`app.tab.${tab.id}`)}
                  </span>
                ))}
          </span>
        </button>
      )}
    </div>
  );
}
