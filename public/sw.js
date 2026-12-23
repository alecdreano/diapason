/* Diapason — service worker : fonctionnement hors-ligne après une première visite.
   - Coque (page, icônes, manifeste, ressources versionnées) pré-cachée à l'installation.
   - Pages : réseau d'abord, cache puis page « hors-ligne » en secours.
   - Sons de guitare : cache d'abord, remplis à la demande (l'application les précharge déjà).
   - Autres ressources : « stale-while-revalidate » (cache tout de suite, mise à jour en arrière-plan).
   - Nouvelle version : elle attend (waiting) jusqu'à ce que la page envoie SKIP_WAITING (bouton « Recharger »). */
importScripts('sw-lib.js');
const L = self.DiapasonSW;

self.addEventListener('install', (event) => {
  // Version v4 uniquement : on s'active tout de suite (sans attendre le bouton « Recharger ») pour que tout le monde passe à la
  // nouvelle version ; la page ouverte se recharge une fois (controllerchange). Retirer cette ligne aux versions suivantes
  // pour revenir à la mise à jour « sur demande » (toast) quand rien d'important ne change.
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const cache = await caches.open(L.SHELL_CACHE);
      await cache.addAll(L.CORE);
      // Ressources versionnées de la page : au mieux (un échec ne bloque pas l'installation).
      try {
        const res = await fetch('./', { cache: 'reload' });
        const urls = L.extractAssetUrls(await res.clone().text()).map((u) => new URL(u, self.registration.scope).href);
        const assets = await caches.open(L.ASSET_CACHE);
        await Promise.all(urls.map((u) => assets.add(u).catch(() => undefined)));
        // Modules chargés à la demande (Les bases, Technique…) : cités dans les scripts de la page.
        for (const u of urls.filter((x) => x.endsWith('.js'))) {
          try {
            const js = await (await fetch(u)).text();
            const base = new URL('./', u).href;
            await Promise.all(L.extractChunkUrls(js).map((c) => assets.add(new URL(c, base).href).catch(() => undefined)));
          } catch {
            /* au mieux */
          }
        }
      } catch {
        /* hors-ligne pendant l'installation : la coque de base suffit */
      }
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(L.staleCaches(names).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

async function navigate(req) {
  try {
    const res = await fetch(req);
    if (L.cacheable(res)) (await caches.open(L.SHELL_CACHE)).put('./', res.clone());
    return res;
  } catch {
    return (await caches.match('./')) || (await caches.match(L.OFFLINE_URL)) || Response.error();
  }
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (L.cacheable(res)) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, event) {
  const cache = await caches.open(L.ASSET_CACHE);
  const hit = await cache.match(req);
  const update = fetch(req)
    .then((res) => {
      if (L.cacheable(res)) cache.put(req, res.clone());
      return res;
    })
    .catch(() => undefined);
  if (hit) {
    event.waitUntil(update);
    return hit;
  }
  return (await update) || Response.error();
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const kind = L.routeFor(req, self.location.origin);
  if (kind === 'ignore') return;
  if (kind === 'navigate') event.respondWith(navigate(req));
  else if (kind === 'sound') event.respondWith(cacheFirst(req, L.SOUND_CACHE));
  else event.respondWith(staleWhileRevalidate(req, event));
});
