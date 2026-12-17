// Électricité Morot : relier chaque disjoncteur (colonne de gauche) à sa pièce sans que deux câbles passent par la même case.
(() => {
  const J = document.querySelector('[data-jeu]'); if (!J) return;
  const G = J.querySelector('[data-grille]');
  const C = ['#2f6b37', '#c48f0f', '#a5452a', '#1f1f1f', '#3d6fa8'];
  // niveaux construits à partir d'une solution connue (une autre solution sans croisement est acceptée)
  const N = [
    { nom: 'Niveau 1 · le studio', r: 5, c: 5, k: [['Lumière', [0, 0], [0, 4]], ['Prises', [1, 0], [3, 4]], ['Plaque', [2, 0], [4, 4]]] },
    { nom: 'Niveau 2 · l’appartement', r: 6, c: 6, k: [['Lumière', [0, 0], [2, 5]], ['Four', [1, 0], [1, 3]], ['Prises', [2, 0], [3, 4]], ['Lave-linge', [5, 0], [3, 5]]] },
    { nom: 'Niveau 3 · la maison', r: 6, c: 6, k: [['Lumière', [0, 0], [0, 5]], ['Chauffe-eau', [1, 0], [2, 5]], ['Plaque', [3, 0], [3, 4]], ['Prises', [4, 0], [3, 5]]] },
  ];
  let L = 0, P = [], cur = -1, cells = [];
  const niv = J.querySelector('[data-niv]'), ok = J.querySelector('[data-ok]'), res = J.querySelector('[data-res]'), suiv = J.querySelector('[data-suiv]');
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
  const lv = () => N[L];
  const endpointOf = (cell) => { for (let i = 0; i < lv().k.length; i++) { const [, a, b] = lv().k[i]; if (eq(a, cell)) return [i, 'a']; if (eq(b, cell)) return [i, 'b']; } return null; };
  const pathAt = (cell) => P.findIndex((p) => p.some((q) => eq(q, cell)));
  const complete = (i) => { const p = P[i], [, a, b] = lv().k[i]; return p.length > 1 && ((eq(p[0], a) && eq(p[p.length - 1], b)) || (eq(p[0], b) && eq(p[p.length - 1], a))); };
  const build = () => {
    const { r, c, k, nom } = lv();
    niv.textContent = nom;
    G.style.gridTemplateColumns = `repeat(${c}, minmax(0, 1fr))`;
    G.innerHTML = '';
    cells = [];
    for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) { const d = document.createElement('div'); d.className = 'ci-c' + (x === 0 ? ' tab' : ''); d.dataset.y = y; d.dataset.x = x; G.appendChild(d); cells.push(d); }
    G.insertAdjacentHTML('beforeend', `<svg class="ci-svg" viewBox="0 0 ${c * 100} ${r * 100}" preserveAspectRatio="none"></svg>`);
    k.forEach(([lab, a, b], i) => {
      for (const [pt, t] of [[a, 'tab'], [b, '']]) G.insertAdjacentHTML('beforeend', `<span class="ci-pt ${t}" style="background:${C[i]};color:${i === 1 ? '#241c08' : '#fff'};left:${(pt[1] + .12) / c * 100}%;top:${(pt[0] + .12) / r * 100}%;width:${.76 / c * 100}%;height:${.76 / r * 100}%">${t ? 'C' + (i + 1) : lab}</span>`);
    });
    P = k.map(() => []); cur = -1; suiv.hidden = true; draw();
    G.tabIndex = 0;
  };
  const draw = () => {
    const { r, c } = lv(), svg = G.querySelector('.ci-svg');
    svg.innerHTML = P.map((p, i) => p.length > 1 ? `<polyline class="${complete(i) ? 'done' : ''}" stroke="${C[i]}" stroke-width="${complete(i) ? 34 : 26}" points="${p.map(([y, x]) => `${x * 100 + 50},${y * 100 + 50}`).join(' ')}"/>` : '').join('');
    const n = P.filter((_, i) => complete(i)).length;
    ok.textContent = `${n} / ${P.length} circuits`;
    if (n === P.length) {
      const cases = P.reduce((s, p) => s + p.length, 0), tot = r * c;
      res.innerHTML = `<strong>Tableau câblé.</strong> ${cases} cases utilisées sur ${tot}. ${L < N.length - 1 ? 'Passez au niveau suivant.' : 'C’est exactement ce qu’on fait avant de percer un mur : choisir les chemins.'}`;
      if (L < N.length - 1) suiv.hidden = false;
    }
  };
  const cellFrom = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); const d = el && el.closest && el.closest('.ci-c'); return d && G.contains(d) ? [+d.dataset.y, +d.dataset.x] : null; };
  const startAt = (cell) => {
    const ep = endpointOf(cell);
    if (ep) { cur = ep[0]; P[cur] = [cell]; draw(); return true; }
    const i = pathAt(cell); if (i < 0) return false;
    cur = i; const j = P[i].findIndex((q) => eq(q, cell)); P[i] = P[i].slice(0, j + 1); draw(); return true;
  };
  const extend = (cell) => {
    if (cur < 0) return;
    const p = P[cur], head = p[p.length - 1];
    if (eq(head, cell)) return;
    if (Math.abs(head[0] - cell[0]) + Math.abs(head[1] - cell[1]) !== 1) return;
    const back = p.findIndex((q) => eq(q, cell));
    if (back >= 0) { P[cur] = p.slice(0, back + 1); draw(); return; }
    if (complete(cur)) return; // circuit déjà fermé : on ne prolonge pas
    const ep = endpointOf(cell);
    if (ep && ep[0] !== cur) return; // la borne d'un autre circuit bloque
    if (ep && ep[0] === cur && eq(cell, p[0])) return;
    const other = pathAt(cell);
    if (other >= 0 && other !== cur) { const j = P[other].findIndex((q) => eq(q, cell)); P[other] = P[other].slice(0, j); } // on coupe l'autre câble
    p.push(cell); draw();
  };
  let down = false;
  G.addEventListener('pointerdown', (e) => { const c = cellFrom(e); if (c && startAt(c)) { down = true; G.setPointerCapture(e.pointerId); e.preventDefault(); } });
  G.addEventListener('pointermove', (e) => { if (!down) return; const c = cellFrom(e); if (c) extend(c); });
  ['pointerup', 'pointercancel'].forEach((ev) => G.addEventListener(ev, () => { down = false; }));
  G.addEventListener('keydown', (e) => {
    if (/^[1-9]$/.test(e.key) && +e.key <= P.length) { const i = +e.key - 1; cur = i; if (!P[i].length) P[i] = [lv().k[i][1]]; draw(); res.textContent = `Circuit ${e.key} (${lv().k[i][0]}) : flèches pour tirer le câble.`; e.preventDefault(); return; }
    if (cur < 0) return;
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (d) { const h = P[cur][P[cur].length - 1]; const n = [h[0] + d[0], h[1] + d[1]]; if (n[0] >= 0 && n[1] >= 0 && n[0] < lv().r && n[1] < lv().c) extend(n); e.preventDefault(); }
    if (e.key === 'Backspace' && P[cur].length > 1) { P[cur].pop(); draw(); e.preventDefault(); }
  });
  J.querySelector('[data-raz]').addEventListener('click', () => { P = lv().k.map(() => []); cur = -1; suiv.hidden = true; res.textContent = 'Partez d’un disjoncteur, à gauche, et glissez jusqu’à la pièce de la même couleur.'; draw(); });
  suiv.addEventListener('click', () => { L = Math.min(N.length - 1, L + 1); build(); res.textContent = 'Nouveau tableau, plus de circuits.'; G.focus({ preventScroll: true }); });
  build();
})();
