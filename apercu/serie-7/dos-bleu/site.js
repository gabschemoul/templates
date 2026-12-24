(function () {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)], H = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, G = window.gsap, S = window.ScrollTrigger, bouge = !calme && G && S && window.Lais, petit = () => innerWidth <= 820;
  if (bouge) { H.classList.add('anim'); G.registerPlugin(S); }
  let lenis = null; if (bouge && !doigt && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', S.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }

  // en-tête : transparent sur l'affiche, plein ensuite, il s'efface quand on descend
  const tete = $('.tete'), hero = $('.hero'); let y0 = scrollY; const barre = () => { const y = scrollY, h = hero ? hero.offsetHeight - 90 : 10; tete.classList.toggle('sur', y < h && !!hero); tete.classList.toggle('posee', y > 10); if (Math.abs(y - y0) > 6) { tete.classList.toggle('loin', y > y0 && y > h + 200 && !$('.menu.la')); y0 = y; } };
  addEventListener('scroll', barre, { passive: true }); addEventListener('resize', barre); barre();

  // menu du téléphone
  const mn = $('#menu'), ob = $('.ouvre'), menu = (on) => { ob.setAttribute('aria-expanded', on); ob.textContent = on ? 'Fermer' : 'Menu'; tete.classList.toggle('men', on); if (on) { mn.hidden = false; mn.offsetWidth; } mn.classList.toggle('la', on); H.style.overflow = on ? 'hidden' : ''; if (lenis) on ? lenis.stop() : lenis.start(); if (!on) setTimeout(() => { if (!mn.classList.contains('la')) mn.hidden = true; }, 520); };
  ob.addEventListener('click', () => menu(!mn.classList.contains('la'))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && mn.classList.contains('la')) { menu(false); ob.focus(); } }); matchMedia('(min-width:1021px)').addEventListener('change', (e) => { if (e.matches && mn.classList.contains('la')) menu(false); });

  // copie muette d'une affiche
  const copie = (n) => { const c = n.cloneNode(true); c.removeAttribute('data-po'); c.classList.remove('mere'); $$('[id]', c).forEach((e) => e.removeAttribute('id')); $$('h1', c).forEach((e) => { const p = document.createElement('p'); p.className = e.className; p.innerHTML = e.innerHTML; e.replaceWith(p); }); $$('a', c).forEach((a) => { a.tabIndex = -1; }); $$('img', c).forEach((i) => { i.alt = ''; i.loading = 'eager'; }); return c; };

  // le panneau d'ouverture : trois affiches l'une sur l'autre, on les décolle en défilant
  const f = $('.hero-f'); if (f && bouge) {
    const P = $$('[data-po]', f), n = () => (petit() ? 3 : innerWidth > innerHeight * 1.2 ? 6 : 4), O = { 3: [1, 0, 2], 4: [2, 0, 3, 1], 6: [3, 1, 4, 0, 5, 2] }; let A = null, N = 0, t0 = 1;
    const monte = () => { if (A) A.forEach((a) => a.retire()); N = n(); const h = P.slice(0, 2); A = h.map((p, k) => { const hote = document.createElement('div'); hote.className = 'pile'; hote.style.zIndex = 5 - k; f.append(hote); const l = new Lais(hote, () => copie(p), N); l.hote = hote; const r = l.retire.bind(l); l.retire = () => { r(); hote.remove(); }; return l; }); };
    const etat = { colle: 1, p: 0 }; const place = () => { if (!A) return; const v = etat.p, a = Math.max(etat.colle, Math.min(1, v / .44)), b = Math.min(1, Math.max(0, (v - .5) / .44)); A[0].va(a, O[N]); A[1].va(b, O[N]); A[0].hote.style.visibility = a >= .999 ? 'hidden' : ''; A[1].hote.style.visibility = a <= .001 || b >= .999 ? 'hidden' : ''; f.dataset.vue = a < .5 ? 1 : b < .5 ? 2 : 3; P.forEach((p, k) => { const on = +f.dataset.vue === k + 1; p.style.zIndex = on && k < 2 ? 9 : 1; p.classList.toggle('devant', on); }); };
    P.forEach((p) => p.classList.add('mere')); monte(); etat.colle = 1; place(); H.classList.add('pret');
    const pretes = Promise.race([Promise.all([document.fonts.ready, ...$$('img', P[0]).map((i) => (i.decode ? i.decode().catch(() => {}) : 0))]), new Promise((r) => setTimeout(r, 2500))]);
    pretes.then(() => { A.forEach((a) => a.mesure()); G.to(etat, { colle: 0, duration: scrollY > 200 ? 0 : 2.1, ease: 'power2.inOut', onUpdate: place, onComplete: () => { place(); H.classList.add('entre'); } }); });
    S.create({ trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: doigt ? true : .5, onUpdate: (s) => { etat.p = s.progress; place(); } });
    let w = innerWidth, h = innerHeight, tm; addEventListener('resize', () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120) return; clearTimeout(tm); tm = setTimeout(() => { w = innerWidth; h = innerHeight; if (n() !== N) monte(); else A.forEach((a) => a.mesure()); etat.colle = 0; A.forEach((a) => a.L.forEach((e) => { e.p = -1; })); place(); S.refresh(); }, 180); });
  } else H.classList.add('pret', 'entre');

  // affiches du mur : collées une fois, lé par lé, quand elles arrivent
  if (bouge) $$('[data-colle]').forEach((e) => {
    const im = $('img', e); if (!im) return; e.classList.add('nue'); const n = Math.min(+e.dataset.colle, petit() ? 3 : 9); let fait = false;
    const colle = () => { if (fait) return; fait = true; (im.decode ? Promise.race([im.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve()).then(() => { const l = new Lais(e, () => { const d = document.createElement('div'), i = im.cloneNode(); i.alt = ''; i.loading = 'eager'; d.append(i); return d; }, n); l.va(1); const o = { v: 1 }; G.to(o, { v: 0, duration: 1.15 + n * .13, ease: 'power2.inOut', onUpdate: () => l.va(o.v, null, .1), onComplete: () => { e.classList.remove('nue'); requestAnimationFrame(() => requestAnimationFrame(() => l.retire())); } }); }); };
    if (e.hasAttribute('data-vite')) colle(); else S.create({ trigger: e, start: 'top 82%', once: true, onEnter: colle });
  });

  // le grand nom du pied se décolle un peu
  const pn = $('.pied-n'); if (pn && bouge) { const l = new Lais(pn, () => { const d = document.createElement('div'); d.className = 'pn-c'; d.innerHTML = '<span>Dos bleu</span>'; return d; }, petit() ? 4 : 8); pn.classList.add('dec'); const C = l.L.map((_, i) => .12 + .4 * Math.abs(Math.sin(i * 2.1 + .6))); G.timeline({ scrollTrigger: { trigger: pn, start: 'top 96%', end: 'bottom bottom', scrub: true } }).to({ v: 1 }, { v: 0, ease: 'none', onUpdate: function () { const v = this.targets()[0].v; l.L.forEach((e, i) => l.plie(e, Math.min(1, C[i] * .55 + v * (1 - C[i] * .55)))); } }); l.L.forEach((e) => l.plie(e, 1)); addEventListener('resize', () => l.mesure()); }

  // questions
  $$('.fq details').forEach((d) => { const s = $('summary', d), p = $('p', d); s.addEventListener('click', (e) => { if (!bouge) return; e.preventDefault(); if (d.open && !d.dataset.f) { d.dataset.f = 1; G.to(p, { height: 0, paddingBottom: 0, duration: .35, ease: 'power2.inOut', onComplete: () => { d.open = false; delete d.dataset.f; G.set(p, { clearProps: 'all' }); S.refresh(); } }); } else { delete d.dataset.f; d.open = true; G.killTweensOf(p); G.set(p, { clearProps: 'all' }); G.from(p, { height: 0, paddingBottom: 0, duration: .4, ease: 'power2.out', onComplete: () => { G.set(p, { clearProps: 'all' }); S.refresh(); } }); } }); });

  // formulaire
  $$('form[data-simple]').forEach((fo) => { const r = $('[data-retour]', fo); fo.addEventListener('submit', (e) => { e.preventDefault(); let k = null; $$('[required]', fo).forEach((c) => { const bon = c.type === 'email' ? /^\S+@\S+\.\S+$/.test(c.value) : c.value.trim(); c.setAttribute('aria-invalid', !bon); if (!bon && !k) k = c; }); if (k) { r.textContent = k.type === 'email' ? 'Il manque une adresse e-mail valable.' : k.name === 'mot' ? 'Dites-nous au moins une phrase sur votre projet.' : 'Il manque votre nom.'; k.focus(); return; } r.textContent = ''; const q = $$('[name=quoi]:checked', fo).map((x) => x.value.toLowerCase()).join(', '), o = fo.nextElementSibling; $('[data-ok]', o).textContent = `Merci ${fo.elements.nom.value.trim()}. ${q ? `On a noté : ${q}. ` : ''}On vous rappelle demain.`; fo.hidden = true; o.hidden = false; o.focus(); }); fo.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); r.textContent = ''; } }); });
  if (bouge) { addEventListener('load', () => S.refresh()); document.fonts.ready.then(() => S.refresh()); }
})();
