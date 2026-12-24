(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (p, a, b) => borne((p - a) / (b - a)), doux = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const nb = (s) => s.replace(/(\d) (\d{3})/g, '$1\u202f$2').replace(/ ([€:;?!%»])/g, '\u00a0$1'), vues = (f) => { f(); document.addEventListener('vues', f); };
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  // en-tête et menu
  const tete = $('.tete'), oeil = $('[data-oeil]'); let y0 = scrollY;
  const barre = () => { const y = scrollY, h = oeil ? oeil.offsetHeight - 90 : 40; tete.classList.toggle('plein', y > h); if (Math.abs(y - y0) > 6) { tete.classList.toggle('loin', y > y0 && y > h + 200 && !$('.menu.la')); y0 = y; } };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (!on) setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 420); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // ---------- l'œil : la rue est floue, le verre d'essai la rend nette ----------
  if (oeil && !calme) {
    const F = $('.oeil-f', oeil), net = $('.o-net', F), flou = $('.o-flou', F), main = $('.o-main', F), t1 = $('.o-t1', F), t2 = $('.o-t2', F); let W, h, R0, S0, tel, p = 0, vu = true; const A = { flou: 0, main: 0 }, c = { x: 0, y: 0 }, but = { x: null, y: null };
    const mesure = () => {
      W = F.clientWidth; h = F.clientHeight; tel = W / h <= .8; const [iw, ih, sx, sy] = tel ? [1180, 2556, .5, .517] : [2880, 1800, .4435, .43], k = Math.max(W / iw, h / ih);
      S0 = { x: W / 2 + (sx - .5) * iw * k, y: h / 2 + (sy - .5) * ih * k }; R0 = tel ? Math.max(W * .29, S0.x / 2.95) : Math.max(iw * k * .118, S0.x / 2.95); if (c.x === 0) { c.x = S0.x; c.y = S0.y; } if (but.x === null) { c.x = S0.x; c.y = S0.y; }
      const w = R0 / .2397; main.style.width = w + 'px'; main.style.setProperty('--r', R0 + 'px');
    };
    const peint = (t) => {
      if (!vu) return; const z = doux(entre(p, .02, .62)), bx = but.x === null || p > .05 ? S0.x : but.x, by = but.y === null || p > .05 ? S0.y : but.y; c.x += (bx - c.x) * .075; c.y += (by - c.y) * .075;
      const souffle = (1 - z) * A.main, dx = Math.sin(t * .9) * R0 * .018 * souffle, dy = Math.sin(t * 1.3 + 1) * R0 * .022 * souffle, gros = Math.hypot(W, h) * .78 / R0, k = Math.pow(gros, z * z * .55 + z * .45), r = R0 * k, x = mix(c.x + dx, W / 2, z * z), y = mix(c.y + dy, h / 2, z * z), e = (1 - doux(A.main)) * (S0.x + R0 * 1.4);
      const X = x - e, Y = y + e * .22; main.style.transform = `translate(${X}px,${Y}px) scale(${k}) rotate(${((c.x - bx) * .012).toFixed(3)}deg)`; main.style.visibility = z >= 1 ? 'hidden' : '';
      if (A.main > 0) { const m = mix(.93, 1, z); net.style.clipPath = z >= 1 ? 'none' : `circle(${(r / m).toFixed(1)}px at ${X.toFixed(1)}px ${Y.toFixed(1)}px)`; net.style.transformOrigin = `${X}px ${Y}px`; net.style.transform = `scale(${m})`; net.style.opacity = 1; } else { net.style.clipPath = ''; net.style.transform = ''; net.style.opacity = 1 - A.flou; }
      const s1 = 1 - entre(p, .04, .22), s2 = entre(p, .56, .74); t1.style.opacity = s1; t1.style.visibility = s1 ? '' : 'hidden'; t1.style.transform = `translateY(${(1 - s1) * -30}px)`; t2.style.opacity = s2; t2.style.visibility = s2 ? 'visible' : 'hidden'; t2.style.transform = `translateY(${(1 - doux(s2)) * 40}px)`;
    };
    mesure(); addEventListener('resize', () => { mesure(); });
    if (bouge) {
      S.create({ trigger: oeil, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; }, onRefresh: (s) => { p = s.progress; } });
      new IntersectionObserver((e) => { vu = e[0].isIntersecting; }).observe(oeil);
      const vite = scrollY > 40; if (vite) { A.flou = 1; A.main = 1; } else G.timeline().to(A, { flou: 1, duration: .9, ease: 'power1.inOut' }, .5).to(A, { main: 1, duration: 1.5, ease: 'power2.out' }, 1.15);
      G.ticker.add(peint);
      if (!doigt) { F.addEventListener('pointermove', (e) => { if (A.main < 1) return; const b = F.getBoundingClientRect(); but.x = borne(e.clientX - b.left, R0 * .7, R0 * 2.95); but.y = borne(e.clientY - b.top, h * .2, h * .76); }); F.addEventListener('pointerleave', () => { but.x = but.y = null; }); }
    } else { A.flou = 1; A.main = 1; peint(0); addEventListener('resize', () => peint(0)); }
  } else if (oeil) H.classList.add('oeil-calme');

  // ---------- filtres des montures ----------
  const filtre = () => {
    const F = $('[data-filtres]'); if (!F) return; const L = $$('[data-montures] .case'), v = Object.fromEntries($$('select', F).map((s) => [s.name, s.value])); let n = 0;
    for (const c of L) { const d = c.dataset, ok = (!v.visage || d.visage === v.visage) && (!v.forme || d.forme === v.forme) && (!v.matiere || d.matiere === v.matiere) && (!v.prix || (v.prix === '30' ? d.cent === '1' : +d.prix <= +v.prix)); c.hidden = !ok; n += ok; }
    const un = Object.values(v).some(Boolean); $('[data-compte]').textContent = un ? `${n} monture${n > 1 ? 's' : ''} sur ${L.length}` : ''; $('[data-rien]').hidden = !!n; $('[data-montures]').hidden = !n;
    const q = new URLSearchParams(location.search); for (const k in v) v[k] ? q.set(k, v[k]) : q.delete(k); const s = q.toString().replace(/=(&|$)/g, '$1'); history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  };
  if ($('[data-filtres]')) { vues(() => { const q = new URLSearchParams(location.search); for (const s of $$('[data-filtres] select')) if ([...s.options].some((o) => o.value === q.get(s.name))) s.value = q.get(s.name); filtre(); }); $('[data-filtres]').addEventListener('change', filtre); $('[data-efface]').addEventListener('click', () => { $$('[data-filtres] select').forEach((s) => { s.value = ''; }); filtre(); $('[data-filtres] select').focus(); }); }

  // ---------- lire une ordonnance ----------
  const ordo = $('[data-ordo]'); if (ordo) {
    const I = $$('input', ordo), n2 = (v, s = 1) => (v > 0 && s ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2).replace('.', ','), V = $('.ordo-v', ordo), flouI = $('.ordo-s img', ordo), dio = (v) => `${Math.abs(v).toFixed(2).replace('.', ',').replace(',00', '').replace(/,(\d)0$/, ',$1')} dioptrie${Math.abs(v) >= 2 ? 's' : ''}`;
    const lit = () => {
      const v = Object.fromEntries(I.map((i) => [i.name, +i.value])); I.forEach((i) => { i.previousElementSibling.textContent = i.name === 'cyl' ? n2(v.cyl) : n2(v[i.name]); });
      $('[data-ligne]', ordo).textContent = `${n2(v.sph)}${v.cyl ? ` (${n2(v.cyl)}) 90°` : ''}${v.add ? ` add ${n2(v.add)}` : ''}`; const X = [], eq = v.sph + v.cyl / 2;
      if (v.sph <= -.25) { const cm = Math.round(100 / -v.sph); X.push(['Vous voyez mieux de près', `Myopie de ${dio(v.sph)}. Sans lunettes, c’est net jusqu’à ${cm >= 100 ? (cm / 100).toFixed(1).replace('.', ',').replace(',0', '') + '\u00a0m' : cm + '\u00a0cm'} environ, puis de plus en plus flou.`]); }
      else if (v.sph >= .25) X.push(['Vos yeux forcent en silence', `Hypermétropie de ${dio(v.sph)}. Avant quarante ans, on voit souvent bien de loin, au prix d’un effort qui fatigue. Après, le flou s’installe, d’abord de près.`]); else X.push(['Rien à corriger de loin', 'Une sphère à zéro, ou écrite « plan ». Vous voyez bien au loin sans lunettes.']);
      if (v.cyl) X.push(['Un peu d’astigmatisme', v.cyl > -.75 ? `${dio(v.cyl)} : presque tout le monde en a un peu. On le corrige quand vous sentez la différence.` : `${dio(v.cyl)} : votre œil n’est pas parfaitement rond, les traits bavent dans une direction. Le degré écrit à côté dit laquelle, le verre doit être posé au millimètre.`]);
      if (v.add) X.push(['De l’aide pour lire', `${dio(v.add)} de plus pour la lecture. ${v.add < 1.5 ? 'C’est le début, des verres dégressifs peuvent suffire.' : 'Des progressifs, ou une paire pour lire et une autre pour dehors.'}`]);
      if (Math.abs(eq) >= 4) X.push(['Pensez aux verres amincis', 'Au-delà de quatre dioptries, ils changent vraiment le poids et le bord. Une petite monture ronde aide autant.']);
      $('[data-sens]', ordo).innerHTML = X.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
      const D = eq > 0 ? eq * .55 : -eq; flouI.style.filter = D > .1 ? `blur(${(V.clientWidth * .0021 * D).toFixed(2)}px)` : 'none';
    };
    I.forEach((i) => i.addEventListener('input', lit)); addEventListener('resize', lit); lit();
  }

  // ---------- les quatre familles de verres ----------
  const sim = $('[data-sim]'); if (sim) $$('button', sim).forEach((b) => b.addEventListener('click', () => { sim.dataset.sim = b.dataset.k; $$('button', sim).forEach((x) => x.setAttribute('aria-pressed', x === b)); }));

  // ---------- le prix complet ----------
  const calc = $('[data-calcul]'); if (calc) {
    const q = new URLSearchParams(location.search).get('monture'); let pose = false;
    const total = () => { const m = calc.elements.monture, o = m.selectedOptions[0], L = [[o.dataset.id ? o.textContent.split(',')[0] : 'Votre monture', +m.value]], v = $('[name=verres]:checked', calc); if (v) L.push([`Verres ${v.dataset.n.toLowerCase()}`, +v.value]); $$('[name=option]:checked', calc).forEach((x) => L.push([x.dataset.n, +x.value])); const e = (n) => nb(`${String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`); $('[data-total]', calc).textContent = e(L.reduce((a, x) => a + x[1], 0)); $('[data-detail]', calc).replaceChildren(...L.map(([n, x]) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = n; b.textContent = x ? e(x) : 'Déjà là'; li.append(a, b); return li; })); $('[data-rdv-total]', calc).href = `../rendez-vous/?motif=conseil${o.dataset.id ? '&monture=' + o.dataset.id : ''}`; };
    vues(() => { if (!pose && q) { const o = $(`option[data-id="${CSS.escape(q)}"]`, calc); if (o) { o.selected = true; pose = true; } } total(); }); calc.addEventListener('change', total); calc.addEventListener('submit', (e) => e.preventDefault());
  }

  // formulaire simple
  $$('form[data-simple]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const r = $('[data-retour]', f), m = $$('[required]', f).find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value))); $$('[required]', f).forEach((i) => i.removeAttribute('aria-invalid')); if (m) { m.setAttribute('aria-invalid', 'true'); r.textContent = m.type === 'email' ? 'Cette adresse e-mail semble incomplète.' : m.name === 'nom' ? 'Il nous manque votre nom.' : 'Écrivez-nous quelques mots.'; m.focus(); return; } f.hidden = true; const o = f.parentNode.querySelector('[data-ok]'); o.hidden = false; o.focus(); }));
  if (S) { addEventListener('load', () => S.refresh()); document.addEventListener('vues', () => S.refresh()); }
})();
