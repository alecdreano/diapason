import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import './tour.css';
import { useI18n } from '@/i18n';
import { TABS } from './Hubs';
import { useInstall } from './install';
import { HOW_STEPS, isMobilePlatform } from './pwa';
import { OPEN_SETTINGS_EVENT } from './InstallInvite';
import { saveJson } from './storage';
import {
  clampStep,
  COVER_MESSAGE_MS,
  COVER_MS,
  layoutTour,
  swipeDirection,
  TOUR_KEY,
  TOUR_STEPS,
  tourSteps,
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

/** Les trois invitations de la première étape : un verbe mis en avant, une petite icône. */
const INTRO_LINES = [
  { id: 'learn', icon: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5' },
  { id: 'work', icon: 'M8 21h8l-2-18h-4L8 21zM12 15l5-8' },
  { id: 'play', icon: 'M9 18V6l10-2v12M9 18a3 2.5 0 11-6 0 3 2.5 0 016 0zM19 16a3 2.5 0 11-6 0 3 2.5 0 016 0z' },
] as const;

/**
 * Tutoriel : une balade dans la vraie app. Chaque étape ouvre une page, met une zone en lumière (halo + flèche) et dit en une phrase
 * ce qu'on y gagne. Se quitte à tout moment (croix, Échap, « Passer ») ; la page de départ est alors restaurée.
 */
export function Tour({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone?: () => void }) {
  const { t, tr } = useI18n();
  const { platform, standalone, installed, canPrompt, promptInstall } = useInstall();
  // Figé à l'ouverture : installer pendant la visite ne doit pas décaler les étapes.
  const alreadyInstalled = useRef(false);
  if (!open) alreadyInstalled.current = standalone || installed;
  const steps = tourSteps(alreadyInstalled.current);
  const [i, setI] = useState(0);
  const [layout, setLayout] = useState<TourLayout | null>(null);
  const [cardH, setCardH] = useState(200);
  const origin = useRef('/');
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const rectOf = useRef<() => DOMRect | null>(() => null);
  const [cover, setCover] = useState<TourChapter | 'organized' | null>(null);
  const lastStep = useRef<string>('intro');
  const [leaving, setLeaving] = useState(false); // la transition s'efface sur l'étape déjà en place
  const [bottomMenu, setBottomMenu] = useState(false);
  const chapter = useRef<TourChapter>('home');
  const skipCover = useRef<() => void>(() => {});
  const coverRef = useRef<HTMLButtonElement>(null);
  const wantFocus = useRef(false);
  const last = i === steps.length - 1;
  const step = steps[i]!;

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
    lastStep.current = TOUR_STEPS[0]!.id;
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
  }, [open, i, t, bottomMenu, layout?.cardWidth]);

  // Chaque étape : le halo se replie, la page change (ou défile en douceur), puis le halo s'ouvre sur la nouvelle zone et la bulle glisse.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    moving.current = true;
    const html = document.documentElement;
    setCover(null);
    setLeaving(false);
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
      const organized = lastStep.current === 'intro' && step.id === 'menu'; // juste après l'introduction
      lastStep.current = step.id;
      let el = !routeChange && sel ? targetsOf(sel) : null;
      const probe = layoutTour(null, window.innerWidth, window.innerHeight, cardHRef.current);
      const needsScroll = (e: HTMLElement[]) => {
        const r = unionRect(e);
        return r.top < 8 || r.bottom > probe.cardTop - 40;
      };
      if (newChapter || organized) {
        setLayout((l) => l && { ...l, spot: null });
        setCover(organized ? 'organized' : step.chapter);
        await new Promise<void>((done) => {
          skipCover.current = done;
          window.setTimeout(done, organized ? COVER_MESSAGE_MS : COVER_MS);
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
      rectOf.current = el ? () => unionRect(el) : () => null;
      moving.current = false;
      place();
      wantFocus.current = true;
      if (newChapter || organized) {
        // La bulle se place sous la transition, qui s'efface ensuite en fondu.
        await sleep(reduced() ? 0 : 80);
        if (cancelled) return;
        setLeaving(true);
        await sleep(reduced() ? 0 : 320);
        if (cancelled) return;
      }
      setCover(null);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, step, place]);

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
    if (!open) return;
    const on = () => {
      if (!moving.current && currentRoute() !== step.route) window.location.hash = '#' + step.route;
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, [open, step]);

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
    setI(0); // la prochaine ouverture repart de la première étape
    if (status === 'done') onDone?.();
  };
  const go = (to: number) => {
    // Depuis l'introduction, la transition la recouvre dans le même rendu : l'app n'apparaît jamais entre les deux.
    if (step.id === 'intro' && to > i) setCover('organized');
    setI(clampStep(to, steps.length));
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close('skipped');
      if (cover) return;
      if (e.key === 'ArrowRight' && !last) go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // La hauteur de la bulle sert aussi au CSS : sur téléphone, la feuille des réglages s'arrête sous elle.
  useEffect(() => {
    document.documentElement.style.setProperty('--tour-card-h', `${cardH}px`);
  }, [cardH]);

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
        inert={cover !== null}
        className={'tour-card' + (step.id === 'intro' ? ' hero' : '') + (cover ? ' covered' : '')}
        role="dialog"
        aria-modal="true"
        aria-label={t('tour.title')}
        style={
          step.id === 'intro'
            ? undefined // plein écran : rien à placer
            : {
                ['--card-top' as string]: `${layout?.cardTop ?? 9999}px`,
                ['--card-h' as string]: `${cardH}px`,
                left: layout?.cardLeft,
                width: layout?.cardWidth,
              }
        }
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
            {i + 1} / {steps.length}
          </span>
          <ol className="tour-bar" aria-hidden="true">
            {steps.map((s, k) => (
              <li key={s.id} className={(k <= i ? 'on' : '') + (k > 0 && steps[k - 1]!.chapter !== s.chapter ? ' brk' : '')} />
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
        {step.id === 'intro' ? (
          <div className="tour-hero" key="intro">
            <svg className="tour-strings" viewBox="0 0 320 120" aria-hidden="true">
              <path pathLength="1" d="M12 46C62 12 108 12 160 46s98 34 148 0" />
              <path pathLength="1" d="M12 62C62 40 108 40 160 62s98 22 148 0" />
              <path pathLength="1" d="M12 78C62 68 108 68 160 78s98 10 148 0" />
            </svg>
            <h2 className="tour-headline">
              {t('tour.intro.title')} <em>{t('tour.intro.accent')}</em>
            </h2>
            <ul className="tour-lines">
              {INTRO_LINES.map((line) => (
                <li key={line.id}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d={line.icon} />
                  </svg>
                  <span>
                    <b>{t(`tour.intro.${line.id}`)}</b> {t(`tour.intro.${line.id}Rest`)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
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
              <p className="tour-text">
                {t(
                  step.id === 'menu'
                    ? `tour.menu.${bottomMenu ? 'bottom' : 'top'}`
                    : step.id === 'install'
                      ? `tour.install.${isMobilePlatform(platform) ? 'mobile' : 'desktop'}`
                      : `tour.${step.id}.text`,
                )}
              </p>
              {step.id === 'install' && isMobilePlatform(platform) && (
                <>
                  <ol className="tour-how">
                    {Array.from({ length: HOW_STEPS[platform] }, (_, k) => (
                      <li key={k}>{tr(`shell.how.${platform}.${k + 1}`)}</li>
                    ))}
                  </ol>
                  {canPrompt && (
                    <button type="button" className="btn tour-install" onClick={() => void promptInstall()}>
                      {t('shell.install.button')}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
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
        <button
          ref={coverRef}
          type="button"
          className={'tour-cover' + (cover === 'organized' ? ' instant' : '') + (leaving ? ' out' : '')}
          key={cover}
          onClick={() => skipCover.current()}
        >
          <span className="tour-cover-in" role="status">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d={
                  cover === 'organized'
                    ? TOUR_STEPS.find((s) => s.id === 'menu')!.icon
                    : cover === 'settings'
                      ? TOUR_STEPS.find((s) => s.id === 'settings')!.icon
                      : TABS.find((x) => x.id === cover)!.icon
                }
              />
            </svg>
            <span className="tour-cover-name">{cover === 'organized' ? t('tour.organized') : t(chapterKey(cover))}</span>
          </span>
          {cover !== 'organized' && (
            <span className="tour-cover-tabs" aria-hidden="true">
              {cover === 'settings'
                ? t('tour.settings.where')
                : TABS.map((tab) => (
                    <span key={tab.id} className={tab.id === cover ? 'on' : ''}>
                      {t(`app.tab.${tab.id}`)}
                    </span>
                  ))}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
