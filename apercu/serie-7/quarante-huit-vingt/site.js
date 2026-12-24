(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, B = document.body, RAC = B.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), entre = (p, a, b) => borne((p - a) / (b - a)), doux = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const vues = (f) => { f(); document.addEventListener('vues', f); }, garde = { lis: (k) => { try { return localStorage['quarante-huit-vingt:' + k]; } catch { return null; } }, pose: (k, v) => { try { localStorage['quarante-huit-vingt:' + k] = v; } catch {} } };
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  // en-tête et menu
  const tete = $('.tete'), plq = $('[data-plaque]'), at1 = $('.at1, .tt, .ex1'); let y0 = scrollY;
  const barre = () => { const y = scrollY, h = plq ? (plq.classList.contains('vif') ? innerHeight * .1 : plq.firstElementChild.offsetHeight - 90) : at1 ? Math.min(at1.offsetHeight - 80, innerHeight) : 30; tete.classList.toggle('plein', y > h); if (Math.abs(y - y0) > 6) { tete.classList.toggle('loin', y > y0 && y > h + (plq ? innerHeight * 2 : 160) && !H.classList.contains('menu-la')); y0 = y; } };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); H.classList.toggle('menu-la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (!on) setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 440); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1181px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // la taille réelle : pixels par millimètre, réglés avec une carte bancaire
  const regle = (mm) => H.style.setProperty('--mm', mm + 'px'); const mm0 = +garde.lis('mm'); if (mm0 > 1) { regle(mm0); vues(() => $$('[data-echelle]').forEach((e) => { e.innerHTML = 'Votre écran est réglé. <a class="lien" href="' + RAC + 'votre-taille/#ecran">Refaire le réglage</a>'; })); }

  import('./face.mjs').then((F) => {
    const { FORMES, NOMS } = F, dpr = Math.min(devicePixelRatio || 1, 1.6);
    // ---------- la forme choisie : toutes les fenêtres du site la prennent ----------
    let nom = FORMES[garde.lis('forme')] ? garde.lis('forme') : 'pantos', R = FORMES[nom]; const suivent = new Set(), p2 = $('#v2 path'), p1 = $('#v1 path');
    const fen = () => { const g = { R, verre: 48, pont: 20 }, V = F.verres(g), n = (L, w, dx) => F.d(L.map((P) => P.map(([x, y]) => [(x + dx) / w, (y + 23.25) / 46.5])), 4); p2.setAttribute('d', n(V, 116, 58)); p1.setAttribute('d', n([V[1]], 48, -10)); suivent.forEach((f) => f()); };
    const forme = (k, vite) => { if (!FORMES[k]) return; const de = R, a = FORMES[k]; nom = k; garde.pose('forme', k); $$('[data-f]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k)); if (!bouge || vite) { R = a; fen(); return; } const o = { t: 0 }; G.killTweensOf(forme.o || {}); forme.o = o; G.to(o, { t: 1, duration: .75, ease: 'power3.inOut', onUpdate: () => { R = F.mele(de, a, o.t); fen(); }, onComplete: () => { R = a; fen(); } }); };
    const images = {}, plaque = (k) => images[k] || (images[k] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `${RAC}med/${k}.webp`; }));

    // ---------- accueil : la plaque percée, puis la monture ----------
    if (plq && bouge) plaque('havane').then((img) => {
      if (!img) return; const f = $('.plq-f', plq), cv = $('.plq-c', f), c = cv.getContext('2d'), M = $('.plq-m', f), n1 = $('.n1', f), n2 = $('.n2', f), t1 = $('.plq-1', f), t2 = $('.plq-2', plq); const tet = document.createElement('div'); tet.className = 'plq-h'; tet.append($('h2', t2), $('p', t2)); t2.prepend(tet); f.append(t2); plq.classList.add('vif'); const motif = c.createPattern(img, 'repeat'), mire = document.createElement('i'); mire.style.cssText = 'position:absolute;visibility:hidden;top:var(--y);width:calc(var(--k)*100)'; f.append(mire);
      let W, h, k0, k1, ya, yb, tel, p = 0, vu = true, sale = true, h2 = 0;
      const mesure = () => { W = f.clientWidth; h = f.clientHeight; tel = W / h <= .8; k0 = mire.getBoundingClientRect().width / 100; h2 = t2.offsetHeight; ya = mire.offsetTop; const libre = h - h2 - 96, L = 116 + 16; k1 = Math.min(W * (tel ? .9 : .62) / L, (libre - (tel ? 60 : 84)) / 52); yb = 84 + (tel ? 46 : 66) + (libre - (tel ? 46 : 66)) / 2; cv.width = W * dpr; cv.height = h * dpr; sale = true; };
      const peint = () => {
        if (!vu || !sale) return; sale = false; const z = doux(entre(p, .03, .62)), zk = doux(entre(p, .12, .66)), k = mix(k0, k1, zk), a = tel ? (1 - doux(entre(p, .08, .56))) * Math.PI / 2 : 0, y = mix(ya, yb, zk), g = { R, verre: 48, pont: 20, k, x: W / 2, y, a }, D0 = Math.hypot(W / 2, Math.max(y, h - y)) / k, D = z >= 1 ? 0 : D0 * Math.pow(1 - z, 2.1);
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, h); const km = k * (tel ? 1.4 : 1); motif.setTransform(new DOMMatrix().translate(W / 2 - 200 * km, y - 125 * km).scale(400 * km / img.naturalWidth, 250 * km / img.naturalHeight)); 
        // les deux nombres quittent les verres et deviennent des cotes : foncés sur le fond, clairs sur la monture
        const s = doux(entre(p, .26, .62)), e = 34 * k, fs = mix(k0 * (tel ? 20 : 21.5), tel ? 25 : 40, s), ca = Math.cos(a), sa = Math.sin(a), cy = y - 30 * k - (tel ? 22 : 34), P = [['48', mix(W / 2 - e * ca, W / 2 - e, s), mix(y - e * sa, cy, s)], ['20', mix(W / 2 + e * ca, W / 2, s), mix(y + e * sa, cy, s)]];
        const nombres = (co) => { c.font = `400 ${fs}px "Krona One", sans-serif`; c.textBaseline = 'alphabetic'; c.fillStyle = co; for (const [t, x, yy] of P) { const l = c.measureText(t[0]).width - fs * .05, w = l + c.measureText(t[1]).width; c.fillText(t[0], x - w / 2, yy + fs * .36); c.fillText(t[1], x - w / 2 + l, yy + fs * .36); } };
        nombres('#1b0f0a'); F.face(c, g, D, motif, { ombre: D < 3, dpr, arete: .16 });
        M.style.clipPath = `path('${F.chemin(g, .4)}')`; $('.plq-z', M).style.transform = `scale(${mix(1, tel ? .98 : .74, zk)})`;
        // clairs sur la monture et dans les verres
        c.save(); c.beginPath(); F.morceaux(g, D).forEach((P) => { P.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); }); c.clip('nonzero'); nombres('#dfe8e8'); c.restore();
        const q = entre(p, .62, .72); if (q) { c.globalAlpha = q; c.strokeStyle = '#1b0f0a'; c.lineWidth = tel ? 1.4 : 2; c.beginPath(); const yl = y - 30 * k, tr = (x1, x2) => { const m = (x1 + x2) / 2, l = (x2 - x1) / 2 * q; c.moveTo(m - l, yl); c.lineTo(m + l, yl); c.moveTo(m - l, yl - 7); c.lineTo(m - l, yl + 7); c.moveTo(m + l, yl - 7); c.lineTo(m + l, yl + 7); }; tr(W / 2 - 58 * k, W / 2 - 10 * k - 3); tr(W / 2 - 10 * k + 3, W / 2 + 10 * k); c.stroke(); c.globalAlpha = 1; }
        const o1 = 1 - entre(p, .04, .14), o2 = entre(p, .5, .68); t1.style.opacity = o1; t1.style.visibility = o1 ? '' : 'hidden'; t2.style.opacity = o2; t2.style.visibility = o2 ? 'visible' : 'hidden'; t2.style.transform = `translateY(${(1 - doux(o2)) * 34}px)`;
      };
      n1.hidden = n2.hidden = true; mesure(); S.create({ trigger: plq, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { p = s.progress; sale = true; }, onRefresh: (s) => { p = s.progress; sale = true; } }); addEventListener('resize', () => { mesure(); }); document.fonts.load('400 40px "Krona One"').then(mesure); document.fonts.ready.then(mesure); document.addEventListener('vues', mesure);
      suivent.add(() => { sale = true; }); new IntersectionObserver((e) => { vu = e[0].isIntersecting; }).observe(plq); G.ticker.add(peint); peint(); S.refresh(); barre();
      if (!doigt) { const im = $('img', M), X = G.quickTo(im, 'x', { duration: .9, ease: 'power2.out' }), Y = G.quickTo(im, 'y', { duration: .9, ease: 'power2.out' }); im.style.inset = '-3%'; im.style.position = 'absolute'; im.style.width = im.style.height = '106%'; im.style.maxWidth = 'none'; f.addEventListener('pointermove', (e) => { X((.5 - e.clientX / W) * W * .05); Y((.5 - e.clientY / h) * h * .05); }); }
    });

    // ---------- composer sa monture ----------
    $$('[data-compose]').forEach((e) => {
      const v = $('.cp-v', e), cv = $('canvas', v), c = cv.getContext('2d'), M = $('.cp-m', v), plein = e.classList.contains('cp-p'), q = plein ? new URLSearchParams(location.hash.includes('=') ? location.hash.slice(1) : '') : new URLSearchParams(), num = (x, a, b, d) => { const n = +x; return n >= a && n <= b ? n : d; };
      let A = $(`[data-a="${q.get('a')}"]`, e) ? q.get('a') : garde.lis('plaque') || 'havane', V = num(q.get('v'), 42, 56, 48), P = num(q.get('p'), 15, 25, 20), Vd = V, Pd = P, W, h, img = null; const h0 = q.get('f') || (plein && FORMES[location.hash.slice(1)] ? location.hash.slice(1) : null); if (h0) forme(h0, 1);
      const taille = () => { W = v.clientWidth; h = v.clientHeight; cv.width = W * dpr; cv.height = h * dpr; peint(); };
      const peint = () => { if (!W || !img) return; const k = Math.min(W * (W < 760 ? .97 : .84) / 142, h * .82 / 58), g = { R, verre: Vd, pont: Pd, k, x: W / 2, y: h / 2 }; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, h); const m = c.createPattern(img, 'repeat'); m.setTransform(new DOMMatrix().translate(W / 2 - 110 * k, h / 2 - 69 * k).scale(220 * k / img.naturalWidth)); F.face(c, g, 0, m, { ombre: true, dpr, arete: .2 }); M.style.clipPath = `path('${F.chemin(g, .4)}')`; };
      const dit = () => { $('[data-nv]', e).textContent = V; $('[data-np]', e).textContent = P; if (!plein) { const a = $('[data-vers]'); if (a) a.href = `${RAC}sur-mesure/#f=${nom}&a=${A}`; return; } $('[data-ov]', e).textContent = V + '\u00a0mm'; $('[data-op]', e).textContent = P + '\u00a0mm'; const l = 2 * V + P, qui = l <= 113 ? 'étroit' : l <= 119 ? 'moyen' : 'large', na = $(`[data-a="${A}"] span`, e).textContent, X = e.parentNode; $('[data-dit]', X).textContent = `${NOMS[nom]}, ${na.toLowerCase()}, ${V} □ ${P}. Pour un visage ${qui}.`; $('[data-rdv-mesure]', X).href = `${RAC}rendez-vous/?motif=mesure&mot=${encodeURIComponent(`Une monture ${NOMS[nom].toLowerCase()}, plaque ${na.toLowerCase()}, verre ${V} mm, pont ${P} mm.`)}`; history.replaceState(null, '', `#f=${nom}&a=${A}&v=${V}&p=${P}`); };
      const pose = (k) => { if (!$(`[data-a="${k}"]`, e)) k = 'havane'; A = k; garde.pose('plaque', k); $$('[data-a]', e).forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === k)); plaque(k).then((i) => { if (A === k) { img = i; e.classList.add('vif'); taille(); } }); dit(); };
      e.addEventListener('click', (x) => { const b = x.target.closest('button'); if (!b) return; if (b.dataset.f) { forme(b.dataset.f); dit(); } else if (b.dataset.a) pose(b.dataset.a); });
      const O = { v: V, p: P }; e.addEventListener('input', (x) => { if (x.target.name === 'verre') V = +x.target.value; else if (x.target.name === 'pont') P = +x.target.value; dit(); if (bouge) G.to(O, { v: V, p: P, duration: .35, ease: 'power2.out', overwrite: true, onUpdate: () => { Vd = O.v; Pd = O.p; peint(); } }); else { Vd = V; Pd = P; peint(); } }); if (plein) { e.querySelector('[name=verre]').value = V; e.querySelector('[name=pont]').value = P; const px = () => { const T = JSON.parse($('#cms').textContent).tarifs[0]; if (T) $('[data-prix]').textContent = `${T.prix}\u00a0€`; }; vues(px); }
      suivent.add(peint); new ResizeObserver(taille).observe(v); let la = false; new IntersectionObserver((x, o) => { if (x[0].isIntersecting && !la) { la = true; o.disconnect(); pose(A); } }, { rootMargin: '1200px' }).observe(v); dit();
      if (plein) $('[data-imprime]').addEventListener('click', () => imprime({ R: FORMES[nom], verre: V, pont: P }, `${NOMS[nom]}, ${V} □ ${P}`));
    });
    const imprime = (g, t) => { $('.papier')?.remove(); const d = document.createElement('div'); d.className = 'papier'; d.innerHTML = `<p><strong></strong><br>Imprimez à 100 %, sans ajuster à la page. Le trait ci-dessous doit mesurer 50 mm.</p><svg viewBox="0 -3 50 6" style="--w:50"><path d="M.1 0h49.8M.1 -2.5v5M49.9 -2.5v5" stroke="#000" stroke-width=".3"/></svg>${F.svg(g, { fond: '#000' })}<p>Découpez le contour et les deux verres, puis posez la face sur votre nez devant un miroir.</p>`; $('strong', d).textContent = t; B.append(d); B.classList.add('gabarit-seul'); const fin = () => B.classList.remove('gabarit-seul'); addEventListener('afterprint', fin, { once: true }); window.print(); };

    // ---------- recopier ses nombres ----------
    const tb = $('[data-trouve]'); if (tb) {
      const lit = () => { try { return JSON.parse($('#cms').textContent).montures; } catch { return []; } }, dit = $('[data-dit]', tb), ici = $('[data-voici]', tb), prix = (n) => String(n).replace('.', ',') + '\u00a0€'; let photos = {};
      const cherche = () => {
        const v = +tb.elements.v.value, p = +tb.elements.p.value, b = +tb.elements.b.value, bon = v >= 36 && v <= 64 && p >= 12 && p <= 28; for (const [n, o] of [['v', v >= 36 && v <= 64], ['p', p >= 12 && p <= 28]]) o ? tb.elements[n].removeAttribute('aria-invalid') : tb.elements[n].setAttribute('aria-invalid', 'true');
        if (!bon) { dit.textContent = 'Le premier nombre se trouve entre 36 et 64, le deuxième entre 12 et 28.'; ici.replaceChildren(); return; }
        const l = 2 * v + p, qui = l <= 113 ? 'étroit' : l <= 119 ? 'moyen' : 'large', L = lit().map((m) => ({ m, e: Math.abs(2 * m.verre + m.pont - l) + Math.abs(m.pont - p) * .6 + (b >= 120 && b <= 160 ? Math.abs(m.branche - b) * .12 : 0) })).sort((x, y) => x.e - y.e), P = L.filter((x) => x.e <= 5).slice(0, 3);
        dit.textContent = P.length ? `${l} millimètres d’un bout à l’autre des verres\u00a0: votre visage est plutôt ${qui}. ${P.length > 1 ? 'Ces montures vous iront' : 'Cette monture vous ira'} sans presque rien régler.` : `${l} millimètres d’un bout à l’autre des verres. Rien d’aussi ${qui === 'large' ? 'large' : 'étroit'} au présentoir en ce moment, mais on peut la découper pour vous.`;
        ici.replaceChildren(...P.map(({ m }) => { const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('strong'), t = document.createElement('span'); a.href = `${RAC}lunettes/${photos[m.id]?.fiche ? m.id + '/' : 'monture/?m=' + m.id}`; const im = photos[m.id]?.img; if (im) { const i = new Image(); i.src = im; i.alt = ''; i.width = 480; i.height = 300; a.append(i); } s.textContent = m.nom; t.textContent = `${m.verre} □ ${m.pont}, ${prix(m.prix)}`; a.append(s, t); li.append(a); return li; }));
        if (!P.length) { const li = document.createElement('li'), a = document.createElement('a'); a.href = `${RAC}sur-mesure/#f=${nom}&v=${borne(v, 42, 56)}&p=${borne(p, 15, 25)}`; a.innerHTML = '<strong>À vos cotes</strong><span>Composer la monture</span>'; li.append(a); ici.append(li); }
        const r = $('[data-suit]'); if (r) { r.innerHTML = F.svg({ R: FORMES[nom], verre: v, pont: p }, { titre: 'Contour grandeur nature' }); $('[data-gn]').textContent = `${v} □ ${p}`; r.dataset.verre = v; r.dataset.pont = p; }
      };
      fetch(RAC + 'montures.json').then((r) => r.json()).catch(() => ({})).then((x) => { photos = Object.fromEntries(Object.entries(x).map(([k, n]) => [k, { img: `${RAC}img/${n}-s.webp`, fiche: true }])); vues(cherche); }); tb.addEventListener('input', cherche); tb.addEventListener('submit', (e) => e.preventDefault()); suivent.add(() => { if ($('[data-suit]')) cherche(); });
      const ic = $('[data-suit]'); if (ic) $('[data-imprime]').addEventListener('click', () => imprime({ R: FORMES[nom], verre: +ic.dataset.verre, pont: +ic.dataset.pont }, `${ic.dataset.verre} □ ${ic.dataset.pont}`));
    }

    // ---------- présentoir : trier par visage et par forme ----------
    const tri = $('[data-tri]'); if (tri) {
      const q = new URLSearchParams(location.search), E = { visage: q.get('visage') || '', forme: q.get('forme') || '' };
      const passe = () => { const L = $$('[data-rangs] .rg'); let n = 0; for (const l of L) { const ok = (!E.visage || l.dataset.visage === E.visage) && (!E.forme || l.dataset.forme === E.forme); l.hidden = !ok; n += ok; } $$('button', tri).forEach((b) => b.setAttribute('aria-pressed', !!((b.dataset.visage && b.dataset.visage === E.visage) || (b.dataset.forme && b.dataset.forme === E.forme)))); $('[data-compte]').textContent = E.visage || E.forme ? `${n} monture${n > 1 ? 's' : ''} sur ${L.length}` : ''; $('[data-rien]').hidden = !!n; const u = new URLSearchParams(location.search); for (const k in E) E[k] ? u.set(k, E[k]) : u.delete(k); const s = u.toString().replace(/=(?=&|$)/g, ''); history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); if (S) S.refresh(); };
      tri.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; for (const k of ['visage', 'forme']) if (b.dataset[k]) { E[k] = E[k] === b.dataset[k] ? '' : b.dataset[k]; if (k === 'forme' && E[k]) forme(E[k]); } passe(); }); $('[data-efface]').addEventListener('click', () => { E.visage = E.forme = ''; passe(); $('button', tri).focus(); }); vues(passe);
    }

    // ---------- régler l'écran ----------
    const ca = $('[name=carte]'); if (ca) { const va = () => { const m = ca.value / 85.6; regle(m); }; if (mm0 > 1) ca.value = mm0 * 85.6; ca.addEventListener('input', () => { va(); garde.pose('mm', (ca.value / 85.6).toFixed(4)); }); va(); }
    fen(); $$('[data-f]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === nom));
  });

  // formulaire simple
  $$('form[data-simple]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const r = $('[data-retour]', f), m = $$('[required]', f).find((i) => !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value))); $$('[required]', f).forEach((i) => i.removeAttribute('aria-invalid')); if (m) { m.setAttribute('aria-invalid', 'true'); r.textContent = m.type === 'email' ? 'Cette adresse e-mail semble incomplète.' : m.name === 'nom' ? 'Il nous manque votre nom.' : 'Écrivez-nous quelques mots.'; m.focus(); return; } f.hidden = true; const o = f.parentNode.querySelector('[data-ok]'); o.hidden = false; o.focus(); }));
  if (S) { addEventListener('load', () => S.refresh()); document.addEventListener('vues', () => S.refresh()); }
})();
