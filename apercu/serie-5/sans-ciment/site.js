// Sans ciment : le nom s'empile sur un début de mur, s'écroule dès qu'on défile, puis le mur se monte pierre après pierre. En bas de page, le numéro se pose sur les premières assises.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * borne(t);
  let lenis = null; if (window.Lenis && !doux) lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > 80 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const sec = $('[data-mur]'); if (!sec) { if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); return; }

  // les lignes de prix prennent toute la largeur, comme des rangs
  const cale = () => $$('[data-fit]').forEach((e) => { const l = e.parentElement.clientWidth; e.style.fontSize = '100px'; const w = e.firstChild ? (() => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; })() : l; e.style.fontSize = (100 * l / w).toFixed(2) + 'px'; });
  document.fonts.ready.then(cale); addEventListener('resize', cale);
  const phr = $$('.phr'); phr.forEach((p) => { const m = p.textContent.replace(/ ?\| ?/, ' |').split(' '); p.setAttribute('aria-label', p.textContent.replace(' |', '')); p.innerHTML = m.map((w, i) => `${w[0] === '|' ? '<br>' : ''}<span class="w" aria-hidden="true" style="--i:${i};--r:${(((i * 47) % 9) - 4) * 1.6}deg">${w.replace('|', '')}</span>`).join(' '); });
  const tas = $('[data-tas]'); if (tas && !doux && 'IntersectionObserver' in window) { tas.classList.add('att'); const li = [...tas.children]; const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { li.forEach((x, i) => x.style.setProperty('--d', (li.length - 1 - i) * .13 + 's')); tas.classList.add('la'); io.disconnect(); } }, { threshold: .18 }); io.observe(tas); }
  if (doux) { H.classList.add('sans-gl'); return; }

  const grand = () => innerWidth >= 820, vu = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const encre = getComputedStyle(H).getPropertyValue('--noir').trim(), P = '"Gasoek One"'; let A, B, La, Lb, n0, n1, bas = 0;
  // rangs du titre : ciment prend la largeur, sans se pose dessus
  const titre = () => { const W = A.w, m = grand() ? W * .022 : 14, e = W * .011, plein = (t) => (W - 2 * m - (t.length - 1) * e) / (La.largeur(t, 100, 0) / 100), h = Math.min(plein('CIMENT'), (bas - 82) / 2.08), h2 = grand() ? h : Math.min(plein('SANS') * .94, bas - h - 170), l = La.largeur('CIMENT', h, e), x = (W - l) / 2; La.monte([{ t: 'CIMENT', x, h, e, d: .5 }, { t: 'SANS', x: x + W * .004, h: h2, e, d: 1.1 }], n0); };
  const numero = () => { const W = B.w, m = grand() ? W * .03 : 14, e = W * .004, t = $('.fin-n .n').textContent.trim(); const R = grand() ? [t] : [t.slice(6), t.slice(0, 5)]; const h = Math.min(...R.map((r) => (W - 2 * m) / (Lb.largeur(r, 100, e) / 100))); Lb.monte(R.map((r, i) => ({ t: r, h, e, x: (W - Lb.largeur(R[0], h, e)) / 2, d: .35 + i * .8 })), n1); };
  const regle = () => { n0 = A.sousBarre(grand() ? .42 : .47); n1 = B.sousBarre(grand() ? .42 : .40); bas = Math.min(...Array.from({ length: 24 }, (_, i) => A.haut((i + .5) / 24 * A.w * (grand() ? .72 : 1), n0))); };
  // hauteur du mur selon l'avancée : début, puis une phrase par palier, puis tout l'écran
  const plan = (p) => { const f = grand() ? [[.17, .42], [.25, .52], [.38, .55], [.46, .62], [.58, .65], [.66, .70], [.77, .70], [.88, 1.4]] : [[.17, .47], [.25, .55], [.38, .55], [.46, .64], [.58, .64], [.66, .71], [.77, .71], [.88, 1.4]]; if (p <= f[0][0]) return n0; for (let i = 1; i < f.length; i++) if (p < f[i][0]) return A.sousBarre(mel(f[i - 1][1], f[i][1], (p - f[i - 1][0]) / (f[i][0] - f[i - 1][0]))); return A.p.length; };
  let der = -1, nb = 0, fin = 0;
  const tour = (t) => {
    requestAnimationFrame(tour); if (lenis) lenis.raf(t);
    if (vu(sec)) {
      const r = sec.getBoundingClientRect(), p = borne(-r.top / (r.height - innerHeight)); if (Math.abs(p - der) > .0004) { der = p; nb = Math.max(n0, plan(p)); phr.forEach((e) => { const a = +e.dataset.de, b = +e.dataset.a; e.classList.toggle('on', p >= a && p < b); e.classList.toggle('out', p >= b); }); $('[data-quoi]').classList.toggle('out', p > .03); }
      A.vers(nb); if (p > .022) La.tombe(); else if (La.libre && !La.l.some((L) => L.dans && L.b.position.y < A.h + 200)) titre();
      const vit = La.on && La.pas(t / 1000); if (vit) A.sale = 1; if (A.rend(t) && La.on) La.dessine();
    }
    if (vu($('[data-fin]'))) { const r = B.cv.getBoundingClientRect(); if (!fin && r.top < innerHeight * .55) { fin = 1; B.vers(n1); numero(); } if (fin) { if (Lb.pas(t / 1000)) B.sale = 1; if (B.rend(t)) Lb.dessine(); } }
  };
  (async () => {
    await document.fonts.load('40px ' + P); const im = new Image(); im.src = innerWidth * devicePixelRatio > 1000 ? 'med/mur.webp' : 'med/mur-m.webp'; await im.decode();
    const vue = (W, h) => W >= 820 ? { s: Math.max(W / MUR.w, h / MUR.h) * 1.002, x: 0 } : { s: Math.max(h / MUR.h, W / 900), x: 470 };
    A = new Pile($('[data-cv]'), im, { vue }); B = new Pile($('[data-cv2]'), im, { vue: (W, h) => W >= 820 ? { s: W / MUR.w * 1.002, x: 0 } : { s: .62, x: 380 } }); La = new Lettres(A, P, encre); Lb = new Lettres(B, P, encre); Lb.tenue = 6; La.tenue = grand() ? 1.6 : 4; regle(); H.classList.add('gl');
    const p0 = -sec.getBoundingClientRect().top / (sec.offsetHeight - innerHeight); if (p0 > .03) { A.vers(Math.max(n0, plan(borne(p0)))); A.tout(); } else titre(); requestAnimationFrame(tour);
    // lettres : à la souris on peut en prendre une
    const cv = A.cv, pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }; cv.addEventListener('pointermove', (e) => { const q = pos(e); if (La.pris) La.main = q; else if (e.pointerType === 'mouse' && La.on && !La.libre) cv.style.cursor = La.sous(q.x, q.y) ? 'grab' : ''; }); cv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || La.libre || !La.on) return; const q = pos(e), L = La.sous(q.x, q.y); if (L) { La.prend(L); La.main = q; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; e.preventDefault(); } }); addEventListener('pointerup', () => { La.pris = null; cv.style.cursor = ''; });
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (A.cv.clientWidth === A.w && Math.abs(A.cv.clientHeight - A.h) < 90) return; A.taille(); B.taille(); regle(); der = -1; La.on = 0; La.l = []; if (scrollY < innerHeight * .2) titre(); A.vers(n0); A.tout(); if (fin) { B.vers(n1); B.tout(); numero(); } }, 160); });
  })().catch((e) => { console.info(e); H.classList.add('sans-gl'); });
})();
