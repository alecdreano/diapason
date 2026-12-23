/* Diapason — logique pure du service worker (sans effet de bord), partagée avec les tests.
   Chargée par sw.js via importScripts ; exportée aussi en CommonJS pour Vitest. */
(function (root) {
  var VERSION = 'v4'; // v4 : nouvelle identité de partage (titre, description, image) + mise à jour immédiate pour tout le monde
  var SHELL_CACHE = 'diapason-shell-' + VERSION;
  var ASSET_CACHE = 'diapason-assets-' + VERSION;
  // Les sons ne changent pas avec l'application : leur cache survit aux mises à jour.
  var SOUND_CACHE = 'diapason-sounds-v1';
  var KEEP = [SHELL_CACHE, ASSET_CACHE, SOUND_CACHE];
  var OFFLINE_URL = 'offline.html';
  var CORE = ['./', OFFLINE_URL, 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

  /** Type de traitement d'une requête : 'navigate' | 'sound' | 'asset' | 'ignore'. */
  function routeFor(req, scopeOrigin) {
    if (req.method !== 'GET') return 'ignore';
    var url = new URL(req.url);
    if (url.origin !== scopeOrigin) return 'ignore';
    if (req.mode === 'navigate') return 'navigate';
    // Les requêtes partielles (Range) ne se mettent pas en cache telles quelles.
    if (req.headers && typeof req.headers.get === 'function' && req.headers.get('range')) return 'ignore';
    if (/\/sounds\/[^/]+\/[\w-]+\.mp3$/.test(url.pathname)) return 'sound';
    return 'asset';
  }

  /** Les caches à supprimer : tous ceux de Diapason qui ne sont plus à jour (les autres origines ne nous concernent pas). */
  function staleCaches(names) {
    return names.filter(function (n) {
      return KEEP.indexOf(n) < 0;
    });
  }

  /** Ressources versionnées (assets/…) citées par la page d'accueil, à pré-charger pour un premier démarrage hors-ligne. */
  function extractAssetUrls(html) {
    var out = [];
    var re = /(?:src|href)="([^"]*assets\/[^"]+)"/g;
    var m;
    while ((m = re.exec(html))) if (out.indexOf(m[1]) < 0) out.push(m[1]);
    return out;
  }

  /** Modules chargés à la demande (import("./Nom-hash.js")) cités par un script : à pré-charger aussi pour le hors-ligne. */
  function extractChunkUrls(js) {
    var out = [];
    var re = /"\.\/([A-Za-z0-9_.-]+\.(?:js|css))"/g;
    var m;
    while ((m = re.exec(js))) if (out.indexOf(m[1]) < 0) out.push(m[1]);
    return out;
  }

  /** Une réponse vaut d'être gardée : complète (200) et de même origine, pas une erreur ni une réponse partielle. */
  function cacheable(res) {
    return !!res && res.status === 200 && (res.type === 'basic' || res.type === 'default');
  }

  var api = {
    VERSION: VERSION,
    SHELL_CACHE: SHELL_CACHE,
    ASSET_CACHE: ASSET_CACHE,
    SOUND_CACHE: SOUND_CACHE,
    OFFLINE_URL: OFFLINE_URL,
    CORE: CORE,
    routeFor: routeFor,
    staleCaches: staleCaches,
    extractAssetUrls: extractAssetUrls,
    extractChunkUrls: extractChunkUrls,
    cacheable: cacheable,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DiapasonSW = api;
})(typeof self !== 'undefined' ? self : globalThis);
