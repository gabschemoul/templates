// Au sec : la caméra recule de la vitre à la pièce, la pluie s'assourdit, puis revient de nuit sur le même phare.
(() => {
  const $ = (s) => document.querySelector(s), doux = matchMedia('(prefers-reduced-motion: reduce)').matches, H = document.documentElement;
  const LX = 0.4601, LY = 0.2419;   // le feu du phare dans la photo de nuit
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);

  // défilement amorti à la souris, natif au doigt
  let lenis = null; if (window.Lenis && !doux) { lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 }); }

  // couleur de l'en-tête selon ce qui passe dessous
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .6 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const tons = [...document.querySelectorAll('[data-ton]')];
  const ton = () => { const s = tons.filter((t) => t.getBoundingClientRect().top < 50).pop(); if (s) H.dataset.ton = s.dataset.ton; };

  const cv = $('[data-pluie]'), vitre = $('[data-vitre]');
  if (!cv) { addEventListener('scroll', ton, { passive: true }); ton(); if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); return; }

  const piece = $('[data-piece]'), titre = $('[data-titre]'), dedans = $('[data-dedans]'), chapo = $('[data-chapo]'), son = $('[data-son]'), nuit = $('[data-nuit]'), grav = $('[data-gravure]');
  let V = null, p = 0, scene = '', vw = 0, vh = 0, S0 = 1, S1 = 1, T0 = [0, 0], T1 = [0, 0], audio = null;
  const charge = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

  // fenêtre dans la photo de la pièce (1500 x 2250) : un carreau, puis le cadre entier
  const CARREAU = { x: 754, y: 864, l: 116, h: 144 }, CADRE = { x: 751, y: 920, h: 760 };
  const mesure = () => {
    vw = innerWidth; vh = vitre.querySelector('.scene').clientHeight; const etroit = vw < 820;
    S1 = etroit ? Math.min(vh * .56 / CADRE.h, vw * .86 / 572) : vh * .8 / CADRE.h; S0 = Math.max(vw / CARREAU.l, vh / CARREAU.h);
    const but = etroit ? [vw / 2, vh * .4] : [vw * .33, vh * .5];
    T0 = [vw / 2 - CARREAU.x * S0, vh / 2 - CARREAU.y * S0]; T1 = [but[0] - CADRE.x * S1, but[1] - CADRE.y * S1];
    piece.style.width = 1500 * S1 + 'px';
  };
  const recul = (q) => { const s = S0 * Math.pow(S1 / S0, q), k = (s - S0) / (S1 - S0); piece.style.transform = `translate3d(${T0[0] + (T1[0] - T0[0]) * k}px, ${T0[1] + (T1[1] - T0[1]) * k}px, 0) scale(${s / S1})`; };
  const LARGE = () => vw >= 820;
  // place le phare : en haut à droite du titre au début, au milieu de la fenêtre à la fin
  const vise = (q) => { const z = LARGE() ? 1.36 : 1.12, x0 = LARGE() ? .60 : .56, x1 = LARGE() ? .335 : .5, y0 = LARGE() ? .33 : .34, y1 = .47; const m = .5 - .5 / z, X = x0 + (x1 - x0) * q, Y = y0 + (y1 - y0) * q; V.zoom = z; const lx = .482, ly = .42; return [borne(lx - .5 - (X - .5) / z, LARGE() ? -m : -.4, LARGE() ? m : .4), borne(ly - .5 - (Y - .5) / z, -m, m)]; };

  const jour = () => { if (scene === 'jour') return; if (scene === 'nuit') V.ecrit([...titre.children], titre.closest('.scene').getBoundingClientRect().top); scene = 'jour'; V.graves = 0; V.mix = 0; V.voile = .62; V.blanc = V.phare = 0; V.texteA = 1; V.grave(null); V.force = V.pluie; };
  const soir = () => {
    if (scene === 'nuit') return; scene = 'nuit'; V.mix = 1; V.voile = 1; V.texteA = 0; V.force = Math.max(.25, V.pluie * .5); V.blanc = .66; V.zoom = LARGE() ? 1.25 : 1.1; V.lampe = [LX, LY]; const y = LARGE() ? .5 : .47, x = LARGE() ? .57 : .56; V.pan = [LX - .5 - (x - .5) / V.zoom, LY - .5 - (y - .5) / V.zoom];
    V.cb.fillStyle = 'rgba(255,255,255,.7)'; V.cb.fillRect(0, 0, 9999, 9999);
    V.ecrit([...grav.children], nuit.getBoundingClientRect().top); V.graves = .96;
    V.grave((c, b) => {
      // le rond qu'on essuie avec la manche pour voir dehors
      const X = x * vw / b, Y = (y + .1) * vh / b, r = (LARGE() ? .23 : .15) * vh / b, d = c.createRadialGradient(X, Y, r * .45, X, Y, r); d.addColorStop(0, 'rgba(0,0,0,.05)'); d.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(X, Y); c.rotate(-.5); c.scale(1.12, .92); c.translate(-X, -Y); c.fillStyle = d; c.fillRect(X - r, Y - r, 2 * r, 2 * r); c.restore(); });
    V.cb.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 40; i++) V.gravure(V.cb, V.bw); V.cb.globalCompositeOperation = 'source-over';
  };

  const image = () => {
    const r = vitre.getBoundingClientRect(), n = nuit.getBoundingClientRect();
    p = borne(-r.top / (r.height - vh)); const q = lisse(part(p, .06, .82));
    if (r.bottom > 0) recul(q);
    const vueJour = r.bottom > 0, vueNuit = n.top < innerHeight; 
    chapo.style.opacity = son.style.opacity = 1 - part(p, .02, .12); const d = part(p, .74, .92); dedans.style.opacity = d; dedans.style.transform = `translate3d(0, ${(1 - lisse(d)) * 40}px, 0)`;
    if (V) { V.actif = vueJour || vueNuit; cv.style.visibility = V.actif ? 'visible' : 'hidden'; if (vueNuit && !vueJour) { soir(); const t = performance.now() / 1000 % 6, e = (a) => Math.exp(-Math.pow((t - a) / .22, 2)); V.phare = .28 + e(.8) + e(2.1); } else if (vueJour) { jour(); V.texteA = 1 - part(p, .04, .2); V.pan = vise(q); } }
    if (audio) audio(vueJour ? 1 - lisse(part(p, .1, .8)) : vueNuit ? .55 : 0, vueJour || vueNuit);
    ton();
  };

  mesure(); recul(0);
  addEventListener('resize', () => { const a = vw; mesure(); if (V && (innerWidth !== a)) { V.taille(); V.ecrit([...titre.children], titre.closest('.scene').getBoundingClientRect().top); scene = ''; } image(); });
  if (!lenis) addEventListener('scroll', image, { passive: true });
  requestAnimationFrame(function f(t) { if (lenis) { lenis.raf(t); image(); } requestAnimationFrame(f); });
  image();

  // la vitre
  (async () => {
    if (doux) throw 0;
    await document.fonts.load('40px "Special Gothic Expanded One"');
    const jourImg = await charge('med/phare-pluie.webp');
    V = new Vitre(cv, { force: .7, dpr: 1.5 }); V.pluie = .7; V.charge('uA', jourImg); V.ecrit([...titre.children], titre.closest('.scene').getBoundingClientRect().top);
    charge('med/phare-nuit.webp').then((i) => V.charge('uB', i));
    for (let i = 0; i < 260; i++) V.avance();
    image(); H.classList.add('gl'); V.marche(); window.__vitre = V;
    // quelqu'un passe la main sur la buée, au niveau du titre
    const b = titre.getBoundingClientRect(), t0 = performance.now() + 500, D = 1700, L = 3;
    const main = (t) => { const k = (t - t0) / D; if (k > 1) { V.doigt = null; return; } if (k > 0) { const a = lisse(k) * L, i = Math.min(L - 1, Math.floor(a)), f = a - i, x = i % 2 ? 1 - f : f; V.o.main = b.height / 6.4 / V.k; V.essuie(b.left + x * b.width, b.top + b.height * (.16 + (i + f * .4) * .29)); V.o.main = 44; } requestAnimationFrame(main); };
    if (scrollY < 40) requestAnimationFrame(main);
    addEventListener('pointermove', (e) => { if (V.actif) V.essuie(e.clientX, e.clientY); }, { passive: true });
    addEventListener('pointerleave', () => { V.doigt = null; }); addEventListener('touchend', () => { V.doigt = null; }, { passive: true }); addEventListener('touchstart', (e) => { V.doigt = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
    addEventListener('touchmove', (e) => { if (V.actif) V.essuie(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  })().catch(() => { H.classList.add('sans-gl'); });

  // le temps qu'il fait à Brest en ce moment (MET Norway, licence CC BY 4.0) ; sans réponse, la page reste telle quelle
  fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=48.39&lon=-4.49').then((r) => r.json()).then((d) => {
    const t = d.properties.timeseries[0].data, i = t.instant.details, mm = t.next_1_hours?.details?.precipitation_amount ?? 0;
    $('[data-meteo]').textContent = `En ce moment : ${Math.round(i.air_temperature)} °C, vent ${Math.round(i.wind_speed * 3.6)} km/h${mm > 0 ? `, ${String(mm).replace('.', ',')} mm de pluie dans l’heure` : ''}. Source : MET Norway.`;
    if (mm > 0) { const s = titre.children; s[0].textContent = 'Il'; s[1].textContent = 'pleut.'; if (V) V.ecrit([...s], titre.closest('.scene').getBoundingClientRect().top); }
    if (V) V.force = V.pluie = borne(.35 + mm * .4, .35, 1);
  }).catch(() => {});

  // le bruit de la pluie, fabriqué ici : un souffle filtré et des gouttes ; il s'étouffe quand on rentre
  son.addEventListener('click', () => {
    const on = son.getAttribute('aria-pressed') !== 'true'; son.setAttribute('aria-pressed', on); son.textContent = on ? 'Couper le son' : 'Écouter la pluie';
    if (!son._ac) {
      const ac = son._ac = new AudioContext(), n = ac.sampleRate * 4, bf = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = bf.getChannelData(c); let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .97 * a + .03 * w; b = .6 * b + .4 * w; d[i] = a * 1.6 + b * .22; } for (let i = 0; i < 3000; i++) { const k = i / 3000; d[i] = d[i] * k + d[n - 3000 + i] * (1 - k); } }
      const s = ac.createBufferSource(); s.buffer = bf; s.loop = true; s.loopEnd = (n - 3000) / ac.sampleRate; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; const g = ac.createGain(); g.gain.value = 0; s.connect(lp).connect(g).connect(ac.destination); s.start();
      const goutte = () => { if (ac.state === 'running' && son._v > .02) { const o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime, f = 500 + Math.random() * 1500; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .05); q.gain.setValueAtTime(.03 * Math.random() * son._v, t); q.gain.exponentialRampToValueAtTime(.0001, t + .07); o.connect(q).connect(lp); o.start(t); o.stop(t + .08); } setTimeout(goutte, 30 + Math.random() * 160); }; goutte();
      audio = (dehors, vu) => { const v = son.getAttribute('aria-pressed') === 'true' && vu ? .1 + dehors * .5 : 0; son._v = v; g.gain.setTargetAtTime(v, ac.currentTime, .25); lp.frequency.setTargetAtTime(260 + 7000 * dehors * dehors, ac.currentTime, .15); };
    }
    son._ac.resume(); image();
  });

  // les chiffres penchent avec le vent, d'autant plus qu'il a soufflé fort
  const vents = [...document.querySelectorAll('[data-vent]')], glisse = [...document.querySelectorAll('[data-glisse]')];
  if (!doux) { const maj = () => { requestAnimationFrame(maj); const h = innerHeight; vents.forEach((v) => { const r = v.getBoundingClientRect(); if (r.top > h * 1.2 || r.bottom < -h * .2) return; const k = lisse(part((h - r.top) / h, .05, .95)); v.style.setProperty('--pente', (-(+v.dataset.vent - 60) / 72 * 26 * k).toFixed(2) + 'deg'); }); glisse.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - h / 2) / h * -9).toFixed(2)}%, 0) scale(1.18)`; }); }; maj(); }
})();
