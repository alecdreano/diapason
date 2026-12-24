/* Contenu enrichi des cartes pour les propositions : une illustration, une phrase et une grande donnée par outil ou jeu.
   Ajouté au DOM de l'écran figé ; caché sur l'écran actuel (v0). */
(() => {
  const dot = (x, y, c = 'a', r = 6) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
  const line = (x1, y1, x2, y2, c = 'l') => `<line class="${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const neck = (y0 = 18, gap = 12) =>
    `<rect class="soft" x="8" y="${y0 - 6}" width="144" height="${gap * 5 + 12}" rx="6"/>` +
    range(6, (i) => line(8, y0 + i * gap, 152, y0 + i * gap, 'l thin')) +
    range(5, (i) => line(20 + i * 32, y0 - 6, 20 + i * 32, y0 + gap * 5 + 6, i ? 'l thin' : 'l fat'));
  const ART = {
    Accordeur: [
      `<path class="soft" d="M14 82a66 66 0 0 1 132 0z"/>` +
        range(11, (i) => {
          const a = Math.PI - (i * Math.PI) / 10;
          const r = i === 5 ? 50 : 56;
          return line(80 + Math.cos(a) * r, 82 - Math.sin(a) * r, 80 + Math.cos(a) * 66, 82 - Math.sin(a) * 66, i === 5 ? 'as fat' : 'l');
        }) +
        line(80, 82, 96, 28, 'as fat') + dot(80, 82, 'ink', 8),
      'La', 'Au micro ou à l’oreille',
    ],
    'Métronome': [
      `<path class="soft" d="M62 10h36l20 76H42z"/><path class="l" d="M62 10h36l20 76H42z"/>` +
        line(80, 72, 110, 16, 'as fat') + `<rect class="a" x="93" y="28" width="18" height="12" rx="3" transform="rotate(28 102 34)"/>` +
        dot(80, 72, 'ink', 6) + line(48, 72, 112, 72),
      '120', 'Garde la pulsation',
    ],
    Accords: [
      `<rect class="paper" x="44" y="16" width="72" height="72" rx="4"/>` +
        range(6, (i) => line(50 + i * 12, 20, 50 + i * 12, 86, 'l thin')) +
        range(4, (i) => line(50, 20 + i * 22, 110, 20 + i * 22, i ? 'l thin' : 'l fat')) +
        dot(98, 31) + dot(74, 53, 'ink') + dot(62, 75),
      'Do', 'Diagrammes et positions',
    ],
    Gammes: [
      range(8, (i) => `<rect class="soft" x="${10 + i * 18}" y="${74 - i * 8}" width="14" height="${14 + i * 8}" rx="3"/>`) +
        range(8, (i) => dot(17 + i * 18, 66 - i * 8, i === 0 || i === 7 ? 'a' : 'ink', 5.5)),
      'Ré', 'Sur tout le manche',
    ],
    Manche: [neck() + dot(36, 30) + dot(68, 54, 'ink') + dot(100, 42) + dot(132, 66, 'ink'), '12', 'Toutes les notes, case par case'],
    'Reconnaître': [
      `<path class="as fat" d="M36 66C56 8 104 8 124 42"/>` + dot(36, 66, 'ink', 14) + dot(124, 42, 'a', 14) + line(12, 84, 148, 84, 'l thin'),
      '3ce',
    ],
    'Retrouver la hauteur': [range(19, (i) => { const h = 10 + Math.abs(Math.sin(i * 0.9)) * 60; return `<rect class="${i > 7 && i < 12 ? 'a' : 'ink'}" x="${9 + i * 7.6}" y="${48 - h / 2}" width="4" height="${h}" rx="2"/>`; }), '♪'],
    'Le bon tempo': [range(4, (i) => dot(28 + i * 35, 48, i ? 'soft' : 'a', i ? 14 : 20)) + line(14, 82, 146, 82) + range(9, (i) => line(14 + i * 16.5, 78, 14 + i * 16.5, 86)), '96'],
    'Rejoue la mélodie': [
      range(5, (i) => line(12, 22 + i * 13, 148, 22 + i * 13, 'l thin')) +
        [[40, 61], [74, 48], [108, 35], [134, 48]].map(([x, y], i) => `<ellipse class="${i === 2 ? 'a' : 'ink'}" cx="${x}" cy="${y}" rx="9" ry="7"/>` + line(x + 8, y, x + 8, y - 32, i === 2 ? 'as' : 'l')).join(''),
      '♫',
    ],
    'Accords à jouer': [range(4, (i) => `<rect class="${i === 1 ? 'a' : 'soft'}" x="${8 + i * 37}" y="24" width="33" height="48" rx="7"/>` + range(3, (j) => dot(17 + i * 37 + j * 8, 40 + ((i + j) % 3) * 9, i === 1 ? 'paper' : 'ink', 3.5))), 'IV'],
    'Quiz du manche': [neck() + dot(84, 42, 'a', 13) + `<text class="q" x="84" y="48">?</text>`, '?'],
    Technique: [range(6, (i) => line(12, 18 + i * 12, 148, 18 + i * 12, 'l thin')) + `<path class="as fat" d="M46 16v64m-9-10 9 10 9-10M100 80V16m-9 10 9-10 9 10"/>`, '↓↑'],
  };
  addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.hl-tile').forEach((tile) => {
      const name = tile.querySelector('b')?.textContent.trim();
      const entry = ART[name];
      if (!entry) return;
      const [svg, big, more] = entry;
      const el = (cls, html) => {
        const s = document.createElement('span');
        s.className = cls;
        s.innerHTML = html;
        s.setAttribute('aria-hidden', cls === 'more' ? 'false' : 'true');
        return s;
      };
      tile.prepend(el('art', `<svg viewBox="0 0 160 96">${svg}</svg>`), el('big', big));
      if (more) tile.append(el('more', more));
    });
  });
})();
