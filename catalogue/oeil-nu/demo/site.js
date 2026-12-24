(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, A = window.Astro, X = window.Dispo, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, petit = matchMedia('(max-width:800px)').matches; if (calme) H.classList.add('calme');
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  let lenis = null; if (!calme && !petit) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const mem = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
  const auj = X.jour(X.auj), plus = (j, n) => new Date(+j + n * 864e5), iso = (j) => j.toISOString().slice(0, 10), dire = (j, an) => X.dire(X.num(j), { an });
  const nbsp = (s) => s.replace(/ ([:;?!%€])/g, '\u00a0$1'), estJour = () => H.classList.contains('jour'), pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
  const etat = { j: 0 }; const mj = mem.get('nuit'); if (mj) { const n = Math.round((new Date(mj + 'T00:00:00Z') - auj) / 864e5); if (n >= 0 && n < 365) etat.j = n; }
  const ferme = (j) => X.ferme(X.num(j));
  const belle = () => { let m = 0; const L = []; for (let i = 0; i < 40; i++) { const j = plus(auj, i), n = ferme(j) ? 0 : A.nuit(j, 30).sansLune; L.push(n); m = Math.max(m, n); } return Math.max(0, L.findIndex((x) => x > m * .97)); };
  const mot = (n) => n.sansLune >= 7 ? 'Une des belles nuits de l\'année. Prenez le bonnet.' : n.sansLune >= 3.5 ? 'Bonne nuit de ciel. Couchez-vous tard.' : n.sansLune >= 1 ? `La lune laisse une fenêtre${n.luneCoucher && n.fin && n.luneCoucher < n.fin && n.luneCoucher > n.debut ? ' après ' + A.hhmm(n.luneCoucher) : n.luneLever ? ' avant ' + A.hhmm(n.luneLever) : ''}. On vous réveille ?` : n.part > .9 ? 'La lune éclaire le plateau comme un phare. Vous marcherez sans lampe.' : 'La lune reste toute la nuit. Bonne date pour dormir.';
  const SAISON = ['De la neige, souvent. Les raquettes sont devant la porte.', 'Le mois le plus froid, et le plus clair.', 'La neige s\'en va par plaques. Prenez des bottes.', 'Les jonquilles arrivent. Le gel n\'est pas parti.', 'L\'herbe est haute et les vaches montent.', 'Les plus longs jours. On dîne au soleil.', 'Les foins. Tout le plateau sent bon jusqu\'au soir.', 'Chaud à midi, un pull à 20 h.', 'Les myrtilles finissent, les cèpes commencent.', 'Le brame du cerf et l\'herbe rousse.', 'Du brouillard le matin, du feu toute la journée.', 'Peu de jour, et une grande cheminée.'], DEGRES = [2, 3, 6, 9, 14, 18, 21, 21, 17, 12, 6, 3];
  let ciel = null; // branché par l'accueil

  /* nuit et jour */
  const jumelles = () => $$(estJour() ? '.m-n' : '.m-j').filter((i) => i.tagName === 'IMG' && i.parentElement).filter((i) => { const r = i.parentElement.getBoundingClientRect(); return r.width && r.bottom > -200 && r.top < innerHeight + 200; });
  const poseMode = (j) => { H.classList.toggle('jour', j); mem.set('mode', j ? 'jour' : 'nuit'); $$('.nj').forEach((b) => b.setAttribute('aria-pressed', j)); const m = $('meta[name=theme-color]'); if (m) m.content = j ? '#b9cad0' : '#0d110f'; };
  poseMode(estJour()); let bas = null;
  const bascule = async () => {
    const j = !estJour(); if (bas) return; bas = true; const L = jumelles().slice(0, 12); L.forEach((i) => { i.loading = 'eager'; }); await Promise.race([Promise.allSettled(L.map((i) => i.decode())), new Promise((r) => setTimeout(r, 900))]);
    if (ciel && ciel.visible() && !calme) { await ciel.voyage(j); bas = null; return; }
    if (document.startViewTransition && !calme) { H.dataset.vers = j ? 'jour' : 'nuit'; const t = document.startViewTransition(() => { poseMode(j); ciel && ciel.saute(); }); t.finished.finally(() => { delete H.dataset.vers; bas = null; ScrollTrigger.refresh(); }); } else { poseMode(j); ciel && ciel.saute(); bas = null; ScrollTrigger.refresh(); }
  };
  $$('.nj').forEach((b) => { b.addEventListener('click', bascule); b.addEventListener('pointerenter', () => jumelles().slice(0, 12).forEach((i) => { i.loading = 'eager'; }), { once: true }); });

  /* menu et en-tête */
  const mn = $('#menu'), ob = $('.ouvre'), tete = $('.tete'); let dedans = false; const menu = (on) => { dedans = on; ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); on ? lenis && lenis.stop() : lenis && lenis.start(); H.style.overflow = on && !lenis ? 'hidden' : ''; if (!on) setTimeout(() => { if (!dedans) mn.hidden = true; }, 950); };
  ob.addEventListener('click', () => menu(!dedans)); addEventListener('keydown', (e) => { if (e.key === 'Escape' && dedans) { menu(false); ob.focus(); } }); $$('a', mn).forEach((a) => a.addEventListener('click', () => { if (new URL(a.href).pathname === location.pathname) menu(false); })); addEventListener('resize', () => { if (dedans && innerWidth >= 1100) menu(false); });
  const defile = () => tete.classList.toggle('pose', scrollY > 60); addEventListener('scroll', defile, { passive: true }); defile();
  $$('.nav-c').forEach((c) => { const im = () => $$('img', c).forEach((i) => { i.loading = 'eager'; }); c.addEventListener('pointerenter', im, { once: true }); c.addEventListener('focusin', im, { once: true }); c.addEventListener('keydown', (e) => { if (e.key === 'Escape') { document.activeElement.blur(); c.classList.add('clos'); setTimeout(() => c.classList.remove('clos'), 400); } }); });
  if (lenis) document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const c = $(a.getAttribute('href')); if (!c) return; e.preventDefault(); lenis.scrollTo(c, { offset: c.matches('[data-pc]') ? innerHeight * .02 : -110, duration: 1.5 }); history.replaceState(null, '', a.getAttribute('href')); });

  /* titres ligne par ligne */
  const lignes = (el) => { const t = el.textContent.trim(); if (el.children.length || !t || !el.offsetParent) return; el.setAttribute('aria-label', t); el.innerHTML = t.split(/ +/).map((m) => `<i aria-hidden="true" style="font-style:normal;display:inline-block">${m.replace(/&/g, '&amp;')}</i>`).join(' '); const L = []; let y = null; $$('i', el).forEach((i) => { if (y === null || Math.abs(i.offsetTop - y) > 6) { L.push([]); y = i.offsetTop; } L[L.length - 1].push(i.textContent); }); el.innerHTML = L.map((l, i) => `<span class="ligne" aria-hidden="true" style="--i:${i}"><span>${l.join(' ').replace(/&/g, '&amp;')}</span></span>`).join(''); };

  /* recherche de dates, calendriers */
  const texteDates = (s) => { if (!s.a) return 'Touchez votre soir d\'arrivée, puis le matin du départ.'; if (!s.b) return `Arrivée le ${X.dire(s.a, { sem: 1 })}. Touchez maintenant le jour du départ.`; return ''; };
  function dates() {
    const S = X.lire(), url = (o) => { const q = new URLSearchParams(); if (o.a) q.set('a', X.iso(o.a)); if (o.b) q.set('b', X.iso(o.b)); if (o.p) q.set('p', o.p); if (o.chambre) q.set('chambre', o.chambre); return q; };
    $$('[data-libre]').forEach((p) => { const i = X.idx(p.dataset.libre); let n = X.auj; while (n < X.FIN && !X.plage(i, n, n + X.mini(i, n))) n++; p.textContent = `Prochaine nuit libre : ${X.dire(n, { sem: 1 })}, ${X.euro(X.prix(i, n))}`; });
    const f = $('[data-dispo]'); if (f) {
      const box = $('[data-cal]', f), B = $$('[data-ouvre]', f), st = { a: S.a || null, b: S.b || null }; let cal = null; const mt = () => { $('[data-a]', f).textContent = st.a ? X.dire(st.a) : 'Choisir'; $('[data-b]', f).textContent = st.b ? X.dire(st.b) : 'Choisir'; }; mt(); if (S.p) f.elements.p.value = S.p;
      const ouvre = (on) => { box.hidden = !on; B.forEach((b) => b.setAttribute('aria-expanded', on)); if (on && !cal) { box.innerHTML = '<div></div><p class="dp-m" aria-live="polite"></p><button type="button" class="dp-f">Fermer</button>'; cal = new X.Cal(box.firstChild, { a: st.a, b: st.b, sur: (c, m) => { st.a = c.a; st.b = c.b; mt(); box.children[1].textContent = m || texteDates(st); X.ecrire({ ...X.lire(), a: st.a, b: st.b }); if (st.b) setTimeout(() => { ouvre(false); $('.dp-v', f).focus({ preventScroll: true }); }, 420); } }); box.children[1].textContent = texteDates(st); box.children[2].addEventListener('click', () => { ouvre(false); B[0].focus({ preventScroll: true }); }); } if (on) requestAnimationFrame(() => cal.rendu()); };
      B.forEach((b) => b.addEventListener('click', () => ouvre(box.hidden))); document.addEventListener('pointerdown', (e) => { if (!box.hidden && !f.contains(e.target)) ouvre(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { ouvre(false); B[0].focus({ preventScroll: true }); } });
      f.elements.p.addEventListener('change', () => X.ecrire({ ...X.lire(), p: +f.elements.p.value })); f.addEventListener('submit', (e) => { e.preventDefault(); if (!st.a || !st.b) { ouvre(true); return; } location.href = `${rac}reserver/?${url({ ...st, p: f.elements.p.value })}`; });
    }
    $$('[data-cal-page]').forEach((el) => {
      const slug = el.dataset.calPage, i = slug ? X.idx(slug) : -1, fo = el.parentElement.querySelector('[data-rz]'), T = $('[data-rz-t]', fo), bt = $('[type=submit]', fo), st = {};
      const maj = (m) => { bt.disabled = !(st.a && st.b); if (m) { T.textContent = m; return; } if (!st.b) { T.textContent = texteDates(st); return; } const n = st.b - st.a, L = i >= 0 ? [i] : X.libres(st.a, st.b), mi = Math.min(...L.map((k) => X.total(k, st.a, st.b, 2))); T.textContent = nbsp(`Du ${X.dire(st.a)} au ${X.dire(st.b)}, ${pl(n, 'nuit')}. ${i >= 0 ? 'Pour deux :' : L.length > 1 ? `${L.length} chambres libres, dès` : 'Une chambre libre,'} ${X.euro(mi)}, petit-déjeuner compris.`); };
      const s0 = S.a && S.b && (i < 0 || X.plage(i, S.a, S.b)) ? S : {}; st.a = s0.a; st.b = s0.b; new X.Cal(el, { ch: i, a: s0.a || null, b: s0.b || null, sur: (c, m) => { st.a = c.a; st.b = c.b; maj(m); if (st.b) X.ecrire({ ...X.lire(), a: st.a, b: st.b }); } }); maj();
      fo.addEventListener('submit', (e) => { e.preventDefault(); location.href = `${rac}reserver/?${url({ ...st, chambre: slug })}`; });
    });
  }

  const art = (z) => /^[AEIOUÉ]/.test(z) ? 'l\'' + z : /^(Gémeaux|Poissons)/.test(z) ? 'les ' + z : /^(Lyre|Grande|Petite Ourse|Vierge|Baleine|Couronne|Balance|Licorne|Cassiopée)/.test(z) ? (z.startsWith('Cass') ? z : 'la ' + z) : /^(Persée|Pégase|Céphée|Cassiopée|Hercule|Ophiuchus|Andromède)/.test(z) ? z : 'le ' + z;
  const lisse = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function accueil() {
    const n = $('[data-nuit]'); if (!n) return; const cv = $('#ciel'); let C; try { C = new Ciel(cv, rac); } catch (e) { C = { non: true }; }
    if (C.non) { H.classList.add('sans-gl'); cv.classList.add('pret'); C = { non: true, sa: -30, s: { t: 0 }, va() {}, stop() {}, une() {}, compte: () => 0, zenith: () => '', versOu: () => 168, azSoleil: () => 120 }; }
    const s = C.s, sol = $('[data-sol]'), solJ = $('.sol-j'), pose = { a: 0, l: 0, c: 0 }; const h0 = petit ? 24 : 17; s.fov = petit ? 70 : 64; s.alt = h0; let az0 = 168; if (!mj) etat.j = belle();
    const J10 = 10.6, heure = () => { const n = A.nuit(plus(auj, etat.j), 20), c = A.decal(A.instant(plus(auj, etat.j), 22)); const a = n.debut ? new Date(+n.debut + c * 36e5) : null; const h = a ? a.getUTCHours() + a.getUTCMinutes() / 60 : 22; let r = Math.max(22.5, (h < 12 ? h + 24 : h) + .2); if (n.luneCoucher && n.debut && n.luneCoucher > n.debut && n.luneCoucher < n.fin && n.sansLune > .7) { const l = new Date(+n.luneCoucher + c * 36e5), k = l.getUTCHours() + l.getUTCMinutes() / 60, q = (k < 12 ? k + 24 : k) + .2; if (q <= 27.5) r = Math.max(r, q); } return r; };
    const hNow = () => estJour() ? J10 : heure(); etat.h = hNow(); etat.jj = etat.j;
    const temps = () => +A.instant(plus(auj, Math.floor(etat.jj)), etat.h) + (etat.jj % 1) * 864e5;
    const cap = (t, j) => j ? (C.azSoleil(new Date(t)) + (petit ? 351 : 341)) % 360 : C.versOu(new Date(t), h0 + 12); s.t = temps(); s.az = az0;
    C.quand = () => { az0 = cap(temps(), estJour()); s.az = az0; direct(); aff(); C.efface = true; C.une(); };
    const direct = () => { const t = new Date(temps()), N = A.nuit(plus(auj, etat.j)), z = C.zenith(new Date(+A.instant(plus(auj, etat.j), heure()))), e = $('[data-direct]'); if (C.non) { e.textContent = 'Dîner à 19 h 30, sortie au télescope à 22 h 30.'; return; }
      if (estJour()) { const w = N.lever ? A.nuit(plus(auj, etat.j - 1), 5).lever : null; e.textContent = nbsp(`${mj ? 'Votre jour' : 'Un matin clair'}, le ${dire(plus(auj, etat.j))}. Le soleil est à sa vraie place, celle de ${A.hhmm(t)}.${[4, 5, 6, 7, 8].includes(plus(auj, etat.j).getUTCMonth()) ? (w ? ` Il s'est levé à ${A.hhmm(w)}.` : '') : ' Le pré, lui, est resté en juin.'}`); }
      else e.textContent = nbsp(`${mj ? 'Votre nuit, celle du ' : N.part < .3 ? 'La prochaine nuit sans lune, celle du ' : 'La prochaine belle nuit, celle du '}${dire(plus(auj, etat.j))}. Ce ciel est le vrai, calculé pour ${A.hhmm(new Date(+A.instant(plus(auj, etat.j), heure())))} : ${art(z)} ${/^(Gémeaux|Poissons)/.test(z) ? 'passent' : 'passe'} au plus haut.`); };
    /* noms des constellations et des planètes */
    const no = $('[data-noms]'); let et = null;
    C.apres = () => {
      if (solJ) solJ.style.opacity = lisse(-9, 5, C.sa).toFixed(3);
      if (!et) { et = C.co.map((c) => { const e = document.createElement('span'); e.textContent = c.n; no.append(e); return { e, v: c.v, k: 1 }; }).concat(['Vénus', 'Mars', 'Jupiter', 'Saturne'].map((p, i) => { const e = document.createElement('span'); e.className = 'pl'; e.textContent = p; no.append(e); return { e, i, k: 2 }; })); }
      const D = A.D, nu = 1 - lisse(-13, -7, C.sa); for (const x of et) { const q = x.v || (() => { const [r, d] = C.pl[x.i].eq; return [Math.cos(d * D) * Math.cos(r * D), Math.cos(d * D) * Math.sin(r * D), Math.sin(d * D)]; })(); const p = s.lignes > .3 ? C.ecran(q) : null; const o = p && p.h > .1 && p.x > 10 && p.x < C.w - 90 && p.y > 90 && p.y < C.h * (pose.c > .4 ? .42 : .56) ? Math.min(1, (s.lignes - .3) * 2) * (1 - Math.min(1, C.pose * 1.5)) * .85 * nu : 0; if (o !== x.o) { x.e.style.opacity = o; x.o = o; } if (o) x.e.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)${x.k === 1 ? ' translateX(-50%)' : ' translateY(-50%)'}`; }
    };
    const place = () => { s.alt = h0 + pose.a * ((petit ? 60 : 56) - h0); s.lignes = pose.l * (estJour() ? 0 : 1); if (sol && !calme) sol.style.transform = `translate3d(calc(-50% + ${(-mx * 14).toFixed(1)}px),${((s.alt - h0) / s.fov * innerHeight * 1.32).toFixed(1)}px,0)`; C.une(); };
    let mx = 0; if (!petit && !calme) addEventListener('pointermove', (e) => { gsap.to({ x: mx }, { x: e.clientX / innerWidth - .5, duration: 1.4, ease: 'power2.out', overwrite: false, onUpdate() { mx = this.targets()[0].x; s.az = az0 + mx * 5; place(); } }); }, { passive: true });

    /* le défilement lève la tête */
    if (!calme) {
      const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: n, start: 'top top', end: 'bottom bottom', scrub: petit ? .3 : .6 }, onUpdate: place });
      T.to('.hero h1', { yPercent: -46, opacity: 0, duration: 1.1, ease: 'power1.in' }, .12).to('.hero-b,.dispo', { y: 90, opacity: 0, duration: .6 }, .1).set('.hero', { visibility: 'hidden' }, 1.3).to(pose, { a: 1, duration: 3.4, ease: 'power1.inOut' }, .1).to(pose, { l: 1, duration: 2.2 }, 1.3);
      $$('.phrases>div').forEach((g) => $$('p', g).forEach((p, i) => { const t = 1.15 + i * 1.02; T.fromTo(p, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: .34, ease: 'power2.out' }, t).to(p, { opacity: 0, y: -60, duration: .3, ease: 'power2.in' }, t + .74); }));
      T.fromTo('[data-choix]', { opacity: 0 }, { opacity: 1, duration: .5 }, 4.3).set('[data-choix]', { visibility: 'visible' }, 4.3).to(pose, { c: 1, duration: .5 }, 4.3).to({}, { duration: 1.6 });
      gsap.from($$('.hero h1 span span'), { yPercent: 60, opacity: 0, duration: 1.6, stagger: .16, ease: 'expo.out', delay: .25 }); gsap.from('.hero-b p,.dp-c,.dp-v', { opacity: 0, y: 24, duration: 1.2, stagger: .1, delay: .9, ease: 'power3.out', clearProps: 'transform,opacity' }); gsap.from('.sol img', { yPercent: 9, duration: 2.2, ease: 'expo.out' });
    } else { pose.a = .25; pose.l = 1; pose.c = 1; place(); }
    const vis = new Set(); const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); cv.style.visibility = vis.size ? '' : 'hidden'; vis.size && !calme && !document.hidden ? C.va() : C.stop(); if (vis.size && calme) C.une(); }); io.observe(n); const lu = $('[data-lucarne]'); lu && io.observe(lu); document.addEventListener('visibilitychange', () => document.hidden ? C.stop() : vis.size && !calme && C.va());
    if (lu && !calme) ScrollTrigger.create({ trigger: lu, start: 'top bottom', end: 'bottom top', onEnter: () => { gsap.to(s, { fov: 44, duration: .1 }); }, onLeaveBack: () => { s.fov = petit ? 70 : 64; } });

    /* choisir sa date : une barre par nuit, ou une barre par jour */
    const rg = $('[data-jour]'), rb = $('[data-ruban]'), g = rb.getContext('2d'); rg.value = etat.j; const an = []; let anim = null;
    const calc = () => { if (!an.length) for (let i = 0; i < 365; i++) { const o = A.nuit(plus(auj, i), 20); an.push(o); } if (an[0].jh === undefined) { for (let i = 0; i < 365; i++) { const v = an[Math.max(0, i - 1)]; an[i].jh = 24 - (v.lever - v.coucher) / 36e5; } an.forEach((x, i) => { let t = 0, c = 0; for (let k = -10; k <= 10; k++) if (an[i + k]) { t += an[i + k].jh; c++; } x.jourH = t / c; }); } return an; };
    const ruban = () => { const w = rb.clientWidth, h = rb.clientHeight, d = Math.min(2, devicePixelRatio || 1), jr = estJour(), cs = getComputedStyle(H), acc = cs.getPropertyValue('--r').trim(), fil = jr ? '20,34,27' : '230,227,216'; if (!w) return; rb.width = w * d; rb.height = h * d; g.scale(d, d); g.clearRect(0, 0, w, h); const B = calc(), pas = w / 365, bas = h - 20; for (let i = 0; i < 365; i++) { const n = B[i], x = i * pas, k = Math.abs(i - etat.jj), v = jr ? (n.jourH - 7.5) / 8.4 : n.sansLune / 11.5; g.fillStyle = k < .6 ? acc : `rgba(${fil},${(jr ? .3 : .22) + .55 * v})`; const y = 2 + v * (bas - 4); g.fillRect(x, bas - y, k < .6 ? Math.max(2, pas) : Math.max(.7, pas * .55), y); if (k < .6) g.fillRect(x, 0, 1.5, bas); }
      g.font = `300 ${petit ? 11 : 13}px "Albert Sans",sans-serif`; g.fillStyle = cs.getPropertyValue('--d').trim(); let av = -99; for (let i = 0; i < 365; i++) { const j = plus(auj, i); if (j.getUTCDate() === 1) { const x = i * pas, M = X.MOIS[j.getUTCMonth()]; if (x - av > (petit ? 26 : 60) && x < w - 24) { g.fillText(petit ? M[0].toUpperCase() : M, x, h - 3); av = x; } } } };
    const duree = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
    const aff = () => {
      const j = plus(auj, etat.j), n = A.nuit(j), v = A.nuit(plus(j, -1)), mi = A.instant(j, 24), jr = estJour(), fe = ferme(j), lk = $('[data-lien]'), M = j.getUTCMonth(); $('[data-date]').textContent = jr ? X.dire(X.num(j), { sem: 1 }).replace(/^./, (c) => c.toUpperCase()) : 'Nuit du ' + dire(j); $('[data-mot]').textContent = fe ? 'Nous fermons du 15 novembre au 14 décembre. Le ciel, non.' : nbsp(jr ? SAISON[M] : mot(n)); $('[data-noire]').textContent = `${A.hhmm(n.debut)} à ${A.hhmm(n.fin)}`; const ph = A.phase(n.age); $('[data-lune]').textContent = ph[0].toUpperCase() + ph.slice(1) + (n.luneCoucher && n.debut && n.luneCoucher > n.debut && n.luneCoucher < n.fin ? `, couchée à ${A.hhmm(n.luneCoucher)}` : n.luneLever && n.fin && n.luneLever > n.debut && n.luneLever < n.fin ? `, levée à ${A.hhmm(n.luneLever)}` : '');
      $('[data-lever]').textContent = A.hhmm(v.lever); $('[data-coucher]').textContent = A.hhmm(n.coucher); $('[data-duree]').textContent = duree((n.coucher - v.lever) / 36e5); $('[data-temp]').textContent = `autour de ${DEGRES[M]} degrés`;
      const mx2 = Math.max(C.compte(mi), C.compte(A.instant(j, 27)), C.compte(A.instant(j, 22))); if (mx2) $('[data-nb]').textContent = (Math.round(mx2 / 10) * 10).toLocaleString('fr-FR') + ' étoiles'; const z = C.zenith(mi); if (z) $('[data-zen]').textContent = z;
      lk.textContent = fe ? 'Fermé à cette date' : `Réserver le ${dire(j)}`; lk.toggleAttribute('data-ferme', fe); fe ? lk.removeAttribute('href') : lk.setAttribute('href', `${rac}reserver/?nuit=${iso(j)}`); const l = $('[data-lit]'); if (l) l.textContent = jr ? `Le ${dire(j)}, à ${A.hhmm(new Date(temps()))}.` : `Nuit du ${dire(j)}, à ${A.hhmm(new Date(temps()))}.`; rg.setAttribute('aria-valuetext', `${dire(j, 1)}, ${jr ? SAISON[M] : mot(n)}`);
    };
    const va = (j) => { etat.j = j; mem.set('nuit', iso(plus(auj, j))); etat.h = hNow(); aff(); if (!C.non) { const v = cap(+A.instant(plus(auj, j), etat.h), estJour()), o = { z: az0 }, d = ((v - az0 + 540) % 360) - 180; gsap.to(o, { z: az0 + d, duration: calme ? 0 : 1.8, ease: 'power2.inOut', onUpdate() { az0 = o.z; s.az = az0 + mx * 5; } }); } if (anim) anim.kill(); if (tl) arrete(); anim = gsap.to(etat, { jj: j, duration: calme ? 0 : Math.min(2.2, .7 + Math.abs(j - etat.jj) * .012), ease: 'power3.out', onUpdate() { if (!estJour()) s.t = temps(); ruban(); C.une(); }, onComplete() { etat.jj = j; s.t = temps(); if (estJour()) C.efface = true; ruban(); C.une(); } }); };
    rg.addEventListener('input', () => va(+rg.value)); addEventListener('resize', ruban);
    const bt = $('[data-tourne]'), btx = bt.innerHTML; let tl = null; const arrete = () => { if (tl) { tl.kill(); tl = null; bt.classList.remove('va'); bt.innerHTML = btx; C.garde = false; etat.h = hNow(); } };
    const fin = () => { arrete(); s.t = temps(); C.efface = true; C.une(); };
    bt.addEventListener('click', () => { if (tl) { fin(); return; } bt.classList.add('va'); bt.textContent = 'Arrêter'; const jr = estJour(), v = A.nuit(plus(auj, etat.j - 1)), u = (t) => { const x = new Date(+t + A.decal(t) * 36e5); return x.getUTCHours() + x.getUTCMinutes() / 60; }, a = jr ? u(v.lever) - .5 : 21.5, b = jr ? u(A.nuit(plus(auj, etat.j)).coucher) + .4 : 29; C.garde = !jr; s.t = +A.instant(plus(auj, etat.j), a); C.tp = s.t; C.efface = true; const az1 = az0; tl = gsap.timeline({ onComplete() { setTimeout(() => { fin(); if (jr) { az0 = az1; s.az = az0; C.une(); } }, 900); } }); tl.fromTo(etat, { h: a }, { h: b, duration: calme ? .1 : 11, ease: 'sine.inOut', onUpdate() { s.t = temps(); if (jr) { az0 = cap(s.t, true); s.az = az0; } C.une(); } }); });
    ruban(); aff(); direct(); if (document.fonts) document.fonts.ready.then(ruban);

    /* la bascule : le temps avance pour de vrai, la nuit devient le jour */
    ciel = {
      visible: () => !C.non && C.pret && n.getBoundingClientRect().bottom > innerHeight * .35,
      saute() { arrete(); etat.h = hNow(); s.t = temps(); az0 = cap(s.t, estJour()); s.az = az0; C.efface = true; place(); aff(); direct(); ruban(); },
      voyage: (j) => new Promise((ok) => {
        arrete(); if (anim) anim.kill(); etat.jj = etat.j; const t0 = temps(), D = plus(auj, etat.j), fin2 = +A.instant(j ? plus(D, 1) : D, j ? J10 : heure()), az1 = cap(fin2, j), d = ((az1 - az0 + 540) % 360) - 180, a0 = az0, o = { k: 0 }; let fait = false; H.classList.add('bascule');
        const change = () => { if (fait) return; fait = true; poseMode(j); etat.h = hNow(); aff(); direct(); ruban(); };
        gsap.to(o, { k: 1, duration: j ? 3.4 : 3, ease: 'sine.inOut', onUpdate() { s.t = t0 + (fin2 - t0) * o.k; az0 = a0 + d * o.k; s.az = az0 + mx * 5; if (o.k > .1 && (j ? C.sa > -5 : C.sa < 1)) change(); if (!j && !fait) s.lignes = 0; else s.lignes = pose.l * (estJour() ? 0 : 1); if (C.marche === false) C.une(); }, onComplete() { change(); etat.h = hNow(); s.t = temps(); C.tp = s.t; C.pose = 0; C.efface = true; place(); C.une(); setTimeout(() => H.classList.remove('bascule'), 700); ok(); } });
      }),
    };
  }

  /* une section par chambre : l'iris s'ouvre, puis la photo se range à côté du texte */
  function chambres() {
    const P = $$('[data-pc]'); if (!P.length) return; const L = $$('[data-index] a'), ix = $('[data-index]');
    P.forEach((p, i) => { ScrollTrigger.create({ trigger: p, start: 'top 45%', end: 'bottom 45%', onToggle: (e) => { if (!L[i]) return; L[i].toggleAttribute('aria-current', e.isActive); if (e.isActive) { if (ix.scrollWidth > ix.clientWidth) ix.scrollTo({ left: L[i].offsetLeft - ix.clientWidth / 2 + L[i].offsetWidth / 2, behavior: 'smooth' }); } } }); });
    if (calme) return;
    P.forEach((p) => {
      const f = $('.pc-f', p), im = $('.pc-i', p), h = $('h3', p); gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: p, start: petit ? 'top 82%' : 'top 70%', end: petit ? 'top 8%' : 'top top', scrub: .4 } }).fromTo(im, { '--k': 1.2 }, { '--k': petit ? 130 : 120, duration: 1, ease: 'power2.in' }).fromTo(im, { '--z': 1.45 }, { '--z': 1.04, duration: 1, ease: 'power1.out' }, 0).fromTo(h, { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: .42, ease: 'power2.out' }, .58);
      if (!petit) gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: p, start: 'top top', end: '+=78%', scrub: .4 } }).fromTo(f, { '--c': 0 }, { '--c': 1, ease: 'power2.inOut' }, .1);
    });
  }

  function reste() {
    if (calme) return;
    const au = $('[data-aube]'); if (au) gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: au, start: 'top top', end: 'bottom bottom', scrub: .4 } }).fromTo('.aube-i', { '--k': 78 }, { '--k': petit ? 17 : 14, duration: 1, ease: 'power2.out' }).fromTo('.aube-i img', { scale: 1.12 }, { scale: 1, duration: 1 }, 0).from('.aube h2 span span', { opacity: 0, x: (i) => i % 2 ? -160 : 160, duration: .5, ease: 'power2.out' }, .3).to({}, { duration: .3 });
    $$('.tab-i img,.gens-i img').forEach((i) => gsap.fromTo(i, { yPercent: -9 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
    const cb = $('[data-cb]'); if (cb) { const L = $$('nav a', cb); L.forEach((a) => { const c = $(a.getAttribute('href')); c && ScrollTrigger.create({ trigger: c, start: 'top 40%', end: 'bottom 40%', onToggle: (e) => a.toggleAttribute('aria-current', e.isActive) }); }); }
  }

  /* réservation complète */
  function resa() {
    const f = $('[data-resa]'); if (!f) return; const q = new URLSearchParams(location.search), S0 = X.lire(), E = X.euro, st = { a: null, b: null, sej: null };
    const poser = (a, b) => { if (a && b && X.libres(a, b).length) { st.a = a; st.b = b; return true; } return false; };
    const sj = X.DATA.sejours.find((s) => s.slug === q.get('sejour')); if (sj) { let a = null; if (sj.a) a = X.lit(sj.a); else for (let n = X.auj + 1; n < X.FIN - 3; n++) { const l = X.lune(n); if ((sj.lune ? l.part > .985 : l.part < .05) && X.libres(n, n + sj.nuits).length) { a = n; break; } } if (a && poser(a, a + sj.nuits)) st.sej = sj; }
    if (!st.a) { const a = X.lit(q.get('a')), b = X.lit(q.get('b')); if (!(a && b && poser(a, b))) { const n = X.lit(q.get('nuit')); if (n && X.libres(n, n + 1).length) { st.a = n; st.b = n + 1; } else if (n && !X.ferme(n)) { st.veut = n; } else if (!n && S0.a && S0.b) poser(S0.a, S0.b); } }
    const p0 = +(q.get('p') || S0.p || 2); if (p0 >= 1 && p0 <= 4) f.elements.pers.value = p0; let ch = X.idx(q.get('chambre')); if (st.sej && ch < 0) { const L = X.libres(st.a, st.b, p0 >= 1 && p0 <= 4 ? p0 : 2); ch = L.length ? L.reduce((m, i) => (X.CH[i].prix < X.CH[m].prix ? i : m)) : -1; }
    let depart = st.veut || st.a; if (!depart && ch >= 0) { depart = X.auj; while (!X.libre(ch, depart) && depart < X.FIN) depart++; }
    const cal = new X.Cal($('[data-cal-resa]'), { a: st.a || depart || null, b: st.b, sur: (c, m) => { st.a = c.a; st.b = c.b; if (c.b) X.ecrire({ ...X.lire(), a: c.a, b: c.b }); maj(m); } }); if (!st.a) { cal.a = null; cal.rendu(); }
    const maj = (mot2) => {
      const p = +f.elements.pers.value, pret2 = st.a && st.b, n = pret2 ? st.b - st.a : 0; let sel = $('[name=chambre]:checked', f), nl = 0;
      if (st.sej && pret2 && (n !== st.sej.nuits || (st.sej.a ? st.a !== X.lit(st.sej.a) : st.sej.lune ? X.lune(st.a).part < .97 : X.lune(st.a).part > .12))) { mot2 = mot2 || `Ces dates ne vont plus avec le séjour ${st.sej.nom}. Les nuits sont au prix normal.`; st.sej = null; }
      $$('[data-rc]', f).forEach((r) => { const i = X.idx(r.dataset.rc), c = X.CH[i], inp = $('input', r), px = $('[data-px]', r); let ok = true, t = `dès ${E(c.prix)}`; if (p > c.max) { ok = false; t = `jusqu'à ${c.max} personnes`; } else if (pret2) { if (X.plage(i, st.a, st.b)) t = `<b>${E(X.total(i, st.a, st.b, p))}</b>${n > 1 ? `<small>${n} nuits</small>` : ''}`; else { ok = false; t = n < X.mini(i, st.a) ? `${X.mini(i, st.a)} nuits au moins` : 'prise à ces dates'; } } inp.disabled = !ok; r.classList.toggle('hs', !ok); px.innerHTML = t; if (ok) nl++; else if (inp.checked) inp.checked = false; });
      if (ch >= 0) { const r = $$('[data-rc] input', f)[ch]; if (!r.disabled) r.checked = true; else if (pret2) mot2 = mot2 || `${X.CH[ch].nom} n'est pas libre à ces dates. Les autres chambres sont plus bas.`; if (pret2) ch = -1; } sel = $('[name=chambre]:checked', f);
      $('[data-ch-n]').textContent = !pret2 ? 'Choisissez d\'abord vos dates, les chambres libres s\'afficheront avec leur prix.' : nl ? `${nl > 1 ? nl + ' chambres libres' : 'Une chambre libre'} du ${X.dire(st.a)} au ${X.dire(st.b)}.` : 'Aucune chambre pour ce nombre de personnes à ces dates. Essayez une nuit de moins, ou appelez-nous.';
      const N = st.a ? A.nuit(X.jour(st.a)) : null; $('[data-res-nuit]').textContent = nbsp(mot2 || (st.veut && !st.a ? `La nuit du ${X.dire(st.veut)} est complète. Les nuits libres juste à côté ont un prix.` : pret2 ? `Nuit du ${X.dire(st.a)}. ${mot(N)}` : st.a ? `Arrivée le ${X.dire(st.a, { sem: 1 })}. Touchez maintenant le jour du départ.` : 'Choisissez vos dates, on vous dit tout de suite à quoi ressemblera le ciel.'));
      const chien = $('[data-chien]', f), i = sel ? X.idx(sel.value) : -1, okC = i < 0 || X.CH[i].chien; $('input', chien).disabled = !okC; chien.classList.toggle('hs', !okC); if (!okC) $('input', chien).checked = false;
      const L = [], el = f.elements; let som = 0; const ligne = (a, b, v) => { L.push([a, b]); som += v || 0; }; el.diner.disabled = !!(st.sej && st.sej.repas);
      if (st.sej) ligne('Séjour', st.sej.nom); if (st.a) ligne('Arrivée', X.dire(st.a, { sem: 1 })); if (st.b) ligne('Départ', X.dire(st.b, { sem: 1 })); ligne('Voyageurs', pl(p, 'personne'));
      if (i >= 0 && !pret2) ligne('Chambre', X.CH[i].nom); if (i >= 0 && pret2) { const t = X.total(i, st.a, st.b, p); ligne(`${X.CH[i].nom}, ${pl(n, 'nuit')}`, E(t), t); let k = 0, lu = 0; for (let x = st.a; x < st.b; x++) { k += X.pleine(x); lu += X.jour(x).getUTCDay() === 1; } if (k) ligne('Pleine lune', `${pl(k, 'nuit')} à moins 20\u00a0%`); ligne('Petit-déjeuner', 'compris');
        if (st.sej && st.sej.repas) { const v = Math.round(st.sej.repas[1] * p / 2); ligne(st.sej.repas[0], E(v), v); } else if (el.diner.checked) { const d = n - lu; ligne(d ? pl(d, 'dîner') : 'Dîner', d ? E(d * 58 * p) : 'pas le lundi', d * 58 * p); if (lu && d) ligne('Lundi soir', 'soupe et fromage, offerts'); }
        if (el.panier.checked) ligne('Paniers de midi', E(16 * p * n), 16 * p * n); if (el.gare.checked) ligne('Gare d\'Aumont', E(25), 25); if (el.chien.checked) ligne('Chien', E(15 * n), 15 * n); if (el.bebe.checked) ligne('Lit de bébé', 'prêté'); if (el.sonnette.checked) ligne('Sonnette du ciel', 'oui'); }
      $('[data-note]').innerHTML = L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); $('[data-total]').textContent = i >= 0 && pret2 ? E(som) : ''; st.som = som; st.i = i;
    };
    f.addEventListener('change', () => maj()); f.elements.pers.addEventListener('change', () => X.ecrire({ ...X.lire(), p: +f.elements.pers.value })); maj();
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const R = $('[data-retour]'), va = (el, t) => { R.textContent = t; el.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'center' }); el.focus && el.focus({ preventScroll: true }); };
      if (!st.a || !st.b) { va($('[data-cal-resa]'), 'Il manque vos dates.'); return; } if (st.i < 0) { va($('.rs-c'), 'Choisissez une chambre parmi celles qui sont libres.'); return; }
      let faux = null; [['nom', (v) => v.trim().length > 1], ['tel', (v) => v.replace(/\D/g, '').length >= 10], ['mel', (v) => /^\S+@\S+\.\S+$/.test(v.trim())]].forEach(([k, t]) => { const x = f.elements[k], ok = t(x.value); x.setAttribute('aria-invalid', !ok); if (!ok && !faux) faux = x; }); if (faux) { va(faux, 'Il manque votre nom, un numéro complet ou une adresse e-mail valable.'); return; }
      const F = $('[data-fini]'); $('[data-fini-t]').textContent = nbsp(`${X.CH[st.i].nom}, du ${X.dire(st.a)} au ${X.dire(st.b)}, ${E(st.som)}. ${mot(A.nuit(X.jour(st.a)))}`); f.hidden = true; F.hidden = false; ScrollTrigger.refresh(); lenis ? lenis.scrollTo(0, { immediate: true }) : scrollTo(0, 0); $('.rs-h').hidden = true; F.focus({ preventScroll: true });
    });
    f.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') e.target.removeAttribute('aria-invalid'); });
  }

  const pret = () => {
    if (!calme) {
      const t = $$('.pres h2,.chs-h h2,.lit h2,.heures h2,.sej h2,.gens h2,.livre h2,.prat h2,.rz h2,.duo h2,.fin h2,.menu-s h2,.vins h2,.rdv h2,.boucles h2,.hist h2,.bon h2,.comp h2,.haut h1'); t.forEach(lignes);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }); t.forEach((x) => io.observe(x));
      $$('.jour-s figure,.ch-gal figure,.duo figure,.trois figure,.saisons figure,.pres-i,.bon figure').forEach((i) => { const b = document.createElement('div'); b.className = 'rev'; const im = $$('img', i); im[0].before(b); b.append(...im); io.observe(b); });
    }
    dates(); accueil(); chambres(); reste(); resa(); ScrollTrigger.refresh();
    if (location.hash === '#choisir') { const n = $('[data-nuit]'); n && scrollTo(0, n.offsetTop + (n.offsetHeight - innerHeight) * .92); } else if (location.hash.length > 1) { const c = document.getElementById(location.hash.slice(1)); c && setTimeout(() => scrollTo(0, c.getBoundingClientRect().top + scrollY - (c.matches('[data-pc]') ? 0 : 110)), 60); }
  };
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(pret);
})();
