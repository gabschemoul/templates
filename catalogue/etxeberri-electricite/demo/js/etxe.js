// Etxeberri Électricité : la maison qui s'allume, le crépuscule au défilement, les bandes de linge basque, le formulaire.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene = document.getElementById('scene');
  // les fenêtres s'allument une à une, dans un ordre qui ne suit pas la façade
  const fen = [...scene.querySelectorAll('.fen')];
  const ordre = [5, 3, 0, 6, 1, 4, 2, 7];
  ordre.forEach((i, k) => { if (fen[i]) setTimeout(() => fen[i].classList.add('on'), reduce ? 0 : 700 + k * 420); });
  // du jour au crépuscule selon le défilement
  const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const C = { ch: ['#A9CCD9', '#4F3552'], cb: ['#E8EFEA', '#EC9460'], ml: ['#A3B7AC', '#6E4C63'], mp: ['#7F9C85', '#3E3040'], sol: ['#6E8D59', '#2C2828'], mur: ['#FFFFFF', '#E3D6CF'], as: ['#FFF6DA', '#FBE3A6'] };
  const fig = document.querySelector('.scene'); let raf = 0;
  const maj = () => { raf = 0; const r = fig.getBoundingClientRect(); const t = Math.min(1, Math.max(0, -r.top / (r.height * .9))); for (const k in C) scene.style.setProperty('--' + k, mix(C[k][0], C[k][1], t)); scene.style.setProperty('--ay', (t * 120).toFixed(1) + 'px'); scene.style.setProperty('--et', Math.max(0, (t - .45) * 1.8).toFixed(2)); };
  if (!reduce) { addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true }); }
  maj();
  // les bandes de linge se déplient à l'écran
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }) : null;
  document.querySelectorAll('.linge, .linteau').forEach((l) => io ? io.observe(l) : l.classList.add('vu'));
  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; } m.textContent = `Milesker ${f.nom.value.trim().split(' ')[0]}. Amaia vous rappelle dans la journée. (Démonstration : rien n'est envoyé.)`; f.reset(); });
})();

// Menu des petits écrans : le bouton ouvre le sommaire, Échap, un lien ou un clic ailleurs le referment.
(() => {
  const b = document.querySelector('.menu-btn'); if (!b) return;
  const nav = document.getElementById(b.getAttribute('aria-controls')), tete = b.closest('.tete');
  const ouvert = () => b.getAttribute('aria-expanded') === 'true';
  const regle = (o) => { b.setAttribute('aria-expanded', String(o)); tete.classList.toggle('ouvert', o); };
  b.addEventListener('click', () => regle(!ouvert()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) regle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) { regle(false); b.focus(); } });
  document.addEventListener('click', (e) => { if (ouvert() && !tete.contains(e.target)) regle(false); });
  matchMedia('(min-width: 1001px)').addEventListener('change', (m) => { if (m.matches) regle(false); });
})();
