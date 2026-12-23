(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Sejour, E = window.Eau, M = window.Maree;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S, petit = () => innerWidth <= 820;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, maj1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const aller = (y, vite) => (lenis ? lenis.scrollTo(y, { duration: vite ? 0 : 1.7, immediate: !!vite, force: true }) : scrollTo({ top: y, behavior: calme || vite ? 'auto' : 'smooth' }));

  // barre : transparente sur les photos plein cadre, de la couleur de la section ailleurs
  const tete = $('.tete'), Z = $$('[data-f]'); let vu = null, chOn = null;
  const barre = () => { const y = tete.offsetHeight * .6, stage = $('.chs.maree'); let z = null; for (const s of stage ? Z.filter((x) => !x.matches('.ch')).concat(stage) : Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const c = z === stage ? chOn || $('.ch', z) : z, photo = z.matches('.hero,.vh') || (z.matches('.mr:first-child') && $('.mr-v', z).getBoundingClientRect().bottom > y), k = c.dataset.f + c.dataset.t + photo; if (k === vu) return; vu = k; tete.classList.toggle('libre', photo); tete.style.setProperty('--f', c.dataset.f); tete.style.setProperty('--t', c.dataset.t); };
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

  // ---------- les scènes d'eau ----------
  const scenes = []; const attends = (im) => { im.loading = 'eager'; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); };
  function scene(cv, pas) {
    if (!cv) return null; const e = bouge && E ? new E(cv, { dpr: petit() ? 1.6 : 1.3 }) : null; if (!e || !e.ok) { cv.style.display = 'none'; return null; }
    const o = { e, pas, vis: false }, h = cv.parentElement; new IntersectionObserver((L) => { o.vis = L[L.length - 1].isIntersecting; }, { rootMargin: '10%' }).observe(cv);
    // la main remue la surface quand elle passe tout près
    let py = null; h.addEventListener('pointermove', (v) => { if (!o.vis || e.niv === null) return; const r = cv.getBoundingClientRect(), x = v.clientX - r.left, y = v.clientY - r.top, s = e.y(x); if (py !== null && Math.abs(y - s) < 46) e.touche(x, borne((y - py) * .09, -3.4, 3.4), 4); py = y; }, { passive: true }); h.addEventListener('pointerleave', () => { py = null; });
    scenes.push(o); return o;
  }
  if (G) G.ticker.add((t, dt) => { if (document.hidden) return; for (const o of scenes) if (o.vis && o.e.ok) o.pas(o.e, Math.min(dt, 50) / 1000); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => scenes.forEach((o) => { o.e.taille(); o.mesure && o.mesure(); }), 120); });
  const rvb = E ? E.rvb : () => [0, 0, 0], NUIT = rvb('#0f1b1a'), VERT = [.125, .262, .242];
  // le nom, dessiné une fois, que l'eau déforme
  const encre = (e, el) => { const c = document.createElement('canvas'), g = c.getContext('2d'), s = getComputedStyle(el), a = el.getBoundingClientRect(), b = e.cv.getBoundingClientRect(), k = e.dpr; c.width = Math.round(e.w * k); c.height = Math.round(e.H * k); g.scale(k, k); g.font = `${s.fontSize} Italiana`; g.letterSpacing = s.letterSpacing; g.fillStyle = '#fff'; g.textAlign = 'center'; const m = g.measureText('Étale'), as = m.fontBoundingBoxAscent, ds = m.fontBoundingBoxDescent, lh = parseFloat(s.lineHeight); g.fillText('Étale', a.left - b.left + a.width / 2, a.top - b.top + (lh - as - ds) / 2 + as); c.neuf = true; return c; };
  const polices = document.fonts ? Promise.all([document.fonts.load('100px Italiana', 'Étale'), document.fonts.ready]).catch(() => {}) : Promise.resolve();

  // ouverture : la mer se retire et découvre l'île, puis elle remonte avec le défilement
  const he = $('.hero'); if (he) {
    const a = $('.hero-i img'), b = $('.hero-j img'), h1 = $('h1', he), f = $('.hero-f', he), hb = $$('.hero-p,.hero-b', he), hs = $('.hero-s', he), ent = { t: 0 }; let mk = null, pret = false;
    // le niveau de départ est celui de la vraie mer, à quelques pixels près
    const repos = () => mix(petit() ? .64 : .76, petit() ? .57 : .68, borne((M.hauteur(Date.now()) - .8) / 8.6));
    const o = scene($('canvas', f), (e, dt) => {
      if (!pret) return; const W = e.w, h = e.H, r = he.getBoundingClientRect(), p = borne(-r.top / (r.height - h)), n = mix(-.07 * h, mix(repos() * h, -.1 * h, liss(.02, .56, p)), ent.t); e.pas(dt, n);
      const fl = Math.max(W * b.naturalHeight / b.naturalWidth, h * 1.42), prof = liss(.5, 1, p); e.dessine({ A: { c: [.47, .51, .5], L: [{ im: a, r: [-36, 0, W + 72, h], pos: [.5, .62] }] }, B: { c: [.05, .13, .12], L: [{ im: b, r: [-36, n - fl * .035 - prof * h * .24, W + 72, fl], pos: [petit() ? .56 : .5, 0] }] }, F: 1, te: mix(.5, .86, liss(.4, .7, p)), eau: VERT, fin: NUIT, fi: liss(.88, 1, p), M: mk, ms: 1 - liss(.46, .66, p), mc: [.94, .965, .95] });
      const va = ent.t >= 1 ? 1 - liss(.015, .12, p) : -1; if (va >= 0 && va !== o.va) { o.va = va; hb.forEach((x) => { x.style.opacity = va; x.style.visibility = va < .02 ? 'hidden' : ''; }); f.style.setProperty('--ob', va); } const vs = liss(.5, .66, p); if (vs !== o.vs) { o.vs = vs; hs.style.opacity = vs; hs.style.visibility = vs > .01 ? 'visible' : ''; hs.style.transform = `translate3d(0,${((1 - vs) * 60).toFixed(1)}px,0)`; }
    });
    if (!o) H.classList.add('sansmer'); else {
      H.classList.add('mer'); o.mesure = () => { mk = encre(o.e, h1); };
      Promise.all([polices, attends(a), attends(b)]).then(() => { o.e.taille(); o.mesure(); pret = true; const tl = G.timeline({ delay: .15 }).to(ent, { t: 1, duration: 3, ease: 'power2.inOut' }).fromTo(hb, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .12, clearProps: 'transform' }, 2.1); if (scrollY > innerHeight * .4) tl.progress(1); });
    }
  } else if (!bouge) H.classList.add('sansmer');

  // les six chambres : l'eau monte, la suivante est dessous
  const cs = $('[data-chambres]'); if (cs) {
    const L = $$('.ch', cs), N = L.length, nv = $$('.chs-n a', cs), C = L.map((x) => rvb(x.dataset.f)), im = L.map((x) => [$('.ch-1 img', x), $('.ch-2 img', x)]), H0 = .35, PAS = 1.32, TR = .88; let R = [], fixe = -1, ici = -1, tn = '';
    const vus = (A) => L.forEach((x, k) => { const v = A.includes(k); x.classList.toggle('vu', v); x.inert = !(v && A.length === 1); if (A.length === 1) x.style.clipPath = ''; });
    const sc = (k) => ({ c: C[k], L: R[k].map((r, j) => r && { im: im[k][j], r, pos: j ? [.5, .5] : R.pos[k] }) });
    const o = scene($('canvas', cs), (e, dt) => {
      const u = -cs.getBoundingClientRect().top / innerHeight, i = borne(Math.floor((u - H0) / PAS), 0, N - 2), T = borne((u - H0 - i * PAS) / TR), h = e.H, sur = T <= 0 ? i : T >= 1 ? i + 1 : -1;
      if (sur >= 0) { const tout = im[sur].every((x, j) => !R[sur][j] || (x.complete && x.naturalWidth)); if (fixe !== sur || !o.net) { if (fixe !== sur) vus([sur]); fixe = sur; e.niv = null; e.h.fill(0); e.v.fill(0); e.e = 0; e.pas(.001, h + 90); e.dessine({ A: sc(sur), B: sc(sur), F: 0, te: 0 }); o.net = tout; } }
      else { if (fixe !== -2 - i) { fixe = -2 - i; o.net = false; vus([i, i + 1]); e.niv = null; } const n = mix(h + 44, -44, T), clair = liss(.6, 1, T); e.pas(dt, n); e.dessine({ A: sc(i), B: sc(i + 1), F: 1 - clair, te: .4 * (1 - clair), eau: VERT }); L[i].style.clipPath = e.bord(false); L[i + 1].style.clipPath = e.bord(true); }
      const mi = T > .5 ? i + 1 : i, hd = L[T > .93 ? i + 1 : i], bs = L[T > .09 ? i + 1 : i].dataset.t; if (mi !== ici) { ici = mi; nv.forEach((x, k) => x.toggleAttribute('data-ici', k === mi)); } if (bs !== tn) { tn = bs; cs.style.setProperty('--tn', bs); } if (hd !== chOn) { chOn = hd; barre(); }
    });
    if (o) {
      cs.classList.add('maree'); cs.style.height = `${(H0 + (N - 2) * PAS + TR + .5 + 1) * 100}vh`; o.mesure = () => { const b = $('.chs-f', cs).getBoundingClientRect(); R = L.map((x) => ['.ch-1', '.ch-2'].map((s) => { const q = $(s, x), r = q && q.getBoundingClientRect(); if (!r || r.width < 2) return null; const g = r.left - b.left < 2 ? 34 : 0, d = b.right - r.right < 2 ? 34 : 0; return [r.left - b.left - g, r.top - b.top, r.width + g + d, r.height]; })); R.pos = L.map((x) => getComputedStyle($('.ch-1 img', x)).objectPosition.split(' ').map((v) => parseFloat(v) / 100)); o.net = false; fixe = -1; }; o.e.taille(); o.mesure(); polices.then(o.mesure);
      new IntersectionObserver((V, ob2) => { if (V.some((v) => v.isIntersecting)) { ob2.disconnect(); im.flat().filter(Boolean).reduce((p, x) => p.then(() => attends(x)).then(() => new Promise((r) => setTimeout(() => { o.e.texture(x); o.net = false; r(); }, 40))), Promise.resolve()); } }, { rootMargin: '200%' }).observe(cs);
      const vers = (k, v) => aller(cs.getBoundingClientRect().top + scrollY + (k ? H0 + (k - 1) * PAS + TR + .2 : 0) * innerHeight, v); nv.forEach((x, k) => x.addEventListener('click', (e) => { e.preventDefault(); vers(k); })); const ancre = () => { const k = L.findIndex((x) => '#' + x.id === location.hash); if (k >= 0) setTimeout(() => vers(k, 1), 80); }; ancre(); addEventListener('hashchange', ancre);
    }
  }

  // têtes de page : l'eau se retire de la photo, elle revient quand on s'en va
  const vh = $('[data-tete]'); if (vh) {
    const im = $('img', vh), cad = vh.dataset.tete === 'cadre', tx = $('.vh-t,.cv-t', vh), ent = { t: 0 }, c = rvb(vh.dataset.f); let R = null, pret = false, clip = '';
    const o = scene($('canvas', vh), (e, dt) => { if (!pret) return; const h = e.H, r = vh.getBoundingClientRect(), p = borne(-r.top / h), n = ent.t < 1 ? mix(-.08 * h, h * 1.07, ent.t) : cad ? h * 1.07 : h * 1.07 - liss(.1, 1, p) * h * .8; if (ent.t >= 1 && n > h * 1.05 && o.net) return; e.pas(dt, n); const L = [{ im, r: R || [-36, 0, e.w + 72, h], pos: o.pos }]; e.dessine({ A: { c, L }, B: { c, L }, F: 1, te: ent.t < 1 ? .55 : .9, eau: VERT }); o.net = ent.t >= 1 && n > h * 1.05; const q = n > h + 30 ? '' : e.bord(false); if (q !== clip) { clip = q; tx.style.clipPath = q; } });
    if (o) { H.classList.add('mer'); o.mesure = () => { const b = o.e.cv.getBoundingClientRect(), r = $('.cv-i,.vh-i', vh).getBoundingClientRect(); R = cad ? [r.left - b.left, r.top - b.top, r.width, r.height] : null; o.pos = getComputedStyle(im).objectPosition.split(' ').map((v) => parseFloat(v) / 100); o.net = false; }; tx.style.clipPath = 'inset(0 0 100% 0)'; Promise.all([polices, attends(im)]).then(() => { o.e.taille(); o.mesure(); pret = true; G.to(ent, { t: 1, duration: cad ? 2.6 : 2.9, delay: .1, ease: 'power2.inOut', onComplete: () => { o.net = false; } }); }); }
  }

  // la marée du jour : la courbe, la route, la photo qui suit
  const mr = $('[data-maree]'); if (mr && X) {
    const auj = isoDe(Date.now()), rg = $('[data-heure]', mr), sv = $('[data-courbe]', mr), hx = $('[data-heures]', mr), pt = $('[data-point]', mr), B = $$('[data-pas]', mr), st = { j: 0, h: 1 }; let a0 = 0; const yy = (h) => 74 - (h / 10.4) * 60;
    const point = () => { const t = a0 + rg.value * 6e4, h = M.hauteur(t), n = suite(t); st.h = h; pt.style.left = rg.value / 14.4 + '%'; pt.style.top = `calc((100% - 30px) * ${yy(h) / 100})`; $('[data-phrase]', mr).textContent = `À ${M.heure(t)}, il y a ${metres(h)} d'eau au port et la mer ${n.monte ? 'monte' : 'descend'}. ` + (n.sec ? `La route est sèche, vous avez jusqu'à ${M.heure(n.fin)}.` : `La route est dessous, elle revient à ${M.heure(n.fin)}.`); rg.setAttribute('aria-valuetext', `${M.heure(t)}, ${n.sec ? 'route sèche' : 'route sous l\'eau'}`); };
    const jour = () => { const iso = plus(auj, st.j); a0 = M.minuit(iso); $('[data-jour]', mr).textContent = maj1(nomJour(iso)); B[0].disabled = st.j <= 0; B[1].disabled = st.j >= 60; $('[data-passages]', mr).textContent = `À pied sec ${lie(secs(iso).map(de(iso)))}`; const P = []; for (let i = 0; i <= 144; i++) P.push([i / 144 * 1000, yy(M.hauteur(a0 + i * 6e5)) * 2]); const d = P.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), yc = yy(COTE) * 2; let g = '';
      M.passages(a0, a0 + JOUR, COTE).forEach(([x, y]) => { const u = (x - a0) / JOUR * 1000, v = (y - a0) / JOUR * 1000; g += `<path class="sec" d="M${[[u, yy(M.hauteur(x)) * 2], ...P.filter((q) => q[0] > u && q[0] < v), [v, yy(M.hauteur(y)) * 2]].map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L')}"/>`; }); sv.innerHTML = `<path class="fd" d="${d}L1000 200L0 200Z"/><path class="ct" d="M0 ${yc}H1000"/><path class="tr1" d="${d}"/>${g}`;
      hx.innerHTML = [3, 6, 9, 12, 15, 18, 21].map((h) => `<span class="h" style="left:${h / .24}%">${h} h</span>`).join('') + `<span class="rt" style="top:calc((100% - 30px)*${yy(COTE) / 100})">la route</span>` + M.etales(a0, a0 + JOUR).filter((e) => e.t > a0 + 1.4 * HEURE && e.t < a0 + 22.6 * HEURE).map((e) => `<span class="e" style="left:${(e.t - a0) / JOUR * 100}%;top:calc((100% - 30px)*${(yy(e.h)) / 100} ${e.haute ? '- 32px' : '+ 32px'})"><b>${M.heure(e.t)}</b>${metres(e.h)}</span>`).join(''); point(); };
    B.forEach((b) => b.addEventListener('click', () => { st.j += +b.dataset.pas; jour(); })); const mnt = Math.round((Date.now() - M.minuit(auj)) / 6e4 / 5) * 5; rg.value = mnt; rg.addEventListener('input', () => { st.main = true; point(); }); jour();
    const im = $('.mr-i img', mr); let nv = null; const o = scene($('canvas', mr), (e, dt) => { if (!im.complete || !im.naturalWidth) return; const W = e.w, h = e.H, q = st.h < COTE ? mix(1.05, .8, (st.h - .5) / (COTE - .5)) : mix(.8, .47, (st.h - COTE) / 5.2); nv = nv === null ? h * 1.05 : nv + (q * h - nv) * .055; e.pas(dt, nv); const L = [{ im, r: [-36, 0, W + 72, h], pos: [.5, .6] }]; e.dessine({ A: { c: [.4, .45, .44], L }, B: { c: [.06, .14, .13], L }, F: 1, te: .72, eau: VERT }); });
    if (o) { H.classList.add('mer'); attends(im); S.create({ trigger: $('.mr-c', mr), start: 'top 88%', once: true, onEnter: () => { if (st.main || st.j) return; const q = { v: Math.max(0, mnt - 400) }; G.to(q, { v: mnt, duration: 3.2, ease: 'power2.inOut', onUpdate: () => { if (st.main) return; rg.value = q.v; point(); } }); } }); } else $('.mr-i', mr).style.opacity = 1;
    const sm = $('[data-semaine]'); if (sm) sm.innerHTML = [0, 1, 2, 3, 4, 5, 6].map((j) => { const iso = plus(auj, j), a = M.minuit(iso); return `<div class="sm-j"><b>${nomJour(iso, 1)}</b><span class="sm-b" aria-hidden="true">${M.passages(a, a + JOUR, COTE).map(([x, y]) => `<i style="left:${((x - a) / JOUR * 100).toFixed(1)}%;width:${((y - x) / JOUR * 100).toFixed(1)}%"></i>`).join('')}</span><span>${maj1(lie(secs(iso).map(de(iso))))}</span></div>`; }).join('');
  }

  // pied : le nom flotte à la hauteur de la vraie mer
  const pe = $('.pied-e'); if (pe) { const im = $('.pied-i img', pe), pn = $('.pied-n', pe); let mk = null, v0 = scrollY; const o = scene($('canvas', pe), (e, dt) => { if (!mk || !im.complete || !im.naturalWidth) return; const W = e.w, h = e.H, n = h * mix(.7, .4, borne((M.hauteur(Date.now()) - .8) / 8.6)) + borne((scrollY - v0) * .5, -40, 40); v0 += (scrollY - v0) * .12; o.n = o.n === undefined ? n : o.n + (n - o.n) * .08; e.pas(dt, o.n); const fl = Math.max(W * im.naturalHeight / im.naturalWidth, h); e.dessine({ A: { c: NUIT, L: [] }, B: { c: NUIT, L: [{ im, r: [-36, o.n - fl * .035, W + 72, fl], pos: [.5, 0] }] }, F: 1, te: .9, eau: VERT, M: mk, mc: [.874, .906, .886] }); }); if (o) { H.classList.add('mer'); $('.pied-i', pe).hidden = false; $('.pied-i', pe).style.opacity = 0; o.mesure = () => { mk = encre(o.e, pn); }; polices.then(() => { o.e.taille(); o.mesure(); }); new IntersectionObserver((L, q) => { if (L.some((x) => x.isIntersecting)) { q.disconnect(); attends(im); } }, { rootMargin: '80%' }).observe(pe); } else pe.classList.add('fixe'); }

  // titres et photos
  if (bouge) {
    polices.then(() => { $$('.mo h2,.mr-h h2,.ta-t h2,.bn h2,.au-h h2,.da h2,.cd h2,.qs h2,.lc-h h1,.rh h1,.cp h2,.of h2,.tr h2,.eq-h h2,.gl h2,.tb h2,.tp>h2,.tm h2,.tc h2,.qp h2,.sm h2,.me h2,.cl-p,.cg-t h2').forEach((t) => SplitText.create(t, { type: 'lines', mask: 'lines', linesClass: 'li', autoSplit: true, onSplit: (s) => G.from(s.lines, { yPercent: 106, duration: 1.5, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: t, start: 'top 88%', once: true } }) })); S.refresh(); });
    // chaque photo sort de l'eau : le bord ondule en descendant
    $$('[data-ph]').forEach((f, k) => { const i = $('img', f), q = { n: -8 }, peint = () => { const am = 3.4 * Math.sin(Math.PI * borne((q.n + 8) / 116)), P = []; for (let j = 14; j >= 0; j--) P.push(`${(j / 14 * 100).toFixed(1)}% ${(q.n + am * Math.sin(j * .92 + k * 1.7 + q.n * .055)).toFixed(2)}%`); i.style.clipPath = `polygon(0% -1%,100% -1%,${P.join(',')})`; }; peint(); G.to(q, { n: 108, duration: 1.9, ease: 'power2.inOut', onUpdate: peint, onComplete: () => { i.style.clipPath = ''; }, scrollTrigger: { trigger: f, start: 'top 86%', once: true } }); });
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
