// Rambaud Électricité : les départs du schéma d'accueil, la barre qui s'allume au défilement, les disjoncteurs qui s'enclenchent, le formulaire.
(() => {
  const NS = 'http://www.w3.org/2000/svg', g = document.querySelector('.unifilaire .departs');
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const D = [[150, 'Q1', '32 A', 'plaques'], [180, 'Q2', '20 A', 'four'], [210, 'Q3', '20 A', 'lave-linge'], [240, 'Q4', '40 A', 'borne'], [410, 'Q5', '16 A', 'éclairage'], [440, 'Q6', '20 A', 'prises séjour'], [470, 'Q7', '20 A', 'prises chambres'], [500, 'Q8', '20 A', 'chauffe-eau']];
  if (g) for (const [x, q, a, n] of D) {
    el('path', { d: `M${x} 280v40l10 20M${x} 346v40`, class: 'trait' }, g);
    const t = el('text', { x, y: 398, transform: `rotate(90 ${x} 398)` }, g); t.textContent = `${q}  ${a}  ${n}`;
  }
  // les disjoncteurs des départs : le levier est séparé pour pouvoir s'enclencher
  document.querySelectorAll('.dj').forEach((s) => { s.innerHTML = '<path d="M0 20h44M78 20h42"/><path class="x" d="M73 15l10 10M83 15l-10 10"/><path class="lev" d="M44 20l30-16"/>'; });
  // le schéma d'accueil se trace dans l'ordre du courant
  document.querySelectorAll('.unifilaire path').forEach((p, i) => { p.style.transitionDelay = (i * 0.07).toFixed(2) + 's'; });
  // la barre verticale se remplit au fur et à mesure qu'on descend dans le tableau
  const tab = document.querySelector('.tableau'), bus = document.querySelector('.bus');
  if (tab && bus) { let raf = 0; const maj = () => { raf = 0; const r = tab.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)); bus.style.setProperty('--p', k.toFixed(4)); }; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true }); addEventListener('resize', maj); maj(); }
  // chaque disjoncteur s'enclenche quand son départ arrive à l'écran
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('ferme'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -30% 0px' }); document.querySelectorAll('.depart').forEach((d) => io.observe(d)); } else document.querySelectorAll('.depart').forEach((d) => d.classList.add('ferme'));
  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Agnès vous rappelle dans la journée. (Démonstration : rien n'est envoyé.)`; f.reset(); });
})();
