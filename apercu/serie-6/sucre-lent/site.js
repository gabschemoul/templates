(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Table, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, petit = () => innerWidth <= 820;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1, anchors: true }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  // couleurs de nappage. f : le film épais, v : le film mince sur la porcelaine, e : les lettres
  const COUL = { griotte: { f: '#260b0d', v: '#c0453f', e: '#ebe0d3' }, cacao: { f: '#1b100b', v: '#a8653c', e: '#ebe0d3' }, sapin: { f: '#151d18', v: '#7f9a80', e: '#e6e0d2' }, fume: { f: '#191b1b', v: '#8d8f8c', e: '#ebe0d3' }, caramel: { f: '#2a160c', v: '#b8743f', e: '#ebe0d3' }, lait: { f: '#bcb1a5', v: '#efe6da', e: '#2a1914' } };
  const Z = $$('[data-c]'), li = $$('.ap-l li'); let teinte = null, act = 0;
  const zone = () => { const y = innerHeight * .52; let z = Z[0]; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y) z = s; } return z.matches('.ap') && bouge && li[act] ? li[act].dataset.k : z.dataset.c; };

  // le nappage
  let N = null; const cv = $('.nap'), its = [];
  const sans = () => { if (!N) return; N = null; H.classList.remove('gl'); delete H.dataset.teinte; its.forEach((i) => { i.el.classList.remove('mou', 'dans'); const m = i.img; if (m) m.style.transform = ''; }); vuT = null; barre(); };
  if (bouge && window.Nappage && cv) { teinte = zone(); try { N = new Nappage(cv, { couleurs: COUL, depart: teinte, dpr: doigt ? 1.4 : 1.6, cel: petit() ? 4 : 5, sol: '#a3968a', cuiller: 5.5, fige: !!window.__essai, perdu: sans, change: (k) => { H.dataset.teinte = k; } }); if (!N.ok) N = null; } catch (e) { N = null; } if (N) { H.classList.add('gl'); H.dataset.teinte = teinte; } else cv.remove(); }
  const dedans = (el) => N && (!doigt || el.hasAttribute('data-fixe'));

  // barre
  const tete = $('.tete'); let vuT = null, nomme = null;
  const barre = () => { const y = tete.offsetHeight * .6; let z = null; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const r = z.getBoundingClientRect(), haut = z.matches('.hero') ? r.bottom > innerHeight * .9 : z.matches('.vh,.rs,.le') ? r.top > -30 : z.matches('.gr') ? $('figure', z).getBoundingClientRect().bottom > tete.offsetHeight : z.matches('.na,.ap') && bouge && r.top <= 1 && r.bottom >= innerHeight - 2, k = z.dataset.c + haut + H.classList.contains('gl') + z.matches('.na,.gr'); if (k === vuT) return; vuT = k; tete.classList.toggle('haut', haut); if (H.classList.contains('gl')) { tete.style.removeProperty('--f'); z.matches('.na,.gr') ? (tete.style.setProperty('--t', '#ebe0d3'), tete.style.setProperty('--f', '#1d110c')) : tete.style.removeProperty('--t'); } else { const c = getComputedStyle(z); tete.style.setProperty('--f', c.getPropertyValue('--f')); tete.style.setProperty('--t', c.getPropertyValue('--t')); } const cb = $('.ca-b'); if (cb && !H.classList.contains('gl')) { cb.style.setProperty('--f', tete.style.getPropertyValue('--f')); cb.style.setProperty('--t', tete.style.getPropertyValue('--t')); } };
  const nommer = () => { const h = $('.hero'), on = !!h && h.getBoundingClientRect().bottom > innerHeight * .62; if (on !== nomme) { nomme = on; tete.classList.toggle('nommee', on); } };
  const surDefile = () => { barre(); nommer(); }; addEventListener('scroll', surDefile, { passive: true }); addEventListener('resize', surDefile); surDefile();

  // menu du téléphone
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; tete.style.setProperty('--t', '#ebe0d3'); tete.style.setProperty('--f', '#290c0e'); tete.classList.add('haut'); } else { vuT = null; barre(); setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 900); } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1161px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // vidéos : chargées quand elles approchent
  const charge = (v) => { if (v.src || calme) return; const b = petit() && v.dataset.vm ? v.dataset.vm : v.dataset.v; v.src = b + (v.canPlayType('video/mp4; codecs="avc1.4d401f"') ? '.mp4' : '.webm'); if (v.dataset.vm && petit()) v.poster = b + '.jpg'; v.load(); };
  const vo = new IntersectionObserver((L) => L.forEach((e) => { const v = e.target; if (e.isIntersecting) { charge(v); if (!calme) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '25%' }); $$('video[data-v]').forEach((v) => vo.observe(v));

  // horaires en direct
  if (X) { const e = X.etat(); $$('[data-etat]').forEach((x) => { x.textContent = e.mot + '.'; }); const j = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short' }).format(new Date()), k = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(j); $$(`.ho [data-j="${k}"]`).forEach((t) => t.classList.add('auj'));
    const p = X.prochain(2), pr = $('[data-proch]'); if (p && pr) { pr.textContent = p.n === X.auj ? 'Il reste des tables pour deux aujourd\'hui.' : `Prochaine table pour deux : ${X.quand(p.n)}.`; $('[data-crens]').innerHTML = p.L.slice(0, petit() ? 3 : 4).map((c) => `<a class="cr" href="${rac}reserver/?d=${X.iso(p.n)}&h=${c.h}&p=2">${X.heure(c.h)}</a>`).join(''); }
  }

  // lettres et assiettes prises dans le film
  if (N) {
    const n = N; let police = false; document.fonts.load('400 100px Gloock', 'Sucre lent').then(() => { police = true; }, () => { police = true; });
    $$('[data-moule]').forEach((el) => { if (!dedans(el)) return; const it = n.ajoute({ el, type: 'texte', fixe: el.hasAttribute('data-fixe'), charge: (i) => { if (police && n.texte(i)) el.classList.add('mou'); } }); its.push(it); });
    $$('[data-assiette]').forEach((el) => { if (!dedans(el)) return; const img = $('img', el); const it = n.ajoute({ el, img, type: 'disque', fixe: el.hasAttribute('data-fixe'), vise: 0, charge: (i) => { if (i.lue && img.naturalWidth) { n.image(i); el.classList.add('dans'); } } }); it.lis = () => { if (it.lit) return; it.lit = true; img.loading = 'eager'; const f = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => { it.lue = true; n.reveille(600); }); img.complete && img.naturalWidth ? f() : img.addEventListener('load', f, { once: true }); }; its.push(it); });
    const pres = new IntersectionObserver((L) => L.forEach((e) => { const it = its.find((i) => i.el === e.target); if (!it) return; if (e.isIntersecting) it.lis && it.lis(); else if (it.prete && it.img) n.lache(it); }), { rootMargin: '120% 60%' }); its.forEach((i) => pres.observe(i.el));
    let refait; addEventListener('resize', () => { clearTimeout(refait); refait = setTimeout(() => { if (!N) return; its.forEach((i) => { if (i.type === 'texte') i.prete = false; }); n.taille(); n.reveille(800); }, 160); });
    if (!doigt) document.addEventListener('pointermove', (e) => N && N.curseur(e.clientX, e.clientY), { passive: true });
  }

  // les photos et les titres hors du film : le glaçage s'en va, l'image reste
  const io = bouge ? new IntersectionObserver((L) => L.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -16% 0px' }) : null;
  if (bouge) { $$('[data-moule]').forEach((t) => { if (!dedans(t)) t.classList.add('coule'); }); $$('[data-ph],.coule').forEach((f) => io.observe(f)); if (!N) $$('.as').forEach((f) => { if (f.closest('.ap')) return; G.from($('img', f), { rotate: -50, scale: .9, opacity: 0, duration: 1.5, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 88%', once: true } }); }); }

  // aperçu de la carte : les assiettes roulent d'un bord à l'autre
  const ap = $('.ap'), RO = []; if (ap && bouge) {
    const K = li.length, F = li.map((l) => $('.as', l)); const suit = (p) => { const s = p * (K - 1); F.forEach((f, i) => { const d = s - i, e = Math.sign(d) * liss(.16, .84, Math.abs(d)) + (Math.abs(d) >= 1 ? 0 : 0), w = innerWidth, D = f.offsetWidth, x0 = petit() ? w / 2 + D : (f.offsetLeft + D * 1.12), x1 = petit() ? w / 2 + D : D * 1.12 + (w - f.offsetLeft - D), x = d < 0 ? -e * x1 : -e * x0; RO[i] = { x, r: x / (D / 2) }; f.style.transform = `translateX(${x.toFixed(1)}px)`; f.style.visibility = Math.abs(d) >= .86 ? 'hidden' : ''; if (!dedans(f)) $('img', f).style.transform = `rotate(${RO[i].r}rad)`; }); const j = Math.round(s); if (j !== act) { act = j; } li.forEach((l, i) => l.classList.toggle('la', i === j && Math.abs(s - i) < .3)); };
    const st = S.create({ trigger: ap, start: 'top top', end: 'bottom bottom', onUpdate: (s) => suit(s.progress), onRefresh: (s) => suit(s.progress) }); suit(st.progress);
  }

  // 32 degrés : le rond s'ouvre
  const na = $('.na'); if (na && bouge) { const v = $('.na-v'); S.create({ trigger: na, start: 'top 60%', end: 'bottom bottom', onUpdate: (s) => { const p = s.progress, a = petit() ? innerWidth * .34 : innerHeight * .21, b = Math.hypot(innerWidth, innerHeight) * .62; v.style.setProperty('--r', `${(a + (b - a) * liss(.3, .82, p)).toFixed(1)}px`); v.style.setProperty('--k', liss(.45, .8, p).toFixed(3)); } }); }

  // la boucle : couleur de la partie, dévoilé, rotation, puis un pas de coulée
  if (N) {
    const colle = $$('.na-f,.ap-f'); let t0 = performance.now(), sy = scrollY, mal = 0, debut = 0, der = null; const zf = its.filter((i) => i.fixe);
    const tick = () => {
      if (!N) return G.ticker.remove(tick); const t = performance.now(), dt = Math.min(50, t - t0); t0 = t; if (document.hidden) { sy = scrollY; return; } const y = scrollY; let dy = y - sy; sy = y; if (Math.abs(dy) > innerHeight) dy = 0; for (const c of colle) { const r = c.getBoundingClientRect(), P = c.parentElement.getBoundingClientRect(); if (Math.abs(r.top) < 1 && P.top < -Math.abs(dy) && P.bottom > innerHeight + Math.abs(dy)) dy = 0; }
      const k = zone(); if (k !== teinte) { teinte = k; N.verse(k); }
      for (const it of its) {
        if (!it.prete) { if (it.type === 'texte' && it.vu !== false && !it.u) it.u = 0; continue; }
        if (!it.t0 && it.vu) { const r = it.el.getBoundingClientRect(); if (it.fixe || r.top < innerHeight * .92) { it.t0 = t + (it.fixe ? (it.img ? 650 : 200) : 0); it.fixe && !debut && (debut = 1, N.onde(750)); } }
        if (it.t0 && it.u < 1) it.u = borne((t - it.t0) / (it.type === 'texte' ? 2300 : 1700));
        if (it.img) { if (it.el.closest('.ap')) { const i = li.indexOf(it.el.closest('li')); it.r = RO[i] ? -RO[i].r * -1 : 0; if (it.t0) it.u = 1; } else if (it.fixe) it.r += dt * .00009; else if (it.vu) { const r = it.el.getBoundingClientRect(), c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; it.vise = c * (it.el.matches('.eq-a') ? .12 : .8) + (it.sur || 0); it.r += (it.vise - it.r) * Math.min(1, dt * .006); } }
      }
      // au doigt : dès que la page défile, le vrai texte reprend sa place
      if (doigt && zf.length) { const haut = y < 3; if (!haut) der = t; const html = !haut || (der && t - der < 500); zf.forEach((i) => { if (!i.prete) return; i.el.classList.toggle(i.img ? 'dans' : 'mou', !html); if (i.img) i.img.style.transform = html ? `rotate(${i.r}rad)` : ''; i.o = html ? Math.max(0, i.o - dt / 260) : 1; if (html && i.t0) i.u = 1; }); }
      N.avance(dt, dy); if (N && !window.__essai) { mal = dt > 42 ? mal + 1 : Math.max(0, mal - 2); if (mal > 110 && N.k < .6) { const cx = N.gl.getExtension('WEBGL_lose_context'); sans(); cx && cx.loseContext(); } }
    };
    G.ticker.add(tick);
    if (!doigt) $$('.ct .as').forEach((f) => { const it = its.find((i) => i.el === f); if (!it) return; f.closest('li').addEventListener('pointerenter', () => { it.sur = (it.sur || 0) + .7; N && N.reveille(2500); }); });
  }

  // les gros paragraphes
  if (bouge) { document.fonts.ready.then(() => { $$('[data-lignes]').forEach((t) => SplitText.create(t, { type: 'lines', aria: 'auto', onSplit: (s) => G.from(s.lines, { opacity: 0, y: 26, duration: 1.1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: t, start: 'top 84%', once: true } }) })); S.refresh(); }); const deb = $$('.hero-t>*,.vh .grand'); if (deb.length) G.from(deb, { y: 26, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .1, delay: 1.1 }); }

  // le sucre, grain par grain
  $$('[data-grains]').forEach((c) => { const g = +c.dataset.grains, n = g * 100, x = c.getContext('2d'); let P = null, W = 0, fait = false; const pose = () => { const w = c.clientWidth; if (!w) return; const q = Math.min(2, devicePixelRatio || 1); W = w; c.width = c.height = Math.round(w * q); x.setTransform(q, 0, 0, q, 0, 0); if (!P) { P = []; const phi = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n) * .485, a = i * phi, b = Math.random() * 6.3; P.push([.5 + r * Math.cos(a) + Math.cos(b) * .006, .5 + r * Math.sin(a) + Math.sin(b) * .006, Math.random(), .55 + Math.random() * .45]); } } };
    const dessine = (u) => { x.clearRect(0, 0, W, W); x.fillStyle = '#ebe0d3'; const s = innerWidth <= 820 ? 1 : 1.55; for (const [a, b, d, o] of P) { const k = borne((u * 1.7 - d) / .7); if (k <= 0) continue; const e = 1 - Math.pow(1 - k, 3); x.globalAlpha = o * Math.min(1, k * 3); x.fillRect(a * W, b * W - (1 - e) * W * .9, s, s); } };
    pose(); if (!P) return; if (!bouge) { dessine(1); } else S.create({ trigger: c, start: 'top 82%', once: true, onEnter: () => { const o = { u: 0 }; G.to(o, { u: 1, duration: 2.2, ease: 'none', onUpdate: () => dessine(o.u), onComplete: () => { fait = true; } }); } }); addEventListener('resize', () => { if (c.clientWidth !== W) { pose(); if (fait || !bouge) dessine(1); } }); });

  // la carte
  const ca = $('[data-carte]'); if (ca) {
    const A = $$('.ca-n a', ca), sec = A.map((a) => $(a.getAttribute('href'))), L = $$('.ct li', ca); let pr = 0; const suit = () => { if (pr) return; pr = requestAnimationFrame(() => { pr = 0; let k = -1; sec.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .52) k = i; }); A.forEach((a, i) => { const on = i === k; if (on && !a.classList.contains('la') && petit()) a.parentElement.scrollTo({ left: a.offsetLeft - 60, behavior: 'smooth' }); a.classList.toggle('la', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }); }; addEventListener('scroll', suit, { passive: true }); suit();
    const F = new Set(), raz = $('[data-raz]'), filtre = () => { let k = 0; L.forEach((l) => { const non = l.dataset.a.split('|').some((a) => F.has(a)); l.classList.toggle('non', non); const it = its.find((i) => l.contains(i.el)); if (it && G) G.to(it, { o: non ? .22 : 1, duration: .5 }); if (!non) k++; }); N && N.reveille(1500); raz.hidden = !F.size; $('[data-fin]').textContent = F.size ? `${k} assiettes sur ${L.length} restent possibles.` : `${L.length} assiettes à la carte.`; };
    $('.ca-fl', ca).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? F.add(b.dataset.al) : F.delete(b.dataset.al); filtre(); }); raz.addEventListener('click', () => { F.clear(); $$('.ca-fl button', ca).forEach((b) => b.setAttribute('aria-pressed', 'false')); filtre(); $('.ca-fl button', ca).focus(); });
    const d = $('.ca-f'); document.addEventListener('click', (e) => { if (d.open && !d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } });
  }

  // réservation
  const maj = (t) => t.replace(/^./, (c) => c.toUpperCase()), ra = $('[data-resa-accueil]'); if (ra && X) { const go = $('[data-re-go]'), mo = $('[data-re-mot]'); new X.Resa(ra, { sur: (r) => { go.classList.toggle('attend', !r.prete); mo.textContent = r.prete ? maj(r.phrase) + '.' : r.n ? `${maj(X.dire(r.n, 1))}, à quelle heure\u00a0?` : 'Choisissez un jour et une heure.'; go.href = `${rac}reserver/` + (r.prete ? r.url : r.n ? `?d=${X.iso(r.n)}&p=${r.p}` : `?p=${r.p}`); } }); }
  const rf = $('.rs-f'); if (rf && X) X.page(rf, (r, v) => { const ok = $('.rs-ok'); $('[data-ok]').textContent = `${maj(r.phrase)}, au nom de ${v.nom}. ${rf.elements.lieu.value === 'Au comptoir' ? 'Vous serez au comptoir, devant le glaçage.' : 'À très vite.'}`; rf.hidden = true; rf.style.display = 'none'; const h = $('.rs h1'); h.style.display = 'none'; ok.hidden = false; scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true }); ok.focus({ preventScroll: true }); N && N.reveille(2500); S && S.refresh(); });
  $$('form[data-simple]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const mq = $$('[required]', f).filter((i) => !i.value.trim() || !i.checkValidity()); $$('[aria-invalid]', f).forEach((i) => i.removeAttribute('aria-invalid')); const r = $('[data-retour]', f); if (mq.length) { mq.forEach((i) => i.setAttribute('aria-invalid', 'true')); r.textContent = 'Il manque : ' + mq.map((i) => i.closest('label').firstChild.textContent.trim().toLowerCase()).join(', ') + '.'; mq[0].focus(); return; } const d = document.createElement('div'); d.className = 'fait'; d.tabIndex = -1; d.innerHTML = `<p class="grand">${f.dataset.simple}</p><p style="margin-top:18px">Ceci est un site de démonstration, rien n'a été envoyé.</p>`; f.replaceWith(d); d.focus({ preventScroll: true }); S && S.refresh(); }));
  $$('form').forEach((f) => f.addEventListener('input', (e) => { const i = e.target; if (i.hasAttribute('aria-invalid') && i.value.trim() && i.checkValidity()) i.removeAttribute('aria-invalid'); }));
  const da = $('input[type=date]'); if (da && X) da.min = X.iso(X.auj + 7);
})();
