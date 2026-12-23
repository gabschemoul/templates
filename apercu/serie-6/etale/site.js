(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Sejour, M = window.Maree;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S, petit = () => innerWidth <= 820;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const aller = (y, vite) => (lenis ? lenis.scrollTo(y, { duration: vite ? 0 : 1.7, immediate: !!vite, force: true }) : scrollTo({ top: y, behavior: calme || vite ? 'auto' : 'smooth' }));

  // barre : transparente sur les photos plein cadre, de la couleur de la section ailleurs
  const tete = $('.tete'), Z = $$('[data-f]'); let vu = null;
  const barre = () => { const y = tete.offsetHeight * .6; let z = null; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const photo = z.matches('.hero,.vh,.et') || (z.matches('.mr:first-child') && $('.mr-v', z).getBoundingClientRect().bottom > y), k = z.dataset.f + z.dataset.t + photo; if (k === vu) return; vu = k; tete.classList.toggle('libre', photo); tete.style.setProperty('--f', z.dataset.f); tete.style.setProperty('--t', z.dataset.t); };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();

  // volet des chambres (ordinateur) et menu (téléphone)
  const vo = $('#volet'), vb = $('.nav-c button'), vc = $('.nav-c'); let vt; const volet = (on) => { clearTimeout(vt); if (on === !vo.hidden && on === vo.classList.contains('la')) return; vb.setAttribute('aria-expanded', on); if (on) { vo.hidden = false; vo.offsetWidth; } else vt = setTimeout(() => { vo.hidden = true; }, 550); vo.classList.toggle('la', on); tete.classList.toggle('voletee', on); };
  vb.addEventListener('click', () => volet(!vo.classList.contains('la'))); if (!doigt) { let e; const entre = () => { clearTimeout(e); e = setTimeout(() => volet(true), 90); }, sort = () => { clearTimeout(e); e = setTimeout(() => volet(false), 220); }; [vc, vo].forEach((x) => { x.addEventListener('mouseenter', entre); x.addEventListener('mouseleave', sort); }); }
  tete.addEventListener('focusout', (e) => { if (vo.classList.contains('la') && e.relatedTarget && !vo.contains(e.relatedTarget) && !vc.contains(e.relatedTarget)) volet(false); });
  if (!doigt) addEventListener('load', () => setTimeout(() => $$('img', vo).forEach((i) => { i.loading = 'eager'; }), 1800));
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; tete.classList.toggle('menuee', on); if (on) { mn.hidden = false; mn.offsetWidth; } else setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 800); mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (mn.classList.contains('la')) { menu(false); ob.focus(); } if (vo.classList.contains('la')) { volet(false); vb.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // ---------- la mer, à l'heure ----------
  const COTE = 4.6, HEURE = 36e5, JOUR = 864e5, metres = (h) => h.toFixed(1).replace('.', ',') + '\u00a0m', isoDe = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)), plus = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * JOUR).toISOString().slice(0, 10);
  const nomJour = (iso, court) => { const n = X.lit(iso), d = n - X.auj; return d === 0 ? 'aujourd\'hui' : d === 1 ? 'demain' : court ? X.dire(n, 1).replace(/ [^ ]+$/, '') : X.dire(n, 1); };
  const lie = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0] || ''), de = (iso) => { const a = M.minuit(iso); return ([x, y]) => (x < a ? `jusqu'à ${M.heure(y)}` : y > a + JOUR ? `à partir de ${M.heure(x)}` : `de ${M.heure(x)} à ${M.heure(y)}`); };
  // fenêtres sèches qui touchent une journée, bornes réelles même après minuit
  const secs = (iso, h0 = 0, h1 = 24) => { const a = M.minuit(iso); return M.passages(a - 10 * HEURE, a + 34 * HEURE, COTE).filter(([x, y]) => y > a + h0 * HEURE + 27e5 && x < a + h1 * HEURE - 27e5); };
  const suite = (t) => { const P = M.passages(t - 60e3, t + 26 * HEURE, COTE), sec = M.hauteur(t) < COTE, e = M.etales(t, t + 14 * HEURE)[0]; return { sec, fin: sec ? P[0][1] : P[0][0], h: M.hauteur(t), monte: e.haute, etale: e }; };
  const horloge = () => { const n = suite(Date.now()), t = n.sec ? `Route sèche jusqu'à ${M.heure(n.fin)}` : `Route sous l'eau jusqu'à ${M.heure(n.fin)}`; $$('[data-route]').forEach((r) => { $('span', r).textContent = t; r.style.setProperty('--eau', Math.round(borne((n.h - .4) / 9.4) * 100) + '%'); }); const p = $('[data-mer]'); if (p) p.textContent = `En ce moment, la mer ${n.monte ? 'monte' : 'descend'}. Elle sera ${n.monte ? 'pleine' : 'basse'} à ${M.heure(n.etale.t)}, à ${metres(n.etale.h)}.`; };
  horloge(); setInterval(horloge, 6e4);

  const polices = document.fonts ? Promise.all([document.fonts.load('100px Italiana', 'Étale'), document.fonts.ready]).catch(() => {}) : Promise.resolve();

  // ouverture : la photo se pose, le nom paraît, puis il descend moins vite que la page
  const he = $('.hero'); if (he && bouge) {
    const h1 = $('h1', he), im = $('.hero-i img'), bas = $$('.hero-p,.hero-b', he); G.set([h1, bas], { opacity: 0 });
    Promise.race([Promise.all([polices, im.decode ? im.decode().catch(() => {}) : 0]), new Promise((r) => setTimeout(r, 1500))]).then(() => { const tl = G.timeline(); tl.fromTo(im, { scale: 1.06 }, { scale: 1, duration: 3, ease: 'power2.out' }, 0).to(h1, { opacity: 1, duration: 1.8, ease: 'power1.out' }, .2).fromTo(bas, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .14, clearProps: 'transform' }, .9); if (scrollY > innerHeight * .5) tl.progress(1); });
    G.to(h1, { y: () => innerHeight * .16, ease: 'none', scrollTrigger: { trigger: he, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
  }

  // les chambres : la grande photo glisse à peine dans son cadre
  if (bouge) $$('.ch-1 img,.et-i img').forEach((x) => G.fromTo(x, { yPercent: -4, scale: 1.09 }, { yPercent: 4, scale: 1.09, ease: 'none', scrollTrigger: { trigger: x.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  if (bouge) $$('.ch').forEach((x) => { G.from([...$$('.ch-n>*,.ch-d,.ch-f', x)], { opacity: 0, y: 20, duration: 1.2, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity', scrollTrigger: { trigger: $('.ch-t', x), start: 'top 72%', once: true } }); });

  // têtes de page : la photo se pose, le texte arrive
  const vh = $('[data-tete]'); if (vh && bouge) { G.fromTo($('img', vh), { scale: 1.05 }, { scale: 1, duration: 2.6, ease: 'power2.out' }); G.from($$('.vh-t>*,.cv-t>*', vh), { opacity: 0, y: 22, duration: 1.2, ease: 'power3.out', stagger: .09, delay: .15, clearProps: 'transform,opacity' }); }

  // la marée du jour : la courbe, la route, la photo qui suit
  const mr = $('[data-maree]'); if (mr && X) {
    const auj = isoDe(Date.now()), rg = $('[data-heure]', mr), sv = $('[data-courbe]', mr), hx = $('[data-heures]', mr), pt = $('[data-point]', mr), B = $$('[data-pas]', mr), st = { j: 0 }; let a0 = 0; const yy = (h) => 74 - (h / 10.4) * 60;
    const point = () => { const t = a0 + rg.value * 6e4, h = M.hauteur(t), n = suite(t); pt.style.left = rg.value / 14.4 + '%'; pt.style.top = `calc((100% - 30px) * ${yy(h) / 100})`; $('[data-phrase]', mr).textContent = `À ${M.heure(t)}, il y a ${metres(h)} d'eau au port et la mer ${n.monte ? 'monte' : 'descend'}. ` + (n.sec ? `La route est sèche, vous avez jusqu'à ${M.heure(n.fin)}.` : `La route est dessous, elle revient à ${M.heure(n.fin)}.`); rg.setAttribute('aria-valuetext', `${M.heure(t)}, ${n.sec ? 'route sèche' : 'route sous l\'eau'}`); };
    const jour = () => { const iso = plus(auj, st.j); a0 = M.minuit(iso); $('[data-jour]', mr).textContent = maj1(nomJour(iso)); B[0].disabled = st.j <= 0; B[1].disabled = st.j >= 60; $('[data-passages]', mr).textContent = `À pied sec ${lie(secs(iso).map(de(iso)))}`; const P = []; for (let i = 0; i <= 144; i++) P.push([i / 144 * 1000, yy(M.hauteur(a0 + i * 6e5)) * 2]); const d = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), yc = yy(COTE) * 2; let g = '';
      M.passages(a0, a0 + JOUR, COTE).forEach(([x, y]) => { const u = (x - a0) / JOUR * 1000, v = (y - a0) / JOUR * 1000; g += `<path class="sec" d="M${[[u, yy(M.hauteur(x)) * 2], ...P.filter((q) => q[0] > u && q[0] < v), [v, yy(M.hauteur(y)) * 2]].map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')}"/>`; }); sv.innerHTML = `<path class="fd" d="${d}L1000 200L0 200Z"/><path class="ct" d="M0 ${yc}H1000"/><path class="tr1" d="${d}"/>${g}`;
      hx.innerHTML = [3, 6, 9, 12, 15, 18, 21].map((h) => `<span class="h" style="left:${h / .24}%">${h} h</span>`).join('') + `<span class="rt" style="top:calc((100% - 30px)*${yy(COTE) / 100})">la route</span>` + M.etales(a0, a0 + JOUR).filter((e) => e.t > a0 + 1.4 * HEURE && e.t < a0 + 22.6 * HEURE).map((e) => `<span class="e" style="left:${(e.t - a0) / JOUR * 100}%;top:calc((100% - 30px)*${(yy(e.h)) / 100} ${e.haute ? '- 32px' : '+ 32px'})"><b>${M.heure(e.t)}</b>${metres(e.h)}</span>`).join(''); point(); };
    B.forEach((b) => b.addEventListener('click', () => { st.j += +b.dataset.pas; jour(); })); const mnt = Math.round((Date.now() - M.minuit(auj)) / 6e4 / 5) * 5; rg.value = mnt; rg.addEventListener('input', () => { st.main = true; point(); }); jour();
    if (bouge) S.create({ trigger: $('.mr-c', mr), start: 'top 88%', once: true, onEnter: () => { if (st.main || st.j) return; const q = { v: Math.max(0, mnt - 400) }; G.to(q, { v: mnt, duration: 2.4, ease: 'power2.inOut', onUpdate: () => { if (st.main) return; rg.value = q.v; point(); } }); } });
    const sm = $('[data-semaine]'); if (sm) sm.innerHTML = [0, 1, 2, 3, 4, 5, 6].map((j) => { const iso = plus(auj, j), a = M.minuit(iso); return `<div class="sm-j"><b>${nomJour(iso, 1)}</b><span class="sm-b" aria-hidden="true">${M.passages(a, a + JOUR, COTE).map(([x, y]) => `<i style="left:${((x - a) / JOUR * 100).toFixed(1)}%;width:${((y - x) / JOUR * 100).toFixed(1)}%"></i>`).join('')}</span><span>${maj1(lie(secs(iso).map(de(iso))))}</span></div>`; }).join('');
  }

  // titres et photos
  if (bouge) {
    polices.then(() => { $$('.mo h2,.mr-h h2,.ta-t h2,.bn h2,.au-h h2,.da h2,.cd h2,.qs h2,.lc-h h1,.rh h1,.cp h2,.of h2,.tr h2,.eq-h h2,.gl h2,.tb h2,.tp>h2,.tm h2,.tc h2,.qp h2,.sm h2,.me h2,.cl-p,.cg-t h2').forEach((t) => SplitText.create(t, { type: 'lines', mask: 'lines', linesClass: 'li', autoSplit: true, onSplit: (s) => G.from(s.lines, { yPercent: 106, duration: 1.5, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: t, start: 'top 88%', once: true } }) })); S.refresh(); });
    // les photos se découvrent de haut en bas, d'un bord bien droit
    $$('[data-ph]').forEach((f) => { const i = $('img', f); G.fromTo(i, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 86%', once: true }, onComplete: () => G.set(i, { clearProps: 'clipPath' }) }); });
    [['.au-i img', '.au-i'], ['.tp-i img', '.tp-i']].forEach(([a, t]) => { const x = $(a); if (x) G.fromTo(x, { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    [['.mo-2', -70], ['.ta-r figure:nth-of-type(2)', -90], ['.bn-2', -80]].forEach(([s, y]) => { const x = $(s); if (x && !petit()) G.fromTo(x, { y: -y * .5 }, { y: y * .5, ease: 'none', scrollTrigger: { trigger: x, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  }

  // séjours
  if (X) {
    const dr = $$('[data-da-route]'); if (dr.length) addEventListener('sejour', (e) => { const { a, b } = e.detail; let t = ''; if (a) { const A = secs(X.iso(a), 9, 23); t = `Le ${X.dire(a, 1)}, la route est sèche ${lie(A.map(de(X.iso(a))))}.`; if (b) { const D = secs(X.iso(b), 7, 14); t += D.length ? ` Le matin du départ, ${lie(D.map(de(X.iso(b))))}.` : ' Le matin du départ elle est sous l\'eau, Louan vous ramène en canot.'; } } dr.forEach((p) => { p.textContent = t; }); });
    $$('[data-barre]').forEach(X.barre); $$('[data-cal-chambre]').forEach(X.chambre); $$('[data-libre]').forEach((p) => { const i = X.idx(p.dataset.libre), n = X.prochaine(i); if (n < X.FIN) p.textContent = `Libre dès le ${X.dire(n)}`; });
    const da = $('[data-da]'); if (da) { const m = $('[data-da-mot]'), l = $('[data-da-libres]'), g = $('[data-da-go]'), s0 = X.lire(), ok = s0.a && s0.b && X.libres(s0.a, s0.b).length, st = ok ? { a: s0.a, b: s0.b } : { a: null, b: null }; da.textContent = ''; const maj = (t) => { m.textContent = t || X.guide(st); g.classList.toggle('attend', !st.b); g.href = X.url({ ...st, p: X.lire().p }); l.innerHTML = st.b ? X.libres(st.a, st.b, X.lire().p || 1).map((i) => `<a href="${X.url({ ...st, chambre: X.CH[i].slug, p: X.lire().p })}"><b>${X.CH[i].nom}</b><span>${X.euro(X.total(i, st.a, st.b, 2))}</span></a>`).join('') : ''; }; new X.Cal(da, { ...st, sur: (c, t) => { st.a = c.a; st.b = c.b; maj(t); if (st.b) X.ecrire(st); } }); maj(); }
    const f = $('[data-reserver]'); if (f) X.page(f, (r) => { const F = $('[data-fini]'), A = secs(X.iso(r.a), 9, 23); $('.rh').hidden = true; $('[data-fini-t]').textContent = X.nb(`${r.phrase}. À bientôt, ${r.nom.split(' ')[0]}.`); $('[data-fini-r]').textContent = X.nb(`Le jour de votre arrivée, la route est sèche ${lie(A.map(de(X.iso(r.a))))}. En dehors de ces heures, Louan vient avec le canot.`); f.hidden = true; F.hidden = false; aller(0, 1); F.focus({ preventScroll: true }); S && S.refresh(); });
    if (f && S) new ResizeObserver(() => S.refresh()).observe(f);
  }
  $$('.fq details').forEach((d) => d.addEventListener('toggle', () => S && S.refresh()));

  // liens vers une partie de la même page
  $$('a[href*="#"]').forEach((a) => a.addEventListener('click', (e) => { const u = new URL(a.href), c = u.pathname === location.pathname && u.hash.length > 1 && document.getElementById(u.hash.slice(1)); if (!c || e.defaultPrevented) return; e.preventDefault(); history.replaceState(null, '', u.hash); aller(c.getBoundingClientRect().top + scrollY - (c.matches('.mr') ? 0 : tete.offsetHeight - 2)); const h = $('h1,h2', c) || c; h.tabIndex = -1; h.focus({ preventScroll: true }); }));
})();
