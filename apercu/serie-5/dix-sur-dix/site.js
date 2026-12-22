// Dix sur dix : le mur qu'on casse et qu'on repose au défilement, le mètre carré qui change de motif, le numéro posé en carreaux.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);
  let lenis = null; if (window.Lenis && !doux) lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const col = () => (innerWidth >= 820 ? 21 : 9), trame = () => H.style.setProperty('--t', innerWidth / col() + 'px'); trame(); addEventListener('resize', trame);
  const mur = $('[data-mur]'); if (!mur) { if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); return; }

  const al = (x, y, n) => { const v = Math.sin(x * 12.9898 + y * 78.233 + n * 37.7) * 43758.5453; return v - Math.floor(v); }, pioche = (l, r) => l[Math.floor(r * l.length * .9999)];
  const V = '#0f5a41', B = '#efe8d8', J = '#ffc02e';
  // « 10 x 10 », sur une ligne ou empilé au téléphone
  const titre = (x, y, nx, ny) => { const T = nx > 12 ? Mur.lettres(['10x10'], true) : Mur.lettres(['10', 'x', '10']); return T.dans(x - Math.round((nx - T.W) / 2), y - Math.round((ny - T.H) / 2)) || (nx <= 12 && false) ? B : V; };
  // un soir sur la plage : ciel, soleil, mer
  const soir = (x, y, nx, ny) => { const r = (n) => al(x, y, n), hz = Math.round(ny * .42), sx = nx * .6, d = Math.hypot(x - sx, y - hz + .5); if (y >= hz) { if (d < Math.max(1.9, nx * .17)) return r(1) < .85 ? J : '#f7cf5a'; const k = (y - hz) / (ny - hz) + r(2) * .22; return k < .28 ? '#e2603f' : k < .55 ? '#ea8d6c' : k < .85 ? '#f0c3a6' : '#efe3cf'; } return Math.abs(x - sx) < nx * .1 * (1 - (hz - y) / hz * .5) + .6 && r(3) < .62 ? (r(4) < .6 ? J : '#f0dca8') : pioche(['#0f6f7d', '#1590a0', '#0c4f66', '#5fbcc0'], r(5) * .92); };
  const MOTIFS = {
    damier: (x, y) => ((x + y) % 2 ? '#23211f' : B), douche: (x, y) => pioche(['#8fc3b4', '#6fae9d', '#a9d3c6', '#4f9483'], al(x, y, 1)), credence: (x, y) => (y === 6 ? V : y === 2 ? V : B), terrasse: (x, y) => pioche(['#c9a27a', '#b98d63', '#d8b892', '#a87c55'], al(x, y, 2)),
    ciment: (x, y) => { const a = Math.min(x % 5, 4 - (x % 5)), b = Math.min(y % 5, 4 - (y % 5)); return a + b === 4 ? J : a + b === 2 ? '#b8412c' : (a + b) % 2 ? '#1f5f74' : B; }, casse: (x, y) => (x === 6 && y === 5 ? '#f3a58a' : '#e2603f'),
  };
  const lampe = { x: -2.5, y: 2, cx: -2.5, cy: 2, t: 0 }; addEventListener('pointermove', (e) => { lampe.cx = (e.clientX / innerWidth - .5) * 14; lampe.cy = -(e.clientY / innerHeight - .5) * 9 + .6; lampe.t = performance.now(); }, { passive: true });
  let M = null, C = null, T = null, courant = 'damier', change = 0;
  const etiq = $('[data-etiq]'), nus = $$('[data-nu]'), liens = $$('[data-motif]'), carre = $('[data-carre]'), fin = $('[data-fin]');
  const choisit = (m) => { if (!C || m === courant) return; C.o.motifs[0] = MOTIFS[courant]; courant = m; C.o.motifs[1] = MOTIFS[m]; C.motif(0); C.motif(1); change = performance.now(); liens.forEach((a) => a.classList.toggle('on', a.dataset.motif === m)); };
  liens.forEach((a) => { a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && choisit(a.dataset.motif)); a.addEventListener('focus', () => choisit(a.dataset.motif)); }); liens[0].classList.add('on');
  const vu = (e, m = 0) => { const r = e.getBoundingClientRect(); return r.bottom > -m && r.top < innerHeight + m; };
  const glisse = $$('[data-glisse]');
  const tour = (t) => {
    if (lenis) lenis.raf(t); requestAnimationFrame(tour);
    if (t - lampe.t > 2600) { lampe.cx = Math.sin(t / 3100) * 4.4 - .6; lampe.cy = Math.cos(t / 4300) * 1.7 + 1.5; } lampe.x += (lampe.cx - lampe.x) * .06; lampe.y += (lampe.cy - lampe.y) * .06;
    if (vu(mur)) {
      const r = mur.getBoundingClientRect(), p = borne(-r.top / (r.height - innerHeight));
      etiq.style.opacity = .99 * (1 - part(p, .03, .08)); const a = part(p, .27, .33) * (1 - part(p, .44, .47)), b = part(p, .49, .52) * (1 - part(p, .60, .63)); [a, b].forEach((o, i) => { nus[i].style.opacity = o; nus[i].style.visibility = o ? 'visible' : 'hidden'; });
      if (M) { Object.assign(M.s, { tombe: part(p, .07, .36), laser: part(p, .475, .485) * (1 - part(p, .66, .70)), pose: part(p, .53, .86), joint: part(p, .87, .955), voile: part(p, .88, .93) * (1 - part(p, .955, .995)) * .8 }); M.f = [lampe.x, lampe.y]; M.rend(); }
    }
    if (C && vu(carre)) { if (matchMedia('(max-width: 819px)').matches) { const m = innerHeight * .72; let k = null; liens.forEach((l) => { if (l.getBoundingClientRect().top < m) k = l; }); if (k) choisit(k.dataset.motif); } const q = change ? borne((t - change) / 1150) : 1; C.s = q < 1 ? { tombe: borne(q * 2.2), pose: borne((q - .22) / .78), joint: 0, voile: 0, laser: 0 } : { tombe: 1, pose: 1, joint: borne((t - change - 1150) / 500), voile: 0, laser: 0 }; C.f = [lampe.x * .5, lampe.y * .6 + 1]; C.rend(); }
    if (T && vu(fin)) { T.f = [lampe.x * 2.2, lampe.y + 1]; T.rend(); }
    glisse.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * -8).toFixed(2)}%, 0) scale(1.17)`; });
  };
  try {
    if (doux) throw 0;
    M = new Mur($('[data-cv]'), { colonnes: col, motifs: [titre, soir] });
    C = new Mur($('[data-m2]'), { colonnes: () => 10, motifs: [MOTIFS.casse, MOTIFS.damier] });
    T = new Mur($('[data-tel]'), { colonnes: () => (innerWidth >= 820 ? 51 : 19), dpr: 2, joint: [.90, .86, .74], motifs: [(x, y, nx, ny) => { const L = Mur.lettres(nx > 30 ? ['04 65 71 10 10'] : ['04 65', '71 10', '10']); return L.dans(x - Math.round((nx - L.W) / 2), y - Math.round((ny - L.H) / 2)) ? '#8c1f12' : al(x, y, 6) < .82 ? '#ffc738' : '#ffd667'; }, () => B] });
    H.classList.add('gl'); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => [M, C, T].forEach((x) => { if (x.cv.clientWidth !== x.w || Math.abs(x.cv.clientHeight - x.h) > 90) x.taille(); }), 120); });
    requestAnimationFrame(tour);
  } catch (e) { H.classList.add('sans-gl'); if (e) console.info(e); if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); }
})();
