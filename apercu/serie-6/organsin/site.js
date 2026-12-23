(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Sejour, W = window.Soie, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S, petit = () => innerWidth <= 820;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const aller = (y, vite) => (lenis ? lenis.scrollTo(y, { duration: vite ? 0 : 1.6, immediate: !!vite, force: true }) : scrollTo({ top: y, behavior: calme || vite ? 'auto' : 'smooth' }));

  // barre : transparente sur la soie, teintée ailleurs
  const tete = $('.tete'), Z = $$('[data-f]'); let vu = null, chOn = null;
  const barre = () => { const y = tete.offsetHeight * .6; let z = null; const tis = $('.chs.tissu'); for (const s of tis ? Z.filter((x) => !x.matches('.ch')).concat(tis) : Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const c = z.matches('.chs') ? chOn || $('.ch', z) : z, haut = z.matches('.hero,.chs') || (z.matches('.vh,.cv') && z.getBoundingClientRect().top > -innerHeight * .16), fd = c.dataset.b || c.dataset.f, k = fd + c.dataset.t + haut; if (k === vu) return; vu = k; tete.classList.toggle('libre', haut); tete.style.setProperty('--f', fd); tete.style.setProperty('--t', c.dataset.t); };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();

  // volet des chambres (ordinateur) et menu (téléphone)
  const vo = $('#volet'), vb = $('.nav-c button'), vc = $('.nav-c'); let vt; const volet = (on) => { clearTimeout(vt); if (on === !vo.hidden && on === vo.classList.contains('la')) return; vb.setAttribute('aria-expanded', on); if (on) { vo.hidden = false; vo.offsetWidth; } else vt = setTimeout(() => { vo.hidden = true; }, 450); vo.classList.toggle('la', on); tete.classList.toggle('voletee', on); };
  vb.addEventListener('click', () => volet(!vo.classList.contains('la'))); if (!doigt) { let e; const entre = () => { clearTimeout(e); e = setTimeout(() => volet(true), 90); }, sort = () => { clearTimeout(e); e = setTimeout(() => volet(false), 220); }; [vc, vo].forEach((x) => { x.addEventListener('mouseenter', entre); x.addEventListener('mouseleave', sort); }); }
  tete.addEventListener('focusout', (e) => { if (vo.classList.contains('la') && e.relatedTarget && !vo.contains(e.relatedTarget) && !vc.contains(e.relatedTarget)) volet(false); });
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; tete.classList.toggle('menuee', on); if (on) { mn.hidden = false; mn.offsetWidth; } else setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 650); mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (mn.classList.contains('la')) { menu(false); ob.focus(); } if (vo.classList.contains('la')) { volet(false); vb.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // ---------- la soie ----------
  const scenes = []; let film = null, lit = false;
  const attends = (im) => { im.loading = 'eager'; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };
  function scene(cv, dessin) { if (!cv || !bouge || !W) return null; const s = new W(cv, { rac, dpr: petit() ? 1.5 : 1.4 }); if (!s.ok) return null; film = W.video(rac); const o = { s, dessin, vis: false, p: [0, 0, 0], pc: [0, 0, 0] }; new IntersectionObserver((L) => L.forEach((e) => { o.vis = e.isIntersecting; joue(); }), { rootMargin: '10%' }).observe(cv); const h = cv.parentElement; if (!doigt) { h.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); o.pc[0] = e.clientX - r.left; o.pc[1] = e.clientY - r.top; o.pc[2] = 1; clearTimeout(o.t); o.t = setTimeout(() => { o.pc[2] = 0; }, 260); }); h.addEventListener('pointerleave', () => { o.pc[2] = 0; }); } scenes.push(o); return o; }
  const joue = () => { const v = scenes.some((s) => s.vis); if (v === lit || !film) return; lit = v; v ? film.v.play().catch(() => {}) : film.v.pause(); };
  if (G) G.ticker.add(() => { for (const o of scenes) if (o.vis && o.s.ok && !document.hidden) { const a = o.p, b = o.pc; if (a[2] < .01) { a[0] = b[0]; a[1] = b[1]; } a[0] += (b[0] - a[0]) * .09; a[1] += (b[1] - a[1]) * .09; a[2] += (b[2] - a[2]) * (b[2] ? .08 : .045); o.dessin(o.s, a); } });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { scenes.forEach((o) => { o.s.taille(); o.mesure && o.mesure(); }); }, 120); });
  const pret = () => Promise.race([Promise.all([film ? film.prete : 0, film && new Promise((r) => (film.v.readyState > 2 ? r() : film.v.addEventListener('canplay', r, { once: true })))]), new Promise((r) => setTimeout(r, 1500))]);

  // ouverture : le nom est imprimé sur la soie, on la tire, la maison est dessous
  const he = $('.hero'); if (he) {
    const im = $('.hero-i img'), h1 = $('h1', he), e = { t: 0, fini: false }, rose = W ? W.rvb('#dabdb6') : 0, perle = W ? W.rvb('#c3d0cd') : 0, encre = document.createElement('canvas');
    const o = scene($('canvas', he), (s, P) => { const r = he.getBoundingClientRect(), p = borne(-r.top / (r.height - s.h)), clair = p > .3 || !H.classList.contains('tiree'); if (clair !== he.clair) { he.clair = clair; he.dataset.t = clair ? '#17302e' : '#f6e9e4'; he.dataset.b = clair ? '#c3d0cd' : '#33221d'; barre(); } if (e.t < 1) return s.dessine({ A: encre, MA: -1, CA: rose, B: im, T: e.t, F: mix(.34, .045, e.t), D: [-1, -.32], P: [P[0], P[1], P[2] * .5] }); let F = mix(.045, .85, liss(0, .5, p)); F = mix(F, -.6, liss(.84, .99, p)); s.dessine({ A: im, CB: perle, T: liss(.12, .92, p) * .999 + (p > .92 ? .001 : 0), F, D: [-1, .4], P: [P[0], P[1], P[2] * .55] }); });
    if (!o) H.classList.add('sanssoie'); else {
      H.classList.add('soie'); const nom = () => { const a = h1.getBoundingClientRect(), b = o.s.cv.getBoundingClientRect(), c = getComputedStyle(h1), k = o.s.dpr, g = encre.getContext('2d'); encre.width = Math.round(o.s.w * k); encre.height = Math.round(o.s.h * k); g.scale(k, k); g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; g.letterSpacing = c.letterSpacing; g.fillStyle = 'rgba(23,48,46,.94)'; g.textBaseline = 'alphabetic'; const m = g.measureText('Organsin'), lh = parseFloat(c.lineHeight), as = m.fontBoundingBoxAscent, de = m.fontBoundingBoxDescent; g.fillText('Organsin', a.left - b.left, a.top - b.top + (lh - as - de) / 2 + as); };
      Promise.all([document.fonts.load('400 100px "Bodoni Moda"'), document.fonts.ready, attends(im), pret()]).then(() => { nom(); const c = new SplitText(h1, { type: 'chars', charsClass: 'c', aria: 'auto' }).chars; const tl = G.timeline({ delay: matchMedia('(max-width:820px)').matches ? .35 : .55 }); G.set(c, { opacity: 0 }); G.set(h1, { visibility: 'visible' }); tl.to(e, { t: 1, duration: 2.5, ease: 'power2.inOut' }).to(c, { opacity: 1, duration: .5, ease: 'none', stagger: { each: .1, from: 'end' } }, .62).fromTo('.hero-b>*', { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: .12, clearProps: 'transform' }, 1.5); tl.eventCallback('onComplete', () => H.classList.add('tiree')); if (scrollY > innerHeight * .5) tl.progress(1); });
      G.to('.hero-t', { opacity: 0, y: -70, ease: 'none', scrollTrigger: { trigger: he, start: 'top top', end: '+=52%', scrub: true } });
    }
  }

  // les six chambres : on tire l'étoffe, la suivante est dessous
  const cs = $('[data-chambres]'); if (cs) {
    const L = $$('.ch', cs), N = L.length, im = L.map((a) => $('.ch-p img', a)), coul = W ? L.map((a) => W.rvb(a.dataset.f)) : [], nv = $$('.chs-n a', cs), avant = W ? W.rvb('#c3d0cd') : 0, apres = W ? W.rvb('#dabdb6') : 0, PAS = 1.25, TR = .68; let R = [], cur = -1;
    const pos = () => (-cs.getBoundingClientRect().top / innerHeight) + .55, o = scene($('canvas', cs), (s, P) => {
      const u = pos(), i = borne(Math.floor(u / PAS), 0, N), l = u - i * PAS, T = borne(l / TR), t = T * T * (3 - 2 * T), g = i % 2 ? 1 : -1; const a = i - 1, F = i === 0 ? mix(-.6, .05, liss(0, .3, T)) : i === N ? mix(.05, -.6, liss(.72, 1, T)) : .05 + .16 * Math.sin(T * Math.PI);
      if (T >= 1 && i < N) s.dessine({ A: im[i], CA: coul[i], R: R[i], F: .05, P: [P[0], P[1], P[2] * .8] }); else s.dessine({ A: im[a] || null, B: im[i] || null, CA: coul[a] || avant, CB: coul[i] || apres, R: R[a], RB: R[i], T: Math.max(t, .0001), F, D: [g, i % 3 ? .34 : -.3], E: i ? 0 : -1, P: [P[0], P[1], P[2] * .6] });
      const on = T > .6 ? i : T < .3 ? a : -1; if (on !== cur) { cur = on; L.forEach((x, k) => { x.classList.toggle('on', k === on); x.inert = k !== on; }); } const q = T > .5 ? i : a, c = L[borne(q, 0, N - 1)], bord = q < 0 || q >= N; if (chOn !== (bord ? q : c)) { const d = bord ? { dataset: q < 0 ? { f: '#c3d0cd', t: '#17302e' } : { f: '#dabdb6', t: '#1b2a29' } } : c; chOn = d; cs.style.setProperty('--t', d.dataset.t); nv.forEach((x, k) => x.toggleAttribute('data-ici', !bord && k === q)); barre(); }
    });
    if (o) {
      cs.classList.add('tissu'); cs.style.height = `${(N * PAS + TR - .55 + 1) * 100}vh`; o.mesure = () => { const b = $('.chs-f', cs).getBoundingClientRect(); R = L.map((a) => { const r = $('.ch-p', a).getBoundingClientRect(); return [r.left - b.left, r.top - b.top, r.width, r.height]; }); }; o.mesure(); o.s.taille(); document.fonts.ready.then(o.mesure);
      L.forEach((x) => { x.inert = true; }); new IntersectionObserver((E, ob2) => { if (E.some((e) => e.isIntersecting)) { ob2.disconnect(); im.reduce((p, x) => p.then(() => attends(x)).then(() => new Promise((r) => setTimeout(() => { o.s.image(x); r(); }, 60))), Promise.resolve()); } }, { rootMargin: '180%' }).observe(cs);
      const vers = (k, v) => aller(cs.getBoundingClientRect().top + scrollY + (k * PAS + TR + .18 - .55) * innerHeight, v); nv.forEach((x, k) => x.addEventListener('click', (e) => { e.preventDefault(); vers(k); })); const ancre = () => { const k = L.findIndex((x) => '#' + x.id === location.hash); if (k >= 0) setTimeout(() => vers(k, 1), 60); }; ancre(); addEventListener('hashchange', ancre);
    }
  }

  // têtes de page : l'étoffe de la chambre se retire
  const vh = $('[data-tete]'); if (vh) {
    const im = $('img', vh), cad = vh.dataset.tete === 'cadre', e = { t: 0 }, c = W ? W.rvb(vh.dataset.f) : 0; let R = null; const o = scene($('canvas', vh), (s, P) => { const p = borne(-vh.getBoundingClientRect().top / s.h), pp = [P[0], P[1], P[2] * .8]; e.t < 1 ? s.dessine({ CA: c, B: im, CB: c, RB: R, T: Math.max(e.t, .0001), F: mix(.4, .045, e.t), D: [-1, -.35], E: cad ? 1 : 0, P: pp }) : s.dessine({ A: im, CA: c, R, F: .045 + liss(0, .8, p) * (cad ? .35 : .7), E: cad ? 1 : 0, P: pp }); });
    if (!o) H.classList.add('sanssoie'); else { H.classList.add('soie'); o.mesure = () => { if (!cad) return; const b = o.s.cv.getBoundingClientRect(), r = $('.cv-i', vh).getBoundingClientRect(); R = [r.left - b.left, r.top - b.top, r.width, r.height]; }; o.mesure(); Promise.all([document.fonts.ready, attends(im), pret()]).then(() => { o.mesure(); const T = cad ? [$('h1', vh), ...$$('.cv-b>*', vh)] : $$('.vh-t>*', vh); G.set(T, { visibility: 'visible' }); G.timeline({ delay: .2 }).to(e, { t: 1, duration: 1.9, ease: 'power2.inOut' }).fromTo(T, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .1, clearProps: 'transform' }, cad ? .1 : .9); }); }
  }
  if (!bouge) H.classList.add('sanssoie');

  // titres et photos
  if (bouge) {
    document.fonts.ready.then(() => { $$('[data-lignes],.ma-h h2,.ba-t h2,.bs-t h2,.qu-h h2,.da-t h2,.lc-h h1,.of h2,.eq-h h2,.me h2,.bn h2,.sn h2,.ql h2,.qt h2,.ih h1').forEach((t) => SplitText.create(t, { type: 'lines', mask: 'lines', linesClass: 'li', autoSplit: true, onSplit: (s) => G.from(s.lines, { yPercent: 104, duration: 1.3, ease: 'expo.out', stagger: .09, scrollTrigger: { trigger: t, start: 'top 87%', once: true } }) })); S.refresh(); });
    $$('[data-ph]').forEach((f, k) => { const i = $('img', f), d = k % 2; G.fromTo(i, { clipPath: d ? 'polygon(100% 0%,100% 0%,100% 100%,140% 100%)' : 'polygon(0% 0%,0% 0%,-40% 100%,0% 100%)' }, { clipPath: d ? 'polygon(-40% 0%,100% 0%,100% 100%,0% 100%)' : 'polygon(0% 0%,140% 0%,100% 100%,0% 100%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 84%', once: true }, onComplete: () => G.set(i, { clearProps: 'clipPath' }) }); });
    const b = $('.bs-i img'); if (b) G.fromTo(b, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.bs', start: 'top bottom', end: 'bottom top', scrub: true } }); const x = $('.cs-i img'); if (x) G.fromTo(x, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cs', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    const pn = $('.pied-n'); if (pn) G.from(pn, { yPercent: 50, ease: 'none', scrollTrigger: { trigger: pn, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  // séjours
  if (X) {
    $$('[data-barre]').forEach(X.barre); $$('[data-cal-chambre]').forEach(X.chambre); $$('[data-libre]').forEach((p) => { const i = X.idx(p.dataset.libre), n = X.prochaine(i); if (n < X.FIN) p.textContent = `Libre dès le ${X.dire(n)}`; });
    const da = $('[data-da]'); if (da) { const m = $('[data-da-mot]'), l = $('[data-da-libres]'), g = $('[data-da-go]'), s0 = X.lire(), ok = s0.a && s0.b && X.libres(s0.a, s0.b).length, st = ok ? { a: s0.a, b: s0.b } : { a: null, b: null }; da.textContent = ''; const maj = (t) => { m.textContent = t || X.guide(st); g.classList.toggle('attend', !st.b); g.href = X.url({ ...st, p: X.lire().p }); l.innerHTML = st.b ? X.libres(st.a, st.b, X.lire().p || 1).map((i) => `<a href="${X.url({ ...st, chambre: X.CH[i].slug, p: X.lire().p })}"><b>${X.CH[i].nom}</b><span>${X.euro(X.total(i, st.a, st.b, 2))}</span></a>`).join('') : ''; }; new X.Cal(da, { ...st, sur: (c, t) => { st.a = c.a; st.b = c.b; maj(t); if (st.b) X.ecrire(st); } }); maj(); }
    const f = $('[data-reserver]'); if (f) X.page(f, (r) => { const F = $('[data-fini]'); $('.rh').hidden = true; $('[data-fini-t]').textContent = X.nb(`${r.phrase}. À bientôt, ${r.nom.split(' ')[0]}.`); f.hidden = true; F.hidden = false; aller(0, 1); F.focus({ preventScroll: true }); S && S.refresh(); });
    if (f && S) new ResizeObserver(() => S.refresh()).observe(f);
  }
  $$('.fq details').forEach((d) => d.addEventListener('toggle', () => S && S.refresh()));
})();
