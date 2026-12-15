// Larrieu Électricité : le cordeau qui claque, les marques au feutre, les gaines, les quatre étapes du même mur, le formulaire.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const mur = document.getElementById('mur');
  // cannelures des gaines orange
  mur.querySelectorAll('.gaine').forEach((g) => { g.setAttribute('pathLength', '1'); const c = g.cloneNode(); c.setAttribute('class', 'cannelure'); c.removeAttribute('pathLength'); g.after(c); });
  // le cordeau : tendu, puis lâché, il vibre et se pose
  const cordeau = document.getElementById('cordeau');
  const claque = () => {
    const t0 = performance.now(), D = 1100;
    const pas = (n) => { const t = Math.min(1, (n - t0) / D); const sag = -70 * Math.exp(-t * 6) * Math.cos(t * 28); cordeau.setAttribute('d', `M610 470Q915 ${470 + sag * 2} 1220 470`); if (t < 1) requestAnimationFrame(pas); else { cordeau.setAttribute('d', 'M610 470L1220 470'); mur.classList.add('t1'); } };
    requestAnimationFrame(pas);
  };
  const suite = () => { [['t2', 300], ['t3', 1100], ['t4', 2000]].forEach(([c, d]) => setTimeout(() => mur.classList.add(c), d)); };
  if (reduce) { mur.classList.add('t0', 't1', 't2', 't3', 't4'); }
  else { mur.classList.add('t0'); setTimeout(claque, 500); setTimeout(suite, 1500); }

  // le même mur en quatre étapes
  const P = { S: [110, 170], P1: [196, 250], P2: [236, 250], L: [216, 92], R: [336, 250] };
  document.querySelectorAll('svg.etape').forEach((svg) => {
    const n = +svg.dataset.etape; svg.setAttribute('data-trace', '');
    el('path', { d: 'M0 280H400', class: 'e-sol nodraw' }, svg);
    el('path', { d: 'M20 280V40H84V280M28 280V48H76V280', class: 'e-porte nodraw' }, svg);
    el('path', { d: 'M300 170V50H384V170ZM342 50V170', class: 'e-fen nodraw' }, svg);
    if (n === 1) {
      el('path', { d: 'M150 200h120v80', class: 'crayon pointille nodraw' }, svg);
      for (const k in P) { const [x, y] = P[k]; el('path', { d: `M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, class: 'crayon' }, svg); }
      const t = el('text', { x: 172, y: 226, class: 'mot-crayon' }, svg); t.textContent = 'le lit ?';
      const t2 = el('text', { x: 300, y: 228, class: 'mot-crayon' }, svg); t2.textContent = 'bureau';
    }
    if (n === 2 || n === 3) {
      el('path', { d: 'M0 170H400', class: 'e-cordeau nodraw' }, svg);
      for (const k in P) { const [x, y] = P[k]; el('circle', { cx: x, cy: y, r: 11, class: n === 2 ? 'marque' : 'boite' }, svg); }
    }
    if (n === 2) {
      [['VV', 124, 150], ['PC', 186, 232], ['PC', 230, 232], ['A', 232, 84], ['RJ', 352, 238]].forEach(([s, x, y]) => { const t = el('text', { x, y, class: 'mot-feutre' }, svg); t.textContent = s; });
      el('path', { d: 'M150 200h120v80', class: 'crayon pointille nodraw' }, svg);
    }
    if (n === 3) {
      [['M102 0V159M118 0V159'], ['M188 261V280M244 261V280'], ['M208 0V81M224 0V81'], ['M328 261V280M344 261V280']].forEach(([d]) => el('path', { d, class: 'e-saignee nodraw' }, svg));
      ['M110 159V0', 'M196 261V284M236 261V284', 'M216 81V0', 'M336 261V284'].forEach((d) => el('path', { d, class: 'e-gaine' }, svg));
    }
    if (n === 4) {
      const [sx, sy] = P.S; el('rect', { x: sx - 12, y: sy - 12, width: 24, height: 24, rx: 3, class: 'plaque' }, svg); el('rect', { x: sx - 5, y: sy - 8, width: 10, height: 16, rx: 2, class: 'plaque-d' }, svg);
      [P.P1, P.P2].forEach(([x, y]) => { el('rect', { x: x - 12, y: y - 12, width: 24, height: 24, rx: 3, class: 'plaque' }, svg); el('circle', { cx: x - 4, cy: y, r: 2, class: 'trou' }, svg); el('circle', { cx: x + 4, cy: y, r: 2, class: 'trou' }, svg); });
      el('path', { d: 'M206 92h20l-4 22h-12z', class: 'plaque' }, svg); el('path', { d: 'M216 92v-6', class: 'plaque' }, svg);
      const [rx, ry] = P.R; el('rect', { x: rx - 12, y: ry - 12, width: 24, height: 24, rx: 3, class: 'plaque' }, svg); el('rect', { x: rx - 5, y: ry - 4, width: 10, height: 8, class: 'plaque-d' }, svg);
      el('path', { d: 'M150 280v-70h120v70', class: 'meuble nodraw' }, svg);
    }
  });

  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Catherine vous rappelle pour fixer le tracé. (Démonstration : rien n'est envoyé.)`; f.reset(); });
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
