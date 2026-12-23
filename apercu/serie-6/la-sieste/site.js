(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Sejour, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, bouge = !calme, petit = () => innerWidth <= 820;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t, io = (q) => (q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2), lie = (L) => (L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0] || '');
  if (bouge) H.classList.add('anim');
  const lenis = bouge && !doigt && window.Lenis ? new Lenis({ lerp: .1 }) : null;
  const tween = (ms, f) => new Promise((r) => { const a = performance.now(), p = (n) => { const q = borne((n - a) / ms); if (f(io(q)) === false) return r(false); if (q < 1) requestAnimationFrame(p); else r(true); }; requestAnimationFrame(p); });

  // ---------- les lames ----------
  function lames(h, n) {
    const d = document.createElement('div'); d.className = 'lames'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join(''); h.append(d); const L = [...d.children], o = { d, t: 0, id: 0 };
    // t : 0 fermé, 1 ouvert. sens : 1 commence par le bas. et : décalage entre la première et la dernière
    o.pose = (t, et = .8, sens = 0) => { o.t = t; d.hidden = t >= 1; if (t >= 1) return; for (let i = 0; i < n; i++) { const r = (sens ? n - 1 - i : i) / (n - 1), q = borne(t * (1 + et) - r * et); L[i].style.transform = q ? `perspective(700px) rotateX(${(q * 90).toFixed(2)}deg)` : ''; L[i].style.setProperty('--o1', (q * .62).toFixed(3)); } };
    return o;
  }
  const hote = (el) => { if (el._h) return el._h; let h = el; const im = $('img', el); if (im && $('figcaption', el)) { h = document.createElement('span'); h.style.display = 'block'; im.before(h); h.append(im); } if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; h.style.overflow = 'hidden'; return (el._h = h); };
  const store = (el) => { const h = hote(el); return h._l || (h._l = lames(h, borne(Math.round(h.clientHeight / 44), 7, 20))); };
  const ouvre = async (el, ms = 900) => { const l = store(el), id = ++l.id, t0 = l.t; await tween(ms * (1 - t0), (q) => (l.id === id ? l.pose(mix(t0, 1, q)) : false)); };
  const claque = async (el, au) => { const l = store(el), id = ++l.id; if (l.d.hidden) l.t = 1; const t0 = l.t; if (!await tween(360 * t0 + 10, (q) => (l.id === id ? l.pose(t0 * (1 - q), .7) : false))) return; await au(); if (l.id === id) await ouvre(el, 760); };
  const charge = (im) => { im.loading = 'eager'; return Promise.race([im.decode ? im.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]); };

  // photos encadrées : une persienne fermée qui s'ouvre à l'arrivée
  if (bouge) {
    const loin = new IntersectionObserver((V) => V.forEach((v) => { if (v.isIntersecting) { loin.unobserve(v.target); store(v.target).pose(0); } }), { rootMargin: '30% 0px 45%' }), pres = new IntersectionObserver((V) => V.forEach((v) => { if (v.isIntersecting && v.intersectionRatio > .16) { pres.unobserve(v.target); ouvre(v.target, 1150); } }), { threshold: [.17, .4] });
    $$('[data-lame],.cb [data-vues]').forEach((e) => { loin.observe(e); pres.observe(e); });
    const tv = new IntersectionObserver((V) => V.forEach((v) => { if (!v.isIntersecting) return; tv.unobserve(v.target); const t = v.target; setTimeout(() => t.classList.add('vuu'), t.closest('.hero,.ct,.in,.rh') ? 620 : 60); setTimeout(() => t.classList.add('net'), 2400); }), { rootMargin: '0px 0px -8%' }); $$('.vt').forEach((t) => tv.observe(t));
  }
  // changer de vue
  $$('[data-vues]').forEach((v) => { const z = v.closest('section,article'), B = $$('.vu-m button', z), I = $$('img', v); if (!B.length) return; let ici = 0; const pre = () => I.forEach((i) => { i.loading = 'eager'; }); if (!doigt) B[0].parentElement.addEventListener('pointerenter', pre, { once: true }); B[0].parentElement.addEventListener('focusin', pre, { once: true });
    B.forEach((b, k) => b.addEventListener('click', () => { if (k === ici) return; ici = k; B.forEach((x, j) => x.setAttribute('aria-pressed', j === k)); const met = () => I.forEach((x, j) => x.classList.toggle('la', j === k)); if (!bouge) { charge(I[k]).then(met); return; } claque(v, async () => { await charge(I[k]); met(); }); })); });
  // les sorties : la photo du milieu suit la ligne
  $$('[data-lieux]').forEach((g) => { const c = $('.cp-i', g), I = $$('img', c), B = $$('[data-lieu]', g); let ici = 0, t; const va = (k) => { B.forEach((b) => b.parentElement.classList.toggle('ici', +b.dataset.lieu === k)); if (k === ici || petit()) return; ici = k; const met = () => I.forEach((x, j) => x.classList.toggle('la', j === k)); if (!bouge) { charge(I[k]).then(met); return; } claque(c, async () => { await charge(I[k]); met(); }); }; if (!petit()) va(0), B.forEach((b) => b.parentElement.classList.toggle('ici', b.dataset.lieu === '0')); B.forEach((b) => { const k = +b.dataset.lieu, l = b.parentElement; if (!doigt) { l.addEventListener('mouseenter', () => { clearTimeout(t); t = setTimeout(() => va(k), 110); }); l.addEventListener('mouseleave', () => clearTimeout(t)); } b.addEventListener('click', () => va(k)); b.addEventListener('focus', () => va(k)); }); });

  // ---------- la lumière ----------
  const REG = { mi: { a: .5, b: 0, f: 0, s: .28, i: 1 }, fermees: { a: 0, b: 0, f: 0, s: .5, i: 1 }, rabat: { a: .5, b: 0, f: 1, s: .27, i: 1 }, ouvertes: { a: 1, b: 1, f: 0, s: .12, i: .9 }, sombre: { a: .2, b: 0, f: 0, s: .2, i: .5 }, doux: { a: .55, b: 0, f: 0, s: .13, i: .6 }, photo: { a: .5, b: 0, f: 0, s: .12, i: .8 }, nul: { a: .5, b: 0, f: 0, s: 0, i: 0 } };
  const cv = $('.lum'), L = window.Lumiere ? new Lumiere(cv) : null, gl = !!(L && L.ok); if (!gl) H.classList.add('sansgl');
  let regle = null, forceK = null, forceR = null, ouvert = false; try { ouvert = sessionStorage.getItem('persiennes') === '1'; } catch {}
  const PB = $$('[data-persiennes]'), dis = () => PB.forEach((b) => { b.setAttribute('aria-pressed', ouvert); $('span', b).textContent = ouvert ? 'Fermer les persiennes' : 'Ouvrir les persiennes'; b.setAttribute('aria-label', $('span', b).textContent); }); dis();
  PB.forEach((b) => b.addEventListener('click', () => { ouvert = !ouvert; try { sessionStorage.setItem('persiennes', ouvert ? '1' : '0'); } catch {} dis(); sale = true; }));
  const rg = $('[data-reglages]'); if (rg) { const B = $$('[data-regle]', rg), P = $$('[data-dit]', rg); B.forEach((b) => b.addEventListener('click', () => { regle = b.dataset.regle; B.forEach((x) => x.setAttribute('aria-pressed', x === b)); P.forEach((p) => { p.hidden = p.dataset.dit !== regle; }); sale = true; })); }

  // ---------- mesures, une fois par changement de taille ----------
  let vh = innerHeight, haut = 0, sale = true, yS = -1; const tete = $('.tete'), ouv = $('[data-ouverture]'), ds = $('[data-dix7]'), ri = $('[data-journal]'), hz = $('[data-horloge]'), Z = $$('main>section,main>article,.pied').filter((s) => s.dataset.f), CT = $$('[data-c]'), vus = new Set();
  let sec = [], hrs = [], seq = null, dix = null; const top = (e) => e.getBoundingClientRect().top + scrollY;
  if (!doigt) { const cx = new IntersectionObserver((V) => V.forEach((v) => { vus[v.isIntersecting ? 'add' : 'delete'](v.target); sale = true; }), { rootMargin: '4%' }); CT.forEach((c) => cx.observe(c)); }
  if (ouv && bouge) {
    ouv.classList.add('seq'); const f = $('.ouv-f', ouv), fen = $('.fen', f); seq = { f, fen, h: $('.hero', f), t: $('.hero-t', f), b: $('.hero-b', f), p: $('.ouv-p', f), m: $('.mot', f), lf: lames(fen, petit() ? 11 : 13), lp: lames(f, petit() ? 20 : 17), rep: 0, u: -1 }; seq.lf.pose(0, 0); seq.lp.pose(1);
    setTimeout(() => tween(1500, (q) => { seq.rep = q * .66; seq.u = -1; sale = true; }), 1000);
  }
  if (ds && bouge) { ds.classList.add('seq2'); dix = { f: $('.ds-f', ds), p: $$('.ds-p>span', ds), l: lames($('.ds-f', ds), petit() ? 20 : 17), u: -1 }; dix.l.pose(0); dix.p[1].style.opacity = 0; }
  const mesure = () => {
    vh = seq ? seq.f.clientHeight : innerHeight; haut = tete.offsetHeight; sec = Z.map((s) => { const a = top(s); return { s, a, b: a + s.offsetHeight }; });
    if (seq) { const F = seq.fen.style; ['--g', '--h', '--dr', '--b'].forEach((k) => F.removeProperty(k)); const s = getComputedStyle(seq.fen); seq.r = [s.left, s.top, s.right, s.bottom].map(parseFloat); seq.a = top(ouv); seq.u = -1; }
    hrs = $$('[data-h]').filter((e) => !(seq && ouv.contains(e))).map((e) => [top(e) - vh * .6, +e.dataset.h]); if (seq) hrs.unshift([seq.a, 14], [seq.a + vh * 1.9, 14.05]); if (dix) dix.a = top(ds); if (ri) ri._l = $$('li', ri).map((l) => ({ l, y: top(l) + l.offsetHeight / 2 }));
    if (gl) { L.ech = petit() ? 1.2 * (L.red || 1) : Math.min(.8, 1500 / innerWidth) * (L.red || 1); L.taille(); } yS = -1; sale = true;
  };
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(mesure, 90); }); new ResizeObserver(() => { clearTimeout(rz); rz = setTimeout(mesure, 60); }).observe($('main')); if (document.fonts) document.fonts.ready.then(mesure);

  // ---------- à chaque défilement ----------
  const joue = (u) => {
    const S = seq; if (Math.abs(u - S.u) < .0004) return; S.u = u; const e = liss(.02, .92, u), F = S.fen.style, r = S.r; F.setProperty('--g', r[0] * (1 - e) + 'px'); F.setProperty('--h', r[1] * (1 - e) + 'px'); F.setProperty('--dr', r[2] * (1 - e) + 'px'); F.setProperty('--b', r[3] * (1 - e) + 'px'); F.setProperty('--ca', 1 - liss(.55, .9, u)); S.lf.pose(mix(S.rep, 1, liss(.02, .55, u)), 0);
    const o = 1 - liss(.06, .3, u); S.b.style.opacity = S.t.style.opacity = o; S.b.style.visibility = S.t.style.visibility = o < .02 ? 'hidden' : '';
    S.p.style.opacity = liss(.86, 1.06, u) * (1 - liss(1.62, 1.72, u)); [...S.p.children].forEach((x, k) => { x.style.transform = `translate3d(0,${((1 - liss(.8 + k * .1, 1.12 + k * .1, u)) * 60).toFixed(1)}px,0)`; });
    const f = liss(1.24, 1.74, u), g = liss(1.84, 2.42, u); S.lp.pose(u < 1.24 || g >= 1 ? 1 : g > 0 ? g : 1 - f, .9); const m = u > 1.79; if (m !== S.m_) { S.m_ = m; S.m.style.visibility = m ? 'visible' : ''; S.fen.style.visibility = S.h.style.visibility = m ? 'hidden' : ''; S.p.style.visibility = m ? 'hidden' : ''; if (!m) S.fen.style.visibility = ''; }
  };
  let bA = '', kA = -1; const peint = (cle, f, t, libre) => { if (cle === bA) return; bA = cle; tete.classList.toggle('libre', libre); tete.style.setProperty('--f', f); tete.style.setProperty('--t', t); };
  const barre = (y) => {
    const q = y + haut * .6, z = sec.find((s) => s.a <= q && s.b > q) || (ouv && sec[0] && q < sec[0].a ? null : sec[0]); if (!z) { if (ouv) { const h = $('.hero', ouv); peint('h', h.dataset.f, h.dataset.t, !!seq); } return; } const s = z.s, photo = s.matches('.vh,.ds');
    peint(s.dataset.f + photo + s.dataset.t, s.dataset.f, s.dataset.t, photo);
  };
  const defile = (y) => {
    const u = seq ? (y - seq.a) / vh : 0, dedans = seq && y < seq.a + ouv.offsetHeight - haut * .6;
    if (seq && u < 3.4) joue(borne(u, 0, 3.3)); if (dedans) { const h = seq.h.dataset, m = seq.m.dataset; if (seq.r[1] * (1 - liss(.02, .92, u)) > haut * .4) peint('h1', h.f, h.t, true); else if (u < 1.86) peint('h2', '#24322b', '#f2f4ec', true); else peint('h3', m.f, m.t, u < 2.98); } else barre(y);
    if (dix) { const v = borne((y - dix.a) / vh, 0, 1.5); if (v !== dix.u) { dix.u = v; const t = liss(.06, .92, v); dix.l.pose(t, .9); dix.p[1].style.opacity = liss(.55, .95, v); dix.p[0].style.opacity = mix(1, .9, t); } }
    if (ri) { const c = y + vh * .52; ri._l && ri._l.forEach(({ l, y: m }) => { const on = Math.abs(m - c) < vh * .19; if (on !== l._o) { l._o = on; l.classList.toggle('ici', on); } }); }
    // l'heure qu'il est dans la page
    let h = 14; if (hrs.length > 1) { let i = 0; while (i < hrs.length - 1 && hrs[i + 1][0] <= y) i++; const a = hrs[i], b = hrs[i + 1]; h = b ? mix(a[1], b[1], borne((y - a[0]) / Math.max(1, b[0] - a[0]))) : a[1]; } else h = 14 + 3 * mix(.18, .8, borne(y / Math.max(1, H.scrollHeight - vh)));
    if (hz && document.documentElement.classList.contains('p-ac')) { const m = Math.min(17 * 60, Math.round(h * 12) * 5); if (m !== kA) { kA = m; hz.textContent = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; } }
    if (!gl) return; const c = y + vh * .5, z = sec.find((s) => s.a <= c && s.b > c), s = z && z.s; let n = s ? s.dataset.l || 'mi' : 'mi', R = REG[n], k = borne((h - 14) / 3); if (s === rg && regle) R = REG[regle]; else if (ouvert && n === 'mi') R = REG.ouvertes; if (forceR && s === forceR.z) { R = { ...R, ...forceR.v }; } if (forceK && s === forceK.z) k = forceK.k;
    let fs = 1; if (seq && (!s || ouv.contains(s))) fs = u < 1.8 ? 1 - liss(.2, .75, u) : 1; Object.assign(L.v, R, { k, s: R.s * fs * (doigt ? .8 : 1), i: R.i * fs });
  };
  const cadres = () => { const T = [], y0 = tete.classList.contains('libre') ? 0 : haut; for (const c of vus) { const im = $('img.la', c) || $('img', c) || c, r = im.getBoundingClientRect(); if (r.bottom > y0 && r.top < innerHeight && r.width) T.push([r.left, Math.max(y0, r.top), r.right, r.bottom]); if (T.length === 8) break; } return T; };

  // feuilles : une vidéo d'ombres, très légère
  if (gl && bouge && !(navigator.connection && navigator.connection.saveData)) { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; v.innerHTML = `<source src="${rac}med/ombre.mp4" type="video/mp4"><source src="${rac}med/ombre.webm" type="video/webm">`; addEventListener('load', () => setTimeout(() => { document.body.append(v); v.play().then(() => L.feuilles(v)).catch(() => {}); }, 500)); }
  let t0 = 0, lent = 0, nb = 0; const tour = (t) => {
    const dt = Math.min(.05, (t - t0) / 1000), reel = t - t0; t0 = t; if (lenis) lenis.raf(t); const y = scrollY; if (y !== yS || sale) { yS = y; sale = false; if (sec.length) defile(y); }
    if (gl && !document.hidden) { const n = L.nb; L.dessine(bouge ? dt : 1, vus.size ? cadres() : null); if (L.nb !== n && !window.__essai && reel < 400) { lent += reel; if (++nb === 50) { if (lent / 50 > 27) { L.red = (L.red || 1) * .62; if (L.red < .2) L.vi = null; else { L.ech *= .62; L.taille(); } } lent = nb = 0; } } }
    requestAnimationFrame(tour);
  };
  mesure(); requestAnimationFrame(tour);

  // vidéos : seulement quand on les voit
  const fv = new IntersectionObserver((V) => V.forEach((v) => { if (v.isIntersecting && bouge) v.target.play().catch(() => {}); else v.target.pause(); }), { rootMargin: '20%' }); $$('[data-film]').forEach((v) => fv.observe(v));

  // ---------- navigation ----------
  const aller = (y, vite) => (lenis ? lenis.scrollTo(y, { duration: vite ? 0 : 1.6, immediate: !!vite, force: true }) : scrollTo({ top: y, behavior: calme || vite ? 'auto' : 'smooth' }));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
    if (a.pathname === location.pathname && a.hash) { const c = document.getElementById(decodeURIComponent(a.hash.slice(1))); if (c && !a.classList.contains('saut')) { e.preventDefault(); aller(c.getBoundingClientRect().top + scrollY - (c.matches('.cb') ? 0 : haut * .9)); history.replaceState(null, '', a.hash); } return; }
    if (!bouge || a.href === location.href) return; e.preventDefault(); $('.vp').className = 'vp clos'; setTimeout(() => { location.href = a.href; }, 620);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) $('.vp').className = 'vp fin'; });
  // volet des chambres (ordinateur) et menu (téléphone)
  const vo = $('#volet'), vb = $('.nav-c button'), vc = $('.nav-c'); let vt; const volet = (on) => { clearTimeout(vt); if (on === !vo.hidden && on === vo.classList.contains('la')) return; vb.setAttribute('aria-expanded', on); if (on) { vo.hidden = false; vo.offsetWidth; } else vt = setTimeout(() => { vo.hidden = true; }, 550); vo.classList.toggle('la', on); tete.classList.toggle('voletee', on); if (on && tete.classList.contains('libre') && bA !== 'h1') { tete.style.setProperty('--t', '#dfe6da'); tete.style.setProperty('--f', '#24322b'); } };
  vb.addEventListener('click', () => volet(!vo.classList.contains('la'))); if (!doigt) { let e; const entre = () => { clearTimeout(e); e = setTimeout(() => volet(true), 90); }, sort = () => { clearTimeout(e); e = setTimeout(() => volet(false), 220); }; [vc, vo].forEach((x) => { x.addEventListener('mouseenter', entre); x.addEventListener('mouseleave', sort); }); addEventListener('load', () => setTimeout(() => $$('img', vo).forEach((i) => { i.loading = 'eager'; }), 1800)); }
  tete.addEventListener('focusout', (e) => { if (vo.classList.contains('la') && e.relatedTarget && !vo.contains(e.relatedTarget) && !vc.contains(e.relatedTarget)) volet(false); });
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; tete.style.setProperty('--f', '#24322b'); tete.style.setProperty('--t', '#dfe6da'); } else { setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 700); bA = ''; sale = true; } tete.classList.toggle('menuee', on); mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (mn.classList.contains('la')) { menu(false); ob.focus(); } if (vo.classList.contains('la')) { volet(false); vb.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // ---------- l'heure à Pino ----------
  const P = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', minute: '2-digit', weekday: 'long', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value])), hN = +P.hour + P.minute / 60, dort = hN >= 14 && hN < 17, hiver = X && X.ferme(X.auj), quelle = `${+P.hour} h ${P.minute}`;
  $$('[data-etat]').forEach((e) => { e.textContent = hiver ? `Il est ${quelle} à Pino. La maison est fermée jusqu'au 3 avril, mais les demandes sont lues chaque matin.` : dort ? `Il est ${quelle} à Pino. La maison dort, le téléphone aussi. On se parle à dix-sept heures.` : hN >= 21 || hN < 8 ? `Il est ${quelle} à Pino. Tout le monde dort, et cette fois ce n'est pas la sieste. On répond dès huit heures.` : `Il est ${quelle} à Pino. ${hN < 14 ? 'La maison est ouverte, le téléphone répond jusqu\'à quatorze heures.' : 'On a rouvert, le téléphone répond jusqu\'à vingt et une heures.'}`; });
  if (dort && !hiver) $$('.tete-t').forEach((a) => { a.textContent = 'On dort jusqu\'à 17 h'; });

  // ---------- la table ----------
  const donnees = JSON.parse($('#donnees').textContent), SM = donnees.semaine, jr = Math.max(0, SM.findIndex((s) => s[0].toLowerCase() === P.weekday)); $$('[data-menu]').forEach((m) => { const s = SM[jr]; $('.mj-j', m).textContent = hiver ? `Un ${s[0].toLowerCase()}, en saison` : P.weekday === 'lundi' ? 'Demain, mardi' : `Ce ${s[0].toLowerCase()}`; $('ol', m).innerHTML = s.slice(1).map((p) => `<li>${p}</li>`).join(''); });
  $$('[data-semaine]').forEach((z) => { const B = $$('[data-sem]', z), O = $$('ol', z), va = (k) => { B.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); O.forEach((o, j) => { o.hidden = j !== k; }); if (bouge) O[k].animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)' }); }; B.forEach((b, k) => b.addEventListener('click', () => va(k))); if (jr) va(jr); });

  // ---------- où est le soleil ----------
  const phr = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
  $$('[data-soleil]').forEach((z) => { const r = $('[data-so-h]', z), c = $('[data-so-c]', z), M = $('[data-so-m]', z), I = $$('li', z), se = z.closest('section'); z.pose = (h, dit) => { z.classList.add('vif'); c.style.setProperty('--x', (h - 6) / 15); const N = I.filter((l) => { const on = h >= +l.dataset.de && h <= +l.dataset.a; l.classList.toggle('la', on); return on; }).map((l) => $('a', l).textContent); if (!dit) return N.length; M.textContent = `À ${phr(h)}, le soleil ${N.length ? 'est chez ' + lie(N.map((n) => n.replace(/^L/, 'L'))) : 'n\'est plus chez personne'}.`; r.setAttribute('aria-valuetext', M.textContent); forceK = { z: se, k: borne((h - 10) / 9) }; forceR = { z: se, v: { i: N.length ? 1 : 0, s: N.length ? .3 : .38 } }; sale = true; }; r.addEventListener('input', () => z.pose(+r.value, 1)); if (!se.matches('.hr')) z.pose(+r.value, 1); });
  const hr = $('[data-heures]'); if (hr) { const [a, b] = hr.dataset.heures.split(' ').map(Number), B = $$('[data-hr]', hr), Q = $$('.hr-d p', hr), so = $('[data-soleil]', hr), va = (k) => { const h = +B[k].dataset.hr, on = h >= a && h <= b; B.forEach((x, j) => x.setAttribute('aria-pressed', j === k)); Q.forEach((p, j) => { p.hidden = j !== k; }); so.pose(h); forceK = { z: hr, k: borne((h - a) / (b - a)) }; const frais = h < 11 || h >= 17; forceR = { z: hr, v: { i: on ? 1 : 0, s: on ? (frais ? .16 : .32) : .36, b: on && frais ? 1 : 0, a: h === 14 ? .3 : .55, f: h > 14 && h < 17 ? 1 : 0 } }; sale = true; }; B.forEach((x, k) => x.addEventListener('click', () => va(k))); va(1); }

  // ---------- séjours ----------
  if (X) {
    $$('[data-barre]').forEach(X.barre); $$('[data-cal-chambre]').forEach(X.chambre); $$('[data-libre]').forEach((p) => { const i = X.idx(p.dataset.libre), n = X.prochaine(i); if (n < X.FIN) p.textContent = `Libre dès le ${X.dire(n)}`; });
    const da = $('[data-da]'); if (da) { const m = $('[data-da-mot]'), l = $('[data-da-libres]'), g = $('[data-da-go]'), s0 = X.lire(), ok = s0.a && s0.b && X.libres(s0.a, s0.b).length, st = ok ? { a: s0.a, b: s0.b } : { a: null, b: null }; da.textContent = ''; const maj = (t) => { m.textContent = t || X.guide(st); g.classList.toggle('attend', !st.b); g.href = X.url({ ...st, p: X.lire().p }); l.innerHTML = st.b ? X.libres(st.a, st.b, X.lire().p || 1).map((i) => `<a href="${X.url({ ...st, chambre: X.CH[i].slug, p: X.lire().p })}"><b>${X.CH[i].nom}</b><span>${X.euro(X.total(i, st.a, st.b, 2))}</span></a>`).join('') : ''; }; new X.Cal(da, { ...st, sur: (c, t) => { st.a = c.a; st.b = c.b; maj(t); if (st.b) X.ecrire(st); } }); maj(); }
    const f = $('[data-reserver]'); if (f) X.page(f, (r) => { const F = $('[data-fini]'); $('.rh').hidden = true; $('[data-fini-t]').textContent = X.nb(`${r.phrase}. À bientôt, ${r.nom.split(' ')[0]}.`); f.hidden = true; F.hidden = false; aller(0, 1); F.focus({ preventScroll: true }); });
  }
  if (location.hash.length > 1) addEventListener('load', () => { const c = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (c) setTimeout(() => { mesure(); aller(c.getBoundingClientRect().top + scrollY - (c.matches('.cb') ? 0 : haut * .9), 1); }, 120); });
})();
