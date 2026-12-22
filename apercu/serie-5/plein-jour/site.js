// Plein jour : une cloison d'acier devant une pièce où quelqu'un danse, puis une journée de soleil sur un mur, cinq verres côte à côte, un devis à l'échelle, et le numéro derrière une vitre cannelée.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x), fr = (n) => n.toLocaleString('fr-FR').replace(/[\s\u202f]/g, '\u00a0');
  let lenis = null; if (window.Lenis && !doux && matchMedia('(pointer: fine)').matches) lenis = new Lenis({ lerp: .11 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const vo = new IntersectionObserver((E) => E.forEach((e) => { const v = e.target; if (e.isIntersecting && !doux) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '15%' }); $$('[data-video]').forEach((v) => vo.observe(v));

  const B0 = [];
  const cl = $('[data-cloison]'); if (!cl) { requestAnimationFrame(function f(t) { if (lenis) lenis.raf(t); requestAnimationFrame(f); }); return; }
  const vid = $('[data-salon]'), titre = $('[data-titre]'), phr = $$('.phr'), dev = $('[data-devis]'), fin = $('.fin-t'), num = $('[data-num]'), glisse = $$('[data-glisse]'), nua = $('[data-nua]');

  // ---------- une journée ----------
  const jr = $('[data-jour]'), hr = $('[data-heure]'), mom = $$('[data-mom]'), omb = $('[data-ombre]'), lampe = $('[data-lampe]'), js = $('.jo-s');
  // couleur du mur, heure par heure
  const MUR = [[8, 188, 210, 219], [10, 236, 214, 176], [13, 247, 208, 108], [17, 240, 150, 78], [19.5, 214, 92, 74], [20.8, 122, 70, 112], [22, 50, 34, 62]];
  const mur = (h) => { let i = 0; while (i < MUR.length - 2 && h > MUR[i + 1][0]) i++; const a = MUR[i], b = MUR[i + 1], k = borne((h - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((j) => Math.round(a[j] + (b[j] - a[j]) * k)); };
  let hAv = -1; const jour = () => {
    const r = jr.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const p = borne(-r.top / (r.height - innerHeight)), h = 8.1 + p * 13.7; if (Math.abs(h - hAv) < .004) return; hAv = h;
    js.style.background = `rgb(${mur(h)})`; const mn = Math.floor((h % 1) * 6) * 10; hr.textContent = `${Math.floor(h)} h ${String(mn).padStart(2, '0')}`; const n = h > 20.1; js.classList.toggle('nuit', n);
    omb.style.objectPosition = `50% ${(8 + p * 66).toFixed(1)}%`; omb.style.opacity = 1 - part(h, 19.4, 20.8); lampe.style.opacity = lisse(part(h, 20.2, 21.2));
    const q = [[8, 10.4], [11, 14], [15.6, 18.6], [20.2, 30]]; mom.forEach((m, i) => { const v = i ? part(h, q[i][0], q[i][0] + .5) * (1 - part(h, q[i][1] - .5, q[i][1])) : 1 - part(h, q[0][1] - .5, q[0][1]); m.style.opacity = v; m.style.transform = `translate3d(0, ${((1 - v) * 26).toFixed(1)}px, 0)`; m.style.visibility = v ? 'visible' : 'hidden'; });
  };

  // ---------- devis ----------
  const L = $('[data-l]'), Ht = $('[data-hh]'), sv = $('[data-verre]'), sp = $('[data-porte]'), PLUS = [1, 1.12, 1.06, 1.1, 1.15], NOM = ['clair', 'cannelé', 'dépoli', 'martelé', 'armé'], ACIER = [[.012, .013, .014], [.012, .068, .042], [.27, .028, .014], [.86, .78, .66]]; let ac = 0;
  const m = (c) => (c / 100).toFixed(2).replace('.', ',') + '\u00a0m', anim = { l: 240, h: 120, v: 1, av: 1, k: 1, c: [...ACIER[0]] };
  const calcul = () => {
    const s = (L.value * Ht.value) / 1e4, base = s * 1150, vr = base * (PLUS[+sv.value] - 1), pt = +sp.value * 780, coul = ac ? 140 : 0, p = Math.round((base + vr + pt + coul) / 10) * 10, col = Math.max(2, Math.round(L.value / 42));
    $('[data-ol]').textContent = m(L.value); $('[data-oh]').textContent = m(Ht.value); $('[data-prix]').textContent = fr(p) + '\u00a0€';
    $('[data-detail]').textContent = `${col} travées, ${fr(Math.round(s * 10) / 10)}\u00a0m² de verre ${NOM[+sv.value]}${vr ? ` (+\u00a0${fr(Math.round(vr / 10) * 10)}\u00a0€)` : ''}${pt ? ', une porte (+\u00a0780\u00a0€)' : ''}${coul ? ', une teinte au four (+\u00a0140\u00a0€)' : ''}. À peu près ${Math.round(s * 34 + 14)}\u00a0kg, qu’on monte à ${s > 4 ? 'trois' : 'deux'}. Cinq semaines.`;
    if (+sv.value !== anim.v) { anim.av = anim.v; anim.v = +sv.value; anim.k = 0; }
  };
  [L, Ht, sv, sp].forEach((e) => e.addEventListener('input', calcul)); $$('[data-acier]').forEach((b) => b.addEventListener('click', () => { ac = +b.dataset.acier; $$('[data-acier]').forEach((x) => x.setAttribute('aria-pressed', x === b)); calcul(); })); calcul();
  if (doux) { H.classList.add('sans-gl'); return; }

  // ---------- la boucle ----------
  const pt = { x: .74, y: .4, cx: .74, cy: .4, t: 0 }; addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; pt.cx = e.clientX / innerWidth; pt.cy = e.clientY / innerHeight; pt.t = performance.now(); }, { passive: true });
  let A, B, C, D, gl = false; const ETAPES = [[1, .17], [2, .36], [3, .53], [4, .70], [0, .87]], large = () => innerWidth >= 820;
  const vu = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const ecrits = () => { A.ecrit([...titre.children], $('.scene').getBoundingClientRect()); C.ecrit([...num.children], C.cv.getBoundingClientRect()); };
  let der = 0; const tour = (t) => {
    requestAnimationFrame(tour); if (lenis) lenis.raf(t); const dt = Math.min(.05, (t - der) / 1000); der = t; jour();
    glisse.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) / innerHeight * -7).toFixed(2)}%, 0) scale(1.16)`; });
    if (!gl) return;
    if (t - pt.t > 2500 && (!large() || pt.t === 0)) { pt.cx = .52 + Math.sin(t / 2300) * .36; pt.cy = .45; } pt.x += (pt.cx - pt.x) * .07; pt.y += (pt.cy - pt.y) * .07;
    const va = vu(cl), vb = vu(B.cv), vd = vu(D.cv), pret = vid.readyState >= 2; if ((va || vb || vd) && vid.paused) vid.play().catch(() => {}); if (!va && !vb && !vd && !vid.paused) vid.pause();
    if (va) {
      const r = cl.getBoundingClientRect(), p = borne(-r.top / (r.height - innerHeight)), w = A.w, n = large() ? 5 : 3; if (pret) A.image(vid); A.pt = [pt.x, pt.y]; if (large()) A.couvre(.5, .5, 1.02); else A.couvre(.565, .5, 1.0);
      const V = []; let base = 1; ETAPES.slice(1).forEach(([v, a]) => { const k = lisse(part(p, a - .075, a + .015)); if (k >= 1) base = v; }); V.push({ g: 0, d: w, v: base, n }); ETAPES.slice(1).forEach(([v, a]) => { const k = lisse(part(p, a - .075, a + .015)); if (k > 0 && k < 1) V.push({ g: w * (1 - k), d: w * (2 - k), v, n }); });
      const o = 1 - part(p, .03, .10); if (o > 0) { const l = w / n * (large() ? 1.25 : 1.35), c = pt.x * w, q = lisse(1 - o) * w * 1.3; V.push({ g: c - l / 2 + q, d: c + l / 2 + q, v: 0, n: 1 }); }
      const e = large() ? 6 : 4.5; A.rend(V, { fer: e, bas: large() ? .235 : .19, txt: 1 - part(p, .10, .15), cadre: { x0: 0, x1: w, y0: 0, y1: A.h } });
      phr.forEach((el, i) => { const a = ETAPES[i][1], f = i < 4 ? ETAPES[i + 1][1] - .075 : 2, k = part(p, a, a + .025) * (1 - part(p, f - .02, f)); el.style.opacity = k; el.style.visibility = k ? 'visible' : 'hidden'; });
    }
    if (vd) { if (pret) D.image(vid); D.pt = [pt.x, pt.y]; const w = D.w, n = 5, O = [0, 1, 2, 3, 4], tl = !large(); if (tl) D.couvre(.52, .5, 1); else D.couvre(.5, .42, 1); const c = w / n; D.rend(O.map((v, i) => ({ g: i * c, d: (i + 1) * c, v, n: 1 })), { fer: tl ? 2 : 3.4, bas: 0, txt: 0, ombre: 0, cadre: { x0: 0, x1: w, y0: 0, y1: D.h } }); }
    if (vb) {
      if (pret) B.image(vid); anim.l += (+L.value - anim.l) * .14; anim.h += (+Ht.value - anim.h) * .14; anim.k = Math.min(1, anim.k + dt * 1.5); anim.c = anim.c.map((x, i) => x + (ACIER[ac][i] - x) * .1); B.acier = anim.c;
      const W = B.w, Hh = B.h, e0 = Math.max(W / B.s[0], Hh / B.s[1]), ech = 3.15 * e0, l = Math.min(W - 6, anim.l * ech), h = Math.min(Hh * .93, anim.h * ech), cx = W * (large() ? .55 : .5), x0 = borne(cx - l / 2, 3, W - l - 3), x1 = x0 + l, y1 = Hh * .95, y0 = Math.max(4, y1 - h), n = Math.max(2, Math.round(anim.l / 42));   // même échelle que la danseuse, 1,65 m
      B.couvre(.5, .55, 1); B.pt = [pt.x, pt.y]; const k = lisse(anim.k), V = [{ g: x0, d: x1, v: k < 1 ? anim.av : anim.v, n }]; if (k < 1) V.push({ g: x1 - l * k, d: x1 + l * (1 - k), v: anim.v, n }); if (+sp.value) { const c = l / n * Math.max(1, Math.round(80 / (anim.l / n))); V.push({ g: x1 - c, d: x1, v: anim.v, n: 1 }); }
      B.rend(V, { fer: 3, bas: anim.h > 190 ? .3 : 0, txt: 0, cadre: { x0, x1, y0, y1 } });
    }
    if (vu(fin)) { C.pt = [pt.x, pt.y]; const l = C.w * (large() ? .30 : .46), x = pt.x * C.w; C.rend([{ g: x - l / 2, d: x + l / 2, v: 1, n: 1 }], { fer: 6, bas: 0, txt: 1, cadre: { x0: 0, x1: C.w, y0: -20, y1: C.h + 20 } }); }
  };
  requestAnimationFrame(tour);
  (async () => {
    await document.fonts.load('600 40px "Funnel Display"'); const im = new Image(); im.src = 'med/salon.jpg'; await im.decode();
    A = new Verre($('[data-cv]')); B = new Verre($('[data-cv2]')); C = new Verre($('[data-cv3]')); D = new Verre($('[data-cv4]')); [A, B, D].forEach((x) => x.image(im)); A.encre = [1, .045, .008]; C.fond = [.030, .016, .045]; C.encre = [.93, .52, .16]; ecrits(); H.classList.add('gl'); gl = true;
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { [A, B, C, D].forEach((x) => { if (x.cv.clientWidth !== x.w || Math.abs(x.cv.clientHeight - x.h) > 90) x.taille(); }); ecrits(); }, 120); });
  })().catch((e) => { console.info(e); H.classList.add('sans-gl'); });
})();
