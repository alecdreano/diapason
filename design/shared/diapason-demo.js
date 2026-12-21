/* Diapason — moteur de maquette (Phase 2).
 * Mêmes règles que le futur cœur théorique : une seule logique pour les notes,
 * l'orthographe des altérations, le manche et les accords. Les trois directions
 * artistiques ne font que changer l'habillage (CSS) de ces rendus SVG. */
(() => {
  'use strict';

  // Accordage standard, cordes 6 → 1 (Mi2 La2 Ré3 Sol3 Si3 Mi4), en numéros MIDI.
  const TUNING = [40, 45, 50, 55, 59, 64];
  const LETTER_PC = [0, 2, 4, 5, 7, 9, 11]; // C D E F G A B
  const EN = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  const FR = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  const MAJOR = [0, 2, 4, 5, 7, 9, 11];
  const mod = (n, m) => ((n % m) + m) % m;

  // Fondamentales proposées, avec l'orthographe usuelle (l = lettre, a = altération).
  const ROOTS = [
    { l: 0, a: 0 }, { l: 1, a: -1 }, { l: 1, a: 0 }, { l: 2, a: -1 }, { l: 2, a: 0 }, { l: 3, a: 0 },
    { l: 3, a: 1 }, { l: 4, a: 0 }, { l: 5, a: -1 }, { l: 5, a: 0 }, { l: 6, a: -1 }, { l: 6, a: 0 },
  ];

  // Une gamme = liste de [numéro de degré, demi-tons depuis la fondamentale].
  const SCALES = [
    { id: 'pent-min', name: 'Pentatonique mineure', degrees: [[1, 0], [3, 3], [4, 5], [5, 7], [7, 10]] },
    { id: 'pent-maj', name: 'Pentatonique majeure', degrees: [[1, 0], [2, 2], [3, 4], [5, 7], [6, 9]] },
    { id: 'major', name: 'Majeure', degrees: [[1, 0], [2, 2], [3, 4], [4, 5], [5, 7], [6, 9], [7, 11]] },
    { id: 'minor', name: 'Mineure naturelle', degrees: [[1, 0], [2, 2], [3, 3], [4, 5], [5, 7], [6, 8], [7, 10]] },
    { id: 'blues', name: 'Blues', degrees: [[1, 0], [3, 3], [4, 5], [5, 6], [5, 7], [7, 10]] },
  ];

  const rootPc = (r) => mod(LETTER_PC[r.l] + r.a, 12);

  // Orthographe diatonique : une lettre par degré, l'altération complète l'écart.
  function spell(root, [deg, semis]) {
    const l = (root.l + deg - 1) % 7;
    const pc = mod(rootPc(root) + semis, 12);
    const a = mod(pc - LETTER_PC[l] + 6, 12) - 6;
    const d = semis - MAJOR[deg - 1];
    return { l, a, pc, deg: (d < 0 ? '♭' : d > 0 ? '♯' : '') + deg };
  }
  const accidental = (a) => ({ '0': '', '1': '♯', '-1': '♭', '2': '𝄪', '-2': '𝄫' })[a] ?? '';
  const noteName = (n, notation) => (notation === 'fr' ? FR : EN)[n.l] + accidental(n.a);
  const scaleNotes = (root, scale) => scale.degrees.map((d) => spell(root, d));

  // Accords : doigtés curés à la main (cordes 6 → 1, null = étouffée, 0 = à vide),
  // vérifiés contre la théorie calculée par checkChord().
  const CHORD_TYPES = {
    maj: { label: 'majeur', degrees: [[1, 0], [3, 4], [5, 7]], suffix: { fr: '', en: '' } },
    min: { label: 'mineur', degrees: [[1, 0], [3, 3], [5, 7]], suffix: { fr: 'm', en: 'm' } },
  };
  const CHORDS = [
    { root: { l: 0, a: 0 }, type: 'maj', frets: [null, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
    { root: { l: 5, a: 0 }, type: 'min', frets: [null, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
    { root: { l: 4, a: 0 }, type: 'maj', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
    { root: { l: 3, a: 0 }, type: 'maj', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
  ];
  const chordTones = (c) => CHORD_TYPES[c.type].degrees.map((d) => spell(c.root, d));
  const chordName = (c, notation) => noteName(spell(c.root, [1, 0]), notation) + CHORD_TYPES[c.type].suffix[notation];

  // Vérifie que le doigté produit exactement les notes de l'accord (ni plus, ni moins).
  function checkChord(c) {
    const expected = new Set(chordTones(c).map((t) => t.pc));
    const played = new Set();
    c.frets.forEach((f, i) => { if (f !== null) played.add(mod(TUNING[i] + f, 12)); });
    return [...played].every((p) => expected.has(p)) && [...expected].every((p) => played.has(p));
  }

  // ---------- Rendu SVG : manche ----------
  const SVG_W = 1040, NUT = 72, LEN = 950, TOP = 40, GAP = 30, FRETS = 12;
  const fretX = (n) => NUT + (LEN * (1 - Math.pow(2, -n / 12))) / 0.5; // frette 12 = milieu de la corde
  const fretMid = (n) => (n === 0 ? 34 : (fretX(n - 1) + fretX(n)) / 2);

  function renderFretboard(map, { notation, degrees }) {
    const H = 236;
    let s = `<svg viewBox="0 0 ${SVG_W} ${H}" role="img" aria-label="Manche de guitare, frettes 0 à ${FRETS}">`;
    s += `<rect class="fb-board" x="${NUT}" y="${TOP - 14}" width="${LEN}" height="${GAP * 5 + 28}" rx="3"/>`;
    [3, 5, 7, 9].forEach((f) => { s += `<circle class="fb-inlay" cx="${fretMid(f)}" cy="${TOP + GAP * 2.5}" r="5"/>`; });
    [1.5, 3.5].forEach((k) => { s += `<circle class="fb-inlay" cx="${fretMid(12)}" cy="${TOP + GAP * k}" r="5"/>`; });
    for (let f = 1; f <= FRETS; f++) s += `<line class="fb-fret" x1="${fretX(f)}" x2="${fretX(f)}" y1="${TOP - 14}" y2="${TOP + GAP * 5 + 14}"/>`;
    s += `<rect class="fb-nut" x="${NUT - 5}" y="${TOP - 14}" width="5" height="${GAP * 5 + 28}"/>`;
    for (let r = 0; r < 6; r++) s += `<line class="fb-string" x1="${NUT}" x2="${NUT + LEN}" y1="${TOP + r * GAP}" y2="${TOP + r * GAP}" stroke-width="${(0.9 + r * 0.45).toFixed(2)}"/>`;
    [3, 5, 7, 9, 12].forEach((f) => { s += `<text class="fb-fretnum" x="${fretMid(f)}" y="${H - 8}">${f}</text>`; });
    for (let r = 0; r < 6; r++) {
      const stringIdx = 5 - r; // rangée du haut = corde 1 (Mi aigu), comme sur une tablature
      for (let f = 0; f <= FRETS; f++) {
        const t = map.get(mod(TUNING[stringIdx] + f, 12));
        if (!t) continue;
        const label = degrees ? t.deg : noteName(t, notation);
        const root = t.deg === '1' ? ' root' : '';
        s += `<g class="fb-note${root}${f === 0 ? ' open' : ''}"><circle class="fb-dot${root}" cx="${fretMid(f)}" cy="${TOP + r * GAP}" r="13"/>` +
          `<text class="fb-label${root}" x="${fretMid(f)}" y="${TOP + r * GAP}" dy=".35em" font-size="${notation === 'fr' || degrees ? 10 : 11}">${label}</text></g>`;
      }
    }
    return s + '</svg>';
  }

  // ---------- Rendu SVG : diagramme d'accord ----------
  function renderChord(c) {
    const xs = [0, 1, 2, 3, 4, 5].map((i) => 26 + i * 16);
    const played = c.frets.filter((f) => f);
    const base = Math.max(...played, 0) <= 4 ? 1 : Math.min(...played);
    const y0 = 42, rowH = 22;
    const rootP = rootPc(c.root);
    let s = `<svg viewBox="0 0 132 160" role="img" aria-label="Diagramme de ${chordName(c, 'en')}">`;
    for (let r = 0; r <= 4; r++) s += `<line class="cd-fret" x1="${xs[0]}" x2="${xs[5]}" y1="${y0 + r * rowH}" y2="${y0 + r * rowH}"/>`;
    if (base === 1) s += `<line class="cd-nut" x1="${xs[0] - 1}" x2="${xs[5] + 1}" y1="${y0}" y2="${y0}"/>`;
    else s += `<text class="cd-basefret" x="${xs[5] + 12}" y="${y0 + rowH / 2}" dy=".35em">${base}fr</text>`;
    xs.forEach((x) => { s += `<line class="cd-string" x1="${x}" x2="${x}" y1="${y0}" y2="${y0 + 4 * rowH}"/>`; });
    if (c.barre) {
      const y = y0 + (c.barre.fret - base) * rowH + rowH / 2;
      s += `<rect class="cd-barre" x="${xs[c.barre.from] - 8}" y="${y - 7}" width="${xs[c.barre.to] - xs[c.barre.from] + 16}" height="14" rx="7"/>`;
    }
    c.frets.forEach((f, i) => {
      const x = xs[i];
      if (f === null) {
        s += `<path class="cd-mute" d="M${x - 4.5} 24.5 L${x + 4.5} 33.5 M${x + 4.5} 24.5 L${x - 4.5} 33.5"/>`;
      } else if (f === 0) {
        s += `<circle class="cd-open${mod(TUNING[i], 12) === rootP ? ' root' : ''}" cx="${x}" cy="29" r="4.5"/>`;
      } else {
        const y = y0 + (f - base) * rowH + rowH / 2;
        const isRoot = mod(TUNING[i] + f, 12) === rootP;
        s += `<circle class="cd-dot${isRoot ? ' root' : ''}" cx="${x}" cy="${y}" r="8"/>`;
        if (c.fingers[i]) s += `<text class="cd-finger" x="${x}" y="${y}" dy=".35em">${c.fingers[i]}</text>`;
      }
    });
    return s + '</svg>';
  }

  const api = { TUNING, ROOTS, SCALES, CHORDS, CHORD_TYPES, spell, scaleNotes, noteName, chordTones, chordName, checkChord, rootPc };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  window.Diapason = api;

  // ---------- Montage de la démo (même balisage dans les trois directions) ----------
  const state = { root: 9, scale: 'pent-min', notation: 'fr', degrees: false };
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  function render() {
    const root = ROOTS[state.root];
    const scale = SCALES.find((x) => x.id === state.scale);
    const notes = scaleNotes(root, scale);
    const map = new Map();
    notes.forEach((n) => { if (!map.has(n.pc)) map.set(n.pc, n); });
    const nm = (n) => noteName(n, state.notation);

    $('#roots').innerHTML = ROOTS.map((r, i) => `<button class="chip${i === state.root ? ' is-active' : ''}" data-root="${i}">${nm({ ...r })}</button>`).join('');
    $('#scales').innerHTML = SCALES.map((x) => `<button class="chip${x.id === state.scale ? ' is-active' : ''}" data-scale="${x.id}">${x.name}</button>`).join('');
    $$('[data-n]').forEach((b) => b.classList.toggle('is-active', b.dataset.n === state.notation));
    $$('[data-m]').forEach((b) => b.classList.toggle('is-active', (b.dataset.m === 'degrees') === state.degrees));
    $('#fretboard').innerHTML = renderFretboard(map, state);
    $('#scale-title').textContent = `${scale.name} de ${nm(spell(root, [1, 0]))}`;
    $('#scale-notes').innerHTML = notes.map((n) => `<span class="note-chip${n.deg === '1' ? ' root' : ''}"><b>${nm(n)}</b><i>${n.deg}</i></span>`).join('');
    $('#chords').innerHTML = CHORDS.map((c) => {
      const t = chordTones(c).map(nm).join(' · ');
      return `<figure class="chord-card"><figcaption class="chord-name"><b>${chordName(c, state.notation)}</b><span>${CHORD_TYPES[c.type].label}</span></figcaption>${renderChord(c)}<div class="chord-notes">${t}</div></figure>`;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    CHORDS.forEach((c) => console.assert(checkChord(c), 'Doigté incohérent avec la théorie :', chordName(c, 'en')));
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.root) state.root = +b.dataset.root;
      else if (b.dataset.scale) state.scale = b.dataset.scale;
      else if (b.dataset.n) state.notation = b.dataset.n;
      else if (b.dataset.m) state.degrees = b.dataset.m === 'degrees';
      else return;
      render();
    });
    render();
  });
})();
