(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Table, rac = document.body.dataset.rac;
  const { T, borne, liss, Lames, titre, Tranches } = window.Coupe;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S, petit = () => innerWidth <= 820;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1, anchors: true }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const sens = (i) => (i % 2 ? 1 : -1), tailles = [], boucle = [];

  // la teinte de la planche et l'entête suivent la partie lue
  const Z = $$('[data-c]'), tete = $('.tete'); let zo = null, ha = null;
  const suit = () => { const y = innerHeight * .5, h = tete.offsetHeight; let z = Z[0], q = null; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y) z = s; if (r.top <= h * .6 && r.bottom > h * .6) q = s; } if (z.dataset.c !== zo) { zo = z.dataset.c; H.dataset.z = zo; } const r = q && q.getBoundingClientRect(), haut = !!q && (q.matches('.ouv,.ct8') ? r.bottom > innerHeight * .7 : q.matches('.vh') ? r.top > -innerHeight * .42 : q.matches('.rs,.le') ? r.top > -30 : false); if (haut !== ha) { ha = haut; tete.classList.toggle('haut', haut || $('#menu').classList.contains('la')); } };
  addEventListener('scroll', suit, { passive: true }); addEventListener('resize', suit); suit();

  // menu du téléphone
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } else setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 850); mn.classList.toggle('la', on); tete.classList.toggle('haut', on || ha); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1161px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });
  addEventListener('pageshow', (e) => { if (e.persisted && mn.classList.contains('la')) menu(false); });

  // vidéos : chargées quand elles approchent
  const charge = (v) => { if (v.src || calme) return; const b = petit() ? v.dataset.vm : v.dataset.v; if (petit()) v.poster = b + '.jpg'; v.src = b + (v.canPlayType('video/mp4; codecs="avc1.4d401f"') ? '.mp4' : '.webm'); v.load(); };
  const vo = new IntersectionObserver((L) => L.forEach((e) => { const v = e.target; if (e.isIntersecting) { charge(v); if (!calme) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '25%' }); $$('video[data-v]').forEach((v) => { if (petit()) v.poster = v.dataset.vm + '.jpg'; vo.observe(v); });

  // horaires en direct
  if (X) { const e = X.etat(); $$('[data-etat]').forEach((x) => { x.textContent = e.mot + '.'; }); const j = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short' }).format(new Date()), k = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(j); $$(`.ho [data-j="${k}"]`).forEach((t) => t.classList.add('auj'));
    const p = X.prochain(2), pr = $('[data-proch]'); if (p && pr) { pr.textContent = p.n === X.auj ? 'Il reste des tables pour deux aujourd\'hui.' : `Prochaine table pour deux : ${X.quand(p.n)}.`; $('[data-crens]').innerHTML = p.L.slice(0, petit() ? 3 : 4).map((c) => `<a class="cr" href="${rac}reserver/?d=${X.iso(p.n)}&h=${c.h}&p=2">${X.heure(c.h)}</a>`).join(''); }
  }

  // le pointeur soulève un peu les lames voisines
  const pt = { x: -9999, on: false }; if (!doigt && bouge) addEventListener('pointermove', (e) => { pt.x = e.clientX; pt.y = e.clientY; }, { passive: true });

  // l'ouverture : la photo et le nom sont tranchés ensemble, puis les lames s'écartent sur le film
  const ou = $('[data-ouverture]'); if (ou) {
    const box = $('[data-planche]', ou), src = $('.ouv-p', ou), n = petit() ? 4 : 6, L = new Lames(box, src, n, { miroir: true }), P = [0, .52, -.42, .72, -.5, .34], c = Array(n).fill(calme ? 1 : 0), t = $('.ouv-t', ou), s = $('.ouv-s', ou), sp = s && $$('.ouv-g span, p:last-child', s), v = $('.ouv-v', ou), q = Array(n).fill(0); let p = 0, vus = true;
    tailles.push(() => { L.taille(); dessine(); });
    const dessine = () => { const u = Math.min(L.w, 1500) / 1440, gap = petit() ? 3 : 5 * u, r = petit() ? 11 : 22 * u; let x = 0; const tx = c.reduce((a, b, i) => a + (i ? b : 0), 0) * gap / 2; for (let i = 0; i < n; i++) { if (i) x += c[i] * gap; const e = liss(0, 1, (p - .03 - (n - 1 - i) * .05) / .5); L.pose(i, P[i] * r * c[i] + q[i] + sens(i) * e * L.h * 1.3, x - tx); L.L[i].style.visibility = e > .995 ? 'hidden' : ''; } L.el.style.setProperty('--fil', (.55 * Math.max(...c)).toFixed(2)); };
    dessine(); L.prete().then(() => { src.style.opacity = 0;
      if (!bouge) return; const lame = (i) => { const f = document.createElement('i'); f.className = 'eclair'; f.style.left = L.x(i) + 'px'; box.append(f); f.animate([{ opacity: 1, clipPath: 'inset(0 -30px 100%)' }, { opacity: 1, clipPath: 'inset(0 -30px 0)', offset: .3 }, { opacity: 0, clipPath: 'inset(0 -30px 0)' }], { duration: 520, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => f.remove(); };
      for (let i = 1; i < n; i++) G.delayedCall(.5 + i * .15, () => { if (p < .02) lame(i); const o = { v: 0 }; G.to(o, { v: 1, duration: 1.1, ease: 'expo.out', delay: .1, onUpdate: () => { c[i] = o.v; dessine(); } }); });
    });
    if (bouge) {
      S.create({ trigger: ou, start: 'top top', end: 'bottom bottom', onUpdate: (z) => { p = z.progress; t.style.opacity = 1 - liss(.01, .14, p); t.style.visibility = p > .15 ? 'hidden' : ''; v.style.setProperty('--vo', (.92 * (1 - liss(.04, .5, p))).toFixed(3)); sp.forEach((x, i) => { const a = liss(.5 + i * .075, .68 + i * .075, p); x.style.opacity = a; x.style.transform = `translateY(${((1 - a) * 46).toFixed(1)}px)`; }); dessine(); }, onToggle: (z) => { vus = z.isActive; } });
      sp.forEach((x) => { x.style.opacity = 0; }); v.style.setProperty('--vo', .92);
      boucle.push((dt) => { if (doigt || p > .3 || scrollY > innerHeight * 3) return; let m = 0; for (let i = 0; i < n; i++) { const d = (pt.x - (L.x(i) + L.w / n / 2)) / (L.w / n), b = pt.y < innerHeight ? sens(i) * 9 * Math.exp(-d * d * .9) : 0, k = (b - q[i]) * Math.min(1, dt * .007); if (Math.abs(k) > .004) { q[i] += k; m = 1; } } if (m) dessine(); });
      G.from([...t.children], { y: 24, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .1, delay: 1.2, clearProps: 'transform,opacity' });
    }
  }

  // têtes des pages : la photo coupée en lames décalées, qui dérivent au défilement
  $$('[data-decale]').forEach((f) => {
    const n = petit() ? Math.min(4, +f.dataset.decale) : +f.dataset.decale, img = $('img', f), L = new Lames(f, img, n, { bord: true }), P = [-.7, 1, -.45, .8, -.9, .5], o = L.L.map(() => ({ v: bouge ? 1 : 0 })); let y = 0; f.style.top = f.style.bottom = petit() ? '' : '-64px'; if (petit()) f.style.top = '-40px'; L.taille();
    const dessine = () => { const r = petit() ? 14 : 30, g = petit() ? 4 : 7; for (let i = 0; i < n; i++) L.pose(i, P[i] * r + sens(i) * o[i].v * L.h * 1.2 + P[i] * y * .13, (i - n + 1) * -g * -1); };
    L.el.style.setProperty('--fil', .4); tailles.push(() => { L.taille(); dessine(); }); dessine();
    const va = () => { if (!bouge) { img.style.opacity = 0; return; } o.forEach((k, i) => G.to(k, { v: 0, duration: 1.7, ease: 'expo.out', delay: .12 + i * .09, onUpdate: dessine })); }; L.prete().then(va);
    if (bouge) S.create({ trigger: f.closest('.vh'), start: 'top top', end: 'bottom top', onUpdate: (z) => { y = z.progress * innerHeight; dessine(); } });
  });

  // les photos : chaque tranche glisse à sa place
  if (bouge) {
    const mo = new IntersectionObserver((E) => E.forEach((e) => { if (!e.isIntersecting) return; mo.unobserve(e.target); const f = e.target, img = $('img', f); img.loading = 'eager'; const va = () => { if (!img.naturalWidth) { f.classList.add('net'); return; } const n = +f.dataset.lames, L = new Lames(f, img, n), s = f.dataset.lames % 2 ? 1 : -1; L.L.forEach((l, i) => L.pose(i, sens(i) * s * L.h * 1.15)); L.prete().then(() => L.L.forEach((l, i) => { const o = { v: 1 }; G.to(o, { v: 0, duration: 1.35, ease: 'expo.out', delay: i * .08, onUpdate: () => L.pose(i, sens(i) * s * L.h * 1.15 * o.v), onComplete: i === n - 1 ? () => { f.classList.add('net'); L.ote(); } : null }); })); }; img.complete ? va() : (img.addEventListener('load', va, { once: true }), img.addEventListener('error', va, { once: true })); }), { rootMargin: '0px 0px -14% 0px' });
    const av = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { $('img', e.target).loading = 'eager'; av.unobserve(e.target); } }), { rootMargin: '90%' });
    $$('[data-lames]').forEach((f) => { mo.observe(f); av.observe(f); }); $$('.tr-i').forEach((f) => av.observe(f.closest('li')));
  }

  // les titres
  document.fonts.ready.then(() => {
    const tt = $$('[data-tranche]').map((h, k) => titre(h, k)); tailles.push(() => tt.forEach((o) => o.taille()));
    tt.forEach((o) => { if (!bouge) { o.d = 0; o.pose(); return; } o.h.classList.add('cache'); const tot = o.h.dataset.tranche === 'tot'; G.to(o, { d: 0, duration: 1.5, ease: 'expo.out', delay: tot ? .35 : 0, onUpdate: o.pose, onComplete: () => o.h.classList.remove('cache'), scrollTrigger: tot ? null : { trigger: o.h, start: 'top 88%', once: true } }); });
    if (bouge) { $$('[data-lignes]').forEach((t) => window.SplitText.create(t, { type: 'lines', aria: 'auto', autoSplit: true, onSplit: (s) => G.from(s.lines, { opacity: 0, x: 26 * T, y: 26, duration: 1.1, ease: 'power3.out', stagger: .09, scrollTrigger: { trigger: t, start: 'top 84%', once: true } }) })); const d = $$('.vh .grand'); if (d.length) G.from(d, { y: 24, opacity: 0, duration: 1.2, ease: 'power3.out', delay: .8 }); S.refresh(); }
  });

  // l'aperçu de la carte
  const tr = $('[data-tranches]'); if (tr) {
    let vif = false; const A = new Tranches(tr, { vite: !bouge, reveille: () => { vif = true; } }); tailles.push(() => A.taille()); document.fonts.ready.then(() => A.taille());
    if (bouge) { boucle.push((dt) => { if (vif) vif = !!A.avance(dt); }); A.d = A.d.map((_, i) => sens(i) * (petit() ? A.W : A.H) * 1.1); A.pose(); A.li.forEach((_, i) => { const o = { v: A.d[i] }; G.to(o, { v: 0, duration: 1.6, ease: 'expo.out', delay: i * .07, onUpdate: () => { A.d[i] = o.v; if (!vif) A.pose(); }, scrollTrigger: { trigger: tr, start: 'top 72%', once: true } }); }); }
  }

  // huit places, huit lames : la salle se recompose au défilement
  const hu = $('[data-huit]'); if (hu && bouge) {
    const box = $('.ct8-i', hu), img = $('img', box), L = new Lames(box, img, 8, { miroir: true }), tx = $$('.ct8-t>*', hu).slice(1); let p = 0, pret = false; L.prete().then(() => { pret = true; dessine(); }); img.loading = 'eager';
    const dessine = () => { for (let i = 0; i < 8; i++) { const e = 1 - Math.pow(1 - borne((p - i * .045) / .5), 3); L.pose(i, sens(i) * (1 - e) * L.h * 1.15, 0); } if (pret) img.style.opacity = p > .83 ? 1 : 0; L.el.style.setProperty('--fil', (.5 * (1 - liss(.7, .95, p))).toFixed(2)); tx.forEach((x, i) => { const a = liss(.62 + i * .05, .84 + i * .05, p); x.style.opacity = a; x.style.transform = `translateY(${((1 - a) * 26).toFixed(1)}px)`; }); };
    tailles.push(() => { L.taille(); dessine(); }); dessine(); S.create({ trigger: hu, start: 'top 75%', end: 'bottom 160%', onUpdate: (z) => { p = z.progress; dessine(); }, onRefresh: (z) => { p = z.progress; dessine(); } });
  }

  // le nom en bas de page
  const pi = $('[data-pied]'); if (pi) { const n = 6, src = $('p', pi), L = new Lames(pi, src, n), P = [0, .9, -.7, 1.1, -.8, .5], q = Array(n).fill(0); let p = bouge ? 0 : 1; src.style.opacity = 0; const dessine = () => { for (let i = 0; i < n; i++) L.pose(i, P[i] * L.h * .035 + q[i] + sens(i) * Math.pow(1 - borne((p - i * .05) / .7), 3) * L.h * 1.2); }; tailles.push(() => { L.taille(); dessine(); }); L.el.style.setProperty('--fil', 0); dessine();
    if (bouge) { S.create({ trigger: pi, start: 'top bottom', end: 'bottom bottom-=20', onUpdate: (z) => { p = z.progress; dessine(); }, onRefresh: (z) => { p = z.progress; dessine(); } }); if (!doigt) boucle.push((dt) => { const r = pi.getBoundingClientRect(); if (r.top > innerHeight) return; let m = 0; for (let i = 0; i < n; i++) { const d = (pt.x - L.w * (i + .5) / n) / (L.w / n), on = pt.y > r.top - 60 && pt.y < r.bottom, b = on ? sens(i) * L.h * .07 * Math.exp(-d * d) : 0, k = (b - q[i]) * Math.min(1, dt * .008); if (Math.abs(k) > .004) { q[i] += k; m = 1; } } if (m) dessine(); }); } }

  // l'angle de chaque lame s'ouvre à sa vraie valeur
  if (bouge) $$('[data-angle]').forEach((s) => { const a = +s.dataset.angle, l = $('.an-l', s), f = $('.an-f', s), b = $('b', s.closest('li')), pose = (v) => { const y = -(200 * Math.tan(v * Math.PI / 180)).toFixed(2); l.setAttribute('d', `M0 0L200 ${y}`); f.setAttribute('d', `M0 0L200 ${y}V0Z`); }, o = { v: 0 }; pose(0); G.to(o, { v: a, duration: 1.7, ease: 'expo.out', onUpdate: () => { pose(o.v); b.textContent = Math.round(o.v) + '°'; }, scrollTrigger: { trigger: s.closest('li'), start: 'top 84%', once: true } }); });

  // le reflet sur l'acier
  const ac = $$('[data-acier]'); if (ac.length && bouge) { const o = ac.map(() => .4); boucle.push((dt) => ac.forEach((s, i) => { const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const b = borne((innerHeight - r.top) / (innerHeight + r.height)) * 1.1 - .05 + (pt.x > -999 ? (pt.x / innerWidth - .5) * .5 : 0); const d = (b - o[i]) * Math.min(1, dt * .004); if (Math.abs(d) > .0002) { o[i] += d; s.style.setProperty('--lx', (o[i] * 100).toFixed(1) + '%'); } })); }

  if (bouge) { let t0 = performance.now(); G.ticker.add(() => { const t = performance.now(), dt = Math.min(50, t - t0); t0 = t; if (!document.hidden) boucle.forEach((f) => f(dt)); }); }
  let lw = innerWidth, re; addEventListener('resize', () => { if (doigt && innerWidth === lw) return; lw = innerWidth; clearTimeout(re); re = setTimeout(() => { tailles.forEach((f) => f()); S && S.refresh(); }, 120); });

  // la carte
  const ca = $('[data-carte]'); if (ca) {
    const A = $$('.ca-n a', ca), sec = A.map((a) => $(a.getAttribute('href'))), L = $$('.ct li', ca); let pr = 0; const ou = () => { if (pr) return; pr = requestAnimationFrame(() => { pr = 0; let k = -1; sec.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .5) k = i; }); A.forEach((a, i) => { const on = i === k; if (on && !a.classList.contains('la') && innerWidth <= 1160) a.parentElement.scrollTo({ left: a.offsetLeft - 40, behavior: calme ? 'auto' : 'smooth' }); a.classList.toggle('la', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }); }; addEventListener('scroll', ou, { passive: true }); ou();
    const F = new Set(), raz = $('[data-raz]'), filtre = () => { let k = 0; L.forEach((l) => { const non = l.dataset.a.split('|').some((a) => F.has(a)); l.classList.toggle('non', non); if (!non) k++; }); raz.hidden = !F.size; $('[data-fin]').textContent = F.size ? `${k} plats sur ${L.length} restent possibles.` : `${L.length} plats à la carte.`; };
    $('.ca-fl', ca).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? F.add(b.dataset.al) : F.delete(b.dataset.al); filtre(); }); raz.addEventListener('click', () => { F.clear(); $$('.ca-fl button', ca).forEach((b) => b.setAttribute('aria-pressed', 'false')); filtre(); $('.ca-fl button', ca).focus(); });
    const d = $('.ca-f'); document.addEventListener('click', (e) => { if (d.open && !d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } });
  }

  // réservation
  const maj = (t) => t.replace(/^./, (c) => c.toUpperCase()), ra = $('[data-resa-accueil]'); if (ra && X) { const go = $('[data-re-go]'), mo = $('[data-re-mot]'); new X.Resa(ra, { sur: (r) => { go.classList.toggle('attend', !r.prete); mo.textContent = r.prete ? maj(r.phrase) + '.' : r.n ? `${maj(X.dire(r.n, 1))}, à quelle heure\u00a0?` : 'Choisissez un jour et une heure.'; go.href = `${rac}reserver/` + (r.prete ? r.url : r.n ? `?d=${X.iso(r.n)}&p=${r.p}` : `?p=${r.p}`); } }); }
  const rf = $('.rs-f'); if (rf && X) {
    if (new URLSearchParams(location.search).get('lieu') === 'comptoir') $('[data-k=comptoir]', rf).checked = true; const co = () => rf.elements.lieu.value === 'Au comptoir';
    const r = X.page(rf, (r, v) => { const ok = $('.rs-ok'); $('[data-ok]').textContent = `${maj(r.phrase)}, au nom de ${v.nom}. ${co() ? 'Vous serez au comptoir, face à la planche.' : 'À très vite.'}`; rf.hidden = true; rf.style.display = 'none'; $('.rs h1').style.display = 'none'; ok.hidden = false; scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true }); ok.focus({ preventScroll: true }); S && S.refresh(); }, { seul: () => (co() ? '19:30' : null) });
    $$('[name=lieu]', rf).forEach((i) => i.addEventListener('change', () => { r.heures(); r.dit(); }));
  }
  $$('form[data-simple]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const mq = $$('[required]', f).filter((i) => !i.value.trim() || !i.checkValidity()); $$('[aria-invalid]', f).forEach((i) => i.removeAttribute('aria-invalid')); const r = $('[data-retour]', f); if (mq.length) { mq.forEach((i) => i.setAttribute('aria-invalid', 'true')); r.textContent = 'Il manque : ' + mq.map((i) => i.closest('label').firstChild.textContent.trim().toLowerCase()).join(', ') + '.'; mq[0].focus(); return; } const d = document.createElement('div'); d.className = 'fait'; d.tabIndex = -1; d.innerHTML = `<p class="grand">${f.dataset.simple}</p><p style="margin-top:18px">Ceci est un site de démonstration, rien n'a été envoyé.</p>`; f.replaceWith(d); d.focus({ preventScroll: true }); S && S.refresh(); }));
  $$('form').forEach((f) => f.addEventListener('input', (e) => { const i = e.target; if (i.hasAttribute('aria-invalid') && i.value.trim() && i.checkValidity()) i.removeAttribute('aria-invalid'); }));
  const da = $('input[type=date]'); if (da && X) da.min = X.iso(X.auj + 7);
})();
