// Douze mois : six vrais films en accéléré, dont on tourne les images avec le défilement. Et un calendrier de floraison qui sait quel jour on est.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);
  let lenis = null; if (window.Lenis && !doux && matchMedia('(pointer: fine)').matches) lenis = new Lenis({ lerp: .1 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } H.classList.toggle('h-pose', y > (($('.an') || $('.ph'))?.offsetHeight || 0) - 70); }, { passive: true });

  // menu : la fleur de chaque page
  const mi = $('.menu-i'); if (mi) { const L = $$('.menu-l a'), met = (a) => { mi.style.backgroundImage = `url("${a.dataset.fleur}")`; }; L.forEach((a) => { a.addEventListener('pointerenter', () => met(a)); a.addEventListener('focus', () => met(a)); }); $('.menu-btn').addEventListener('click', () => met($('.menu-l [aria-current]') || L[0]), { once: true }); }

  // vidéos : seulement quand on les voit
  const vo = new IntersectionObserver((E) => E.forEach((e) => { const v = e.target; if (e.isIntersecting && !doux) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '20%' }); $$('[data-video]').forEach((v) => vo.observe(v));

  const boucles = [];
  requestAnimationFrame(function f(t) { if (lenis) lenis.raf(t); for (const b of boucles) b(t); requestAnimationFrame(f); });

  // ---------- l'année ----------
  const an = $('[data-an]');
  if (an && !doux) {
    H.classList.add('anime');
    const cv = $('[data-film]'), c = cv.getContext('2d', { alpha: false }), N = 30;
    // nom, centre de la fleur (large, haut), mois sur la règle
    const F = [['hibiscus', .5, .38, 7.4, .5], ['scille', .72, .3, 8.4, .5], ['beche', .47, .45, 10.5, .5], ['neige', .5, .4, 13.4, .5], ['geranium', .55, .4, 16.6, .55], ['rose', .52, .45, 17.6, .5]].map(([n, x, y, m, xm]) => ({ n, x, y, m, xm, im: [], pris: false }));
    const T = $$('.ch').map((a) => [$('h2', a), $('p', a)]), h1 = $('.an-h'), chapo = $('.an-c'), curseur = $('.an-r i');
    let W = 0, Ht = 0, etroit = false, p = 0, vu = -1, t0 = 0, sale = true;
    const taille = () => { const e = innerWidth < 861, d = Math.min(devicePixelRatio || 1, e ? 2 : 1.5); W = cv.width = Math.round(cv.clientWidth * d); Ht = cv.height = Math.round(cv.clientHeight * d); if (e !== etroit) { etroit = e; F.forEach((f) => { f.im = []; f.pris = false; }); } sale = true; };
    const url = (f, i) => `fl/${f.n}${etroit ? '-m' : ''}-${String(i).padStart(2, '0')}.webp`;
    // d'abord une image sur cinq, puis toutes les autres
    const prend = (f) => { if (f.pris) return; f.pris = true; const e = etroit; const o = [0, 29, 15, 7, 22, ...Array.from({ length: N }, (_, i) => i)]; [...new Set(o)].forEach((i) => { const m = new Image(); m.decoding = 'async'; m.src = url(f, i); m.decode().then(() => { if (e === etroit) { f.im[i] = m; sale = true; } }).catch(() => {}); }); };
    const proche = (f, i) => { for (let d = 0; d < N; d++) { if (f.im[i - d]) return f.im[i - d]; if (f.im[i + d]) return f.im[i + d]; } return null; };
    const pose = (m, f, z) => { const a = m.naturalWidth, b = m.naturalHeight, s = Math.max(W / a, Ht / b) * z, w = a * s, h = b * s, fx = etroit ? .5 : f.xm; c.drawImage(m, (W - w) * fx, (Ht - h) * .5, w, h); };
    const film = (f, q, z) => { const k = borne(q) * (N - 1), i = Math.floor(k), r = k - i, a = proche(f, f.n === 'beche' ? Math.round(k) : i), b = f.im[i + 1]; if (a) { pose(a, f, z); if (b && r > .04 && f.im[i] && f.n !== 'beche') { c.globalAlpha = r; pose(b, f, z); c.globalAlpha = 1; } } return !!a; };
    const mots = (el, v, y) => { el.style.opacity = v; el.style.transform = `translate3d(0, ${y}px, 0)`; el.style.visibility = v < .01 ? 'hidden' : 'visible'; };
    taille(); addEventListener('resize', taille); prend(F[0]);
    boucles.push((t) => {
      const r = an.getBoundingClientRect(), but = borne(-r.top / (r.height - innerHeight)) * (F.length - .02); if (r.bottom < -100) return;
      if (F[0].im[0] && !t0) t0 = t + 250;
      const auto = t0 ? lisse(borne((t - t0) / 3000)) * .72 : 0;
      p += (but - p) * (lenis ? .35 : .5); if (Math.abs(but - p) < .0004) p = but;
      const i = Math.min(F.length - 1, Math.floor(p)), l = p - i; prend(F[i]); if (l > .25 || p > .1) F[i + 1] && prend(F[i + 1]);
      const cle = p.toFixed(4) + auto.toFixed(3); if (cle === vu && !sale) return; vu = cle; sale = false;
      // la fleur s'ouvre pendant les trois premiers quarts, la suivante grandit depuis son coeur
      const q = i === 0 ? Math.max(auto, part(l, 0, .78)) : .12 + .88 * part(l, 0, .78); film(F[i], q, 1 + .05 * l);
      const s = lisse(part(l, .8, 1)); if (s > 0 && F[i + 1] && F[i + 1].im.length) { const x = W * (etroit ? .5 : F[i].x), y = Ht * F[i].y; c.save(); c.beginPath(); c.arc(x, y, s * s * Math.hypot(Math.max(x, W - x), Math.max(y, Ht - y)) * 1.02, 0, 7); c.clip(); film(F[i + 1], .12 * s, 1.12 - .12 * s); c.restore(); }
      const g = 1 - lisse(part(p, .16, .3)); mots(h1, g, -(1 - g) * 60); mots(chapo, g, -(1 - g) * 30);
      T.forEach(([a, b], k) => { const d = p - k, e0 = k ? -.08 : .34, v = lisse(part(d, e0, e0 + .16)) * (1 - lisse(part(d, .74, .88))), y = d < .5 ? (1 - lisse(part(d, e0, e0 + .16))) * 70 : -lisse(part(d, .74, .88)) * 50; mots(a, v, y); mots(b, v, y * .5); });
      const A = F[i].m, B = F[i + 1] ? F[i + 1].m : A + .4, m = A + (B - A) * lisse(part(l, .7, 1)); curseur.style.transform = `translateX(${((m % 12) - .5) * 100}%)`;
    });
  }

  // ---------- le calendrier ----------
  const cal = $('[data-cal]');
  if (cal) {
    const auj = new Date(), mois = auj.getMonth(), jour = mois + (auj.getDate() - 1) / new Date(auj.getFullYear(), mois + 1, 0).getDate(), R = $$('.rang', cal), pan = $('[data-panneau]'), g = $('.cal-g'), trait = $('[data-jour]');
    const place = () => { const a = $('.r-p', R[0]).getBoundingClientRect(), b = $('.cal-l').getBoundingClientRect(); trait.style.left = a.left - b.left + a.width * jour / 12 + 'px'; trait.style.top = $('.cal-m').offsetHeight - 2 + 'px'; trait.classList.toggle('a-droite', jour > 10.6); }; place(); addEventListener('resize', place); document.fonts?.ready.then(place);
    const etroit = () => innerWidth < 861;
    const choisit = (r, ouvre = true) => { R.forEach((x) => { const on = x === r && ouvre; x.classList.toggle('is-on', on); $('button', x).setAttribute('aria-expanded', on); const d = $('.r-d', x); d.hidden = !(on && etroit()); if (on && etroit() && !$('.p-i', d)) { const i = document.createElement('div'); i.className = 'p-i'; i.style.cssText = `background-image:url("${$('button', x).dataset.img}");background-position:${$('button', x).dataset.pos}`; d.prepend(i); } });
      const b = $('button', r); $('.p-i', pan).style.cssText = `background-image:url("${b.dataset.img}");background-position:${b.dataset.pos}`; $('.p-t', pan).innerHTML = `<h3>${$('.r-n', r).textContent}</h3>` + $('.r-d', r).innerHTML.replace(/<div class="p-i".*?<\/div>/, ''); };
    R.forEach((r) => { const b = $('button', r); b.addEventListener('click', () => choisit(r, !(r.classList.contains('is-on') && etroit()))); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !etroit()) choisit(r); }); b.addEventListener('focus', () => { if (!etroit()) choisit(r); }); });
    if (!etroit()) choisit(R.find((r) => r.dataset.mois.split(' ').includes(String(mois))) || R[0]);
    $$('.cal-f button').forEach((b) => b.addEventListener('click', () => { const on = b.getAttribute('aria-pressed') !== 'true'; $$('.cal-f button').forEach((x) => x.setAttribute('aria-pressed', x === b && on)); if (on) g.dataset.filtre = b.dataset.expo; else delete g.dataset.filtre; R.forEach((r) => r.classList.toggle('ok', r.dataset.expo.split(' ').includes(b.dataset.expo))); if (on && !etroit()) choisit(R.find((r) => r.classList.contains('ok'))); }));
    if (doux) R.forEach((r) => r.classList.add('vu')); else { const o = new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); o.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); R.forEach((r) => o.observe(r)); }

    // le mois en cours
    const mm = $('[data-mm]'), A = $$('.mois', mm), B = $$('.mm-b button', mm);
    const va = (m) => { A.forEach((a, i) => { a.hidden = i !== m; }); B.forEach((b, i) => b.setAttribute('aria-pressed', i === m)); const F = R.filter((r) => r.dataset.mois.split(' ').includes(String(m))), n = F.map((r) => $('.r-n', r).textContent.toLowerCase()); $('[data-mm-fleurs]').textContent = n.length > 1 ? n.slice(0, -1).join(', ') + ' et ' + n.at(-1) : n[0]; const f = $('button', F[m % F.length]); $('[data-mm-img]').style.cssText = `background-image:url("${m === 10 ? 'img/beche.webp' : f.dataset.img}");background-position:${m === 10 ? '45% 50%' : f.dataset.pos}`; };
    B.forEach((b, i) => b.addEventListener('click', () => va(i))); va(mois);
  }

  // ---------- combien ----------
  const px = $('[data-px]');
  if (px) {
    const s = $('[data-px-s]'), O = $$('[data-px-t]'), P = [[45, .6, 'plantes et trois arbres'], [85, 3.5, 'plantes'], [140, 2.6, 'plantes']]; let t = 1;
    const f = (n) => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
    const M = $('[data-px-massif]'), I = [...new Set($$('.rang button').map((b) => b.dataset.img))], nb = innerWidth < 861 ? 70 : 192; for (let i = 0; i < nb; i++) { const x = document.createElement('i'), k = (i * 7 + (i >> 3) * 5) % I.length; x.style.cssText = `background-image:url("${I[k]}");background-position:${20 + i * 37 % 60}% ${20 + i * 53 % 60}%;order:${nb - i}`; x.className = 'non'; M.append(x); }
    const pousse = (n) => { [...M.children].forEach((x, i) => { const on = i < n; if (x.classList.contains('non') === on) { x.style.transitionDelay = (i * 7 % 13) * 25 + 'ms'; x.classList.toggle('non', !on); } }); };
    const maj = () => { const m = +s.value, [k, d, n] = P[t], sem = Math.max(1, Math.round(m / [200, 60, 38][t] + .3)); $('[data-px-m]').textContent = m; $('[data-px-p]').textContent = `dès ${f(m * k)}\u00a0€`; $('[data-px-d]').textContent = `Environ ${f(m * d / 10) === '0' ? 10 : f(Math.round(m * d / 10) * 10)} ${n}, ${sem === 1 ? 'une semaine' : sem + ' semaines'} de travail, et cinq visites sur deux ans. Prix TTC, plan compris.`; pousse(Math.max(3, Math.round(nb * Math.sqrt(m * d / 2100)))); };
    s.addEventListener('input', maj); O.forEach((b, i) => { b.addEventListener('click', () => { t = i; O.forEach((x, j) => x.setAttribute('aria-checked', i === j)); maj(); }); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = O[(i + d + 3) % 3]; n.focus(); n.click(); } }); }); maj();
  }

  // les grandes photos bougent un peu moins vite que la page
  const G = $$('[data-glisse]'); if (G.length && !doux) boucles.push(() => { const h = innerHeight; G.forEach((i) => { const r = i.parentElement.getBoundingClientRect(); if (r.top > h || r.bottom < 0) return; i.style.transform = `translate3d(0, ${((r.top + r.height / 2 - h / 2) / (h + r.height) * -12).toFixed(2)}%, 0) scale(1.13)`; }); });
})();
