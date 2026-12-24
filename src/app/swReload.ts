import { reloadWithoutSplash, whenSplashDone } from './splash';

type Container = Pick<ServiceWorkerContainer, 'controller' | 'addEventListener' | 'removeEventListener'>;

/**
 * Recharge la page (une seule fois) quand une **nouvelle version** du service worker prend la main.
 * La toute première installation la prend aussi (`clients.claim`) alors qu'il n'y a rien à mettre à jour : on ne recharge pas.
 * Si l'écran d'ouverture joue encore, on attend sa fin, et la page rechargée ne le rejoue pas. Renvoie la fonction de nettoyage.
 */
export function reloadOnUpdate(sw: Container, reload: () => void = reloadWithoutSplash): () => void {
  let controlled = !!sw.controller;
  let cancel: (() => void) | null = null;
  const onChange = () => {
    if (!controlled) {
      controlled = true; // première prise en main ; la suivante sera une vraie mise à jour
      return;
    }
    cancel ??= whenSplashDone(reload);
  };
  sw.addEventListener('controllerchange', onChange);
  return () => {
    cancel?.();
    sw.removeEventListener('controllerchange', onChange);
  };
}
