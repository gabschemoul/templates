(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Sejour;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S, petit = () => innerWidth <= 820;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const aller = (y, vite) => (lenis ? lenis.scrollTo(y, { duration: vite ? 0 : 1.6, immediate: !!vite, force: true }) : scrollTo({ top: y, behavior: calme || vite ? 'auto' : 'smooth' }));

  // barre : transparente sur les photos, teintée ailleurs
  const tete = $('.tete'), Z = $$('[data-f]'); let vu = null;
  const barre = () => { const y = tete.offsetHeight * .6; let z = null; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const r = z.getBoundingClientRect(), haut = z.matches('.hero') ? r.bottom > innerHeight * .3 : z.matches('.vh,.cv') && r.top > -innerHeight * .16, fd = z.dataset.b || z.dataset.f, k = fd + z.dataset.t + haut; if (k === vu) return; vu = k; tete.classList.toggle('libre', haut); tete.style.setProperty('--f', fd); tete.style.setProperty('--t', z.dataset.t); };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();

  // volet des chambres (ordinateur) et menu (téléphone)
  const vo = $('#volet'), vb = $('.nav-c button'), vc = $('.nav-c'); let vt; const volet = (on) => { clearTimeout(vt); if (on === !vo.hidden && on === vo.classList.contains('la')) return; vb.setAttribute('aria-expanded', on); if (on) { vo.hidden = false; vo.offsetWidth; } else vt = setTimeout(() => { vo.hidden = true; }, 450); vo.classList.toggle('la', on); tete.classList.toggle('voletee', on); };
  vb.addEventListener('click', () => volet(!vo.classList.contains('la'))); if (!doigt) { let e; const entre = () => { clearTimeout(e); e = setTimeout(() => volet(true), 90); }, sort = () => { clearTimeout(e); e = setTimeout(() => volet(false), 220); }; [vc, vo].forEach((x) => { x.addEventListener('mouseenter', entre); x.addEventListener('mouseleave', sort); }); }
  tete.addEventListener('focusout', (e) => { if (vo.classList.contains('la') && e.relatedTarget && !vo.contains(e.relatedTarget) && !vc.contains(e.relatedTarget)) volet(false); });
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; tete.classList.toggle('menuee', on); if (on) { mn.hidden = false; mn.offsetWidth; } else setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 650); mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (mn.classList.contains('la')) { menu(false); ob.focus(); } if (vo.classList.contains('la')) { volet(false); vb.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // ouverture : la photo se pose, le nom monte, un fil se tend dessous
  const he = $('.hero'); if (he && bouge) {
    const h1 = $('h1', he), im = $('.hero-i img'), bas = $$('.hero-b>*', he); G.set([h1, bas], { opacity: 0 });
    Promise.race([Promise.all([document.fonts.load('400 100px "Bodoni Moda"'), document.fonts.ready, im.decode ? im.decode().catch(() => {}) : 0]), new Promise((r) => setTimeout(r, 1500))]).then(() => { const c = new SplitText(h1, { type: 'chars', charsClass: 'c', aria: 'auto' }).chars; G.set(h1, { opacity: 1 }); const tl = G.timeline({ onComplete: () => S.refresh() }); tl.fromTo(im, { scale: 1.07 }, { scale: 1, duration: 2.6, ease: 'power2.out' }, 0).from(c, { opacity: 0, y: '.12em', duration: 1.3, ease: 'power3.out', stagger: .055 }, .15).fromTo('.hero-l', { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: 'power2.inOut' }, .5).fromTo(bas, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: .12, clearProps: 'transform' }, 1); if (scrollY > innerHeight * .5) tl.progress(1); });
    G.fromTo('.hero-i', { yPercent: 0 }, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: he, start: 'top top', end: 'bottom top', scrub: true } });
  }

  // les six chambres : des étoffes pliées, chacune se pose sur la précédente
  const cs = $('.chs[data-chambres]'); if (cs) {
    const L = $$('.ch', cs), nv = $$('.chs-n a', cs), bn = $('.chs-n', cs); let ici = -1, enc = '';
    const pose = () => { if (bouge) L.forEach((x) => { x.style.top = `${Math.min(0, innerHeight - x.offsetHeight)}px`; }); };
    const haut = (k) => cs.getBoundingClientRect().top + scrollY + L.slice(0, k).reduce((n, x) => n + x.offsetHeight, 0), vers = (k, v) => aller(haut(k), v);
    const suit = () => { const T = L.map((x) => x.getBoundingClientRect().top), sous = (y) => T.reduce((k, t, i) => (t <= y ? i : k), 0), k = sous(innerHeight * .5), e = L[sous(innerHeight - bn.offsetHeight / 2)].dataset; if (k !== ici) { ici = k; nv.forEach((x, j) => x.toggleAttribute('data-ici', j === k)); } if (e !== enc) { enc = e; bn.style.setProperty('--t', e.t); bn.style.setProperty('--f', e.f); } };
    if (bouge) cs.classList.add('pile'); pose(); suit(); addEventListener('scroll', suit, { passive: true }); addEventListener('resize', () => { pose(); suit(); }); addEventListener('load', () => { pose(); suit(); });
    nv.forEach((x, k) => x.addEventListener('click', (e) => { e.preventDefault(); vers(k); history.replaceState(null, '', x.hash); })); const ancre = () => { const k = L.findIndex((x) => '#' + x.id === location.hash); if (k >= 0) setTimeout(() => vers(k, 1), 80); }; ancre(); addEventListener('hashchange', ancre);
    if (bouge) L.forEach((x) => { G.from($$('.ch-t>*', x), { opacity: 0, y: 22, duration: 1.1, ease: 'power3.out', stagger: .07, clearProps: 'transform,opacity', scrollTrigger: { trigger: x, start: 'top 46%', once: true } }); });
  }

  // têtes de page : la photo se pose, le texte arrive
  const vh = $('[data-tete]'); if (vh && bouge) { const im = $('img', vh), T = vh.dataset.tete === 'cadre' ? [$('h1', vh), ...$$('.cv-b>*', vh)] : $$('.vh-t>*', vh); G.fromTo(im, { scale: 1.06 }, { scale: 1, duration: 2.4, ease: 'power2.out' }); G.from(T, { opacity: 0, y: 24, duration: 1.2, ease: 'power3.out', stagger: .1, delay: .15, clearProps: 'transform,opacity' }); }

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
