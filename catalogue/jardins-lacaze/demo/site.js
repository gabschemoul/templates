// Mini-jeu « Tracer le goutte-à-goutte » : grille 8 × 6, robinet dans un coin, 6 plantes ;
// on prolonge le tuyau case par case (voisines seulement), 14 m au plus ; une plante est arrosée si le tuyau passe à côté.
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const G = box.querySelector('[data-grille]'), C = 8, L = 6, MAX = 14;
  const longEl = box.querySelector('[data-long]'), okEl = box.querySelector('[data-ok]'), totEl = box.querySelector('[data-tot]'), msg = box.querySelector('.gg-msg');
  const LAYOUTS = [[[2, 1], [5, 1], [1, 3], [4, 3], [6, 4], [3, 5]], [[1, 1], [3, 2], [6, 1], [2, 4], [5, 4], [7, 3]], [[2, 0], [4, 2], [6, 2], [1, 4], [3, 5], [6, 5]]];
  let plantes, path, cells, lay = 0;
  const id = (x, y) => y * C + x;
  const adj = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  const isP = (x, y) => plantes.some(([px, py]) => px === x && py === y);
  const build = () => {
    G.innerHTML = ''; cells = [];
    for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cell'; b.dataset.x = x; b.dataset.y = y;
      b.setAttribute('aria-label', x === 0 && y === 0 ? 'Robinet' : isP(x, y) ? `Plante, case ${x + 1} ${y + 1}` : `Case ${x + 1} ${y + 1}`);
      if (x === 0 && y === 0) b.classList.add('robinet'); if (isP(x, y)) b.classList.add('plante');
      b.addEventListener('click', () => step(x, y)); G.appendChild(b); cells.push(b);
    }
  };
  const render = () => {
    let ov = G.querySelector('svg'); if (!ov) { ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ov.setAttribute('viewBox', `0 0 ${C} ${L}`); ov.setAttribute('preserveAspectRatio', 'none'); ov.setAttribute('aria-hidden', 'true'); ov.innerHTML = '<polyline/>'; G.appendChild(ov); }
    ov.firstChild.setAttribute('points', path.map(([x, y]) => `${x + .5},${y + .5}`).join(' '));
    cells.forEach((c) => c.classList.remove('tuyau', 'voisin', 'ok'));
    path.slice(1).forEach(([x, y]) => cells[id(x, y)].classList.add('tuyau'));
    const last = path[path.length - 1];
    if (path.length - 1 < MAX) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const x = last[0] + dx, y = last[1] + dy; if (x >= 0 && y >= 0 && x < C && y < L && !isP(x, y) && !path.some((p) => p[0] === x && p[1] === y)) cells[id(x, y)].classList.add('voisin'); });
    const ok = plantes.filter((p) => path.some((q) => adj(p, q)));
    ok.forEach(([x, y]) => cells[id(x, y)].classList.add('ok'));
    longEl.textContent = path.length - 1; okEl.textContent = ok.length; totEl.textContent = plantes.length;
    if (ok.length === plantes.length) msg.textContent = `Toutes les plantes sont arrosées avec ${path.length - 1} m de tuyau. C’est exactement comme ça qu’on le pose.`;
    else if (path.length - 1 >= MAX) msg.textContent = `Plus de tuyau : ${ok.length} plantes sur ${plantes.length}. Annulez et passez plus près des massifs.`;
    else if (path.length > 1) msg.textContent = `${ok.length} plante${ok.length > 1 ? 's' : ''} sur ${plantes.length}. Les cases claires prolongent le tuyau.`;
  };
  const step = (x, y) => {
    const last = path[path.length - 1];
    if (path.length - 1 >= MAX || isP(x, y) || path.some((p) => p[0] === x && p[1] === y) || !adj(last, [x, y])) return;
    path.push([x, y]); render();
  };
  const reset = () => { plantes = LAYOUTS[lay % LAYOUTS.length]; path = [[0, 0]]; build(); render(); msg.textContent = 'Cliquez sur la case voisine du robinet pour commencer le tuyau.'; };
  box.querySelector('[data-undo]').addEventListener('click', () => { if (path.length > 1) { path.pop(); render(); } });
  box.querySelector('[data-new]').addEventListener('click', () => { lay++; reset(); });
  reset();
})();
