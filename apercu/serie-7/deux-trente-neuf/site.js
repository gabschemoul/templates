(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (p, a, b) => borne((p - a) / (b - a)), doux = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  const nombre = (v) => Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, '\u202f');

  // en-tête et menu
  const tete = $('.tete'), grand = $('.ec,.sl-pro'); let y0 = scrollY;
  const barre = () => { const y = scrollY, h = grand && grand.matches('.ec:not(.ec-1)') ? grand.offsetTop + grand.offsetHeight - 90 : 36; tete.classList.toggle('plein', y > h); if (Math.abs(y - y0) > 6) { tete.classList.toggle('loin', y > y0 && y > h + 200 && !$('.menu.la')); y0 = y; } };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (!on) setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 420); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1101px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // vidéos : chargées quand on en a besoin, coupées quand on ne les voit pas
  const charge = (v) => { if (!v.src) { v.src = v.dataset.src; v.addEventListener('playing', () => v.classList.add('on'), { once: true }); } return v; };
  const joue = (v) => { charge(v); const p = v.play(); if (p) p.catch(() => {}); };

  // ---------- l'écran ----------
  const teinte = (a, b, t) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], t))).join(',')})`; };
  const mob = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'), etroit = () => mob.matches;
  // où se place l'image dans la salle, selon son format
  const place = (r, W, h, nom) => {
    if (etroit()) { if (r < 1) return [0, 0, W, h]; const l = W / r, y = nom ? h * .4 - l / 2 : r > 2.2 ? h * .4 - l / 2 : h * .16; return [0, y, W, l]; }
    let w, l;
    if (r > 2.2) { l = Math.min(W / r, h * (nom ? .6 : .67)); w = l * r; return [(W - w) / 2, (h - l) / 2 + (nom ? h * .02 : 0), w, l]; }
    if (r < 1) { l = h; w = l * r; return [Math.max(W * .13, 40), 0, w, l]; }
    if (r < 1.5) { w = Math.min(W * .7, h * .88 * r); l = w / r; return [W - w, h - l, w, l]; }
    if (r < 1.7) { w = Math.min(W * .62, h * .62 * r); l = w / r; return [(W - w) / 2, h * .12, w, l]; }
    w = Math.min(W * .8, h * .74 * r); l = w / r; return [0, 0, w, l];
  };
  $$('[data-ecran]').forEach((ec) => {
    const D = JSON.parse(ec.dataset.ecran), seul = D.length === 1, F = $('.ec-f', ec), [mh, mb, mg, md] = ['h', 'b', 'g', 'd'].map((x) => $(`.ca-${x}`, F)), V = $$('.vi', F), T = $$('.ec-t', F), pos = ec.dataset.pos, noms = $$('.ec-n', F), FIN = '#26343d';
    let W, h, R, B, fe = 0, hn = 0, bp, p = 0, vu = true, arret = false, cur = -1, coul = ''; const A = { ouv: 0, sans: 0 }, dur = seul ? [1] : []; let bornes = [];
    const mesure = () => {
      W = F.clientWidth; h = F.clientHeight; const L = D.map((d, i) => { let q = place(d.r, W, h); if (seul && d.r > 1.6 && d.r < 1.7 && !etroit()) { const w = Math.min(W * .68, h * .8 * d.r); q = [W - w, 0, w, w / d.r]; } return q; });
      const N = place(2.39, W, h, true); if (!seul && etroit()) { N[1] = L[0][1]; }
      R = seul ? L : [N, ...L, [W / 2, h / 2, 0, 0]];
      // la vidéo garde toute son image : les caches n'en montrent qu'une partie
      B = L.map((q, i) => { let w = q[2], l = q[3]; if (w / l > D[i].v) l = w / D[i].v; else w = l * D[i].v; if (!i && !seul) { const k = Math.max(1, (N[3] + 4) / l); w *= k; l *= k; } return [q[0] + q[2] / 2 - w / 2, q[1] + q[3] / 2 - l / 2, w, l]; });
      V.forEach((v, i) => Object.assign(v.style, { left: B[i][0] - 1 + 'px', top: B[i][1] - 1 + 'px', width: B[i][2] + 2 + 'px', height: B[i][3] + 2 + 'px' }));
      T.forEach((t, i) => ['x', 'y', 'w', 'h'].forEach((n, j) => t.style.setProperty('--' + n, L[i][j].toFixed(1) + 'px')) || t.style.setProperty('--b', (h - L[i][1] - L[i][3]).toFixed(1) + 'px'));
      if (!seul) { const haut = N[1], bas = h - N[1] - N[3], tel = etroit(); const fn = tel ? Math.min(W * .262, bas * .32) : Math.min(W * .148, Math.min(haut, bas) * 1.16); F.style.setProperty('--fn', fn.toFixed(1) + 'px'); F.style.setProperty('--fe', (tel ? 20 : Math.max(14, (Math.min(haut, bas) - fn * .74) * .42)).toFixed(1) + 'px'); if (tel) noms[0].style.fontSize = Math.min(W * .385, haut * .72).toFixed(1) + 'px'; else noms[0].style.fontSize = ''; F.style.setProperty('--nx', (tel ? 20 : Math.max(N[0], 20)).toFixed(1) + 'px'); fe = parseFloat(F.style.getPropertyValue('--fe')); hn = noms[0].offsetHeight; }
      if (!seul) { let s = 0; bornes = []; R.forEach((_, i) => { const tenu = [.22, .62, .62, .62, .62, .7, .02][i], pas = [.45, .85, .85, .85, .85, .75, 0][i]; bornes.push([s, s + tenu]); s += tenu + pas; }); bornes.total = s; }
    };
    const haut = (i, t) => !seul && !etroit() && D[borne(i - 1 + (t >= .5 ? 1 : 0), 0, D.length - 1)].r === 1.66 && i > 0;
    const pose = () => {
      let i = 0, t = 0, e;
      if (seul) { const q = R[0], b = B[0], s = doux(A.sans), x = [mix(q[1], Math.max(0, b[1]), s), mix(q[1] + q[3], Math.min(h, b[1] + b[3]), s), mix(q[0], Math.max(0, b[0]), s), mix(q[0] + q[2], Math.min(W, b[0] + b[2]), s)]; e = x; }
      else {
        const u = p * bornes.total; while (i < R.length - 1 && u > bornes[i + 1][0]) i++; t = i < R.length - 1 ? entre(u, bornes[i][1], bornes[i + 1][0]) : 0;
        const a = R[i], b = R[Math.min(i + 1, R.length - 1)], E = (q) => [q[1], q[1] + q[3], q[0], q[0] + q[2]], ea = E(a), eb = E(b);
        if (i === 0) { const k = doux(t); e = ea.map((v, n) => mix(v, eb[n], k)); }
        else if (i === R.length - 2) { const k = doux(t), m = a[1] + a[3] / 2; e = [mix(ea[0], m, k), mix(ea[1], m, k), ea[2], ea[3]]; }
        else {
          const vert = i % 2 === 1, x = vert ? [0, 1, 2, 3] : [2, 3, 0, 1], ma = (ea[x[0]] + ea[x[1]]) / 2, mb = (eb[x[0]] + eb[x[1]]) / 2, m = mix(ma, mb, doux(entre(t, .38, .62))), o = doux(entre(t, .39, .61)); e = [];
          const f = t < .5 ? doux(entre(t, 0, .38)) : 1 - doux(entre(t, .62, 1)), q = t < .5 ? ea : eb; e[x[0]] = mix(q[x[0]], m, f); e[x[1]] = mix(q[x[1]], m, f); e[x[2]] = mix(ea[x[2]], eb[x[2]], o); e[x[3]] = mix(ea[x[3]], eb[x[3]], o);
        }
      }
      if (A.ouv < 1) { const m = (e[0] + e[1]) / 2; e[0] = mix(m, e[0], A.ouv); e[1] = mix(m, e[1], A.ouv); }
      mh.style.transform = `translate3d(0,${(e[0] - h).toFixed(2)}px,0)`; mb.style.transform = `translate3d(0,${e[1].toFixed(2)}px,0)`; mg.style.transform = `translate3d(${(e[2] - W).toFixed(2)}px,0,0)`; md.style.transform = `translate3d(${e[3].toFixed(2)}px,0,0)`;
      bp.style.transform = `translate3d(${(Math.min(W, e[3]) - 92).toFixed(1)}px,${(seul && !etroit() && D[0].r > 1 ? Math.max(84, e[0]) : haut(i, t) ? Math.max(0, e[0]) : Math.min(h, e[1]) - 44).toFixed(1)}px,0)`; bp.classList.toggle('ca-che', e[1] - e[0] < 90 || e[3] - e[2] < 110);
      const C = seul ? null : [D[0].t, ...D.map((d) => d.t), FIN], c = seul ? D[0].t : teinte(C[i], C[Math.min(i + 1, C.length - 1)], entre(t, i === R.length - 2 ? .2 : .3, i === R.length - 2 ? 1 : .7)); if (c !== coul) { coul = c; F.style.setProperty('--t', c); }
      const k = seul ? 0 : borne(i - 1 + (t >= .5 && i > 0 ? 1 : 0), 0, D.length - 1), titre = seul ? (A.ouv > .55 ? 0 : -1) : i === 0 ? (t > .8 ? 0 : -1) : i === R.length - 1 ? -1 : t < .16 ? i - 1 : t > .8 && i < R.length - 2 ? i : -1;
      if (!seul) { const s = i === 0 ? doux(t) : 1; noms[0].style.transform = `translate3d(0,${(e[0] - fe - hn - s * h * .5).toFixed(1)}px,0)`; noms[1].style.transform = `translate3d(0,${(e[1] + fe + s * h * .6).toFixed(1)}px,0)`; noms.forEach((n) => { n.style.visibility = s >= 1 ? 'hidden' : ''; }); F.classList.toggle('part', i > 0 || t > .12); tete.classList.toggle('film', i > 0 || t > .7); }
      T.forEach((x, n) => { if (x.classList.contains('la') !== (n === titre)) x.classList.toggle('la', n === titre); });
      if (k !== cur) { cur = k; V.forEach((v, n) => v.classList.toggle('la', n === k)); videos(); }
    };
    const videos = () => V.forEach((v, n) => { const f = $('video', v); if (calme) return; if (n === cur && vu && !arret) { joue(f); } else if (f.src) f.pause(); if (n === cur + 1 && !seul && p > 0) { charge(f).preload = 'auto'; } });
    bp = $('[data-pause]', F); mesure(); pose(); ec.classList.add('pret');
    const ouvre = () => { mesure(); if (!bouge || scrollY > 60) { A.ouv = 1; pose(); return; } G.to(A, { ouv: 1, duration: 1.7, delay: .35, ease: 'power3.inOut', onUpdate: pose }); };
    Promise.race([Promise.all([document.fonts.ready, $('img', V[0]).decode().catch(() => {})]), new Promise((r) => setTimeout(r, 2500))]).then(ouvre);
    let bw = innerWidth; addEventListener('resize', () => { if (doigt && innerWidth === bw && !seul) return; bw = innerWidth; mesure(); pose(); });
    if (bouge && !seul) { S.create({ trigger: ec, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; pose(); } });
      ec.addEventListener('focusin', (e) => { const a = e.target.closest('.ec-t'); if (!a || !e.target.matches(':focus-visible')) return; const n = +a.dataset.k + 1, y = ec.offsetTop + (bornes[n][0] + .2) / bornes.total * (ec.offsetHeight - innerHeight); if (Math.abs(scrollY - y) > innerHeight * .3) lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }); }
    if (!bouge && !seul) T.forEach((t) => { t.hidden = true; });
    new IntersectionObserver((E) => { vu = E[0].isIntersecting; videos(); }).observe(F);
    if (calme) bp.hidden = true; bp.addEventListener('click', () => { arret = !arret; bp.textContent = arret ? 'Lecture' : 'Pause'; bp.setAttribute('aria-pressed', arret); videos(); });
    const bs = $('[data-sans]', F); if (bs) bs.addEventListener('click', () => { const on = bs.getAttribute('aria-pressed') !== 'true'; bs.setAttribute('aria-pressed', on); bs.textContent = on ? 'Remettre les caches' : 'Enlever les caches'; bouge ? G.to(A, { sans: on ? 1 : 0, duration: 1.1, ease: 'power2.inOut', onUpdate: pose }) : ((A.sans = on ? 1 : 0), pose()); });
  });

  // vignettes : le film démarre sous la souris
  $$('.fl-i[data-v]').forEach((z) => { const a = z.closest('a') || z, auto = 'auto' in z.dataset; if (calme) return; let v; const va = () => { if (!v) { v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true }); v.dataset.src = z.dataset.v; v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); v.style.opacity = 0; v.addEventListener('playing', () => { v.style.opacity = 1; }); z.append(v); } joue(v); }, stop = () => { if (v) { v.pause(); if (!auto) v.style.opacity = 0; } };
    if (auto) new IntersectionObserver((E) => (E[0].isIntersecting ? va() : stop()), { threshold: .35 }).observe(z); else if (!doigt) { a.addEventListener('pointerenter', va); a.addEventListener('pointerleave', stop); a.addEventListener('focus', va); a.addEventListener('blur', stop); } });

  // un même plan, cinq formats
  $$('[data-cadres]').forEach((z) => {
    const e = $('.of-e', z), v = $('video', z), M = ['h', 'b', 'g', 'd'].map((x) => $(`.ca-${x}`, e)), reste = $('[data-reste]', z), mot = $('[data-mot]', z), gl = $('[data-glisse]', z), mots = JSON.parse($('[data-mots]', z).textContent), I = $$('[name=cadre]', z);
    const pose = () => { const k = I.findIndex((i) => i.checked), r = +I[k].value, W = e.clientWidth, h = e.clientHeight, R = W / h; let w = W, l = h; if (r > R) l = W / r; else w = h * r; const x = (W - w) * (+gl.value / 100), y = (h - l) / 2;
      M[0].style.transform = `translateY(${y - h}px)`; M[1].style.transform = `translateY(${y + l}px)`; M[2].style.transform = `translateX(${x - W}px)`; M[3].style.transform = `translateX(${x + w}px)`; reste.textContent = `${Math.round(w * l / (W * h) * 100)}\u202f%`; mot.textContent = mots[k]; gl.closest('label').hidden = W - w < 40; };
    I.forEach((i) => i.addEventListener('change', () => { e.classList.remove('main'); pose(); })); gl.addEventListener('input', () => { e.classList.add('main'); pose(); }); addEventListener('resize', () => { e.classList.add('main'); pose(); }); pose();
    if (!calme) new IntersectionObserver((E) => { if (E[0].isIntersecting) joue(v); else if (v.src) v.pause(); }, { threshold: .2 }).observe(e);
  });

  // séances : les dates partent d'aujourd'hui
  const jour = (j) => { const d = new Date(); d.setDate(d.getDate() + j); return d; }, dit = (d) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  $$('.se').forEach((l) => { const d = jour(+l.dataset.j), t = $('time', l); t.textContent = dit(d); t.dateTime = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${l.dataset.h}`; });
  const toile = $('.sl-acc .sl-e'); if (toile) { const im = {}, base = $('img', toile).getAttribute('src').replace(/po-[^/]*$/, ''); let en = 'dernier-client'; im[en] = $('img', toile); $$('.sl-acc .se').forEach((l) => { const f = l.dataset.film, va = () => { if (f === en) return; en = f; if (!im[f]) { im[f] = new Image(); im[f].alt = ''; im[f].className = 'av'; im[f].src = `${base}po-${f}-s.webp`; toile.append(im[f]); im[f].offsetWidth; } Object.entries(im).forEach(([k, i]) => i.classList.toggle('av', k !== f)); }; l.addEventListener('pointerenter', va); l.addEventListener('focusin', va); }); }
  $$('[data-dates]').forEach((z) => { const L = $$('.se', z), n = $('[data-n]', z), f = () => { const a = $('[name=film]', z).value, b = $('[name=ville]', z).value; let k = 0; L.forEach((l) => { l.hidden = (a && l.dataset.film !== a) || (b && l.dataset.ville !== b); if (!l.hidden) k++; }); n.textContent = `${k} séance${k > 1 ? 's' : ''}`; $('.vide', z).hidden = k > 0; if (S) S.refresh(); }; z.addEventListener('change', f); $('form', z).addEventListener('submit', (e) => e.preventDefault()); });
  const bi = $('[data-billet]'); if (bi) { let l; $$('[data-place]').forEach((b) => b.addEventListener('click', () => { l = b.closest('.se'); $('h2', bi).textContent = $('.se-f a', l).textContent; $('[data-bi-ou]', bi).textContent = `${dit(jour(+l.dataset.j))}, ${l.dataset.h.replace(':', ' h ')}, ${$('.se-l span', l).textContent}, ${l.dataset.ville}.`.replace(/^./, (c) => c.toUpperCase()); $('form[data-bi-f]', bi).hidden = false; $('.ok', bi).hidden = true; $('[data-retour]', bi).textContent = ''; bi.showModal(); if (lenis) lenis.stop(); }));
    bi.addEventListener('close', () => { if (lenis) lenis.start(); }); bi.addEventListener('click', (e) => { if (e.target === bi) bi.close(); }); bi.addEventListener('wheel', (e) => e.stopPropagation());
    $('[data-bi-f]', bi).addEventListener('envoye', (e) => { const n = $('[name=places]:checked', bi).value; $('[data-bi-n]', bi).textContent = `${n} place${n > 1 ? 's' : ''} au nom de ${e.detail.nom}`; $('[data-bi-film]', bi).textContent = $('h2', bi).textContent; $('[data-bi-q]', bi).textContent = $('[data-bi-ou]', bi).textContent; }); }

  // catalogue
  $$('[data-tri]').forEach((z) => { const L = $$('.fl', z), n = $('[data-n]', z), f = () => { const g = $('[name=g]:checked', z).value, r = $('[name=f]:checked', z).value; let k = 0; L.forEach((l) => { l.hidden = (g && l.dataset.g !== g) || (r && l.dataset.f !== r); if (!l.hidden) k++; }); n.textContent = `${k} film${k > 1 ? 's' : ''}`; $('.vide', z).hidden = k > 0; if (S) S.refresh(); }; z.addEventListener('change', f); f(); });
  $$('.bu').forEach((b) => { const L = $$('li', b); b.style.setProperty('--vm', Math.max(...L.map((l) => +l.style.getPropertyValue('--v')))); });
  $$('[data-argent]').forEach((z) => z.addEventListener('change', () => { const k = $('[name=budget]:checked', z).value; $$('[data-b]', z).forEach((b) => { b.hidden = b.dataset.b !== k; }); }));

  // estimer un film de commande
  $$('[data-devis]').forEach((f) => { const z = f.closest('.dv'), T = JSON.parse($('[data-tarifs]', z).textContent), c = () => { const t = T.types[f.type.value], q = T.equipe[f.equipe.value], j = +f.jours.value, n = +f.formats.value, tour = q[1] * j * t[1], prep = 800 + .12 * tour, mont = t[2] * 620, plus = (n - 1) * 280, s = tour + prep + mont + plus, a = (v) => nombre(Math.round(v / 100) * 100);
    $('[data-oj]', f).textContent = j; $('[data-of]', f).textContent = n; $('[data-min]', z).textContent = a(s * .95); $('[data-max]', z).textContent = a(s * 1.15); $('[data-lignes]', z).innerHTML = [[`Tournage, ${j} jour${j > 1 ? 's' : ''}`, tour], ['Écriture et préparation', prep], [`Montage et son, ${t[2]} jours`, mont]].concat(n > 1 ? [[`${n - 1} format${n > 2 ? 's' : ''} en plus`, plus]] : []).map(([x, v]) => `<li><span>${x}</span><b>${a(v)}\u00a0€</b></li>`).join(''); $('[data-delai]', z).textContent = `Comptez environ ${Math.round(5 + j * .7 + t[2] * .5 + (f.equipe.value === 'grand' ? 2 : 0))} semaines entre notre premier rendez-vous et la livraison.`; const u = $('[data-vers]', z); u.href = `${u.href.split('?')[0]}?pour=commande&film=${encodeURIComponent(`${t[0]}, équipe ${q[0].toLowerCase()}, ${j} jour${j > 1 ? 's' : ''}, ${n} format${n > 1 ? 's' : ''}`)}`; }; f.addEventListener('input', c); f.addEventListener('submit', (e) => e.preventDefault()); c(); });

  // scénario : la page de garde s'écrit toute seule
  $$('[data-scenario]').forEach((f) => { const z = f.closest('.sn'), duree = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, '0')}`), c = () => { const n = +f.pages.value, g = f.genre.value; $('[data-op]', f).textContent = n; $('[data-g-titre]', z).textContent = f.titre.value || 'Sans titre'; $('[data-g-nom]', z).textContent = f.nom.value || 'votre nom'; $('[data-g-mel]', z).textContent = f.mel.value || 'votre e-mail'; $('[data-g-genre]', z).textContent = g; $('[data-g-duree]', z).textContent = `${n} pages, environ ${duree(n)} de film`; $('[data-duree]', z).textContent = duree(n);
    $('[data-remarque]', z).textContent = g === 'Court métrage' ? (n >= 60 ? 'Au-delà d’une heure, on parle déjà d’un long métrage.' : n > 30 ? 'C’est un court généreux. Les festivals préfèrent souvent moins de trente minutes.' : 'Une bonne longueur pour un court.') : g === 'Long métrage' ? (n < 60 ? 'En dessous d’une heure, c’est un court métrage. On les lit aussi.' : n > 140 ? 'C’est long. On lira tout, avec du café.' : 'C’est la bonne longueur pour un long métrage.') : g === 'Documentaire' ? 'Pour un documentaire, un dossier de vingt pages suffit souvent.' : n > 65 ? 'Pour un épisode, c’est beaucoup. Peut-être deux ?' : 'Envoyez aussi une page sur la suite de la série.'; $('[data-cpt]', f).textContent = f.mot.value.length ? `Encore ${600 - f.mot.value.length} signes` : '600 signes au maximum'; }; f.addEventListener('input', c); c(); });

  // contact : la bonne personne
  $$('[data-contact]').forEach((f) => { const u = new URLSearchParams(location.search), r = f.elements.pour, k = u.get('pour'), c = () => { $('[data-qui-lit]', f).textContent = $('[name=pour]:checked', f).dataset.qui; }; [...r].forEach((x) => { if (x.value === k) x.checked = true; }); const m = u.get('film'); if (m && !f.mot.value) f.mot.value = `Bonjour, je pense à ceci : ${m.slice(0, 160)}.`; f.addEventListener('change', c); c(); });

  // formulaires
  $$('form[data-simple]').forEach((f) => { const er = $('[data-retour]', f), ok = f.parentElement.querySelector('.ok'), oms = { nom: 'votre nom', mel: 'votre e-mail', mot: 'votre texte', titre: 'le titre' };
    f.addEventListener('submit', (e) => { e.preventDefault(); const mal = $$('[required]', f).filter((i) => !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value))); $$('[aria-invalid]', f).forEach((i) => i.removeAttribute('aria-invalid')); if (mal.length) { mal.forEach((i) => i.setAttribute('aria-invalid', 'true')); const m = mal[0]; er.textContent = m.type === 'email' && m.value ? 'Il manque un morceau dans l’adresse e-mail.' : `Il manque ${mal.map((i) => oms[i.name] || i.name).join(', ').replace(/, ([^,]*)$/, ' et $1')}.`; m.focus(); return; } er.textContent = '';
      const d = Object.fromEntries(new FormData(f)); f.dispatchEvent(new CustomEvent('envoye', { detail: d })); const t = $('[data-ok]', ok); if (t) t.textContent = 'scenario' in f.dataset ? `« ${d.titre} » est dans la pile de Mina. Réponse avant le ${jour(42).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}, à ${d.mel}.` : `Merci ${d.nom}. ${$('[name=pour]:checked', f)?.dataset.qui || 'L’équipe'} vous répond sous trois jours ouvrés, à ${d.mel}.`; f.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true }); if (!f.closest('dialog')) { const y = ok.getBoundingClientRect().top + scrollY - 140; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: calme ? 'auto' : 'smooth' }); } }); });
  document.fonts.ready.then(() => S && S.refresh());
})();
