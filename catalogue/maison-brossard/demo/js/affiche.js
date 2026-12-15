// Maison Brossard : l'affiche d'ouverture imprimée couleur par couleur, les rayons, les enseignes peintes lettre par lettre, les fenêtres des pentes, le formulaire.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const poster = document.getElementById('poster');
  // vingt-quatre rayons autour du soleil
  const ray = document.getElementById('rayons'), cx = 880, cy = 220, R = 1100;
  for (let i = 0; i < 24; i += 2) { const a1 = (i / 24) * Math.PI * 2, a2 = ((i + 1) / 24) * Math.PI * 2; el('path', { d: `M${cx} ${cy}L${(cx + R * Math.cos(a1)).toFixed(1)} ${(cy + R * Math.sin(a1)).toFixed(1)}L${(cx + R * Math.cos(a2)).toFixed(1)} ${(cy + R * Math.sin(a2)).toFixed(1)}z`, class: 'rayon' }, ray); }
  // les immeubles des pentes de la Croix-Rousse, avec leurs boutiques au rez-de-chaussée
  const imm = document.getElementById('immeubles'), base = 712, fen = [], lettres = [];
  const enseignes = ['PAIN', 'FROMAGES', 'VINS', 'MERCERIE', 'CAFÉ'], fonds = ['jaune', 'rouge', 'papier', 'jaune', 'rouge'];
  [[540, 130, 240], [670, 150, 330], [820, 110, 270], [930, 160, 316], [1090, 108, 300]].forEach(([x, w, h], n) => {
    const top = base - h; el('path', { d: `M${x} ${base}V${top}H${x + w}V${base}z`, class: 'noir' }, imm);
    el('path', { d: `M${x - 6} ${top}h${w + 12}v8h-${w + 12}z`, class: 'noir' }, imm);
    el('path', { d: `M${x + w - 34} ${top}v-22h14v22z`, class: 'noir' }, imm);
    const cols = Math.floor((w - 16) / 26);
    const off = x + (w - cols * 26) / 2 + 6;
    for (let y = top + 22; y < base - 130; y += 54) for (let c = 0; c < cols; c++) fen.push(el('rect', { x: off + c * 26, y, width: 14, height: 36, class: 'fenetre' }, imm));
    // la boutique : bandeau, vitrine, porte
    el('rect', { x: x + 6, y: base - 92, width: w - 12, height: 30, class: 'bandeau-fond ' + fonds[n] }, imm);
    el('rect', { x: x + 10, y: base - 56, width: w - 52, height: 52, class: 'vitrine' }, imm);
    el('rect', { x: x + w - 36, y: base - 56, width: 24, height: 56, class: 'porte' }, imm);
    const t = el('text', { x: x + w / 2, y: base - 70, 'text-anchor': 'middle', class: 'enseigne ' + (fonds[n] === 'rouge' ? 'claire' : 'foncee') }, imm);
    [...enseignes[n]].forEach((ch) => { const sp = el('tspan', {}, t); sp.textContent = ch; lettres.push(sp); });
  });
  // les enseignes se peignent lettre par lettre, après l'impression
  const peindre = () => lettres.forEach((l, i) => setTimeout(() => l.classList.add('peinte'), i * 140));
  fen.forEach((f) => { if (Math.random() < .38) f.classList.add('on'); });
  if (!reduce) setInterval(() => { const f = fen[Math.floor(Math.random() * fen.length)]; f.classList.toggle('on'); }, 900);
  // impression couleur par couleur
  if (reduce) { poster.classList.add('imp-j', 'imp-r', 'imp-n'); lettres.forEach((l) => l.classList.add('peinte')); }
  else { [['imp-j', 200], ['imp-r', 800], ['imp-n', 1400]].forEach(([c, d]) => setTimeout(() => poster.classList.add(c), d)); setTimeout(peindre, 2000); }

  // le panneau des tarifs se peint quand on y arrive
  const pignon = document.getElementById('pignon');
  if (reduce || !('IntersectionObserver' in window)) pignon.classList.add('vu');
  else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { pignon.classList.add('vu'); io.disconnect(); } }), { rootMargin: '0px 0px -25% 0px' }); io.observe(pignon); }

  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Françoise vous rappelle pour la maquette. (Démonstration : rien n'est envoyé.)`; f.reset(); });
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
