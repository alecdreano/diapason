/* Écran figé de l'app : la variante et le thème viennent du « # » (ex. #v3-dark) ; les clics ne naviguent pas. */
(() => {
  const root = document.documentElement;
  const apply = () => {
    const m = /^#v(\d+)-(light|dark)/.exec(location.hash);
    root.dataset.v = m ? m[1] : '0';
    root.dataset.theme = m ? m[2] : 'light';
  };
  apply();
  addEventListener('hashchange', apply);
  addEventListener('click', (e) => e.preventDefault(), true);
  addEventListener('DOMContentLoaded', () => {
    const d = document.querySelector('dialog[open]');
    if (!d) return;
    document.body.classList.add('modal-open');
    d.removeAttribute('open');
    d.showModal();
    d.addEventListener('cancel', (e) => e.preventDefault());
    d.focus();
  });
  /* Défilement synchronisé entre « actuel » et « proposition » (relayé par la galerie). */
  let quiet = 0;
  const box = () => document.querySelector('dialog[open] .modal-body') || document.scrollingElement;
  addEventListener(
    'scroll',
    () => {
      if (Date.now() < quiet || parent === window) return;
      const b = box();
      parent.postMessage({ diapasonScroll: b.scrollTop / Math.max(1, b.scrollHeight - b.clientHeight) }, '*');
    },
    true,
  );
  addEventListener('message', (e) => {
    if (typeof e.data?.diapasonScrollTo !== 'number') return;
    const b = box();
    quiet = Date.now() + 120;
    b.scrollTop = e.data.diapasonScrollTo * (b.scrollHeight - b.clientHeight);
  });
})();
