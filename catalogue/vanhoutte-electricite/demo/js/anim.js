// Animations discrètes : titres qui se révèlent mot à mot, images qui s'ouvrent, dessins qui se tracent, chiffres qui comptent.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  // découpe des titres en mots, sans casser les espaces insécables
  $$('[data-mots]').forEach((el) => {
    const walk = (n) => { [...n.childNodes].forEach((c) => { if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/( )/).forEach((w) => { if (w === ' ') frag.append(' '); else if (w) { const o = document.createElement('span'); o.className = 'mot'; const i = document.createElement('span'); i.textContent = w; o.appendChild(i); frag.appendChild(o); } }); c.replaceWith(frag); } else if (c.nodeType === 1) walk(c); }); };
    walk(el); $$('.mot > span', el).forEach((s, k) => { s.style.transitionDelay = (k * 0.045).toFixed(3) + 's'; });
  });
  $$('svg[data-trace] path, svg[data-trace] line, svg[data-trace] polyline').forEach((p) => p.setAttribute('pathLength', '1'));
  const compter = (el) => { const fin = parseFloat(el.dataset.compte), dec = (el.dataset.compte.split(',')[1] || '').length, t0 = performance.now(), d = 1200; const go = (n) => { const k = Math.min(1, (n - t0) / d), v = fin * (1 - (1 - k) ** 3); el.textContent = v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  if (reduce || !('IntersectionObserver' in window)) { document.documentElement.classList.add('vu-tout'); return; }
  document.documentElement.classList.add('anim');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('vu'); if (e.target.dataset.compte) compter(e.target); io.unobserve(e.target); }), { rootMargin: '0px 0px -12% 0px' });
  $$('[data-mots], [data-image], svg[data-trace], [data-compte], [data-monte], mark').forEach((el) => io.observe(el));
  // légère dérive des images marquées data-derive
  const der = $$('[data-derive]'); if (der.length) { let raf = 0; const maj = () => { raf = 0; const h = innerHeight; der.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) return; const k = ((r.top + r.height / 2) - h / 2) / h; el.style.setProperty('--d', (k * -40).toFixed(1) + 'px'); }); }; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true }); maj(); }
})();
