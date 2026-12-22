// Couverture Lacombe : poser un pan de tuiles canal, courants d'abord, de bas en haut, puis l'orage.
(() => {
  const jeu = document.querySelector('[data-jeu]'); if (!jeu) return;
  const grille = jeu.querySelector('[data-grille]'), msg = jeu.querySelector('[data-msg]');
  const chrono = jeu.querySelector('[data-chrono]'), compte = jeu.querySelector('[data-compte]'), errEl = jeu.querySelector('[data-err]');
  const C = 7, R = 5, TOTAL = 20 + 15;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let outil = 'c', pose = new Set(), erreurs = 0, t0 = 0, penal = 0, timer = null, fini = false, focus = [0, 0];
  const type = (c) => (c % 2 ? 'v' : 'c');
  const k = (c, r) => c + ',' + r;
  const cells = [];
  for (let r = R - 1; r >= 0; r--) for (let c = 0; c < C; c++) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cell ' + type(c); b.dataset.c = c; b.dataset.ro = r; b.tabIndex = -1;
    b.setAttribute('role', 'gridcell'); b.setAttribute('aria-label', `Rangée ${r + 1} depuis l’égout, colonne ${c + 1}, ${type(c) === 'c' ? 'emplacement de courant' : 'emplacement de couvert'}, vide`);
    grille.appendChild(b); cells.push(b);
  }
  const cell = (c, r) => cells.find((b) => +b.dataset.c === c && +b.dataset.ro === r);
  const temps = () => ((t0 ? (performance.now() - t0) / 1000 : 0) + penal);
  const affiche = () => { chrono.textContent = temps().toFixed(1).replace('.', ',') + ' s'; compte.textContent = `${pose.size} / ${TOTAL} tuiles`; errEl.textContent = erreurs + (erreurs > 1 ? ' erreurs' : ' erreur'); };
  const tic = () => { affiche(); if (!fini && t0) timer = requestAnimationFrame(tic); };
  const faute = (b, texte) => { erreurs++; penal += 2; msg.textContent = texte + ' (+2 s)'; msg.className = 'ps-msg ko'; b.classList.remove('non'); void b.offsetWidth; b.classList.add('non'); affiche(); };
  const poser = (b) => {
    if (fini) return;
    const c = +b.dataset.c, r = +b.dataset.ro, t = type(c);
    if (pose.has(k(c, r))) { msg.textContent = 'Déjà posée.'; msg.className = 'ps-msg'; return; }
    if (outil !== t) return faute(b, t === 'c' ? 'Cette colonne attend des courants : la tuile creuse, posée vers le haut, qui porte l’eau.' : 'Ici va un couvert, retourné à cheval sur deux courants.');
    if (r > 0 && !pose.has(k(c, r - 1))) return faute(b, 'De bas en haut : la tuile du dessous d’abord, celle-ci vient la recouvrir.');
    if (t === 'v' && !(pose.has(k(c - 1, r)) && pose.has(k(c + 1, r)))) return faute(b, 'Il faut d’abord les deux courants, de chaque côté, sur cette rangée.');
    if (!t0) { t0 = performance.now(); timer = requestAnimationFrame(tic); }
    pose.add(k(c, r)); b.classList.add('pose'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(', vide', ', posée'));
    msg.textContent = t === 'c' ? 'Courant posé.' : 'Couvert posé.'; msg.className = 'ps-msg ok';
    affiche();
    if (pose.size === TOTAL) termine();
  };
  const termine = () => {
    fini = true; cancelAnimationFrame(timer); affiche();
    const s = temps().toFixed(1).replace('.', ',');
    msg.className = 'ps-msg ok'; msg.textContent = `Toit posé en ${s} s avec ${erreurs} erreur${erreurs > 1 ? 's' : ''}. Voici l’orage…`;
    jeu.classList.add('orage');
    setTimeout(() => { msg.textContent = `Toit posé en ${s} s. Pas une goutte n’est entrée : l’eau suit les courants jusqu’à la gouttière.`; }, reduce ? 0 : 2600);
  };
  const raz = () => { pose = new Set(); erreurs = 0; t0 = 0; penal = 0; fini = false; cancelAnimationFrame(timer); cells.forEach((b) => { b.classList.remove('pose', 'non'); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(', posée', ', vide')); }); jeu.classList.remove('orage'); msg.className = 'ps-msg'; msg.textContent = 'Choisissez une tuile, puis touchez une case. Commencez en bas, par les courants.'; affiche(); };
  const outils = [...jeu.querySelectorAll('[data-t]')];
  const choisir = (t) => { outil = t; outils.forEach((x) => x.setAttribute('aria-checked', String(x.dataset.t === t))); };
  outils.forEach((b, i) => { b.addEventListener('click', () => choisir(b.dataset.t)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = outils[(i + 1) % 2]; n.focus(); choisir(n.dataset.t); e.preventDefault(); }); });
  grille.addEventListener('click', (e) => { const b = e.target.closest('.cell'); if (b) { focus = [+b.dataset.c, +b.dataset.ro]; roving(); poser(b); } });
  const roving = () => cells.forEach((b) => (b.tabIndex = +b.dataset.c === focus[0] && +b.dataset.ro === focus[1] ? 0 : -1));
  grille.addEventListener('keydown', (e) => {
    const [c, r] = focus; let n = null;
    if (e.key === 'ArrowLeft') n = [Math.max(0, c - 1), r]; else if (e.key === 'ArrowRight') n = [Math.min(C - 1, c + 1), r];
    else if (e.key === 'ArrowUp') n = [c, Math.min(R - 1, r + 1)]; else if (e.key === 'ArrowDown') n = [c, Math.max(0, r - 1)];
    else if (e.key === 'c' || e.key === 'C') { choisir('c'); e.preventDefault(); return; } else if (e.key === 'v' || e.key === 'V') { choisir('v'); e.preventDefault(); return; }
    if (n) { focus = n; roving(); cell(...n).focus(); e.preventDefault(); }
  });
  roving();
  jeu.querySelector('[data-raz]').addEventListener('click', raz);
  affiche();
})();
