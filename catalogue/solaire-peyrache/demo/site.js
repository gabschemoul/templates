// Solaire Peyrache : placer huit panneaux sur un toit, puis faire tourner le soleil. Ombres de la cheminée, de l'antenne et du platane.
(() => {
  const jeu = document.querySelector('[data-jeu]'); if (!jeu) return;
  const svg = jeu.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const gC = svg.querySelector('.om-cases'), gO = svg.querySelector('.om-ombres'), gX = svg.querySelector('.om-objets'), soleil = svg.querySelector('.om-soleil');
  const nEl = jeu.querySelector('[data-n]'), hEl = jeu.querySelector('[data-h]'), res = jeu.querySelector('[data-res]'), go = jeu.querySelector('[data-go]');
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const U = 7, V = 3, MAX = 8;
  // passage coordonnées du toit (u vers l'est, v vers le faîtage) à l'écran
  const yv = (v) => 292 - v * 68;
  const xl = (y) => 40 + (y - 300) / (80 - 300) * 50 + 16, xr = (y) => 520 - (y - 300) / (80 - 300) * 50 - 16;
  const P = (u, v) => { const y = yv(v); return [xl(y) + (xr(y) - xl(y)) * u / U, y]; };
  const pts = (arr) => arr.map(([u, v]) => P(u, v).map((n) => n.toFixed(1)).join(',')).join(' ');
  const clip = el('clipPath', { id: 'om-clip' }, svg.querySelector('defs')); el('polygon', { points: '40,300 520,300 470,80 90,80' }, clip);
  gO.setAttribute('clip-path', 'url(#om-clip)');
  // objets : cheminée, antenne, platane du voisin
  const CH = { u: 1.55, v: 2.25, h: 1.1 }, AN = { u: 5.3, v: 2.6, h: 1.6 }, AR = { u: 7.9, v: .35, h: 3.1, r: 1.35 };
  const bloque = new Set(['1,2']);
  const cases = [];
  for (let v = 0; v < V; v++) for (let u = 0; u < U; u++) {
    if (bloque.has(u + ',' + v)) continue;
    const g = el('g', { class: 'cs', tabindex: 0, role: 'button', 'aria-pressed': 'false', 'aria-label': `Emplacement ${u + 1} en partant de l’ouest, rangée ${v + 1} en partant de la gouttière` }, gC);
    el('polygon', { points: pts([[u + .06, v + .06], [u + .94, v + .06], [u + .94, v + .94], [u + .06, v + .94]]) }, g);
    const [tx, ty] = P(u + .5, v + .5); const t = el('text', { x: tx, y: ty + 5, 'text-anchor': 'middle' }, g);
    cases.push({ u, v, g, t, pose: false, prod: 0 });
  }
  { const [x, y] = P(CH.u, CH.v); el('rect', { class: 'ob-ch', x: x - 14, y: y - 46, width: 28, height: 46 }, gX); el('rect', { class: 'ob-ch2', x: x - 17, y: y - 52, width: 34, height: 8 }, gX); }
  { const [x, y] = P(AN.u, AN.v); el('line', { class: 'ob-an', x1: x, y1: y, x2: x, y2: y - 58 }, gX); el('line', { class: 'ob-an', x1: x - 16, y1: y - 46, x2: x + 16, y2: y - 46 }, gX); el('line', { class: 'ob-an', x1: x - 10, y1: y - 36, x2: x + 10, y2: y - 36 }, gX); }
  { const [x, y] = P(AR.u, AR.v); el('rect', { class: 'ob-tronc', x: x + 6, y: y - 70, width: 12, height: 130 }, gX); el('circle', { class: 'ob-arbre', cx: x + 12, cy: y - 110, r: 62 }, gX); el('circle', { class: 'ob-arbre2', cx: x - 20, cy: y - 80, r: 38 }, gX); }
  // soleil et ombres à l'heure t
  const astre = (t) => { const th = (t - 13) * 17 * Math.PI / 180, alt = 62 * Math.sin(Math.PI * (t - 6) / 14) * Math.PI / 180; return { th, alt, d: [Math.sin(th), Math.cos(th)] }; };
  const seg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; let k = ((px - ax) * dx + (py - ay) * dy) / l2; k = Math.max(0, Math.min(1, k)); return Math.hypot(px - (ax + k * dx), py - (ay + k * dy)); };
  const ombreEn = (u, v, t) => {
    const { alt, d } = astre(t); if (alt <= .02) return 1;
    const L = (h) => Math.min(14, h / Math.tan(alt));
    let s = 0;
    if (seg(u, v, CH.u, CH.v, CH.u + d[0] * L(CH.h), CH.v + d[1] * L(CH.h)) < .55) s = Math.max(s, .85);
    if (seg(u, v, AN.u, AN.v, AN.u + d[0] * L(AN.h), AN.v + d[1] * L(AN.h)) < .2) s = Math.max(s, .25);
    const cx = AR.u + d[0] * L(AR.h), cy = AR.v + d[1] * L(AR.h); if (Math.hypot(u - cx, v - cy) < AR.r) s = Math.max(s, .8);
    return s;
  };
  const irr = (t) => { const { th, alt } = astre(t); return alt <= 0 ? 0 : Math.sin(alt) * (.55 + .45 * Math.max(0, Math.cos(th))); };
  const HEURES = []; for (let t = 6; t <= 20; t += .25) HEURES.push(t);
  const REF = HEURES.reduce((a, t) => a + irr(t), 0);
  cases.forEach((c) => (c.prod = HEURES.reduce((a, t) => a + irr(t) * (1 - ombreEn(c.u + .5, c.v + .5, t)), 0) / REF));
  const meilleur = [...cases].sort((a, b) => b.prod - a.prod).slice(0, MAX).reduce((a, c) => a + c.prod, 0) * 520;
  const dessineOmbres = (t) => {
    gO.textContent = ''; const { alt, d } = astre(t); if (alt <= .02) return;
    const L = (h) => Math.min(14, h / Math.tan(alt));
    const bande = (o, w) => { const ex = o.u + d[0] * L(o.h), ey = o.v + d[1] * L(o.h), nx = -d[1] * w, ny = d[0] * w; el('polygon', { class: 'om', points: pts([[o.u + nx, o.v + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [o.u - nx, o.v - ny]]) }, gO); };
    bande(CH, .42); bande(AN, .06);
    const cx = AR.u + d[0] * L(AR.h), cy = AR.v + d[1] * L(AR.h), ring = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ring.push([cx + Math.cos(a) * AR.r, cy + Math.sin(a) * AR.r * .9]); } el('polygon', { class: 'om', points: pts(ring) }, gO);
    const x = 280 - (t - 13) / 7 * 250, y = 72 - 58 * Math.sin(Math.PI * (t - 6) / 14); soleil.setAttribute('cx', x); soleil.setAttribute('cy', y);
    hEl.textContent = `${Math.floor(t)} h${t % 1 ? ' ' + String(Math.round(t % 1 * 60)).padStart(2, '0') : ''}`;
  };
  const poses = () => cases.filter((c) => c.pose);
  const maj = () => { const n = poses().length; nEl.textContent = `${n} / ${MAX} panneaux`; go.disabled = n !== MAX || anim; };
  let anim = false;
  const basculer = (c) => {
    if (anim) return;
    if (!c.pose && poses().length >= MAX) { res.textContent = 'Huit panneaux maximum : retirez-en un pour le déplacer.'; return; }
    c.pose = !c.pose; c.g.classList.toggle('on', c.pose); c.g.setAttribute('aria-pressed', String(c.pose)); c.t.textContent = '';
    cases.forEach((x) => x.g.classList.remove('note'));
    maj(); res.textContent = poses().length === MAX ? 'Huit panneaux posés. Faites tourner le soleil.' : `Encore ${MAX - poses().length} à placer.`;
  };
  cases.forEach((c) => { c.g.addEventListener('click', () => basculer(c)); c.g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(c); } }); });
  const fin = () => {
    anim = false; jeu.classList.remove('tourne'); maj();
    const p = poses(), total = p.reduce((a, c) => a + c.prod, 0) * 520;
    p.forEach((c) => { c.t.textContent = Math.round(c.prod * 100) + ' %'; c.g.classList.add('note'); c.g.classList.toggle('faible', c.prod < .8); });
    const pire = p.reduce((a, c) => (c.prod < a.prod ? c : a), p[0]);
    const r = Math.round(total / meilleur * 100);
    const f = (n) => (Math.round(n / 10) * 10).toLocaleString('fr-FR');
    res.innerHTML = `<strong>${f(total)} kWh par an</strong> pour votre toit. Le meilleur placement donne ${f(meilleur)} kWh : vous êtes à ${r} %.` + (pire.prod < .9 ? ` Votre panneau le moins bien placé perd ${100 - Math.round(pire.prod * 100)} % à cause des ombres.` : ' Aucune ombre ne vous coûte vraiment : bien vu.');
  };
  go.addEventListener('click', () => {
    if (poses().length !== MAX) return;
    anim = true; maj(); jeu.classList.add('tourne'); res.textContent = 'Le soleil se lève à l’est, derrière le platane…';
    if (reduce) { dessineOmbres(13); fin(); return; }
    const t0 = performance.now(), D = 7000;
    const step = (now) => { const p = Math.min(1, (now - t0) / D), t = 6 + 14 * p; dessineOmbres(t); if (p < 1) requestAnimationFrame(step); else { dessineOmbres(13); fin(); } };
    requestAnimationFrame(step);
  });
  jeu.querySelector('[data-raz]').addEventListener('click', () => { if (anim) return; cases.forEach((c) => { c.pose = false; c.g.classList.remove('on', 'note', 'faible'); c.g.setAttribute('aria-pressed', 'false'); c.t.textContent = ''; }); maj(); res.textContent = 'Touchez les emplacements du toit pour poser vos huit panneaux.'; });
  dessineOmbres(13); maj();
})();
