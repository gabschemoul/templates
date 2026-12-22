// Plein jour : une cloison d'acier devant une pièce où quelqu'un danse. Au défilement, un vantail coulisse sur l'autre et le verre change. La même scène sert au devis, puis le numéro passe derrière une vitre cannelée.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);
  let lenis = null; if (window.Lenis && !doux) lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const cl = $('[data-cloison]'); if (!cl) { if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); return; }
  const vid = $('[data-salon]'), titre = $('[data-titre]'), phr = $$('.phr'), dev = $('[data-devis]'), fin = $('[data-fin]'), num = $('[data-num]'), glisse = $$('[data-glisse]');

  // devis
  const L = $('[data-l]'), Ht = $('[data-hh]'), sv = $('[data-verre]'), sp = $('[data-porte]'), PLUS = [1, 1.12, 1.06, 1.1, 1.15]; const m = (c) => (c / 100).toFixed(2).replace('.', ',') + ' m'; const anim = { l: 240, h: 120, v: 1, av: 1, k: 1 };
  const calcul = () => { const s = (L.value * Ht.value) / 1e4, p = Math.round((s * 1150 * PLUS[+sv.value] + (+sp.value) * 780) / 10) * 10; $('[data-ol]').textContent = m(L.value); $('[data-oh]').textContent = m(Ht.value); $('[data-prix]').textContent = p.toLocaleString('fr-FR').replace(/[\s\u202f]/g, '\u00a0') + '\u00a0€'; [L, Ht].forEach((r) => r.style.setProperty('--r', ((r.value - r.min) / (r.max - r.min)) * 100 + '%')); if (+sv.value !== anim.v) { anim.av = anim.v; anim.v = +sv.value; anim.k = 0; } };
  [L, Ht, sv, sp].forEach((e) => e.addEventListener('input', calcul)); calcul(); if (doux) { H.classList.add('sans-gl'); return; }

  const pt = { x: .74, y: .4, cx: .74, cy: .4, t: 0 }; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; pt.cx = e.clientX / innerWidth; pt.cy = e.clientY / innerHeight; pt.t = performance.now(); }, { passive: true });
  let A, B, C; const ETAPES = [[1, .17], [2, .36], [3, .53], [4, .70], [0, .87]], large = () => innerWidth >= 820;
  const vu = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const ecrits = () => { A.ecrit([...titre.children], $('.scene').getBoundingClientRect()); C.ecrit([...num.children], C.cv.getBoundingClientRect()); };
  let der = 0; const tour = (t) => {
    requestAnimationFrame(tour); if (lenis) lenis.raf(t); const dt = Math.min(.05, (t - der) / 1000); der = t;
    if (t - pt.t > 2500 && (!large() || pt.t === 0)) { pt.cx = .52 + Math.sin(t / 2300) * .36; pt.cy = .45; } pt.x += (pt.cx - pt.x) * .07; pt.y += (pt.cy - pt.y) * .07;
    const va = vu(cl), vb = vu(dev), pret = vid.readyState >= 2; if ((va || vb) && vid.paused) vid.play().catch(() => {}); if (!va && !vb && !vid.paused) vid.pause();
    if (va) {
      const r = cl.getBoundingClientRect(), p = borne(-r.top / (r.height - innerHeight)), w = A.w, n = large() ? 5 : 3; if (pret) A.image(vid); A.pt = [pt.x, pt.y]; if (large()) A.couvre(.5, .5, 1.02); else A.couvre(.565, .5, 1.0);
      const V = []; let base = 1; ETAPES.slice(1).forEach(([v, a]) => { const k = lisse(part(p, a - .075, a + .015)); if (k >= 1) base = v; }); V.push({ g: 0, d: w, v: base, n }); ETAPES.slice(1).forEach(([v, a]) => { const k = lisse(part(p, a - .075, a + .015)); if (k > 0 && k < 1) V.push({ g: w * (1 - k), d: w * (2 - k), v, n }); });
      const o = 1 - part(p, .03, .10); if (o > 0) { const l = w / n * (large() ? 1.25 : 1.35), c = pt.x * w, q = lisse(1 - o) * w * 1.3; V.push({ g: c - l / 2 + q, d: c + l / 2 + q, v: 0, n: 1 }); }
      const e = large() ? 6 : 4.5; A.rend(V, { fer: e, bas: large() ? .235 : .19, txt: 1 - part(p, .10, .15), cadre: { x0: 0, x1: w, y0: 0, y1: A.h } });
      phr.forEach((el, i) => { const a = ETAPES[i][1], f = i < 4 ? ETAPES[i + 1][1] - .075 : 2, k = part(p, a, a + .025) * (1 - part(p, f - .02, f)); el.style.opacity = k; el.style.visibility = k ? 'visible' : 'hidden'; });
    }
    if (vb) {
      if (pret) B.image(vid); anim.l += (+L.value - anim.l) * .14; anim.h += (+Ht.value - anim.h) * .14; anim.k = Math.min(1, anim.k + dt * 1.5); const W = B.w, Hh = B.h, e0 = Math.max(W / B.s[0], Hh / B.s[1]), ech = 3.5 * e0, l = Math.min(W - 6, anim.l * ech), h = anim.h * ech, cx = W * .53, x0 = borne(cx - l / 2, 3, W - l - 3), x1 = x0 + l, y1 = Hh * .975, y0 = Math.max(4, y1 - h),   // même échelle que la danseuse, 1,65 m
        n = Math.max(2, Math.round(anim.l / 42));
      B.couvre(.5, .5, 1); B.pt = [pt.x, pt.y]; B.fond = [1, 1, 1]; const k = lisse(anim.k), V = [{ g: x0, d: x1, v: k < 1 ? anim.av : anim.v, n }]; if (k < 1) V.push({ g: x1 - l * k, d: x1 + l * (1 - k), v: anim.v, n }); if (+sp.value) { const c = l / n * Math.max(1, Math.round(80 / (anim.l / n))); V.push({ g: x1 - c, d: x1, v: anim.v, n: 1 }); }
      B.rend(V, { fer: 3, bas: anim.h > 190 ? .3 : 0, txt: 0, cadre: { x0, x1, y0, y1 } });
    }
    if (vu(fin)) { C.pt = [pt.x, pt.y]; const l = C.w * (large() ? .30 : .46), x = pt.x * C.w; C.rend([{ g: x - l / 2, d: x + l / 2, v: 1, n: 1 }], { fer: 6, bas: 0, txt: 1, cadre: { x0: 0, x1: C.w, y0: -20, y1: C.h + 20 } }); }
    glisse.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * -8).toFixed(2)}%, 0) scale(1.17)`; });
  };
  (async () => {
    await document.fonts.load('600 40px "Funnel Display"'); const im = new Image(); im.src = 'med/salon.jpg'; await im.decode();
    A = new Verre($('[data-cv]')); B = new Verre($('[data-cv2]')); C = new Verre($('[data-cv3]')); A.image(im); B.image(im); A.encre = [1, .045, .008]; C.fond = [1, 1, 1]; C.encre = [.005, .006, .007]; ecrits(); H.classList.add('gl'); requestAnimationFrame(tour);
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { [A, B, C].forEach((x) => { if (x.cv.clientWidth !== x.w || Math.abs(x.cv.clientHeight - x.h) > 90) x.taille(); }); ecrits(); }, 120); });
  })().catch((e) => { console.info(e); H.classList.add('sans-gl'); });
})();
