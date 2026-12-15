// Le Bihan Carrelage : le calepinage d'une cuisine, carreau par carreau, avec les coupes et la commande.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = (n, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- les carreaux ----------
  const CAR = [
    { id: 'ciment', nom: 'Carreau ciment', dim: '20 × 20 cm', L: 20, W: 20, motifs: ['droite', 'diag'], four: 75, pose: 85, colle: 5, prod: 9, ep: 16, txt: 'Coulé à la main, poreux : traité avant et après les joints. Le motif ne se lit bien qu\'en pose droite, carreaux dans le même sens.' },
    { id: 'zellige', nom: 'Petit format', dim: '10 × 10 cm', L: 10, W: 10, motifs: ['droite', 'diag'], four: 65, pose: 85, colle: 5, prod: 6, ep: 10, txt: 'Émaillé, chaque carreau un peu différent. Beaucoup de joints : plus de travail, et un sol qui accroche bien sous les pieds mouillés.' },
    { id: 'terrazzo', nom: 'Terrazzo', dim: '40 × 40 cm', L: 40, W: 40, motifs: ['droite', 'diag'], four: 60, pose: 60, colle: 5, prod: 14, ep: 12, txt: 'Éclats de marbre dans un liant. Il cache la poussière, se ponce et se cire.' },
    { id: 'grand', nom: 'Grand format', dim: '60 × 120 cm', L: 120, W: 60, motifs: ['droite', 'tiers', 'demi'], four: 45, pose: 75, colle: 7, prod: 12, ep: 10, txt: 'Grès cérame rectifié, veiné façon marbre. Il faut un sol parfaitement plan et un double encollage, et on ne décale jamais de plus d\'un tiers.' },
    { id: 'lames', nom: 'Lames effet bois', dim: '15 × 90 cm', L: 90, W: 15, motifs: ['tiers', 'chevron'], four: 40, pose: 70, colle: 6, prod: 9, ep: 10, txt: 'Grès cérame imitation chêne, posé comme un parquet. Les lames sont triées par teinte avant la pose.' },
    { id: 'hex', nom: 'Tomette hexagonale', dim: '16,5 cm', L: 16.5, W: 16.5, motifs: ['hex'], four: 55, pose: 80, colle: 5, prod: 8, ep: 14, txt: 'Terre cuite, comme dans les vieilles maisons du centre. Elle se patine avec le temps et se traite à l\'huile de lin.' },
  ];
  const MOTIFS = { droite: ['Droite', 0.05, 0, 'M3 3h9v9H3zM14 3h9v9h-9zM3 14h9v9H3zM14 14h9v9h-9z'], demi: ['Décalée 1/2', 0.07, 0, 'M2 3h11v6H2zM15 3h11v6H15zM8 11h11v6H8zM2 19h11v6H2zM15 19h11v6H15z'], tiers: ['Décalée 1/3', 0.07, 0, 'M2 3h12v6H2zM16 3h10v6H16zM6 11h12v6H6zM2 19h8v6H2zM12 19h12v6H12z'], diag: ['Diagonale', 0.12, 18, 'M13 2l7 7-7 7-7-7zM13 14l7 7-4 4M6 21l3-3'], chevron: ['Chevron', 0.15, 22, 'M3 20l6-6 6 6v4l-6-6-6 6zM13 20l6-6 6 6v4l-6-6-6 6zM3 10l6-6 6 6v4l-6-6-6 6z'], hex: ['Hexagones', 0.10, 0, 'M8 3h6l3 5-3 5H8L5 8zM16 13h6l3 5-3 5h-6l-3-5z'] };

  function dessinerCarreau(c, x, w, h, v = 0) {
    const r = () => rnd();
    if (c.id === 'ciment') { x.fillStyle = '#EFEBE1'; x.fillRect(0, 0, w, h); x.fillStyle = '#2D4F9E'; for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) { x.beginPath(); x.arc(cx, cy, w * .36, 0, 7); x.fill(); } x.fillStyle = '#EFEBE1'; for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) { x.beginPath(); x.arc(cx, cy, w * .22, 0, 7); x.fill(); } x.fillStyle = '#8F9A9F'; x.beginPath(); x.moveTo(w / 2, h * .18); x.lineTo(w * .82, h / 2); x.lineTo(w / 2, h * .82); x.lineTo(w * .18, h / 2); x.closePath(); x.fill(); x.fillStyle = '#2D4F9E'; x.beginPath(); x.arc(w / 2, h / 2, w * .1, 0, 7); x.fill(); }
    else if (c.id === 'zellige') { const cols = ['#2F6E6A', '#2A6460', '#357873', '#2C5F66']; x.fillStyle = cols[v % 4]; x.fillRect(0, 0, w, h); const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.15)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
    else if (c.id === 'terrazzo') { x.fillStyle = '#E9E4DA'; x.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 40; i++) { x.fillStyle = ['#C9A27A', '#8C8E8F', '#D96C4F', '#5F6B72', '#F7F4EE'][(r() * 5) | 0]; x.beginPath(); const s = 1 + r() * w * .05; x.ellipse(r() * w, r() * h, s, s * (.5 + r() * .6), r() * 3, 0, 7); x.fill(); } }
    else if (c.id === 'grand') { x.fillStyle = '#EEECE7'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,118,112,.35)'; for (let i = 0; i < 5; i++) { x.lineWidth = .6 + r() * 1.8; x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py); while (py < h) { px += (r() - .45) * w * .12; py += h * .05; x.lineTo(px, py); } x.stroke(); } x.fillStyle = 'rgba(200,196,186,.25)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(r() * w, r() * h, w * .3 * r(), h * .1 * r(), r() * 3, 0, 7); x.fill(); } }
    else if (c.id === 'lames') { const base = ['#B98D5E', '#A97F52', '#C49A6A', '#B08456'][v % 4]; x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(90,60,30,.35)'; for (let i = 0; i < 9; i++) { x.lineWidth = .5 + r(); const y0 = r() * h; x.beginPath(); for (let k = 0; k <= w; k += 6) x.lineTo(k, y0 + Math.sin(k * .02 + i) * h * .08); x.stroke(); } if (r() < .5) { x.fillStyle = 'rgba(70,45,20,.5)'; x.beginPath(); x.ellipse(r() * w, h / 2, h * .12, h * .08, 0, 0, 7); x.fill(); } }
    else if (c.id === 'hex') { x.fillStyle = ['#A4472A', '#B2532F', '#9A4026', '#B95E37'][v % 4]; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = r() < .5 ? 'rgba(60,20,10,.15)' : 'rgba(255,220,190,.12)'; x.fillRect(r() * w, r() * h, 2, 2); } }
  }
  function vignette(c, size) { const cv = document.createElement('canvas'); cv.width = cv.height = size; const x = cv.getContext('2d'); x.fillStyle = '#A9ABA6'; x.fillRect(0, 0, size, size);
    if (c.id === 'hex') { const R = size / 4.2; for (let j = -1; j < 4; j++) for (let i = -1; i < 4; i++) { const cx = i * R * 1.5 * 1.02 + R, cy = j * R * Math.sqrt(3) * 1.02 + (i % 2 ? R * .87 : 0) + R * .4; x.save(); x.beginPath(); for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } x.closePath(); x.clip(); x.translate(cx - R, cy - R); dessinerCarreau(c, x, R * 2, R * 2, (i + j + 8) % 4); x.restore(); } return cv; }
    const n = c.id === 'zellige' ? 4 : c.id === 'grand' ? 1 : c.id === 'lames' ? 1 : 2, t = size / n;
    if (c.id === 'lames') { for (let j = 0; j < 6; j++) { x.save(); x.translate(((j % 3) * -size) / 3, j * (size / 6)); dessinerCarreau(c, x, size * 1.4, size / 6 - 1.5, j); x.restore(); } return cv; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { x.save(); x.translate(i * t + 1, j * t + 1); dessinerCarreau(c, x, t - 2, t - 2, i + j); x.restore(); } return cv; }

  // ---------- la pièce (en cm) ----------
  const RW = 404, RH = 312, NOTCH = { x: 320, y: 0, w: 80, h: 50 }, PORTE = { x: 60, w: 90 };
  const cv = $('#plan'), x = cv.getContext('2d'), CW = cv.width, CH = cv.height, S = Math.min((CW - 160) / RW, (CH - 160) / RH), OX = (CW - RW * S) / 2, OY = (CH - RH * S) / 2 - 10;
  const P = (cx, cy) => [OX + cx * S, OY + cy * S];
  const salle = (g) => { g.beginPath(); g.moveTo(...P(0, 0)); g.lineTo(...P(NOTCH.x, 0)); g.lineTo(...P(NOTCH.x, NOTCH.h)); g.lineTo(...P(RW, NOTCH.h)); g.lineTo(...P(RW, RH)); g.lineTo(...P(0, RH)); g.closePath(); };
  const SURF = (RW * RH - NOTCH.w * NOTCH.h) / 10000;
  // découpe de polygones (Sutherland-Hodgman sur un rectangle)
  function clipRect(poly, x0, y0, x1, y1) { let out = poly; const edges = [[(p) => p[0] >= x0, (a, b) => { const t = (x0 - a[0]) / (b[0] - a[0]); return [x0, a[1] + t * (b[1] - a[1])]; }], [(p) => p[0] <= x1, (a, b) => { const t = (x1 - a[0]) / (b[0] - a[0]); return [x1, a[1] + t * (b[1] - a[1])]; }], [(p) => p[1] >= y0, (a, b) => { const t = (y0 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), y0]; }], [(p) => p[1] <= y1, (a, b) => { const t = (y1 - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), y1]; }]];
    for (const [ins, inter] of edges) { const inp = out; out = []; if (!inp.length) break; for (let i = 0; i < inp.length; i++) { const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length]; if (ins(cur)) { if (!ins(prev)) out.push(inter(prev, cur)); out.push(cur); } else if (ins(prev)) out.push(inter(prev, cur)); } } return out; }
  const aire = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; };
  const etendue = (p, ang) => { const c = Math.cos(ang), s = Math.sin(ang); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [px, py] of p) { const u = px * c + py * s, v = -px * s + py * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } return Math.min(u1 - u0, v1 - v0); };
  function decouper(poly, ang) { const full = aire(poly), A = clipRect(poly, 0, 0, NOTCH.x, RH), B = clipRect(poly, 0, NOTCH.h, RW, RH), AB = clipRect(poly, 0, NOTCH.h, NOTCH.x, RH), a = aire(A) + aire(B) - aire(AB); if (a < 1) return null; const piece = aire(A) >= aire(B) ? A : B; return { coupe: a < full * .985, mince: a < full * .985 && etendue(piece, ang) < 5, frac: a / full }; }

  // ---------- les tuiles posées ----------
  function poser(c, motif, j, centre) {
    const L = c.L, W = c.W, out = []; let x0 = 0, y0 = RH, msg = '';
    const tester = (ox, oy) => { const t = gen(ox, oy); return Math.min(...t.filter((q) => q.d && q.d.coupe).map((q) => q.min ?? 99), 99); };
    function gen(ox, oy) {
      const res = [], push = (poly, ang, k) => { const d = decouper(poly, ang); if (!d) return; res.push({ poly, ang, d, k, min: d.coupe ? (d.mince ? 3 : 10) : 99 }); };
      if (motif === 'hex') { const R = L / Math.sqrt(3), dx = R * 1.5, dy = L; for (let i = -2; i * dx < RW + 2 * R; i++) for (let k = -2; k * dy < RH + 2 * R; k++) { const cx = ox + i * dx, cy = oy - k * dy - (i % 2 ? dy / 2 : 0); const poly = []; for (let q = 0; q < 6; q++) poly.push([cx + Math.cos((q * Math.PI) / 3) * (R - j / 20), cy + Math.sin((q * Math.PI) / 3) * (R - j / 20)]); push(poly, 0, i * 7 + k); } return res; }
      if (motif === 'chevron') { const a = L * Math.SQRT1_2, d = W / Math.SQRT1_2; for (let X = ox - 4 * a; X < RW + 2 * a; X += 2 * a) for (let r = -Math.ceil(a / d) - 2; r * d < RH + 2 * a; r++) { const Y = oy - RH + r * d; const g = j / 10; push([[X + g, Y + g], [X + a, Y - a + g], [X + a, Y - a + d - g], [X + g, Y + d - g]], Math.PI / 4, r * 3); push([[X + a, Y - a + g], [X + 2 * a - g, Y + g], [X + 2 * a - g, Y + d - g], [X + a, Y - a + d - g]], -Math.PI / 4, r * 3 + 1); } return res; }
      const ang = motif === 'diag' ? Math.PI / 4 : 0, cs = Math.cos(ang), sn = Math.sin(ang), dec = motif === 'demi' ? .5 : motif === 'tiers' ? 1 / 3 : 0, g = j / 10, ext = Math.hypot(RW, RH) + L * 2;
      for (let r = -Math.ceil(ext / W); r * W < ext; r++) for (let q = -Math.ceil(ext / L) - 2; q * L < ext; q++) { const dr = motif === 'demi' ? ((r % 2) + 2) % 2 : ((r % 3) + 3) % 3, u = q * L + (dec ? dr * dec * L : 0), v = r * W; const loc = [[u + g, v + g], [u + L - g, v + g], [u + L - g, v + W - g], [u + g, v + W - g]]; const poly = loc.map(([a, b]) => [ox + a * cs - b * sn, oy - (a * sn + b * cs)]); if (poly.every(([px]) => px < -L) || poly.every(([px]) => px > RW + L) || poly.every(([, py]) => py < -L) || poly.every(([, py]) => py > RH + L)) continue; push(poly, ang, q + r * 5); } return res;
    }
    if (centre) { const cands = []; const sx = motif === 'hex' ? L / Math.sqrt(3) * 1.5 : motif === 'chevron' ? L * Math.SQRT1_2 * 2 : L, sy = motif === 'hex' ? L : motif === 'chevron' ? W / Math.SQRT1_2 : W; for (const fx of [0, .5]) for (const fy of [0, .5]) { const ox = RW / 2 - sx * fx, oy = RH / 2 + sy * fy; cands.push([tester(ox, oy), ox, oy]); } cands.sort((a, b) => b[0] - a[0]); x0 = cands[0][1]; y0 = cands[0][2]; }
    const tiles = gen(x0, y0); tiles.forEach((t) => { const cx = t.poly.reduce((s, p) => s + p[0], 0) / t.poly.length, cy = t.poly.reduce((s, p) => s + p[1], 0) / t.poly.length; t.cx = cx; t.cy = cy; t.dist = Math.hypot(cx - x0, cy - y0); }); tiles.sort((a, b) => a.dist - b.dist);
    return { tiles, x0, y0 };
  }

  // ---------- dessin ----------
  let cur = CAR[0], motif = 'droite', jointW = 3, jointC = '#A9ABA6', centre = false, pose = null, t0 = 0, anim = 0, imgs = [];
  function images() { imgs = []; for (let v = 0; v < 4; v++) { const w = Math.ceil(cur.L * S) + 2, h = Math.ceil(cur.W * S) + 2, c2 = document.createElement('canvas'); c2.width = motif === 'hex' ? Math.ceil(cur.L * S * 1.3) : w; c2.height = motif === 'hex' ? c2.width : h; dessinerCarreau(cur, c2.getContext('2d'), c2.width, c2.height, v); imgs.push(c2); } }
  function fond() { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, CW, CH); x.fillStyle = '#E9E8E2'; salle(x); x.fill(); }
  function murs() {
    x.strokeStyle = '#1E2638'; x.lineWidth = 14; x.lineJoin = 'miter'; salle(x); x.stroke();
    x.fillStyle = '#FFFFFF'; x.fillRect(...P(PORTE.x, RH - 1), PORTE.w * S, 16); x.strokeStyle = '#1E2638'; x.lineWidth = 2; x.beginPath(); const [px, py] = P(PORTE.x, RH); x.moveTo(px, py + 8); x.arc(px, py + 8, PORTE.w * S, -Math.PI / 2, 0); x.stroke();
    x.fillStyle = '#FFFFFF'; x.fillRect(OX - 9, OY + 100 * S, 18, 130 * S); x.strokeStyle = '#1E2638'; x.lineWidth = 2; x.strokeRect(OX - 9, OY + 100 * S, 18, 130 * S); x.beginPath(); x.moveTo(OX, OY + 100 * S); x.lineTo(OX, OY + 230 * S); x.stroke();
    x.fillStyle = '#C9C7BE'; x.fillRect(...P(NOTCH.x + 4, 4), NOTCH.w * S - 8, NOTCH.h * S - 8);
    const fs = Math.max(22, Math.round(11 * CW / (cv.clientWidth || CW))); x.fillStyle = '#1E2638'; x.font = `600 ${fs}px "Albert Sans", sans-serif`; x.textAlign = 'center'; x.fillText('placard', ...P(NOTCH.x + NOTCH.w / 2, NOTCH.h / 2 + 3)); x.fillText('porte', ...P(PORTE.x + PORTE.w / 2, RH + 12 + fs / S)); x.save(); x.translate(...P(-16, 165)); x.rotate(-Math.PI / 2); x.fillText('fenêtre', 0, 0); x.restore();
    x.font = `italic ${fs}px "Young Serif", serif`; x.fillText('4,04 m', ...P(RW / 2, -14)); x.save(); x.translate(...P(RW + 26, RH / 2)); x.rotate(Math.PI / 2); x.fillText('3,12 m', 0, 0); x.restore();
  }
  function rendu(n) {
    fond(); x.save(); salle(x); x.clip(); x.fillStyle = jointC; salle(x); x.fill();
    const tl = pose.tiles, now = performance.now();
    for (let i = 0; i < Math.min(n, tl.length); i++) { const t = tl[i], k = reduce ? 1 : Math.min(1, (now - t0 - i * stepMs) / 220); if (k <= 0) continue;
      x.save(); x.globalAlpha = Math.min(1, k * 1.4); x.beginPath(); t.poly.forEach(([a, b], q) => (q ? x.lineTo(...P(a, b)) : x.moveTo(...P(a, b)))); x.closePath(); x.clip();
      const [cx, cy] = P(t.cx, t.cy), sc = .85 + .15 * k; x.translate(cx, cy - (1 - k) * 18); x.rotate(-t.ang); x.scale(sc, sc); const im = imgs[((t.k % 4) + 4) % 4]; x.drawImage(im, -im.width / 2, -im.height / 2);
      x.restore();
      if (t.d.mince && k >= 1) { x.fillStyle = 'rgba(201,58,46,.55)'; x.beginPath(); t.poly.forEach(([a, b], q) => (q ? x.lineTo(...P(a, b)) : x.moveTo(...P(a, b)))); x.closePath(); x.fill(); }
    }
    x.restore();
    const [sx0, sy0] = P(pose.x0, pose.y0); x.strokeStyle = '#2D4F9E'; x.lineWidth = 4; x.beginPath(); x.arc(sx0, sy0, 12, 0, 7); x.stroke();
    murs();
  }
  let stepMs = 6, raf = 0;
  function animer() { if (!pose) return; cancelAnimationFrame(raf); t0 = performance.now(); const n = pose.tiles.length; stepMs = Math.min(12, 2400 / n); const go = () => { const shown = Math.ceil((performance.now() - t0) / stepMs); rendu(shown); if (shown < n + 40 && !reduce) raf = requestAnimationFrame(go); else rendu(n + 1e6); }; go(); }

  // ---------- la commande ----------
  function commande() {
    const tl = pose.tiles, n = tl.length, coupes = tl.filter((t) => t.d.coupe).length, minces = tl.filter((t) => t.d.mince).length, chute = MOTIFS[motif][1];
    const aireC = cur.id === 'hex' ? (3 * Math.sqrt(3) / 2) * (cur.L / Math.sqrt(3)) ** 2 : cur.L * cur.W, aCmd = SURF * (1 + chute), nCmd = Math.ceil((aCmd * 10000) / aireC);
    const jkg = cur.id === 'hex' ? 1.2 * jointW / 3 : ((cur.L * 10 + cur.W * 10) / (cur.L * 10 * cur.W * 10)) * jointW * cur.ep * 1.6, colle = Math.ceil((SURF * cur.colle) / 25), joint = Math.max(1, Math.ceil((SURF * jkg) / 5));
    const poseM2 = cur.pose + MOTIFS[motif][2], prix = aCmd * cur.four + SURF * poseM2 + colle * 28 + joint * 22, jours = Math.ceil(SURF / (cur.prod * (motif === 'diag' ? .75 : motif === 'chevron' ? .7 : 1))) + 1;
    $('#q-surf').textContent = fr(SURF, 1) + ' m²'; $('#q-n').textContent = fr(n); $('#q-coupes').textContent = `${coupes}${minces ? `, dont ${minces} trop fines` : ''}`; $('#q-cmd').textContent = `${fr(nCmd)} carreaux, ${fr(aCmd, 1)}\u00a0m² (+${Math.round(chute * 100)}\u00a0%)`;
    $('#q-colle').textContent = `${colle} sac${colle > 1 ? 's' : ''} de 25\u00a0kg, ${joint} sac${joint > 1 ? 's' : ''} de joint`; $('#q-jours').textContent = `${jours} jours`;
    $('#q-prix').textContent = `${fr(Math.round(prix * .95 / 10) * 10)} à ${fr(Math.round(prix * 1.08 / 10) * 10)} €`;
    const cons = $('#q-conseil'); cons.classList.toggle('ok', !minces);
    cons.textContent = motif === 'demi' && cur.id === 'grand' ? 'Décalé de moitié, un grand format « tuile » : le milieu bombé du carreau tombe sur le bord du voisin. On reste au tiers.' : minces ? `${minces} coupe${minces > 1 ? 's' : ''} de moins de 5 cm : fragiles, elles se décollent et se voient. ${centre ? 'Même centré, ce motif en laisse : on décalerait d\'une demi-largeur sur place.' : 'Cochez « centrer le calepinage » pour voir la différence.'}` : centre ? 'Calepinage centré : coupes égales des deux côtés, aucune bande fine. C\'est ce qu\'on trace avant de coller le premier carreau.' : 'Pas de coupe trop fine avec ce départ.';
  }
  function tout(anime = true) { pose = poser(cur, motif, jointW, centre); images(); commande(); if (anime) animer(); else rendu(1e6); $('#fiche').innerHTML = `<b>${cur.nom}, ${cur.dim}.</b> ${cur.txt} Fourniture dès ${cur.four} € le m², pose ${cur.pose + MOTIFS[motif][2]} € le m².`; }

  // ---------- les choix ----------
  const boxC = $('#carreaux'), boxM = $('#motifs'), form = $('#choix');
  CAR.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'car'; b.setAttribute('aria-pressed', String(i === 0)); b.appendChild(vignette(c, 140)); b.insertAdjacentHTML('beforeend', `${c.nom}<small>${c.dim}</small>`); b.addEventListener('click', () => { cur = c; $$('.car').forEach((q, k) => q.setAttribute('aria-pressed', String(k === i))); if (!c.motifs.includes(motif)) motif = c.motifs[0]; majMotifs(); tout(); }); boxC.appendChild(b); });
  Object.entries(MOTIFS).forEach(([k, [nom, , , d]]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mot'; b.dataset.m = k; b.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="${d}" fill="none" stroke="#1E2638" stroke-width="1.6"/></svg>${nom}`; b.addEventListener('click', () => { motif = k; majMotifs(); tout(); }); boxM.appendChild(b); });
  function majMotifs() { $$('.mot').forEach((b) => { const ok = cur.motifs.includes(b.dataset.m); b.disabled = !ok; b.hidden = !ok; b.setAttribute('aria-pressed', String(b.dataset.m === motif)); }); }
  form.joint.addEventListener('input', () => { jointW = +form.joint.value; $('#o-joint').textContent = jointW + ' mm'; pose = poser(cur, motif, jointW, centre); commande(); rendu(1e6); });
  $$('.jcol').forEach((b) => b.addEventListener('click', () => { jointC = b.dataset.c; $$('.jcol').forEach((q) => q.setAttribute('aria-pressed', String(q === b))); rendu(1e6); }));
  form.centre.addEventListener('change', () => { centre = form.centre.checked; tout(); });
  $('#reposer').addEventListener('click', () => tout());
  majMotifs();
  const go = () => tout(); if (document.fonts) document.fonts.ready.then(go); else go();
  let lw = cv.clientWidth; addEventListener('resize', () => { if (pose && cv.clientWidth !== lw) { lw = cv.clientWidth; rendu(1e6); } });
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { animer(); o.disconnect(); } }, { threshold: .3 }).observe(cv);

  // ---------- la douche en coupe ----------
  { const svg = $('#douche'), txt = $('#cd-texte'), g = $('#dc-carreaux'), NS = 'http://www.w3.org/2000/svg';
    const pente = (xp) => (xp < 450 ? 246 + (xp - 40) * (26 / 390) : 272 - (xp - 470) * (34 / 390));
    for (let xp = 40; xp < 860; xp += 42) { if (xp > 410 && xp < 480) continue; const x2 = Math.min(xp + 40, 860), y1 = pente(xp), y2 = pente(x2); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', `M${xp} ${y1}L${x2} ${y2}L${x2} ${y2 - 10}L${xp} ${y1 - 10}Z`); p.setAttribute('fill', '#2F6E6A'); p.setAttribute('stroke', '#E8E6DF'); p.setAttribute('stroke-width', 2); g.appendChild(p); }
    const T = [['Le plancher', 'Bois ou béton. Le bois bouge : on y ajoute des plaques de support adaptées avant tout le reste.'], ['La forme de pente', 'Une chape qui descend de 1 à 2 % vers le siphon. Sans pente, l\'eau stagne dans les joints et finit par passer.'], ['L\'étanchéité', 'Une natte ou une résine liquide, remontée de 10 cm sur les murs, avec des bandes d\'angle et une collerette autour du siphon. C\'est elle qui protège le plafond du dessous, pas le carrelage.'], ['La colle', 'Une colle déformable, étalée au peigne, en double encollage pour les formats de plus de 30 cm.'], ['Le carrelage', 'Des petits formats suivent mieux les pentes. Un carreau antidérapant pour pieds nus, et un joint époxy qui ne boit pas l\'eau.'], ['Le siphon', 'Raccordé à l\'étanchéité par sa collerette. C\'est le point qu\'on vérifie deux fois, avec le plombier.']];
    // sur téléphone : la coupe est agrandie en hauteur et les couches se choisissent dans une liste
    const liste = $('#cd-liste'), COUL = ['url(#hach)', '#CFC9B7', '#2D4F9E', '#B9B7AF', '#2F6E6A', '#C9CED4'];
    T.forEach(([nom], i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = `<i aria-hidden="true" style="background:${i ? COUL[i] : 'repeating-linear-gradient(45deg,#9A9C98 0 2px,#fff 2px 6px)'}"></i>${nom}`; b.addEventListener('click', () => show(i)); liste.appendChild(b); });
    const mq = matchMedia('(max-width: 640px)'), cadre = () => { svg.setAttribute('viewBox', mq.matches ? '30 228 470 118' : '20 196 860 170'); svg.setAttribute('preserveAspectRatio', mq.matches ? 'none' : 'xMidYMid meet'); };
    mq.addEventListener('change', cadre); cadre();
    const show = (i) => { svg.classList.add('focus'); $$('.cd', svg).forEach((c) => c.classList.toggle('on', +c.dataset.c === i)); $$('button', liste).forEach((b, k) => b.setAttribute('aria-pressed', String(k === i))); txt.innerHTML = `<h3>${T[i][0]}</h3><p>${T[i][1]}</p>`; };
    $$('.cd', svg).forEach((c) => { c.setAttribute('tabindex', 0); c.setAttribute('role', 'button'); c.setAttribute('aria-label', T[+c.dataset.c][0]); c.addEventListener('click', () => show(+c.dataset.c)); c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(+c.dataset.c); } }); });
    show(2); }

  // ---------- formulaire ----------
  { const f = $('#form'), m = $('#fmsg'); f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; } const joint = f.joindre.checked ? ` Votre choix est joint : ${cur.nom.toLowerCase()} ${cur.dim}, pose ${MOTIFS[motif][0].toLowerCase()}.` : ''; m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Yann vous rappelle pour fixer la visite.${joint} (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
  // ---------- menu mobile ----------
  { const btn = document.querySelector('.menu-btn'), nav = document.getElementById(btn.getAttribute('aria-controls')), hd = btn.closest('header');
    const ouvert = () => btn.getAttribute('aria-expanded') === 'true';
    const fermer = (rendreFocus) => { hd.classList.remove('menu-ouvert'); btn.setAttribute('aria-expanded', 'false'); if (rendreFocus) btn.focus(); };
    btn.addEventListener('click', () => { if (ouvert()) { fermer(false); return; } hd.classList.add('menu-ouvert'); btn.setAttribute('aria-expanded', 'true'); const a = nav.querySelector('a'); if (a) a.focus(); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a') && ouvert()) fermer(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) fermer(true); });
    document.addEventListener('click', (e) => { if (ouvert() && !hd.contains(e.target)) fermer(false); });
    addEventListener('resize', () => { if (ouvert() && getComputedStyle(btn).display === 'none') fermer(false); }); }
  window.__carreau = { choisir: (i) => $$('.car')[i].click(), motif: (m) => $(`.mot[data-m="${m}"]`).click(), centrer: (v) => { form.centre.checked = v; form.centre.dispatchEvent(new Event('change')); } };
})();
