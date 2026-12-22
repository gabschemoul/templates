// Taille de pierre Aubrun : relevé de façade interactif (pierres à changer, à ragréer, saines), puis l'épure d'une corniche.
(() => {
  const fig = document.querySelector('[data-releve]'); if (!fig) return;
  const svg = fig.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const fn = fig.querySelector('[data-fn]'), ft = fig.querySelector('[data-ft]');
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const defs = el('defs', {}); const pat = el('pattern', { id: 'hach', width: 9, height: 9, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs); el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: '#a2402a', 'stroke-width': 3 }, pat);
  const pierres = [];
  const pierre = (x0, y0, x1, y1, extra = '') => { const g = el('g', { class: 'p' }); el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, class: 'pz' + extra }, g); pierres.push({ g, x0, y0, x1, y1 }); return g; };
  // corniche en quatre pierres
  [[10, 135], [135, 260], [260, 385], [385, 510]].forEach(([a, b]) => pierre(a, 24, b, 64, ' corn'));
  el('line', { x1: 10, y1: 36, x2: 510, y2: 36, stroke: '#cdbf9f', 'stroke-width': 2 }); el('line', { x1: 14, y1: 52, x2: 506, y2: 52, stroke: '#cdbf9f', 'stroke-width': 2 });
  const H = 46.75, Y = (i) => 66 + i * H;
  const assise = (i, a, b, y0 = Y(i), y1 = Y(i + 1)) => { let x = a; const dec = i % 2 ? 34 : 0; let first = true; while (x < b - 4) { let l = 54 + rnd() * 44; if (first && dec) l = dec + 20; first = false; if (b - (x + l) < 40) l = b - x; pierre(x, y0, Math.min(b, x + l), y1, rnd() < .16 ? ' sale' : ''); x += l; } };
  for (let i = 0; i < 8; i++) {
    if (i === 2) { assise(i, 20, 176); pierre(176, Y(2), 344, Y(3)); assise(i, 344, 500); }
    else if (i >= 3 && i <= 5) { assise(i, 20, 176); pierre(176, Y(i), 200, Y(i + 1)); pierre(320, Y(i), 344, Y(i + 1)); assise(i, 344, 500); }
    else if (i === 6) { assise(i, 20, 168); pierre(168, Y(6), 352, Y(6) + 19); pierre(176, Y(6) + 19, 262, Y(7)); pierre(262, Y(6) + 19, 344, Y(7)); assise(i, 352, 500); pierre(168, Y(6) + 19, 176, Y(7)); pierre(344, Y(6) + 19, 352, Y(7)); }
    else assise(i, 20, 500);
  }
  // fenêtre
  el('rect', { x: 200, y: Y(3), width: 120, height: Y(6) - Y(3), class: 'fen' });
  [[206, Y(3) + 6], [264, Y(3) + 6]].forEach(([x, y]) => el('rect', { x, y, width: 50, height: Y(6) - Y(3) - 12, class: 'fen-v' }));
  el('line', { x1: 260, y1: Y(3), x2: 260, y2: Y(6), class: 'fen-b' }); el('line', { x1: 200, y1: Y(4) + 6, x2: 320, y2: Y(4) + 6, class: 'fen-b' });
  // marques du relevé : [numéro, type, x, y, titre, texte]
  const MK = [
    [3, 'x', 70, 40, 'Pierre 3 · corniche', 'Épaufrée, le profil est perdu sur 80 cm. Retaillée d’après la partie restée saine à droite.'],
    [7, 'x', 220, Y(6) + 30, 'Pierre 7 · sous l’appui', 'Délitée sur six centimètres : l’appui plat lui renvoyait toute l’eau de la fenêtre. À changer en tiroir.'],
    [12, 'x', 300, Y(6) + 8, 'Pierre 12 · appui', 'Sans pente et fendu en deux. Retaillé avec une pente de 5 % et un larmier dessous.'],
    [15, 'x', 60, Y(7) + 20, 'Pierre 15 · pied de mur', 'Elle s’effrite en plaques derrière un ancien enduit ciment. L’enduit est retiré, la pierre changée.'],
    [9, 'r', 188, Y(4) + 20, 'Pierre 9 · piédroit', 'Arête cassée sur deux centimètres. Un ragréage au mortier de chaux teinté suffit.'],
    [21, 'r', 452, Y(1) + 20, 'Pierre 21', 'Petite épaufrure sur l’arête. Ragréée, on garde la pierre.'],
  ];
  const marques = MK.map(([n, t, x, y, titre, txt]) => {
    const p = pierres.find((q) => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1); if (!p) return null;
    const g = p.g; g.classList.add('mk', t); if (t === 'x') g.classList.add('x-on');
    g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `${titre} : ${txt}`);
    g.querySelector('.pz').classList.remove('sale');
    const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2, w = p.x1 - p.x0, h = p.y1 - p.y0;
    if (t === 'x') el('rect', { x: p.x0 + 2, y: p.y0 + 2, width: w - 4, height: h - 4, class: 'hx', fill: 'url(#hach)' }, g);
    const bx = w > 30 ? cx : p.x0 > 100 ? p.x0 - 14 : p.x1 + 14, badge = el('g', { class: 'bd' }, g); el('circle', { cx: bx, cy, r: 12 }, badge);
    const tx = el('text', { x: bx, y: cy + 5, 'text-anchor': 'middle' }, badge); tx.textContent = n;
    svg.appendChild(g);
    return { g, titre, txt };
  }).filter(Boolean);
  const choisir = (m) => { marques.forEach((x) => x.g.classList.toggle('sel', x === m)); fn.textContent = m.titre; ft.textContent = m.txt; };
  marques.forEach((m) => { m.g.addEventListener('click', (e) => { e.stopPropagation(); if (!svg.classList.contains('apres')) choisir(m); }); m.g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!svg.classList.contains('apres')) choisir(m); } }); });
  svg.addEventListener('click', (e) => { if (svg.classList.contains('apres')) return; const p = e.target.closest('.p'); if (!p || p.classList.contains('mk')) return; marques.forEach((x) => x.g.classList.remove('sel')); fn.textContent = 'Pierre saine'; ft.textContent = 'Bien jointoyée, sans fissure ni plaque qui sonne creux. On n’y touche pas.'; });
  choisir(marques.find((m) => m.titre.startsWith('Pierre 7')) || marques[0]);
  const vues = [...fig.querySelectorAll('[data-vue]')];
  const vue = (b) => {
    vues.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    const ap = b.dataset.vue === 'apres'; svg.classList.toggle('apres', ap);
    marques.forEach((m) => m.g.setAttribute('tabindex', ap ? '-1' : '0'));
    if (ap) { marques.forEach((m) => m.g.classList.remove('sel')); fn.textContent = 'Après travaux'; ft.textContent = 'Quatre pierres changées, deux ragréées, toutes les autres laissées en place. Les joints sont refaits à la chaux.'; }
    else choisir(marques.find((m) => m.titre.startsWith('Pierre 7')) || marques[0]);
  };
  vues.forEach((b, i) => { b.addEventListener('click', () => vue(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = vues[(i + 1) % 2]; n.focus(); vue(n); e.preventDefault(); }); });
})();

// L'épure : le profil se trace, la pierre se taille, les goujons se posent.
(() => {
  const fig = document.querySelector('.ep-fig'); if (!fig) return;
  const g = fig.querySelector('.ep-grille');
  for (let x = 20; x < 440; x += 20) g.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="0" x2="${x}" y2="360"/>`);
  for (let y = 20; y < 360; y += 20) g.insertAdjacentHTML('beforeend', `<line x1="0" y1="${y}" x2="440" y2="${y}"/>`);
  const items = [...document.querySelectorAll('[data-ep]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, t = null;
  const montre = (i) => { k = i; fig.dataset.k = i; items.forEach((li, j) => li.classList.toggle('on', j === i)); };
  const suite = () => { montre(k); if (k < 3) t = setTimeout(() => { k++; suite(); }, 1700); };
  items.forEach((li, i) => li.addEventListener('click', () => { clearTimeout(t); montre(i); }));
  if (reduce) montre(3);
  else { montre(0); fig.dataset.k = ''; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); suite(); } }, { threshold: .35 }).observe(fig); }
})();
