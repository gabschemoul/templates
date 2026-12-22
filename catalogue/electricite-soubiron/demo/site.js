// Électricité Soubiron : plan d'une maison des années 60, avant et après la mise en sécurité ; volumes de la salle de bain.
(() => {
  const fig = document.querySelector('[data-plan]'); if (!fig) return;
  const svg = fig.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  // pièces : [nom, x, y, l, h, prises avant, prises après, points avant, points après]
  const P = [
    ['Séjour', 20, 20, 270, 180, [[60, 20], [290, 120]], [[60, 20], [180, 20], [20, 110], [290, 70], [290, 150], [140, 200]], ['Deux prises seulement, sans terre', 'Une multiprise en cascade derrière la télévision'], ['Six prises avec terre : une par tranche de 4 m², cinq au moins', 'Éclairage sur interrupteur à l’entrée de la pièce']],
    ['Cuisine', 290, 20, 210, 150, [[400, 20]], [[330, 20], [370, 20], [430, 20], [470, 20], [500, 90], [400, 170]], ['Une seule prise au-dessus du plan', 'Four et plaque sur la même prise multiple'], ['Six prises, dont quatre au-dessus du plan de travail', 'Circuits dédiés : plaque en 32 A, four, lave-vaisselle']],
    ['Salle de bain', 360, 170, 140, 190, [[400, 170]], [[500, 330]], ['Prise à 40 cm de la baignoire, dans le volume 2', 'Pas de liaison équipotentielle'], ['Prise déplacée hors des volumes', 'Liaison équipotentielle des canalisations', 'Circuits protégés par un différentiel 30 mA']],
    ['Entrée', 290, 170, 70, 190, [], [[290, 330]], ['Tableau à fusibles en porcelaine', 'Aucun interrupteur différentiel', 'Pas de prise de terre mesurable'], ['Tableau neuf, trois interrupteurs différentiels 30 mA', 'Parafoudre', 'Prise de terre mesurée à 38 ohms']],
    ['Chambre 1', 20, 200, 150, 160, [[20, 280]], [[20, 250], [95, 360], [170, 300]], ['Une prise, sans terre'], ['Trois prises avec terre']],
    ['Chambre 2', 170, 200, 120, 160, [[230, 360]], [[200, 360], [290, 250], [170, 230]], ['Une prise, sans terre'], ['Trois prises avec terre']],
  ];
  const gP = el('g', { class: 'pl-pieces' }), gX = el('g', { class: 'pl-prises' });
  const pieces = P.map(([nom, x, y, w, h], i) => { const g = el('g', { class: 'pc', tabindex: 0, role: 'button', 'aria-label': nom }, gP); el('rect', { x, y, width: w, height: h }, g); const t = el('text', { x: x + 12, y: y + 24 }, g); t.textContent = nom; return g; });
  const tab = el('g', { class: 'pl-tab' }); el('rect', { x: 312, y: 300, width: 26, height: 36, rx: 3 }, tab);
  const prise = (x, y, c) => { const g = el('g', { class: 'px ' + c, transform: `translate(${x} ${y})` }, gX); el('circle', { r: 8 }, g); el('circle', { cx: -3, r: 1.6, class: 'tr' }, g); el('circle', { cx: 3, r: 1.6, class: 'tr' }, g); };
  const n = fig.querySelector('[data-n]'), pn = fig.querySelector('[data-pn]'), pl = fig.querySelector('[data-pl]');
  let vue = 'avant', cur = 0;
  const fiche = () => { const p = P[cur], ap = vue === 'apres'; pn.textContent = p[0]; pl.innerHTML = (ap ? p[8] : p[7]).map((t) => `<li class="${ap ? 'ok' : 'ko'}">${t}</li>`).join(''); pieces.forEach((g, i) => g.classList.toggle('sel', i === cur)); };
  const dessine = () => { gX.textContent = ''; P.forEach((p) => (vue === 'apres' ? p[6] : p[5]).forEach(([x, y]) => prise(x, y, vue === 'apres' ? 'ok' : 'ko'))); tab.classList.toggle('neuf', vue === 'apres'); n.textContent = vue === 'apres' ? 0 : P.reduce((a, p) => a + p[7].length, 0); fig.classList.toggle('apres', vue === 'apres'); fiche(); };
  pieces.forEach((g, i) => { g.addEventListener('click', () => { cur = i; fiche(); }); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cur = i; fiche(); } }); });
  const vs = [...fig.querySelectorAll('[data-v]')];
  const choisir = (b) => { vs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); vue = b.dataset.v; dessine(); };
  vs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const m = vs[(i + 1) % 2]; m.focus(); choisir(m); e.preventDefault(); }); });
  dessine();
})();

// Volumes de la salle de bain : on déplace la prise, la norme répond.
(() => {
  const fig = document.querySelector('.vo-fig'); if (!fig) return;
  const svg = fig.querySelector('svg'), pr = svg.querySelector('.vo-prise'), cote = svg.querySelector('.vo-cote');
  const r = document.querySelector('[data-dist]'), dv = document.querySelector('[data-d]'), vv = document.querySelector('[data-vv]');
  const maj = () => {
    const d = +r.value, x = 227 + d * 1.1, ok = d >= 60;
    pr.setAttribute('transform', `translate(${x} 169)`); pr.classList.toggle('ok', ok);
    cote.setAttribute('x2', x); cote.setAttribute('y1', 200); cote.setAttribute('y2', 200);
    dv.textContent = d + ' cm';
    vv.innerHTML = ok ? '<strong>Autorisée</strong> : hors volume, sur un circuit protégé par un différentiel 30 mA.' : d === 0 ? '<strong>Interdit</strong> : au bord de la baignoire, volume 2.' : `<strong>Interdit</strong> : volume 2, encore ${60 - d} cm à gagner.`;
    vv.classList.toggle('ok', ok);
  };
  r.addEventListener('input', maj);
  let drag = false;
  const versX = (e) => { const b = svg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 520; r.value = Math.max(0, Math.min(160, Math.round((x - 227) / 1.1 / 5) * 5)); maj(); };
  svg.addEventListener('pointerdown', (e) => { drag = true; svg.setPointerCapture(e.pointerId); versX(e); });
  svg.addEventListener('pointermove', (e) => { if (drag) versX(e); });
  ['pointerup', 'pointercancel'].forEach((ev) => svg.addEventListener(ev, () => (drag = false)));
  maj();
})();
