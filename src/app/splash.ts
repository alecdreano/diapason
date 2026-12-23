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
