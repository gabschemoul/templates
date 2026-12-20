// Parquets Delorme : quatre motifs de pose dessinés lame par lame, puis les passes de ponçage sur un vieux parquet.
(() => {
  const fig = document.querySelector('[data-motifs]'); if (!fig) return;
  const g = fig.querySelector('.mt-g'), NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CH = ['#c99a5e', '#d2a66a', '#bf8f55', '#d8b077', '#c4945a', '#cfa063'];
  const M = {
    anglaise: ['À l’anglaise', 'Lames parallèles de 70 à 140 mm, longueurs mêlées, joints décalés.', '5 %', 'dès 65 € le m²'],
    baton: ['Bâton rompu', 'Lames de 70 × 490 mm posées à angle droit, en zigzag.', '8 %', 'dès 95 € le m²'],
    hongrie: ['Point de Hongrie', 'Lames coupées en biais à 45°, bout à bout sur une ligne droite.', '10 %', 'dès 115 € le m²'],
    versailles: ['Panneaux Versailles', 'Panneaux d’un mètre, cadre et croisillons, posés en diagonale.', '12 %', 'dès 190 € le m²'],
  };
  let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const poly = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  const dessins = {
    anglaise() { const out = []; let y = -10; while (y < 410) { const w = [22, 22, 33, 44][Math.floor(rnd() * 4)]; let x = -rnd() * 200; while (x < 480) { const l = 120 + rnd() * 190; out.push([[x, y], [x + l - 1.5, y], [x + l - 1.5, y + w - 1.5], [x, y + w - 1.5]]); x += l; } y += w; } return { out, tr: '' }; },
    baton() { const W = 22, L = 154, out = []; for (let a = -14; a < 14; a++) for (let n = -30; n < 30; n++) { const ox = a * L + n * W, oy = -a * L + n * W; const H = [[ox, oy], [ox + L, oy], [ox + L, oy + W], [ox, oy + W]]; const V = [[ox, oy + W], [ox + W, oy + W], [ox + W, oy + W + L], [ox, oy + W + L]]; out.push(H, V); } return { out, tr: 'translate(240 200) rotate(45) translate(-60 -60)', filtre: (p) => { const r = Math.SQRT1_2; return p.some(([x, y]) => { const X = (x - 60) * r - (y - 60) * r + 240, Y = (x - 60) * r + (y - 60) * r + 200; return X > -60 && X < 540 && Y > -60 && Y < 460; }); } }; },
    hongrie() { const W = 22, L = 154, D = L * Math.SQRT1_2, T = W * Math.SQRT2, out = []; for (let c = -1; c < 480 / (2 * D) + 1; c++) { const cx = c * 2 * D + D; for (let y0 = -2 * D; y0 < 400 + 2 * D; y0 += T) { const a = y0 + D; out.push([[cx - D, a], [cx, a - D], [cx, a - D + T], [cx - D, a + T]]); out.push([[cx, a - D], [cx + D, a], [cx + D, a + T], [cx, a - D + T]]); } } return { out, tr: '' }; },
    versailles() { const P = 130, f = 13, out = [], fines = []; for (let i = -4; i < 6; i++) for (let j = -4; j < 6; j++) { const x = i * P, y = j * P; out.push([[x, y], [x + P, y], [x + P, y + f], [x, y + f]], [[x, y + P - f], [x + P, y + P - f], [x + P, y + P], [x, y + P]], [[x, y + f], [x + f, y + f], [x + f, y + P - f], [x, y + P - f]], [[x + P - f, y + f], [x + P, y + f], [x + P, y + P - f], [x + P - f, y + P - f]]); const c = (P - 2 * f) / 3; for (let u = 0; u < 3; u++) for (let v = 0; v < 3; v++) { const X = x + f + u * c, Y = y + f + v * c; if ((u + v) % 2) for (let k = 0; k < 3; k++) fines.push([[X + k * c / 3, Y], [X + (k + 1) * c / 3 - 1, Y], [X + (k + 1) * c / 3 - 1, Y + c - 1], [X + k * c / 3, Y + c - 1]]); else for (let k = 0; k < 3; k++) fines.push([[X, Y + k * c / 3], [X + c - 1, Y + k * c / 3], [X + c - 1, Y + (k + 1) * c / 3 - 1], [X, Y + (k + 1) * c / 3 - 1]]); } } return { out: [...out, ...fines], tr: 'translate(240 200) rotate(45) translate(-65 -65)', filtre: (p) => { const r = Math.SQRT1_2; return p.some(([x, y]) => { const X = (x - 65) * r - (y - 65) * r + 240, Y = (x - 65) * r + (y - 65) * r + 200; return X > -40 && X < 520 && Y > -40 && Y < 440; }); } }; },
  };
  const fiche = { t: fig.querySelector('[data-mt]'), d: fig.querySelector('[data-md]'), c: fig.querySelector('[data-mc]'), p: fig.querySelector('[data-mp]') };
  const poser = (m) => {
    s = 11; const { out, tr, filtre } = dessins[m](); g.textContent = '';
    const grp = document.createElementNS(NS, 'g'); if (tr) grp.setAttribute('transform', tr); g.appendChild(grp);
    const lames = (filtre ? out.filter(filtre) : out);
    const cx = (p) => p.reduce((a, q) => a + q[0], 0) / p.length, cy = (p) => p.reduce((a, q) => a + q[1], 0) / p.length;
    const d0 = lames.map((p) => cx(p) * .6 - cy(p)); const mn = Math.min(...d0), mx = Math.max(...d0);
    lames.forEach((p, i) => { const e = document.createElementNS(NS, 'polygon'); e.setAttribute('points', poly(p)); e.setAttribute('fill', CH[Math.floor(rnd() * CH.length)]); e.setAttribute('class', 'lm'); e.style.setProperty('--d', reduce ? '0s' : (((d0[i] - mn) / (mx - mn || 1)) * .9).toFixed(3) + 's'); grp.appendChild(e); });
    const [t, d, c, pr] = M[m]; fiche.t.textContent = t; fiche.d.textContent = d; fiche.c.textContent = c; fiche.p.textContent = pr;
    fig.classList.remove('pose'); void fig.offsetWidth; fig.classList.add('pose');
  };
  const bs = [...fig.querySelectorAll('[data-m]')];
  const choisir = (b) => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); poser(b.dataset.m); };
  bs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); choisir(n); e.preventDefault(); }); });
  poser('baton');
})();

// Ponçage : du parquet gris et rayé au chêne vitrifié, passe après passe.
(() => {
  const fig = document.querySelector('.gr-fig'); if (!fig) return;
  const svg = fig.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const lames = svg.querySelector('.gr-lames'), ray = svg.querySelector('.gr-rayures'), a = svg.querySelector('.gr-a');
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const mk = (n, at, p) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); p.appendChild(e); return e; };
  for (let r = 0; r < 6; r++) { let x = -rnd() * 160; while (x < 520) { const l = 150 + rnd() * 170; const rc = mk('rect', { x, y: r * 50, width: l - 2, height: 48, class: 'gl', filter: 'url(#gr-f)' }, lames); rc.style.setProperty('--v', (rnd() * .12 - .06).toFixed(3)); for (let k = 0; k < 3; k++) { const y = r * 50 + 8 + rnd() * 32; mk('path', { d: `M${x + 4} ${y} q ${l / 3} ${rnd() * 6 - 3} ${l / 1.6} 0 t ${l / 2.6} 0`, class: 'gv' }, lames); } x += l; } }
  for (let i = 0; i < 26; i++) { const x = rnd() * 520, y = rnd() * 300, l = 30 + rnd() * 120, an = rnd() * 40 - 20; mk('line', { x1: x, y1: y, x2: x + l * Math.cos(an / 57.3), y2: y + l * Math.sin(an / 57.3), class: 'rl' }, ray); }
  [[90, 70, 46], [380, 220, 34]].forEach(([x, y, r]) => mk('ellipse', { cx: x, cy: y, rx: r, ry: r * .6, class: 'tache' }, ray));
  const NOISE = [.85, .6, .32, .14, .1];
  const bs = [...document.querySelectorAll('[data-g]')];
  let cur = .85, anim = null, k = 0, timer = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const etape = (i) => {
    k = i; fig.dataset.g = i; bs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    cancelAnimationFrame(anim); const from = cur, to = NOISE[i], t0 = performance.now();
    const step = (now) => { const t = reduce ? 1 : Math.min(1, (now - t0) / 700); cur = from + (to - from) * t; a.setAttribute('slope', cur.toFixed(3)); if (t < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  bs.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); etape(i); }));
  etape(0);
  const suite = () => { if (k < 4) timer = setTimeout(() => { etape(k + 1); suite(); }, 1600); };
  if (!reduce) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); timer = setTimeout(suite, 600); } }, { threshold: .4 }).observe(fig);
})();
