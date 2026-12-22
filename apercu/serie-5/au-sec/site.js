// Au sec : la pluie sur la vitre, la vraie météo de la semaine, une maison qu'on inspecte, un devis au bord de la mer.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lisse = (x) => x * x * (3 - 2 * x), fr = (n) => n.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
  let lenis = null; if (window.Lenis && !doux && matchMedia('(pointer: fine)').matches) lenis = new Lenis({ lerp: .11 });
  const B = []; requestAnimationFrame(function f(t) { if (lenis) lenis.raf(t); for (const b of B) b(t); requestAnimationFrame(f); });

  let hy = 0; const tete = $('.vitre') || $('.ph');
  addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } H.classList.toggle('h-pose', y > (tete ? tete.offsetHeight : 0) - 70); }, { passive: true });

  // ---------- la vitre ----------
  const vitre = $('[data-vitre]'); let V = null, crue = .55;
  if (vitre && !doux) (async () => {
    const im = $('[data-secours]'), cv = $('[data-pluie]'); await im.decode();
    const vise = () => innerWidth < 820 ? [.47, .5] : [.40, .5];
    V = new Vitre(cv, im, { force: crue, vise: vise() }); V.dessine(); H.classList.add('gl');
    const ici = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    vitre.addEventListener('pointermove', (e) => { const [x, y] = ici(e); V.essuie(x, y); }, { passive: true }); vitre.addEventListener('pointerleave', () => { V.doigt = null; });
    vitre.addEventListener('touchmove', (e) => { const [x, y] = ici(e.touches[0]); V.essuie(x, y, .1); }, { passive: true }); vitre.addEventListener('touchend', () => { V.doigt = null; });
    new IntersectionObserver((E) => { V.actif = E[0].isIntersecting; }).observe(vitre);
    let l = innerWidth; addEventListener('resize', () => { if (innerWidth !== l || innerWidth > 820) { l = innerWidth; V.vise = vise(); V.taille(); V.dessine(); } });
    // quelqu'un essuie la buée avec la manche, une fois, devant le phare
    const t0 = performance.now() + 700; B.push((t) => { const k = (t - t0) / 1500; if (k > 0 && k < 1) { const w = cv.clientWidth, h = cv.clientHeight, e = innerWidth < 820, a = lisse(k) * 3, i = Math.floor(a), f = a - i, x = i % 2 ? 1 - f : f; V.essuie(w * ((e ? .12 : .44) + x * (e ? .76 : .36)), h * (.2 + (i + f) * .1), e ? .16 : .06); } else if (k >= 1 && !V.fini) { V.fini = true; V.doigt = null; } V.image(t); });
  })().catch(() => {});

  // ---------- pluie des en-têtes intérieurs ----------
  const ph = $('.ph .averse'); if (ph && !doux) { const a = new Averse(ph, { n: innerWidth < 820 ? 70 : 150, vent: +ph.dataset.vent, couleur: 'rgba(235,243,240,.42)' }); addEventListener('resize', () => a.taille()); B.push((t) => a.image(t)); }

  // ---------- la semaine ----------
  const sem = $('[data-semaine]');
  if (sem) {
    const L = $$('.jo', sem), J = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    let mm = L.map((l) => +l.dataset.mm), vt = L.map((l) => +l.dataset.vent);
    if (!doux) { const a = new Averse($('[data-averse-sem]'), { n: innerWidth < 820 ? 90 : 420, couleur: 'rgba(240,247,246,.46)', densite: (x) => borne((innerWidth < 820 ? 4 : mm[Math.floor(x * 7)] || 0) / 14, 0, 1), vent: (x) => innerWidth < 820 ? .2 : borne((vt[Math.floor(x * 7)] || 0) / 110, .03, .9) }); addEventListener('resize', () => a.taille()); B.push((t) => a.image(t)); }
    const ton = (m, v) => v >= 80 ? 'vent' : m >= 8 ? 'pluie' : m >= 1.5 ? 'averses' : m >= .3 ? 'couvert' : 'sec';
    const SEC = ['On dort.', 'On monte à Plouzané avec deux cents ardoises.', 'On habille une lucarne en zinc, à Brest.', 'On finit une face ouest à Guipavas.', 'On démousse à Bohars, à la brosse.', 'On monte à Landerneau, on déjeune là‑haut.', 'On passe chiffrer, le matin.'], AV = ['', 'On monte entre deux averses.', 'On pose de l’ardoise sous bâche.', 'On monte entre deux averses.', 'On change des crochets, un œil sur l’ouest.', 'On finit avant l’averse de seize heures.', 'On passe chiffrer, avec les bottes.'];
    const plan = (m, v, d, hier) => v >= 90 ? 'On reste en bas, bâches prêtes, téléphone allumé.' : d === 0 ? 'On dort.' : hier >= 80 ? 'On fait le tour des toits de la veille.' : m >= 8 ? (d % 2 ? 'On plie le zinc à l’atelier.' : 'On répare les échelles et on rappelle tout le monde.') : v >= 65 ? 'On travaille du côté abrité.' : m >= 1.5 ? AV[d] : SEC[d];
    fetch('https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=48.39&lon=-4.49').then((r) => r.json()).then((d) => {
      const T = d.properties.timeseries, D = new Map();
      T.forEach((e) => { const q = new Date(e.time), k = q.toDateString(), i = e.data.instant.details; if (!D.has(k)) D.set(k, { d: q, m: 0, v: 0, t: -99 }); const x = D.get(k); x.m += e.data.next_1_hours?.details?.precipitation_amount ?? e.data.next_6_hours?.details?.precipitation_amount ?? 0; x.v = Math.max(x.v, (i.wind_speed_of_gust ?? i.wind_speed * 1.45) * 3.6); x.t = Math.max(x.t, i.air_temperature); });
      const S = [...D.values()].slice(0, 7); if (S.length < 7) return;
      mm = S.map((s) => s.m); vt = S.map((s) => s.v);
      S.forEach((s, i) => { const l = L[i], m = Math.round(s.m * 10) / 10, v = Math.round(s.v); l.className = 'jo c-' + ton(m, v); $('h3', l).textContent = i ? J[s.d.getDay()] : 'Aujourd’hui'; $('.jo-f', l).textContent = plan(m, v, s.d.getDay(), i ? S[i - 1].v : 0); $('.jo-m b', l).textContent = m < .2 ? 'sec' : fr(m >= 10 ? Math.round(m) : m) + '\u00a0mm'; $('.jo-m span', l).textContent = `${Math.round(s.t)}\u00a0°C, rafales à ${v}\u00a0km/h`; });
      $('[data-sem-note]').textContent = 'La vraie météo de Brest, et ce qu’on en fait. Prévisions MET Norway, mises à jour à l’instant.';
      const n = T[0].data, i = n.instant.details, p = n.next_1_hours?.details?.precipitation_amount ?? 0;
      $('[data-meteo]').textContent = `En ce moment à Brest : ${Math.round(i.air_temperature)}\u00a0°C, vent ${Math.round(i.wind_speed * 3.6)}\u00a0km/h${p > 0 ? `, ${fr(p)}\u00a0mm dans l’heure` : ''}.`;
      if (p > 0) { const s = $('[data-titre]').children; s[0].textContent = 'Il'; s[1].textContent = 'pleut.'; }
      crue = borne(.4 + p * .35, .4, 1); if (V) V.force = crue;
    }).catch(() => {});
  }

  // ---------- où est la tache ----------
  const ta = $('[data-tache]');
  if (ta) {
    const O = $$('[role=tab]', ta), R = $$('[data-ta-t]', ta), im = $('[data-ta-img]'), pt = $('[data-ta-point]'), bo = $('.ta-i');
    let k = 0;
    const cadre = () => { const o = O[k], W = bo.clientWidth, h = bo.clientHeight, e = innerWidth < 861, z = e ? +o.dataset.z * .72 : +o.dataset.z, r = 2600 / 1734, l = Math.max(W, h * r), H2 = l / r, X = +o.dataset.x * l * z, Y = +o.dataset.y * H2 * z, bx = W * (e ? .5 : .43), by = h * (e ? .5 : .42), tx = borne(bx - X, W - l * z, 0), ty = borne(by - Y, h - H2 * z, 0); im.style.width = l + 'px'; im.style.height = H2 + 'px'; im.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${z})`; pt.style.transform = `translate3d(${tx + X}px, ${ty + Y}px, 0)`; };
    const va = (i, f) => { k = i; O.forEach((o, j) => { o.setAttribute('aria-selected', i === j); o.tabIndex = i === j ? 0 : -1; }); R.forEach((r, j) => { r.hidden = i !== j; }); $('#ta-r').setAttribute('aria-labelledby', O[i].id); if (f) O[i].focus(); cadre(); };
    O.forEach((o, i) => { o.addEventListener('click', () => va(i)); o.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); va((i + d + O.length) % O.length, true); } }); });
    addEventListener('resize', cadre); cadre();
  }

  // ---------- le devis au bord de l'eau ----------
  const sel = $('[data-sel]');
  if (sel) {
    const s = $('[data-sel-s]'), d = $('[data-sel-d]');
    const maj = () => {
      const m = +s.value, km = .05 * Math.pow(400, d.value / 100), jours = Math.max(4, Math.round(m / 7)), ans = Math.round(9 + 8.4 * Math.log10(km / .05 + 1) * 1.7 + km * .55);
      $('[data-sel-m]').textContent = m; $('[data-sel-km]').textContent = km < .95 ? `${Math.max(50, Math.round(km * 20) * 50)}\u00a0m` : `${Math.round(km)}\u00a0km`;
      $('[data-sel-p]').textContent = `dès ${fr(m * 120)}\u00a0€`; $('[data-sel-n]').textContent = `pour le refaire entier, TTC. Il faut ${fr(m * 40)} ardoises, autant de crochets, et ${jours} jours sans trop de vent.`;
      $('[data-sel-a]').textContent = `${ans}\u00a0ans`; $('[data-sel-t]').textContent = `à peu près, c’est ce que tient un crochet galvanisé à cette distance du sel. ${km < 3 ? 'À moins de trois kilomètres, la règle impose l’inox 316.' : 'Nous posons quand même de l’inox 316, on n’aime pas remonter.'}`;
    };
    s.addEventListener('input', maj); d.addEventListener('input', maj); maj();
  }

  // ---------- le son de la pluie, fabriqué ici ----------
  const son = $('[data-son]');
  if (son) son.addEventListener('click', () => {
    const on = son.getAttribute('aria-pressed') !== 'true'; son.setAttribute('aria-pressed', on); son.textContent = on ? 'Couper le son' : 'Écouter la pluie';
    if (!son._ac) {
      const ac = son._ac = new AudioContext(), n = ac.sampleRate * 4, bf = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = bf.getChannelData(c); let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .97 * a + .03 * w; b = .6 * b + .4 * w; d[i] = a * 1.6 + b * .22; } for (let i = 0; i < 3000; i++) { const k = i / 3000; d[i] = d[i] * k + d[n - 3000 + i] * (1 - k); } }
      const s = ac.createBufferSource(); s.buffer = bf; s.loop = true; s.loopEnd = (n - 3000) / ac.sampleRate; const g = son._g = ac.createGain(); g.gain.value = 0; const lp = son._lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000; s.connect(lp).connect(g).connect(ac.destination); s.start();
      const goutte = () => { if (ac.state === 'running' && g.gain.value > .05) { const o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime, f = 500 + Math.random() * 1500; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .05); q.gain.setValueAtTime(.03 * Math.random(), t); q.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(q).connect(g); o.start(t); o.stop(t + .08); } setTimeout(goutte, 30 + Math.random() * 160); }; goutte();
      // en descendant, on rentre : la pluie s'assourdit
      addEventListener('scroll', () => { const k = 1 - borne(scrollY / innerHeight); son._v(k); }, { passive: true });
      son._v = (k) => { const v = son.getAttribute('aria-pressed') === 'true' ? .06 + k * .5 : 0; g.gain.setTargetAtTime(v, ac.currentTime, .25); lp.frequency.setTargetAtTime(260 + 7000 * k * k, ac.currentTime, .15); };
    }
    son._ac.resume(); son._v(1 - borne(scrollY / innerHeight));
  });

  // les chiffres penchent avec le vent ; les grandes photos glissent un peu moins vite que la page
  if (!doux) { const vents = $$('[data-vent].vent'), G = $$('[data-glisse]'); if (G.length) B.push(() => { const h = innerHeight; vents.forEach((v) => { const r = v.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; const k = lisse(borne((h - r.top) / h * 1.1 - .1)); v.style.setProperty('--pente', (-(+v.dataset.vent - 70) / 62 * 24 * k).toFixed(2) + 'deg'); }); G.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - h / 2) / (h + r.height) * -12).toFixed(2)}%, 0) scale(1.13)`; }); }); }
})();
