(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (p, a, b) => borne((p - a) / (b - a)), doux = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  // en-tête et menu
  const tete = $('.tete'), grand = $('.co,.pj,.rue'); let y0 = scrollY;
  const barre = () => { const y = scrollY, h = grand && (!grand.matches('.rue') || innerWidth > 760) ? grand.offsetTop + grand.offsetHeight - innerHeight + (grand.matches('.co') ? innerHeight * .12 : 8) : 40; tete.classList.toggle('plein', y > h); if (Math.abs(y - y0) > 6) { tete.classList.toggle('loin', y > y0 && y > h + 200 && !$('.menu.la')); y0 = y; } };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (!on) setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 400); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });
  const images = (z) => Promise.race([Promise.all($$('img', z).map((i) => (i.decode ? i.decode().catch(() => {}) : 0)).concat(document.fonts.ready)), new Promise((r) => setTimeout(r, 3000))]);

  // accueil : on tranche la maison, puis on entre sous le toit
  const co = $('[data-coupe]');
  if (co) {
    const F = $('.co-f', co), sc = $('.co-s', co), b = $('.co-b', co), fa = $('.co-fa', co), tg = $('.co-tg', co), li = $('.co-l', co), no = $('.co-n', co), ci = $('.co-c', co), y = $('.co-y', co);
    const A = { c: 0 }; let p = 0, W, h, u, bx, by, z1, pret = false;
    const mesure = () => { W = F.clientWidth; h = F.clientHeight; u = b.offsetWidth / 1178; bx = b.offsetLeft; by = b.offsetTop; const m = parseFloat(getComputedStyle(H).getPropertyValue('--mur')) || 0, mur = $('.bat') ? parseFloat(getComputedStyle($('.bat')).borderLeftWidth) : m; z1 = W > 760 ? (W - 2 * mur) / (984 * u) : 1.6 * W / (984 * u); };
    const pose = () => {
      const c = mix(A.c * W, W + 60, doux(entre(p, 0, .4))), e = doux(entre(p, .26, .84)), z = Math.pow(z1, e), fx = bx + 592 * u, fy = by + 352 * u, X = mix(fx, W / 2, e), Y = mix(fy, h + 1, e), tx = X - fx * z, ty = Y - fy * z, s = (c - tx) / z;
      sc.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${z.toFixed(4)})`; ci.style.transform = `scale(${(1 + .12 * e).toFixed(4)})`;
      fa.style.clipPath = `inset(0 0 0 ${Math.max(0, s - bx).toFixed(2)}px)`; tg.style.clipPath = `inset(-60px 0 0 ${Math.max(0, s).toFixed(2)}px)`; li.style.transform = `translateX(${c.toFixed(1)}px)`; no.style.transform = `translateY(${(-e * h * .66).toFixed(1)}px)`; no.style.opacity = 1 - entre(e, .04, .2);
      F.classList.toggle('ouv', p > .72); F.classList.toggle('part', p > .05); y.style.opacity = entre(p, .74, .88);
    };
    const debut = () => { mesure(); pret = true; const fin = W > 760 ? .565 : .58; if (!bouge) { A.c = fin; pose(); return; } pose(); H.classList.add('pret'); G.to(A, { c: fin, duration: scrollY > 40 ? .01 : 2.1, delay: scrollY > 40 ? 0 : .5, ease: 'power2.inOut', onUpdate: pose, onComplete: () => H.classList.add('entre') }); };
    mesure(); pose(); images(co).then(debut);
    addEventListener('resize', () => { mesure(); pose(); });
    if (bouge) S.create({ trigger: co, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; pose(); } });
    if (bouge && !doigt) F.addEventListener('pointermove', (e) => { if (!H.classList.contains('entre') || p > .02 || e.clientY < 74 || e.target.closest('.co-x a')) return; G.to(A, { c: borne(e.clientX / W, .02, .985), duration: .7, ease: 'power3.out', overwrite: 'auto', onUpdate: pose }); });
  }

  // un projet : on entre dans la pièce principale
  const pj = $('[data-entrer]');
  if (pj && bouge) {
    const D = JSON.parse(pj.dataset.entrer), F = $('.pj-f', pj), sc = $('.pj-s', pj), d = $('.pj-d', pj), o = $('.pj-o', pj), im = $('img', o), ci = $('.pj-c', pj); let W, h, B, f, bb, K, zc;
    const mesure = () => { W = F.clientWidth; h = F.clientHeight; B = [d.offsetLeft, d.offsetTop, d.offsetWidth, d.offsetHeight]; const r = (q) => [B[0] + q[0] * B[2], B[1] + q[1] * B[3], q[2] * B[2], q[3] * B[3]]; f = r(W / h > 1 ? D.f : D.fp); bb = r(D.b); K = Math.max(W / f[2], h / f[3]) * 1.05; zc = Math.max(W / bb[2], h / bb[3]) * 1.02; };
    const pose = (p) => {
      const k = Math.pow(entre(p, .04, .86), 1.15), z = Math.pow(K, k), t = doux(borne(k * 1.5)), cx = f[0] + f[2] / 2, cy = f[1] + f[3] / 2, X = mix(cx, W / 2, t), Y = mix(cy, h / 2, t), tx = X - cx * z, ty = Y - cy * z;
      sc.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${z.toFixed(4)})`; ci.style.transform = `scale(${(1 + .1 * k).toFixed(4)})`; const la = p > .03; o.style.visibility = la ? 'visible' : ''; if (!la) return;
      const plein = p >= .86, q = borne(Math.log(z) / Math.log(zc)), fin = z < zc ? 0 : doux(entre(Math.log(z), Math.log(zc), Math.log(K))), zi = Math.min(z, zc), w = mix(bb[2] * zi, W, fin), l = mix(bb[3] * zi, h, fin);
      // la photo couvre toujours la partie visible du vide
      const P = D.poly.map(([a, b]) => [tx + (B[0] + a * B[2]) * z, ty + (B[1] + b * B[3]) * z]), xs = P.map((a) => a[0]), ys = P.map((a) => a[1]), vx0 = Math.max(0, Math.min(...xs)), vx1 = Math.min(W, Math.max(...xs)), vy0 = Math.max(0, Math.min(...ys)), vy1 = Math.min(h, Math.max(...ys));
      const mx = borne(mix(tx + (bb[0] + bb[2] / 2) * z, W / 2, q), vx1 - w / 2, vx0 + w / 2), my = borne(mix(ty + (bb[1] + bb[3] / 2) * z, h / 2, q), vy1 - l / 2, vy0 + l / 2);
      Object.assign(im.style, { width: w.toFixed(1) + 'px', height: l.toFixed(1) + 'px', transform: `translate(${(mx - w / 2).toFixed(2)}px,${(my - l / 2).toFixed(2)}px)` }); o.style.clipPath = plein ? 'none' : `polygon(${P.map(([a, b]) => `${a.toFixed(1)}px ${b.toFixed(1)}px`).join(',')})`;
      sc.style.visibility = plein ? 'hidden' : ''; pj.style.setProperty('--ov', entre(p, .5, .86).toFixed(3));
    };
    let q = 0; mesure(); pose(0); S.create({ trigger: pj, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { q = s.progress; pose(q); } }); addEventListener('resize', () => { mesure(); pose(q); });
  }

  // les neuf coupes : on longe la rue
  const rue = $('[data-rue]');
  if (rue && bouge) { const l = $('.rue-l', rue), g = $('.rue-g', rue), z = $('.rue-s', rue); let tr = 0, q = 0; const grandE = () => innerWidth > 760, pose = () => { if (!grandE()) { l.style.transform = ''; return; } const x = -tr * q; l.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; g.style.backgroundPositionX = x.toFixed(1) + 'px'; }, mesure = () => { tr = Math.max(0, l.scrollWidth - innerWidth); rue.style.setProperty('--tr', grandE() ? tr + 'px' : '0px'); pose(); }; mesure(); document.fonts.ready.then(() => { mesure(); S.refresh(); }); S.create({ trigger: rue, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { q = s.progress; pose(); } }); addEventListener('resize', mesure);
    l.addEventListener('focusin', (e) => { if (!grandE()) return; z.scrollLeft = 0; const c = e.target.closest('li'); if (!c || !e.target.matches(':focus-visible')) return; const y = rue.offsetTop + borne(c.offsetLeft - innerWidth * .2, 0, tr); lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }); }

  // la liste des projets
  $$('[data-tri]').forEach((z) => { const u = $('.li', z), L = $$('li', u), n = $('[data-n]', z), f = () => { const g = $('[name=g]:checked', z).value, o = $('[name=o]', z).value; let k = 0; L.sort((a, b) => b.dataset[o] - a.dataset[o]).forEach((l) => { l.hidden = !!g && l.dataset.g !== g; if (!l.hidden) k++; u.append(l); }); n.textContent = `${k} projet${k > 1 ? 's' : ''}`; if (S) S.refresh(); }; z.addEventListener('change', f); });

  // la frise des étapes
  $$('[data-frise]').forEach((z) => { const T = $$('[role=tab]', z), P = $$('[role=tabpanel]', z), va = (i, foc) => { T.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; P[j].hidden = i !== j; }); if (foc) T[i].focus(); }; T.forEach((t, i) => { t.addEventListener('click', () => va(i)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); va((i + d + T.length) % T.length, true); } }); }); });

  // curseurs
  const jauge = (r) => r.style.setProperty('--f', `${(r.value - r.min) / (r.max - r.min) * 100}%`); $$('input[type=range]').forEach((r) => { jauge(r); r.addEventListener('input', () => jauge(r)); });
  const eu = (v) => Math.round(v).toLocaleString('fr-FR');

  // faut-il un permis ?
  $$('[data-permis]').forEach((z) => {
    const e = z.elements, o = (n) => $(`[data-o=${n}]`, z), T = (s, t) => { $(s, z).textContent = t; }, lEx = $('[data-l=ex]', z), lAj = $('[data-l=aj]', z), des = $('[data-des]', z); let avant = '';
    const calc = () => {
      const t = e.type.value; if (t !== avant) { const n = t === 'neuf', a = avant === 'neuf'; if (n !== a || !avant) { e.aj.min = n ? 30 : 2; e.aj.max = n ? 260 : 90; if (avant) e.aj.value = n ? 130 : 28; } lEx.hidden = n; lEx.style.display = n ? 'none' : ''; lAj.style.display = t === 'fac' ? 'none' : ''; T('[data-aj]', n ? 'Surface de la maison' : 'Surface ajoutée'); avant = t; jauge(e.aj); }
      const ex = t === 'neuf' ? 0 : +e.ex.value, aj = t === 'fac' ? 0 : +e.aj.value, tot = ex + aj, plu = e.plu.checked, abf = e.abf.checked, s = plu ? 40 : 20; o('ex').textContent = `${ex} m²`; o('aj').textContent = `${aj} m²`;
      let d, x, ar = false;
      if (t === 'fac') { d = 'DP'; x = 'La façade change d’aspect, même sans surface en plus. Un dossier simple, avec des photos et un dessin avant et après.'; }
      else if (t === 'neuf') { d = 'PC'; ar = tot > 150; x = ar ? 'Une maison neuve demande toujours un permis. Au-dessus de 150 m², le dossier doit être signé par un architecte.' : 'Une maison neuve demande toujours un permis. Sous 150 m², l’architecte n’est pas imposé par la loi.'; }
      else if (aj <= 5) { d = abf ? 'DP' : '0'; x = abf ? 'Même pour une très petite surface, la proximité d’un monument historique impose une déclaration.' : 'Jusqu’à 5 m², il n’y a en général pas de dossier. Si la façade sur rue change, une déclaration préalable reste nécessaire.'; }
      else if (aj <= 20) { d = 'DP'; x = 'Entre 5 et 20 m², la déclaration préalable suffit partout en France, quelle que soit la taille de la maison.'; }
      else if (aj <= s && tot <= 150) { d = 'DP'; x = 'En zone urbaine d’un PLU, la déclaration va jusqu’à 40 m² tant que la maison reste sous 150 m² à la fin.'; }
      else { d = 'PC'; ar = tot > 150; x = aj <= s ? `L’ajout est petit, mais la maison atteint ${tot} m². Au-dessus de 150 m², il faut un permis signé par un architecte.` : ar ? `Au-dessus de ${s} m², c’est un permis. Et comme la maison dépasse 150 m² à la fin, l’architecte est obligatoire.` : `Au-dessus de ${s} m² ajoutés ${plu ? 'en zone urbaine' : 'hors zone urbaine'}, il faut un permis de construire.`; }
      T('[data-r1]', { DP: 'Une déclaration préalable suffit.', PC: 'Il faut un permis de construire.', 0: 'Souvent, rien à déposer.' }[d]); T('[data-r2]', x); T('[data-ra]', ar ? 'Obligatoire' : 'Pas obligatoire'); const m = (d === 'PC' ? 2 : 1) + (abf ? 1 : 0); T('[data-rd]', d === '0' ? 'Sans objet' : `${m} mois`); T('[data-rs]', `${tot} m²`);
      const w = (t === 'neuf' ? tot : ex) / 16, wa = aj / 7, hs = t === 'sur' ? aj / (w * 8) * 2.6 : 0, W = w + (t === 'ext' ? wa : 0), k = Math.min(1, 36 / W), x0 = 20 - W * k / 2, y = 12.6, p = (Q) => Q.map(([a, b]) => `${(x0 + a * k).toFixed(2)},${(y - b * k).toFixed(2)}`).join(' '), hm = 5, c = t === 'neuf' ? 'b' : 'a', f = 2.3;
      des.innerHTML = `<polygon class="${c}" points="${p([[0, 0], [0, hm], [w, hm], [w, 0]])}"/>${hs ? `<polygon class="b" points="${p([[0, hm], [0, hm + hs], [w, hm + hs], [w, hm]])}"/>` : ''}<polygon class="${c}" points="${p([[-.35, hm + hs - .1], [w / 2, hm + hs + f], [w + .35, hm + hs - .1]])}"/>${t === 'ext' ? `<polygon class="b" points="${p([[w, 0], [w, 2.9], [w + wa, 3.3], [w + wa, 0]])}"/>` : ''}${t === 'fac' ? `<polygon class="b" points="${p([[w * .3, 2.9], [w * .3, 4.4], [w * .72, 4.4], [w * .72, 2.9]])}"/>` : ''}<line x1="1" x2="39" y1="${y}" y2="${y}"/>`;
    };
    z.addEventListener('input', calc); z.addEventListener('submit', (ev) => ev.preventDefault()); calc();
  });

  // le budget
  $$('[data-calcul]').forEach((z) => {
    const e = z.elements, B = JSON.parse(z.dataset.b), ba = $('[data-barre]', z); let avant = '';
    const calc = () => { const t = e.t.value, b = B[t]; if (t !== avant) { e.s.min = b.min; e.s.max = b.max; if (avant) e.s.value = { neuf: 120, extension: 35, sur: 45, rehab: 110 }[t]; avant = t; jauge(e.s); }
      const s = +e.s.value, f = +e.f.value, k = 1 + borne((b.d - s) / b.d * .14, -.07, .12), tr = s * mix(b.p[0], b.p[1], f) * k, ho = tr * b.h / 100, et = 1900 + tr * .045, tv = (tr + ho) * b.t / 100 + (et * .2), tot = tr + ho + et + tv, V = { tr, ho, et, tv }; $('[data-o=s]', z).textContent = `${s} m²`; const r = (v) => Math.round(v / 1000) * 1000; $('[data-tot]', z).textContent = `${eu(r(tot * .95))} à ${eu(r(tot * 1.06))} €`;
      const d = Math.round(4.5 + s / 55 + (t === 'neuf' ? 1 : 0)), c = Math.max(3, Math.round(b.c * Math.pow(s / 100, .45))); $('[data-dur]', z).textContent = `Comptez ${d} mois de dessin et de permis, puis ${c} mois de chantier.`; for (const x of $$('[data-k]', ba)) { const v = V[x.dataset.k]; $('b', x).textContent = `${eu(Math.round(v / 100) * 100)} €`; x.style.setProperty('--p', (v / tot * 100).toFixed(1)); } $('[data-k=tv] span', ba).textContent = `TVA à ${b.t} %`; };
    z.addEventListener('input', calc); z.addEventListener('submit', (ev) => ev.preventDefault()); calc();
  });

  // l'épaisseur des étapes pousse au défilement
  if (bouge) $$('.me-d').forEach((d) => G.fromTo(d, { scaleY: .06 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: d.parentNode, start: 'top 88%', end: 'top 42%', scrub: true } }));

  // deuxième samedi du mois
  $$('[data-samedis]').forEach((z) => { const f = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }), n = new Date(); z.replaceChildren(); for (let i = 0, k = 0; k < 3; i++) { const d = new Date(n.getFullYear(), n.getMonth() + i, 1, 12); d.setDate(1 + (6 - d.getDay() + 7) % 7 + 7); if (d - n < 864e5) continue; const l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'); r.type = 'radio'; r.name = 'date'; s.textContent = r.value = f.format(d).replace(/^./, (c) => c.toUpperCase()); r.checked = !k; l.append(r, s); z.append(l); k++; } });

  // formulaires (démonstration)
  $$('form[data-simple]').forEach((fo) => { const r = $('[data-retour]', fo), M = { nom: 'Il manque votre nom.', lieu: 'Il manque la commune.', mel: 'Il manque une adresse e-mail valable.' };
    fo.addEventListener('submit', (e) => { e.preventDefault(); let k = null; $$('[required]', fo).forEach((c) => { const bon = c.type === 'email' ? /^\S+@\S+\.\S+$/.test(c.value) : c.value.trim(); c.setAttribute('aria-invalid', !bon); if (!bon && !k) k = c; }); if (k) { r.textContent = M[k.name] || 'Il manque une réponse.'; k.focus(); return; } r.textContent = ''; const ok = fo.nextElementSibling, d = fo.elements.date, n = fo.elements.nom.value.trim(); $('[data-ok]', ok).textContent = d ? `${n}, rendez-vous le ${d.value.toLowerCase()} à 10 h devant l’école. Un mail part la veille avec la météo.` : `Merci ${n}. On regarde le terrain vu du ciel, le règlement de la commune, et on vous répond sous trois jours.`; fo.hidden = true; fo.style.display = 'none'; ok.hidden = false; ok.focus({ preventScroll: true }); if (S) S.refresh(); });
    fo.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); r.textContent = ''; } }); });
  if (S) addEventListener('load', () => S.refresh());
})();
