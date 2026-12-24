// Écran d'ouverture (voir #splash dans index.html) : ce qui doit attendre sa fin (fenêtre d'accueil de la première visite) passe par ici.
export const splashActive = () => typeof document !== 'undefined' && document.documentElement.classList.contains('splash-on');

/** Appelle `done` dès que l'écran d'ouverture a disparu (tout de suite s'il n'y en a pas) ; renvoie la fonction d'annulation. */
export function whenSplashDone(done: () => void): () => void {
  if (!splashActive()) {
    done();
    return () => {};
  }
  window.addEventListener('diapason:splash-end', done, { once: true });
  return () => window.removeEventListener('diapason:splash-end', done);
}

/** Clé de sessionStorage lue (et effacée) par le script en tête d'index.html : « cette page est un rechargement, pas un lancement ». */
export const SPLASH_SKIP_KEY = 'diapason.splash.skip';

/** Recharge la page sans rejouer l'écran d'ouverture. */
export function reloadWithoutSplash(): void {
  try {
    sessionStorage.setItem(SPLASH_SKIP_KEY, '1');
  } catch {
    /* stockage refusé : tant pis, l'animation rejouera */
  }
  window.location.reload();
}
