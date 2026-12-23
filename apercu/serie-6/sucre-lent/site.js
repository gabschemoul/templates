(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement, X = window.Table, rac = document.body.dataset.rac;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); }, petit = () => innerWidth <= 820;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S, window.SplitText); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .1, anchors: true }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  const Z = $$('[data-c]'), li = $$('.ap-l li'); let act = 0;

  // barre
  const tete = $('.tete'); let vuT = null, nomme = null;
  const barre = () => { const y = tete.offsetHeight * .6; let z = null; for (const s of Z) { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) z = s; } if (!z) return; const r = z.getBoundingClientRect(), haut = z.matches('.hero') ? r.bottom > innerHeight * .9 : z.matches('.vh,.rs,.le') ? r.top > -30 : z.matches('.gr') ? $('figure', z).getBoundingClientRect().bottom > tete.offsetHeight : z.matches('.ap') && bouge && r.top <= 1 && r.bottom >= innerHeight - 2, k = z.dataset.c + haut + z.matches('.gr'); if (k === vuT) return; vuT = k; tete.classList.toggle('haut', haut); const c = getComputedStyle(z), f = c.getPropertyValue('--f'), t = z.matches('.gr') ? '#ebe0d3' : c.getPropertyValue('--t'); tete.style.setProperty('--f', f); tete.style.setProperty('--t', t); const cb = $('.ca-b'); if (cb) { cb.style.setProperty('--f', f); cb.style.setProperty('--t', t); } };
  const nommer = () => { const h = $('.hero'), on = !!h && h.getBoundingClientRect().bottom > innerHeight * .62; if (on !== nomme) { nomme = on; tete.classList.toggle('nommee', on); } };
  const surDefile = () => { barre(); nommer(); }; addEventListener('scroll', surDefile, { passive: true }); addEventListener('resize', surDefile); surDefile();

  // menu du téléphone
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; if (on) { mn.hidden = false; mn.offsetWidth; tete.style.setProperty('--t', '#ebe0d3'); tete.style.setProperty('--f', '#290c0e'); tete.classList.add('haut'); } else { vuT = null; barre(); setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 900); } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; lenis && (on ? lenis.stop() : lenis.start()); [$('main'), $('.pied')].forEach((e) => { e.inert = on; }); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1161px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // horaires en direct
  if (X) { const e = X.etat(); $$('[data-etat]').forEach((x) => { x.textContent = e.mot + '.'; }); const j = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short' }).format(new Date()), k = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(j); $$(`.ho [data-j="${k}"]`).forEach((t) => t.classList.add('auj'));
    const p = X.prochain(2), pr = $('[data-proch]'); if (p && pr) { pr.textContent = p.n === X.auj ? 'Il reste des tables pour deux aujourd\'hui.' : `Prochaine table pour deux : ${X.quand(p.n)}.`; $('[data-crens]').innerHTML = p.L.slice(0, petit() ? 3 : 4).map((c) => `<a class="cr" href="${rac}reserver/?d=${X.iso(p.n)}&h=${c.h}&p=2">${X.heure(c.h)}</a>`).join(''); }
  }

  // titres : les lignes montent. photos : elles se découvrent d'un bord droit. assiettes : elles arrivent en tournant un peu, celles de la carte paraissent, sans plus
  if (bouge) {
    const nom = $('.nom'), ha = $('.hero-a img');
    if (nom) G.from($$('span', nom), { opacity: 0, y: 34, duration: 1.4, ease: 'power3.out', stagger: .16, delay: .1, clearProps: 'transform,opacity' });
    if (ha) G.timeline().from(ha, { rotate: -70, opacity: 0, duration: 1.9, ease: 'power3.out', delay: .35 }).fromTo(ha.parentElement, { rotate: 0 }, { rotate: 60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } }, 0);
    $$('.as').forEach((f) => { if (f.closest('.ap,.hero')) return; const pose = f.closest('.ct'), quand = f.hasAttribute('data-fixe') ? { delay: .3 } : { scrollTrigger: { trigger: f, start: 'top 88%', once: true } }; G.from($('img', f), pose ? { opacity: 0, duration: 1, ease: 'power1.out', ...quand } : { rotate: f.matches('.eq-a') ? 0 : -40, scale: .95, opacity: 0, duration: 1.6, ease: 'power3.out', ...quand }); });
    $$('[data-ph]').forEach((f) => { const i = $('img', f); G.fromTo(i, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.5, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 86%', once: true }, onComplete: () => G.set(i, { clearProps: 'clipPath' }) }); });
    document.fonts.ready.then(() => { $$('.gt[data-moule]').forEach((t) => { const fixe = t.hasAttribute('data-fixe'); SplitText.create(t, { type: 'lines', aria: 'auto', onSplit: (x) => G.from(x.lines, { opacity: 0, y: 34, duration: 1.2, ease: 'power3.out', stagger: .12, ...(fixe ? {} : { scrollTrigger: { trigger: t, start: 'top 84%', once: true } }) }) }); }); });
    const pn = $('.pied-n'); if (pn) G.from(pn, { opacity: 0, y: 34, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: pn, start: 'top 92%', once: true } });
  }

  // aperçu de la carte : les assiettes roulent d'un bord à l'autre
  const ap = $('.ap'); if (ap && bouge) {
    const K = li.length, F = li.map((l) => $('.as', l)); const suit = (p) => { const s = p * (K - 1); F.forEach((f, i) => { const d = s - i, e = Math.sign(d) * liss(.16, .84, Math.abs(d)) + (Math.abs(d) >= 1 ? 0 : 0), w = innerWidth, D = f.offsetWidth, x0 = petit() ? w / 2 + D : (f.offsetLeft + D * 1.12), x1 = petit() ? w / 2 + D : D * 1.12 + (w - f.offsetLeft - D), x = d < 0 ? -e * x1 : -e * x0; const r = x / (D / 2); f.style.transform = `translateX(${x.toFixed(1)}px)`; f.style.visibility = Math.abs(d) >= .86 ? 'hidden' : ''; $('img', f).style.transform = `rotate(${r}rad)`; }); const j = Math.round(s); if (j !== act) { act = j; } li.forEach((l, i) => l.classList.toggle('la', i === j && Math.abs(s - i) < .3)); };
    const st = S.create({ trigger: ap, start: 'top top', end: 'bottom bottom', onUpdate: (s) => suit(s.progress), onRefresh: (s) => suit(s.progress) }); suit(st.progress);
  }

  // les gros paragraphes
  if (bouge) { document.fonts.ready.then(() => { $$('[data-lignes]').forEach((t) => SplitText.create(t, { type: 'lines', aria: 'auto', onSplit: (s) => G.from(s.lines, { opacity: 0, y: 26, duration: 1.1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: t, start: 'top 84%', once: true } }) })); S.refresh(); }); const deb = $$('.hero-t>*,.vh .grand'); if (deb.length) G.from(deb, { y: 26, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .1, delay: .6 }); }

  // le sucre, grain par grain
  $$('[data-grains]').forEach((c) => { const g = +c.dataset.grains, n = g * 100, x = c.getContext('2d'); let P = null, W = 0, fait = false; const pose = () => { const w = c.clientWidth; if (!w) return; const q = Math.min(2, devicePixelRatio || 1); W = w; c.width = c.height = Math.round(w * q); x.setTransform(q, 0, 0, q, 0, 0); if (!P) { P = []; const phi = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const r = Math.sqrt((i + .5) / n) * .485, a = i * phi, b = Math.random() * 6.3; P.push([.5 + r * Math.cos(a) + Math.cos(b) * .006, .5 + r * Math.sin(a) + Math.sin(b) * .006, Math.random(), .55 + Math.random() * .45]); } } };
    const dessine = (u) => { x.clearRect(0, 0, W, W); x.fillStyle = '#ebe0d3'; const s = innerWidth <= 820 ? 1 : 1.55; for (const [a, b, d, o] of P) { const k = borne((u * 1.7 - d) / .7); if (k <= 0) continue; const e = 1 - Math.pow(1 - k, 3); x.globalAlpha = o * Math.min(1, k * 3); x.fillRect(a * W, b * W - (1 - e) * W * .9, s, s); } };
    pose(); if (!P) return; if (!bouge) { dessine(1); } else S.create({ trigger: c, start: 'top 82%', once: true, onEnter: () => { const o = { u: 0 }; G.to(o, { u: 1, duration: 2.2, ease: 'none', onUpdate: () => dessine(o.u), onComplete: () => { fait = true; } }); } }); addEventListener('resize', () => { if (c.clientWidth !== W) { pose(); if (fait || !bouge) dessine(1); } }); });

  // la carte
  const ca = $('[data-carte]'); if (ca) {
    const A = $$('.ca-n a', ca), sec = A.map((a) => $(a.getAttribute('href'))), L = $$('.ct li', ca); let pr = 0; const suit = () => { if (pr) return; pr = requestAnimationFrame(() => { pr = 0; let k = -1; sec.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .52) k = i; }); A.forEach((a, i) => { const on = i === k; if (on && !a.classList.contains('la') && petit()) a.parentElement.scrollTo({ left: a.offsetLeft - 60, behavior: 'smooth' }); a.classList.toggle('la', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }); }; addEventListener('scroll', suit, { passive: true }); suit();
    const F = new Set(), raz = $('[data-raz]'), filtre = () => { let k = 0; L.forEach((l) => { const non = l.dataset.a.split('|').some((a) => F.has(a)); l.classList.toggle('non', non); if (!non) k++; }); raz.hidden = !F.size; $('[data-fin]').textContent = F.size ? `${k} assiettes sur ${L.length} restent possibles.` : `${L.length} assiettes à la carte.`; };
    $('.ca-fl', ca).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); on ? F.add(b.dataset.al) : F.delete(b.dataset.al); filtre(); }); raz.addEventListener('click', () => { F.clear(); $$('.ca-fl button', ca).forEach((b) => b.setAttribute('aria-pressed', 'false')); filtre(); $('.ca-fl button', ca).focus(); });
    const d = $('.ca-f'); document.addEventListener('click', (e) => { if (d.open && !d.contains(e.target)) d.open = false; }); d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open) { d.open = false; $('summary', d).focus(); } });
  }

  // réservation
  const maj = (t) => t.replace(/^./, (c) => c.toUpperCase()), ra = $('[data-resa-accueil]'); if (ra && X) { const go = $('[data-re-go]'), mo = $('[data-re-mot]'); new X.Resa(ra, { sur: (r) => { go.classList.toggle('attend', !r.prete); mo.textContent = r.prete ? maj(r.phrase) + '.' : r.n ? `${maj(X.dire(r.n, 1))}, à quelle heure\u00a0?` : 'Choisissez un jour et une heure.'; go.href = `${rac}reserver/` + (r.prete ? r.url : r.n ? `?d=${X.iso(r.n)}&p=${r.p}` : `?p=${r.p}`); } }); }
  const rf = $('.rs-f'); if (rf && X) X.page(rf, (r, v) => { const ok = $('.rs-ok'); $('[data-ok]').textContent = `${maj(r.phrase)}, au nom de ${v.nom}. ${rf.elements.lieu.value === 'Au comptoir' ? 'Vous serez au comptoir, devant le glaçage.' : 'À très vite.'}`; rf.hidden = true; rf.style.display = 'none'; const h = $('.rs h1'); h.style.display = 'none'; ok.hidden = false; scrollTo(0, 0); lenis && lenis.scrollTo(0, { immediate: true }); ok.focus({ preventScroll: true }); S && S.refresh(); });
  $$('form[data-simple]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const mq = $$('[required]', f).filter((i) => !i.value.trim() || !i.checkValidity()); $$('[aria-invalid]', f).forEach((i) => i.removeAttribute('aria-invalid')); const r = $('[data-retour]', f); if (mq.length) { mq.forEach((i) => i.setAttribute('aria-invalid', 'true')); r.textContent = 'Il manque : ' + mq.map((i) => i.closest('label').firstChild.textContent.trim().toLowerCase()).join(', ') + '.'; mq[0].focus(); return; } const d = document.createElement('div'); d.className = 'fait'; d.tabIndex = -1; d.innerHTML = `<p class="grand">${f.dataset.simple}</p><p style="margin-top:18px">Ceci est un site de démonstration, rien n'a été envoyé.</p>`; f.replaceWith(d); d.focus({ preventScroll: true }); S && S.refresh(); }));
  $$('form').forEach((f) => f.addEventListener('input', (e) => { const i = e.target; if (i.hasAttribute('aria-invalid') && i.value.trim() && i.checkValidity()) i.removeAttribute('aria-invalid'); }));
  const da = $('input[type=date]'); if (da && X) da.min = X.iso(X.auj + 7);
})();
