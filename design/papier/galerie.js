(() => {
  const V = [
    ['Actuel', '', '', ''],
    ['Vitrines', 'Chaque carte expose son objet dans un cadre : accordeur, métronome, diagramme, manche. Un halo en tête de page.', 'La plus proche d’aujourd’hui', 'moyen'],
    ['Nuancier', 'Une couleur douce par outil, sans bordure ni ombre, les dessins à l’encre.', 'Gaie et claire', 'moyen'],
    ['Mosaïque', 'Des cartes de tailles et de couleurs différentes, l’accordeur en vedette.', 'La hiérarchie la plus nette', 'moyen à gros'],
    ['Encre', 'Des cartes à l’encre noire, dessins crème et vermillon, sur le fond papier.', 'Très contrastée', 'moyen'],
    ['Bandeau vermillon', 'Le haut de page passe en vermillon, les cartes chevauchent la limite.', 'Le fond blanc disparaît en haut', 'moyen'],
    ['Sans cartes', 'Un sommaire de magazine : grands noms, filets à l’encre, dessins en marge.', 'Les cases disparaissent', 'moyen'],
    ['Six cordes', 'Les cordes traversent la page, les cartes cerclées d’encre sont posées dessus.', 'Un fond qui parle guitare', 'moyen'],
    ['Grandes formes', 'De larges cercles de couleur en fond, des cartes rondes, un dessin dans un disque.', 'Ronde et douce', 'moyen'],
    ['Billets', 'Des cartes horizontales avec un talon de couleur et une flèche.', 'Compacte et colorée', 'moyen'],
    ['Grandes notes', 'La typographie fait l’illustration : La, 120, Do, en très grand sur des aplats.', 'La plus typographique', 'moyen'],
  ];
  const FAV = [3, 1, 2];
  const ECRANS = [['accueil', 'Accueil'], ['accords', 'Accords'], ['lecon', 'Leçon'], ['manche', 'Manche']];
  const THEMES = [['light', 'Clair'], ['dark', 'Sombre']];
  const FORMATS = [['m', 'Mobile'], ['d', 'Ordinateur']];
  const $ = (id) => document.getElementById(id);
  const state = { v: 1, ecran: 'accueil', theme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', format: innerWidth >= 900 ? 'd' : 'm' };
  const m = /^#p(\d+)$/.exec(location.hash);
  if (m && V[+m[1]] && +m[1] > 0) state.v = +m[1];
  const url = (v, format = state.format) => `ecrans/${state.ecran}-${format}.html#v${v}-${state.theme}`;
  const size = (format) => (format === 'm' ? [390, 844] : [1280, 800]);

  const fit = (frame) => {
    const f = frame.querySelector('iframe');
    const [w, h] = size(frame.dataset.format);
    const k = frame.clientWidth / w;
    f.style.width = w + 'px';
    f.style.height = h + 'px';
    f.style.transform = `scale(${k})`;
    frame.style.height = h * k + 'px';
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
  const show = (iframe, v, format = state.format) => {
    const frame = iframe.parentElement;
    frame.dataset.format = format;
    const next = url(v, format);
    if (iframe.getAttribute('src') !== next) iframe.setAttribute('src', next);
    ro.observe(frame);
    fit(frame);
  };

  const buttons = (host, items, key) => {
    items.forEach(([value, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.value = value;
      b.onclick = () => {
        state[key] = value;
        render();
      };
      host.append(b);
    });
  };
  buttons($('choix'), V.slice(1).map((v, i) => [i + 1, `${i + 1} · ${v[0]}${FAV.includes(i + 1) ? ' ★' : ''}`]), 'v');
  buttons($('ecran'), ECRANS, 'ecran');
  buttons($('theme'), THEMES, 'theme');
  buttons($('format'), FORMATS, 'format');

  const lazy = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        e.target.dataset.seen = e.isIntersecting ? '1' : '';
        if (e.isIntersecting) show(e.target.querySelector('iframe'), +e.target.dataset.v, 'm');
      }),
    { rootMargin: '300px' },
  );
  V.slice(1).forEach((v, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><div class="g-frame" data-v="${i + 1}" data-format="m"><iframe tabindex="-1" title="${v[0]}"></iframe></div><span>${i + 1} · ${v[0]}</span></button>`;
    li.firstChild.onclick = () => {
      state.v = i + 1;
      render();
      $('nom').scrollIntoView({ block: 'center' });
    };
    $('vignettes').append(li);
    lazy.observe(li.querySelector('.g-frame'));
    ro.observe(li.querySelector('.g-frame'));
  });

  function render() {
    const [nom, idee, trait, effort] = V[state.v];
    document.documentElement.dataset.theme = state.theme;
    $('nom').textContent = `${state.v} · ${nom}`;
    $('idee').textContent = idee;
    $('meta').textContent = `${trait}. Effort d’application : ${effort}.`;
    $('apres-titre').textContent = `${state.v} · ${nom}`;
    $('compare').classList.toggle('bureau', state.format === 'd');
    show($('avant'), 0);
    show($('apres'), state.v);
    for (const [id, key] of [['choix', 'v'], ['ecran', 'ecran'], ['theme', 'theme'], ['format', 'format']])
      for (const b of $(id).children) b.setAttribute('aria-pressed', String(b.dataset.value === String(state[key])));
    $('vignettes').querySelectorAll('.g-frame').forEach((f, i) => {
      f.closest('button').setAttribute('aria-pressed', String(i + 1 === state.v));
      if (f.dataset.seen) show(f.querySelector('iframe'), i + 1, 'm');
    });
    const chip = $('choix').children[state.v - 1];
    $('choix').scrollTo({ left: chip.offsetLeft - $('choix').clientWidth / 2 + chip.clientWidth / 2 });
  }

  const step = (d) => {
    state.v = ((state.v - 1 + d + (V.length - 1)) % (V.length - 1)) + 1;
    render();
  };
  $('prec').onclick = () => step(-1);
  $('suiv').onclick = () => step(1);
  $('grand').onclick = () => {
    $('plein-cadre').src = url(state.v, innerWidth >= 900 ? 'd' : 'm');
    $('plein').showModal();
  };
  $('fermer').onclick = () => $('plein').close();
  document.querySelectorAll('[data-go]').forEach(
    (b) =>
      (b.onclick = () => {
        state.v = +b.dataset.go;
        render();
        $('nom').scrollIntoView({ block: 'center' });
      }),
  );
  addEventListener('message', (e) => {
    const p = e.data?.diapasonScroll;
    if (typeof p !== 'number') return;
    const a = $('avant').contentWindow;
    const b = $('apres').contentWindow;
    if (e.source === a) b.postMessage({ diapasonScrollTo: p }, '*');
    else if (e.source === b) a.postMessage({ diapasonScrollTo: p }, '*');
  });
  render();
})();
