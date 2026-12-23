(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, A = window.Astro, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, petit = matchMedia('(max-width:800px)').matches; if (calme) H.classList.add('calme');
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  let lenis = null; if (!calme && !petit) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const mem = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
  const auj = (() => { const d = new Date(Date.now() + A.decal(new Date()) * 36e5); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); })();
  const plus = (j, n) => new Date(+j + n * 864e5), iso = (j) => j.toISOString().slice(0, 10), dire = (j, an) => `${j.getUTCDate()}${j.getUTCDate() === 1 ? 'er' : ''} ${MOIS[j.getUTCMonth()]}${an ? ' ' + j.getUTCFullYear() : ''}`;
  const nbsp = (s) => s.replace(/ ([:;?!%€])/g, '\u00a0$1');
  const etat = { j: 0 }; const mj = mem.get('nuit'); if (mj) { const n = Math.round((new Date(mj + 'T00:00:00Z') - auj) / 864e5); if (n >= 0 && n < 365) etat.j = n; }
  const ferme = (j) => { const k = (j.getUTCMonth() + 1) * 100 + j.getUTCDate(); return k >= 1115 && k <= 1214; };
  const belle = () => { let m = 0; const L = []; for (let i = 0; i < 40; i++) { const j = plus(auj, i), n = ferme(j) ? 0 : A.nuit(j, 30).sansLune; L.push(n); m = Math.max(m, n); } return Math.max(0, L.findIndex((x) => x > m * .97)); };
  const mot = (n) => n.sansLune >= 7 ? 'Une des belles nuits de l\'année. Prenez le bonnet.' : n.sansLune >= 3.5 ? 'Bonne nuit de ciel. Couchez-vous tard.' : n.sansLune >= 1 ? `La lune laisse une fenêtre${n.luneCoucher && n.fin && n.luneCoucher < n.fin && n.luneCoucher > n.debut ? ' après ' + A.hhmm(n.luneCoucher) : n.luneLever ? ' avant ' + A.hhmm(n.luneLever) : ''}. On vous réveille ?` : n.part > .9 ? 'La lune éclaire le plateau comme un phare. Vous marcherez sans lampe.' : 'La lune reste toute la nuit. Bonne date pour dormir.';

  /* lampe rouge */
  const v = document.createElement('div'); v.className = 'voile-r'; document.body.append(v);
  const lampes = $$('.lampe,[data-lampe]'); const rouge = (on, e) => { if (e) { const r = e.currentTarget.getBoundingClientRect(); v.style.setProperty('--lx', r.left + r.width / 2 + 'px'); v.style.setProperty('--ly', r.top + r.height / 2 + 'px'); v.offsetWidth; } H.classList.toggle('rouge', on); mem.set('rouge', on ? 1 : ''); lampes.forEach((b) => { b.setAttribute('aria-pressed', on); const t = $('b', b); if (t) t.textContent = on ? 'Éteindre la lampe rouge' : 'Allumer la lampe rouge'; }); };
  if (mem.get('rouge')) rouge(true); lampes.forEach((b) => b.addEventListener('click', (e) => rouge(!H.classList.contains('rouge'), e)));

  /* menu */
  const mn = $('#menu'), ob = $('.ouvre'), tete = $('.tete'); let dedans = false; const menu = (on) => { dedans = on; ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); on ? lenis && lenis.stop() : lenis && lenis.start(); H.style.overflow = on && !lenis ? 'hidden' : ''; if (!on) setTimeout(() => { if (!dedans) mn.hidden = true; }, 950); };
  ob.addEventListener('click', () => menu(!dedans)); addEventListener('keydown', (e) => { if (e.key === 'Escape' && dedans) { menu(false); ob.focus(); } }); $$('a', mn).forEach((a) => a.addEventListener('click', () => { if (new URL(a.href).pathname === location.pathname) menu(false); }));
  let dy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - dy) < 6) return; tete.classList.toggle('haut', y > dy && y > 300 && !dedans); dy = y; }, { passive: true });

  /* titres ligne par ligne, images qui s'ouvrent */
  const lignes = (el) => { const t = el.textContent.trim(); if (el.children.length || !t) return; el.setAttribute('aria-label', t); el.innerHTML = t.split(/ +/).map((m) => `<i aria-hidden="true" style="font-style:normal;display:inline-block">${m.replace(/&/g, '&amp;')}</i>`).join(' '); const L = []; let y = null; $$('i', el).forEach((i) => { if (y === null || Math.abs(i.offsetTop - y) > 6) { L.push([]); y = i.offsetTop; } L[L.length - 1].push(i.textContent); }); el.innerHTML = L.map((l, i) => `<span class="ligne" aria-hidden="true" style="--i:${i}"><span>${l.join(' ').replace(/&/g, '&amp;')}</span></span>`).join(''); };
  const pret = () => {
    if (!calme) {
      const t = $$('.rouge-t h2,.lit h2,.table-t h2,.heures h2,.livre h2,.fin h2,.duo h2,.inclus h2,.menu-s h2,.vins h2,.rdv h2,.acces h2,.faq>h2,.saisons h2,.haut h1,.livre-l p'); t.forEach(lignes);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); t.forEach((x) => io.observe(x));
      $$('.jour figure img,.ch-ph img,.duo img,.trois img,.saisons img').forEach((i) => { const b = document.createElement('div'); b.className = 'rev'; i.replaceWith(b); b.append(i); io.observe(b); });
      $$('.rouge-i img').forEach((i) => gsap.fromTo(i, { yPercent: -10.7 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
    }
    accueil(); resa(); ScrollTrigger.refresh(); if (location.hash === '#choisir') { const n = $('[data-nuit]'); n && scrollTo(0, n.offsetTop + (n.offsetHeight - innerHeight) * .9); }
  };

  const art = (z) => /^[AEIOUÉ]/.test(z) ? 'l\'' + z : /^(Gémeaux|Poissons)/.test(z) ? 'les ' + z : /^(Lyre|Grande|Petite Ourse|Vierge|Baleine|Couronne|Balance|Licorne|Cassiopée)/.test(z) ? (z.startsWith('Cass') ? z : 'la ' + z) : /^(Persée|Pégase|Céphée|Cassiopée|Hercule|Ophiuchus|Andromède)/.test(z) ? z : 'le ' + z;
  function accueil() {
    const n = $('[data-nuit]'); if (!n) return; const cv = $('#ciel'); let C; try { C = new Ciel(cv, rac); } catch (e) { C = { non: true }; }
    if (C.non) { cv.style.background = 'linear-gradient(#0a0d0d,#232a25)'; cv.classList.add('pret'); C = { non: true, s: { t: 0 }, va() {}, stop() {}, une() {}, compte: () => 0, zenith: () => '' }; }
    const s = C.s, sol = $('[data-sol]'), pose = { a: 0, l: 0 }; const h0 = petit ? 24 : 17; s.fov = petit ? 70 : 64; s.alt = h0; let az0 = 168; s.az = az0; if (!mj) etat.j = belle(); const heure = () => { const n = A.nuit(plus(auj, etat.j), 20), c = A.decal(A.instant(plus(auj, etat.j), 22)); const a = n.debut ? new Date(+n.debut + c * 36e5) : null; const h = a ? a.getUTCHours() + a.getUTCMinutes() / 60 : 22; let r = Math.max(22.5, (h < 12 ? h + 24 : h) + .2); if (n.luneCoucher && n.debut && n.luneCoucher > n.debut && n.luneCoucher < n.fin && n.sansLune > .7) { const l = new Date(+n.luneCoucher + c * 36e5), k = l.getUTCHours() + l.getUTCMinutes() / 60, q = (k < 12 ? k + 24 : k) + .2; if (q <= 27.5) r = Math.max(r, q); } return r; }; etat.h = heure();
    const temps = () => +A.instant(plus(auj, Math.floor(etat.jj)), etat.h) + (etat.jj % 1) * 864e5; etat.jj = etat.j; s.t = temps();
    /* phrase du soir, calculée */
    C.quand = () => { const t = new Date(temps()), N = A.nuit(plus(auj, etat.j)); s.az = az0 = C.versOu(t, h0 + 12); $('[data-direct]').textContent = nbsp(`${mj ? 'Votre nuit, celle du ' : N.part < .3 ? 'La prochaine nuit sans lune, celle du ' : 'La prochaine belle nuit, celle du '}${dire(plus(auj, etat.j))}. Ce ciel est le vrai, calculé pour ${A.hhmm(t)} : ${art(C.zenith(t))} ${/^(Gémeaux|Poissons)/.test(C.zenith(t)) ? 'passent' : 'passe'} au plus haut.`); aff(); C.une(); };
    /* noms des constellations et des planètes */
    const no = $('[data-noms]'); let et = null; const rooms = [];
    C.apres = () => {
      if (!et) { et = C.co.map((c) => { const e = document.createElement('span'); e.textContent = c.n; no.append(e); return { e, v: c.v, k: 1 }; }).concat(['Vénus', 'Mars', 'Jupiter', 'Saturne'].map((p, i) => { const e = document.createElement('span'); e.className = 'pl'; e.textContent = p; no.append(e); return { e, i, k: 2 }; })); }
      const D = A.D; for (const x of et) { const q = x.v || (() => { const [r, d] = C.pl[x.i].eq; return [Math.cos(d * D) * Math.cos(r * D), Math.cos(d * D) * Math.sin(r * D), Math.sin(d * D)]; })(); const p = s.lignes > .3 ? C.ecran(q) : null; const o = p && p.h > .1 && p.x > 10 && p.x < C.w - 90 && p.y > 70 && p.y < C.h * (pose.c > .4 ? .42 : .56) ? Math.min(1, (s.lignes - .3) * 2) * (1 - Math.min(1, C.pose * 1.5)) * .85 : 0; if (o !== x.o) { x.e.style.opacity = o; x.o = o; } if (o) x.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)${x.k === 1 ? ' translateX(-50%)' : ' translateY(-50%)'}`; }
    };
    const place = () => { s.alt = h0 + pose.a * ((petit ? 60 : 56) - h0); s.lignes = pose.l; if (sol && !calme) sol.style.transform = `translate3d(calc(-50% + ${(-mx * 14).toFixed(1)}px),${((s.alt - h0) / s.fov * innerHeight * 1.32).toFixed(1)}px,0)`; C.une(); };
    let mx = 0, my = 0; if (!petit && !calme) addEventListener('pointermove', (e) => { gsap.to({ x: mx }, { x: e.clientX / innerWidth - .5, duration: 1.4, ease: 'power2.out', overwrite: false, onUpdate() { mx = this.targets()[0].x; s.az = az0 + mx * 5; place(); } }); }, { passive: true });
    /* le défilement lève la tête */
    if (!calme) {
      const ph = $$('.phrases p'), T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: n, start: 'top top', end: 'bottom bottom', scrub: petit ? .3 : .6 }, onUpdate: place });
      T.to('.hero h1', { yPercent: -46, opacity: 0, duration: 1.1, ease: 'power1.in' }, .12).to('.hero-b', { y: 90, opacity: 0, duration: .6 }, .1).set('.hero', { visibility: 'hidden' }, 1.3).to(pose, { a: 1, duration: 3.4, ease: 'power1.inOut' }, .1).to(pose, { l: 1, duration: 2.2 }, 1.3);
      ph.forEach((p, i) => { const t = 1.15 + i * 1.02; T.fromTo(p, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: .34, ease: 'power2.out' }, t).to(p, { opacity: 0, y: -60, duration: .3, ease: 'power2.in' }, t + .74); });
      pose.c = 0; T.fromTo('[data-choix]', { opacity: 0 }, { opacity: 1, duration: .5 }, 4.3).set('[data-choix]', { visibility: 'visible' }, 4.3).to(pose, { c: 1, duration: .5 }, 4.3).to({}, { duration: 1.6 });
      const h = $$('.hero h1 span'); gsap.from(h, { yPercent: 60, opacity: 0, duration: 1.6, stagger: .16, ease: 'expo.out', delay: .25 }); gsap.from('.hero-b p', { opacity: 0, y: 24, duration: 1.2, stagger: .15, delay: .9, ease: 'power3.out' }); gsap.from('.sol img', { yPercent: 9, duration: 2.2, ease: 'expo.out' });
    } else { pose.a = .25; pose.l = 1; pose.c = 1; place(); }
    /* marche seulement quand le ciel est visible */
    const vis = new Set(); const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); cv.style.visibility = vis.size ? '' : 'hidden'; vis.size && !calme && !document.hidden ? C.va() : C.stop(); if (vis.size && calme) C.une(); }); io.observe(n); const lu = $('[data-lucarne]'); lu && io.observe(lu); document.addEventListener('visibilitychange', () => document.hidden ? C.stop() : vis.size && !calme && C.va());
    if (lu && !calme) ScrollTrigger.create({ trigger: lu, start: 'top bottom', end: 'bottom top', onEnter: () => { gsap.to(s, { fov: 44, duration: .1 }); }, onLeaveBack: () => { s.fov = petit ? 70 : 64; } });

    /* choisir sa nuit */
    const rg = $('[data-jour]'), rb = $('[data-ruban]'), g = rb.getContext('2d'); rg.value = etat.j; const an = []; let anim = null;
    const calc = () => { if (!an.length) for (let i = 0; i < 365; i++) an.push(A.nuit(plus(auj, i), 20)); return an; };
    const ruban = () => { const w = rb.clientWidth, h = rb.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return; rb.width = w * d; rb.height = h * d; g.scale(d, d); g.clearRect(0, 0, w, h); const B = calc(), pas = w / 365, bas = h - 20; for (let i = 0; i < 365; i++) { const n = B[i], x = i * pas, k = Math.abs(i - etat.jj); g.fillStyle = k < .6 ? '#e0523a' : `rgba(230,227,216,${.22 + .6 * n.sansLune / 11})`; const y = 2 + n.sansLune / 11.5 * (bas - 4); g.fillRect(x, bas - y, k < .6 ? Math.max(2, pas) : Math.max(.7, pas * .55), y); if (k < .6) g.fillRect(x, 0, 1.5, bas); }
      g.font = `300 ${petit ? 11 : 13}px "Albert Sans",sans-serif`; g.fillStyle = '#a3a99d'; let av = -99; for (let i = 0; i < 365; i++) { const j = plus(auj, i); if (j.getUTCDate() === 1) { const x = i * pas; if (x - av > (petit ? 26 : 60) && x < w - 24) { g.fillText(petit ? MOIS[j.getUTCMonth()][0].toUpperCase() : MOIS[j.getUTCMonth()], x, h - 3); av = x; } } } };
    const aff = () => {
      const j = plus(auj, etat.j), n = A.nuit(j), mi = A.instant(j, 24); $('[data-date]').textContent = 'Nuit du ' + dire(j); $('[data-mot]').textContent = nbsp(mot(n)); $('[data-noire]').textContent = `${A.hhmm(n.debut)} à ${A.hhmm(n.fin)}`; const ph = A.phase(n.age); $('[data-lune]').textContent = ph[0].toUpperCase() + ph.slice(1) + (n.luneCoucher && n.debut && n.luneCoucher > n.debut && n.luneCoucher < n.fin ? `, couchée à ${A.hhmm(n.luneCoucher)}` : n.luneLever && n.fin && n.luneLever > n.debut && n.luneLever < n.fin ? `, levée à ${A.hhmm(n.luneLever)}` : '');
      const mx2 = Math.max(C.compte(mi), C.compte(A.instant(j, 27)), C.compte(A.instant(j, 22))); if (mx2) $('[data-nb]').textContent = (Math.round(mx2 / 10) * 10).toLocaleString('fr-FR') + ' étoiles'; const z = C.zenith(mi); if (z) $('[data-zen]').textContent = z; $('[data-lien]').href = `${rac}reserver/?nuit=${iso(j)}`; const fe = ferme(j); $('[data-lien]').textContent = fe ? 'Fermé cette nuit-là' : `Réserver le ${dire(j)}`; $('[data-lien]').toggleAttribute('data-ferme', fe); if (fe) { $('[data-lien]').removeAttribute('href'); $('[data-mot]').textContent = 'Nous fermons du 15 novembre au 14 décembre. Le ciel, non.'; } const l = $('[data-lit]'); if (l) l.textContent = `Nuit du ${dire(j)}, à ${A.hhmm(new Date(temps()))}.`; mem.set('nuit', iso(j)); rg.setAttribute('aria-valuetext', `${dire(j, 1)}, ${mot(n)}`);
    };
    const va = (j) => { etat.j = j; const h1 = heure(); etat.h = h1; aff(); if (!C.non) { const v = C.versOu(new Date(+A.instant(plus(auj, j), h1)), h0 + 26), o = { z: az0 }, d = ((v - az0 + 540) % 360) - 180; gsap.to(o, { z: az0 + d, duration: calme ? 0 : 1.8, ease: 'power2.inOut', onUpdate() { az0 = o.z; s.az = az0 + mx * 5; } }); } if (anim) anim.kill(); if (tl) arrete(); anim = gsap.to(etat, { jj: j, duration: calme ? 0 : Math.min(2.2, .7 + Math.abs(j - etat.jj) * .012), ease: 'power3.out', onUpdate() { s.t = temps(); ruban(); C.une(); }, onComplete() { etat.jj = j; s.t = temps(); ruban(); C.une(); } }); };
    rg.addEventListener('input', () => va(+rg.value)); addEventListener('resize', ruban);
    const bt = $('[data-tourne]'); let tl = null; const arrete = () => { if (tl) { tl.kill(); tl = null; bt.classList.remove('va'); bt.textContent = 'Laisser tourner la nuit'; C.garde = false; etat.h = heure(); } };
    bt.addEventListener('click', () => { if (tl) { arrete(); s.t = temps(); C.efface = true; C.une(); return; } bt.classList.add('va'); bt.textContent = 'Arrêter'; C.garde = true; s.t = +A.instant(plus(auj, etat.j), 21.5); C.tp = s.t; C.efface = true; tl = gsap.timeline({ onComplete() { setTimeout(() => { arrete(); s.t = temps(); C.efface = true; C.une(); }, 900); } }); tl.fromTo(etat, { h: 21.5 }, { h: 29, duration: calme ? .1 : 11, ease: 'sine.inOut', onUpdate() { s.t = temps(); C.une(); } }); });
    ruban(); aff(); if (document.fonts) document.fonts.ready.then(ruban);

    if (calme) return;
    /* la pupille s'ouvre sur chaque chambre */
    const O = $$('[data-oeil]'), Tc = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-chambres]', start: 'top top', end: 'bottom bottom', scrub: petit ? .2 : .5 } });
    Tc.to('.ch-intro', { opacity: 0, y: -80, duration: .35 }, .45);
    O.forEach((o, i) => { const t = .3 + i * 1.3, im = $('.oeil-i', o), tx = $('.oeil-t', o); Tc.fromTo(o, { '--e': 0 }, { '--e': 1, duration: .16 }, t).fromTo(o, { '--k': 0 }, { '--k': 118, duration: .62, ease: 'power2.in' }, t + .14).fromTo(im, { '--z': 1.5 }, { '--z': 1, duration: 1.1, ease: 'power1.out' }, t + .14).fromTo(tx, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .24, ease: 'power2.out' }, t + .58); if (i < 5) Tc.to(tx, { autoAlpha: 0, y: -50, duration: .16 }, t + 1.26); });
    Tc.to({}, { duration: .35 });
    /* elle se referme au jour */
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-aube]', start: 'top top', end: 'bottom bottom', scrub: .4 } }).fromTo('.aube-i', { '--k': 78 }, { '--k': petit ? 17 : 14, duration: 1, ease: 'power2.out' }).fromTo('.aube-i img', { scale: 1.12 }, { scale: 1, duration: 1 }, 0).from('.aube h2 span', { opacity: 0, x: (i) => i ? 160 : -160, duration: .5, stagger: .12, ease: 'power2.out' }, .3).to({}, { duration: .3 });
  }

  /* réservation */
  function resa() {
    const f = $('[data-resa]'); if (!f) return; const q = new URLSearchParams(location.search), d = f.elements.date, E = (n) => n.toLocaleString('fr-FR') + '\u00a0€';
    d.min = iso(auj); d.max = iso(plus(auj, 364)); const v = q.get('nuit') || mem.get('nuit'); d.value = v && v >= d.min && v <= d.max ? v : iso(plus(auj, belle())); const c = q.get('chambre'); if (c) { const r = f.querySelector(`[value="${CSS.escape(c)}"]`); if (r) r.checked = true; }
    const maj = () => {
      if (!d.value || d.value < d.min) return; const fe = ferme(new Date(d.value + 'T00:00:00Z')); f.querySelector('[type=submit]').disabled = fe; if (fe) { $('[data-res-nuit]').textContent = 'Nous sommes fermés du 15 novembre au 14 décembre. Choisissez une autre date.'; $('[data-note]').innerHTML = ''; $('[data-total]').textContent = ''; return; } const n = +f.elements.nuits.value, p = +f.elements.pers.value, r = $('[name=chambre]:checked', f), base = +r.dataset.prix, j0 = new Date(d.value + 'T00:00:00Z'); let som = 0, pl = 0; for (let i = 0; i < n; i++) { const N = A.nuit(plus(j0, i), 30); const moins = N.part > .97; som += moins ? Math.round(base * .8) : base; pl += moins; } const di = f.elements.diner.checked ? 58 * p * n : 0; const N = A.nuit(j0);
      $('[data-res-nuit]').textContent = nbsp(`Nuit du ${dire(j0)}. ${mot(N)}`);
      $('[data-note]').innerHTML = [['Chambre', r.dataset.nom], ['Arrivée', dire(j0, 1)], ['Départ', dire(plus(j0, n), 1)], [`${n} nuit${n > 1 ? 's' : ''}`, E(som)], ...(pl ? [['Pleine lune', `${pl} nuit${pl > 1 ? 's' : ''} à moins 20\u00a0%`]] : []), ['Petit-déjeuner', 'compris'], ...(di ? [['Dîners', E(di)]] : [])].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('[data-total]').textContent = E(som + di);
    };
    f.addEventListener('input', maj); maj();
    f.addEventListener('submit', (e) => { e.preventDefault(); let ok = true; ['date', 'nom', 'tel'].forEach((k) => { const x = f.elements[k], bon = !!x.value.trim() && (k !== 'tel' || x.value.replace(/\D/g, '').length >= 10); x.setAttribute('aria-invalid', !bon); if (!bon && ok) { x.focus(); ok = false; } }); $('[data-retour]').textContent = ok ? 'Votre demande est prête. Ce site est une démonstration, rien n\'a été envoyé.' : 'Il manque une date, votre nom ou un numéro de téléphone complet.'; });
  }
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(pret);
})();
