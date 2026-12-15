// Atelier Outremer : la chambre à repeindre au rouleau, le nuancier qui repeint la page, le calcul au m².
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TEINTES = [
    ['Outremer', '#1F3FA8', 'Le nom de l\'atelier. Le pigment venait de l\'outre-mer, par le port.'],
    ['Bleu de Sormiou', '#2C7DA0', 'L\'eau de la calanque, à trois mètres de fond.'],
    ['Vert Véronèse', '#3F8E6E', 'Les volets du Panier, quand ils sont repeints de frais.'],
    ['Jaune de l\'Estaque', '#E3B23C', 'Les façades que Cézanne regardait depuis la colline.'],
    ['Vermillon', '#D9452B', 'La coque des pointus du Vallon des Auffes.'],
    ['Rose du Panier', '#E7A2A6', 'Les façades de la rue du Panier, délavées par le soleil.'],
    ['Ocre jaune', '#D6A44A', 'Les enduits à la chaux des bastides d\'Allauch.'],
    ['Blanc de Cassis', '#F2EFE6', 'La pierre de Cassis, un blanc qui tient la lumière de midi.'],
    ['Gris Frioul', '#A7AAA4', 'Le calcaire des îles, en fin d\'après-midi.'],
    ['Terre d\'ombre', '#6B5244', 'Les tomettes anciennes, quand on les cire.'],
  ];
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, f = (c) => (c <= .04 ? c / 12.9 : ((c + .055) / 1.055) ** 2.4); return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const texteSur = (hex) => (lum(hex) > .28 ? '#16181D' : '#F7F6F2');
  let teinte = 0, finition = 0, soir = false, outil = 'enduit';

  // ---------- la pièce ----------
  const cv = $('#piece'), x = cv.getContext('2d'), W = 1400, H = 860;
  const BACK = [[300, 120], [1100, 120], [1100, 640], [300, 640]], LEFT = [[0, 0], [300, 120], [300, 640], [0, 860]], RIGHT = [[1100, 120], [1400, 0], [1400, 860], [1100, 640]];
  const WIN = [[1170, 175], [1330, 113], [1330, 620], [1170, 600]];
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const poly = (g, p) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
  const inPoly = (px, py, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const surMur = (px, py) => (inPoly(px, py, BACK) || inPoly(px, py, LEFT) || inPoly(px, py, RIGHT)) && !inPoly(px, py, WIN);
  let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  // fond fixe : plafond, sol en tomettes, fenêtre et vue
  const [bg, b] = mk();
  { const gc = b.createLinearGradient(0, 0, 0, 120); gc.addColorStop(0, '#E9E6DE'); gc.addColorStop(1, '#F4F2EC'); b.fillStyle = gc; poly(b, [[0, 0], [1400, 0], [1100, 120], [300, 120]]); b.fill();
    // tomettes : motif plat, puis projeté ligne par ligne
    const [tm, t] = mk(800, 800); t.fillStyle = '#7C3A22'; t.fillRect(0, 0, 800, 800); const R = 26, hx = R * Math.sqrt(3);
    for (let row = -1; row < 22; row++) for (let col = -1; col < 18; col++) { const cx = col * hx + (row % 2 ? hx / 2 : 0), cy = row * R * 1.5; t.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; t.lineTo(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2)); } t.closePath(); const v = rnd(); t.fillStyle = `hsl(${12 + v * 8},${48 + v * 10}%,${36 + v * 10}%)`; t.fill(); }
    for (let y = 640; y < H; y++) { const k = (y - 640) / (H - 640), z = 1 / (1 + k * 2.2), xl = 300 - 300 * k, xr = 1100 + 300 * k, sy = 800 - (1 - z) * 0 - (z * 760) % 800; b.drawImage(tm, 0, Math.max(0, Math.min(799, (1 - z) * 790)), 800, 1, xl, y, xr - xl, 1.2); }
    const sh = b.createLinearGradient(0, 640, 0, H); sh.addColorStop(0, 'rgba(0,0,0,.28)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = sh; poly(b, [[300, 640], [1100, 640], [1400, 860], [0, 860]]); b.fill();
    // la vue : ciel, mer, Notre-Dame-de-la-Garde au loin
    b.save(); poly(b, WIN); b.clip(); const sk = b.createLinearGradient(0, 110, 0, 620); sk.addColorStop(0, '#7FB6E3'); sk.addColorStop(.55, '#CFE6F5'); sk.addColorStop(.56, '#2F6FA0'); sk.addColorStop(1, '#245C88'); b.fillStyle = sk; b.fillRect(1160, 100, 180, 530);
    b.fillStyle = '#E9DCC4'; b.fillRect(1180, 330, 150, 60); b.fillStyle = '#D8C7A8'; for (let i = 0; i < 9; i++) b.fillRect(1180 + i * 17, 300 + (i % 3) * 10, 13, 40); b.fillStyle = '#C9B48E'; b.beginPath(); b.moveTo(1265, 250); b.lineTo(1272, 300); b.lineTo(1258, 300); b.fill(); b.fillRect(1262, 240, 3, 12); b.restore();
    b.strokeStyle = '#F4F2EC'; b.lineWidth = 12; poly(b, WIN); b.stroke(); b.lineWidth = 7; b.beginPath(); b.moveTo(1250, 144); b.lineTo(1250, 610); b.stroke(); for (const y of [0.33, 0.66]) { b.beginPath(); b.moveTo(1170, 175 + (600 - 175) * y); b.lineTo(1330, 113 + (620 - 113) * y); b.stroke(); }
    // tache de soleil au sol
    b.fillStyle = 'rgba(255,236,190,.28)'; poly(b, [[1060, 700], [1250, 690], [1150, 860], [860, 860]]); b.fill();
  }
  // le mur d'avant : vieille peinture jaunie, auréoles
  const [base, bx] = mk();
  { bx.fillStyle = '#D6C9AE'; bx.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { bx.globalAlpha = .06 + rnd() * .08; bx.fillStyle = rnd() < .5 ? '#BFA77F' : '#E6DCC6'; bx.beginPath(); bx.ellipse(rnd() * W, rnd() * H, 40 + rnd() * 160, 30 + rnd() * 120, rnd() * 3, 0, 7); bx.fill(); } bx.globalAlpha = .12; bx.fillStyle = '#9C8A66'; bx.beginPath(); bx.ellipse(470, 210, 120, 60, 0, 0, 7); bx.fill(); bx.globalAlpha = 1; bx.fillStyle = '#E8E1D0'; bx.fillRect(820, 250, 140, 190); }
  // défauts : deux trous de cheville, un éclat, une fissure
  const defauts = [{ x: 650, y: 330, r: 9, k: 'trou' }, { x: 690, y: 336, r: 8, k: 'trou' }, { x: 960, y: 520, r: 18, k: 'eclat' }, { x: 150, y: 260, k: 'fissure', path: [[120, 160], [138, 210], [128, 250], [160, 300], [150, 350], [178, 410], [170, 450]] }].map((d) => ({ ...d, rebouche: false, anim: 0 }));
  // la peinture et le compte des couches
  const [paint, p] = mk(), CELL = 10, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL), couches = new Uint8Array(GW * GH), dernier = new Int32Array(GW * GH).fill(-1);
  const murs = []; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (surMur(i * CELL + 5, j * CELL + 5)) murs.push(j * GW + i);
  let motif = null;
  function nouveauMotif() { const [c, g] = mk(96, 96), col = TEINTES[teinte][1]; g.fillStyle = col; g.fillRect(0, 0, 96, 96); for (let i = 0; i < 900; i++) { g.globalAlpha = .05 + rnd() * .08; g.fillStyle = rnd() < .5 ? '#000' : '#fff'; g.fillRect(rnd() * 96, rnd() * 96, 1 + rnd() * 2, 1 + rnd() * 2); } g.globalAlpha = 1; motif = p.createPattern(c, 'repeat'); }
  const clipMurs = (g) => { g.beginPath(); for (const q of [BACK, LEFT, RIGHT]) { q.forEach(([a, b2], i) => (i ? g.lineTo(a, b2) : g.moveTo(a, b2))); g.closePath(); } WIN.slice().reverse().forEach(([a, b2], i) => (i ? g.lineTo(a, b2) : g.moveTo(a, b2))); g.closePath(); g.clip('evenodd'); };
  let trait = 0, passeSurTrou = false;
  function tampon(px, py) {
    const ci = Math.floor(px / CELL), cj = Math.floor(py / CELL), c = couches[Math.max(0, Math.min(GH - 1, cj)) * GW + Math.max(0, Math.min(GW - 1, ci))];
    const prem = dernier[cj * GW + ci] === trait ? Math.max(0, c - 1) : c, alpha = [.5, .78, .9][Math.min(2, prem)];
    p.save(); clipMurs(p); p.globalAlpha = alpha; p.fillStyle = motif; const w = 128, h = 20; p.beginPath(); p.roundRect(px - w / 2, py - h / 2, w, h, 6); p.fill();
    p.globalAlpha = alpha * .35; p.fillRect(px - w / 2, py - h / 2 - 3, w, 3); p.fillRect(px - w / 2, py + h / 2, w, 3); p.restore();
    for (let j = Math.floor((py - h / 2) / CELL); j <= Math.floor((py + h / 2) / CELL); j++) for (let i = Math.floor((px - w / 2) / CELL); i <= Math.floor((px + w / 2) / CELL); i++) { if (i < 0 || j < 0 || i >= GW || j >= GH) continue; const k = j * GW + i; if (dernier[k] !== trait) { dernier[k] = trait; if (couches[k] < 3) couches[k]++; } }
    for (const d of defauts) if (!d.rebouche && Math.hypot(d.x - px, (d.y ?? 300) - py) < 60) passeSurTrou = true;
  }
  const couchesA = (px, py) => couches[Math.floor(py / CELL) * GW + Math.floor(px / CELL)] || 0;

  function dessiner(pt) {
    x.clearRect(0, 0, W, H); x.drawImage(bg, 0, 0);
    x.save(); clipMurs(x); x.drawImage(base, 0, 0); x.drawImage(paint, 0, 0);
    // défauts et rebouchages, vus à travers la peinture
    for (const d of defauts) {
      if (d.k === 'fissure') { const c = couchesA(d.path[3][0], d.path[3][1]); if (!d.rebouche) { x.strokeStyle = 'rgba(70,55,40,.85)'; x.lineWidth = 3; x.beginPath(); d.path.forEach(([a, b2], i) => (i ? x.lineTo(a, b2) : x.moveTo(a, b2))); x.stroke(); } else { x.strokeStyle = `rgba(250,248,242,${[1, .45, 0, 0][c] * Math.min(1, d.anim)})`; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); d.path.forEach(([a, b2], i) => (i ? x.lineTo(a, b2) : x.moveTo(a, b2))); x.stroke(); } continue; }
      const c = couchesA(d.x, d.y);
      if (!d.rebouche) { x.fillStyle = 'rgba(40,30,22,.9)'; x.beginPath(); if (d.k === 'eclat') { x.moveTo(d.x - 20, d.y - 6); x.lineTo(d.x + 4, d.y - 16); x.lineTo(d.x + 20, d.y + 4); x.lineTo(d.x - 2, d.y + 15); } else x.arc(d.x, d.y, d.r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(d.x - 2, d.y - 2, d.r * .4, 0, 7); x.fill(); }
      else { x.fillStyle = `rgba(250,248,242,${[1, .5, 0, 0][c] * Math.min(1, d.anim)})`; x.beginPath(); x.ellipse(d.x, d.y, d.r * 2.6 + 8, d.r * 1.6 + 6, -.2, 0, 7); x.fill(); }
    }
    // lumière : murs de côté plus sombres, reflet selon la finition, soir
    const ombre = (q, a0, a1, x0, x1) => { const g = x.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(20,15,10,${a0})`); g.addColorStop(1, `rgba(20,15,10,${a1})`); x.fillStyle = g; poly(x, q); x.fill(); };
    ombre(LEFT, .34, .14, 0, 300); ombre(BACK, .12, 0, 300, 1100); ombre(RIGHT, .02, .2, 1100, 1400);
    if (finition) { const g = x.createRadialGradient(1050, 330, 10, 1050, 330, 420); g.addColorStop(0, `rgba(255,255,255,${[0, .14, .3][finition]})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; poly(x, BACK); x.fill(); }
    x.restore();
    if (soir) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#E8B98A'; x.fillRect(0, 0, W, H); x.restore(); x.fillStyle = 'rgba(255,170,90,.12)'; poly(x, [[1000, 640], [1100, 560], [1100, 640]]); x.fill(); }
    // moulures, plinthes, arêtes
    x.strokeStyle = 'rgba(60,45,30,.35)'; x.lineWidth = 2; for (const [a, b2, c, d] of [[300, 120, 300, 640], [1100, 120, 1100, 640]]) { x.beginPath(); x.moveTo(a, b2); x.lineTo(c, d); x.stroke(); }
    x.fillStyle = '#F4F2EC'; poly(x, [[300, 120], [1100, 120], [1100, 138], [300, 138]]); x.fill(); poly(x, [[0, 0], [300, 120], [300, 138], [0, 22]]); x.fill(); poly(x, [[1100, 120], [1400, 0], [1400, 22], [1100, 138]]); x.fill();
    x.fillStyle = '#5A4636'; poly(x, [[300, 616], [1100, 616], [1100, 640], [300, 640]]); x.fill(); poly(x, [[0, 826], [300, 616], [300, 640], [0, 860]]); x.fill(); poly(x, [[1100, 616], [1400, 826], [1400, 860], [1100, 640]]); x.fill();
    // bâche et pot
    x.fillStyle = 'rgba(236,236,232,.95)'; x.beginPath(); x.moveTo(380, 700); x.bezierCurveTo(520, 680, 700, 720, 860, 700); x.lineTo(900, 860); x.lineTo(330, 860); x.closePath(); x.fill(); x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(400 + i * 90, 710); x.quadraticCurveTo(420 + i * 90, 780, 380 + i * 100, 860); x.stroke(); }
    x.fillStyle = '#C9CDD2'; x.fillRect(560, 740, 90, 100); x.fillStyle = TEINTES[teinte][1]; x.fillRect(560, 768, 90, 40); x.fillStyle = '#9CA2A9'; x.beginPath(); x.ellipse(605, 740, 45, 11, 0, 0, 7); x.fill();
    // l'outil sous le pointeur
    if (pt && surMur(pt.x, pt.y)) { x.save(); x.translate(pt.x, pt.y); if (outil === 'rouleau') { x.fillStyle = TEINTES[teinte][1]; x.fillRect(-64, -11, 128, 22); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(-64, -11, 128, 6); x.strokeStyle = '#333'; x.lineWidth = 5; x.beginPath(); x.moveTo(66, 0); x.lineTo(78, 0); x.lineTo(78, 40); x.lineTo(20, 60); x.lineTo(20, 140); x.stroke(); x.fillStyle = '#C9A227'; x.fillRect(12, 110, 16, 70); } else { x.rotate(-.5); x.fillStyle = '#C4CAD0'; x.beginPath(); x.moveTo(-40, -6); x.lineTo(40, -6); x.lineTo(30, 30); x.lineTo(-30, 30); x.closePath(); x.fill(); x.fillStyle = '#2B2D31'; x.fillRect(-8, 30, 16, 60); } x.restore(); }
  }

  // ---------- interactions ----------
  const consigne = $('#consigne'), cov = $('#cov'), covTxt = $('#cov-txt');
  const dire = (t) => { if (consigne.textContent !== t) consigne.textContent = t; };
  const point = (e) => { const r2 = cv.getBoundingClientRect(); return { x: ((e.clientX - r2.left) / r2.width) * W, y: ((e.clientY - r2.top) / r2.height) * H }; };
  let down = false, prev = null, survol = null, frameDemande = false;
  const redraw = () => { if (frameDemande) return; frameDemande = true; requestAnimationFrame(() => { frameDemande = false; dessiner(survol); }); };
  function couverture() { let n2 = 0; for (const k of murs) if (couches[k] >= 2) n2++; const pct = Math.round((n2 / murs.length) * 100); cov.style.width = pct + '%'; covTxt.textContent = `Murs repeints en deux couches : ${pct} %`; return pct; }
  function apresTrait() {
    const pct = couverture(), nonFaits = defauts.filter((d) => !d.rebouche).length;
    if (nonFaits && (passeSurTrou || pct > 92)) dire('Vous avez peint sur un trou sans le reboucher : il restera visible sous toutes les couches. Reprenez le couteau à enduire.');
    else if (pct > 92) dire('Fini, deux couches partout. 33 m² de murs comme ça, c\'est une journée de peintre, sans compter la préparation de la veille.');
    else if (pct > 40) dire('Deuxième couche : la couleur devient franche et les rebouchages disparaissent. Croisez les passes.');
    else dire('Première couche : le fond se voit encore, surtout sur les rebouchages qui boivent la peinture. Repassez quand c\'est fait partout.');
  }
  let attente = null; // au doigt : on attend de savoir si le geste est horizontal (peindre) ou vertical (défiler)
  cv.addEventListener('pointerdown', (e) => { const q = point(e); survol = q;
    if (e.pointerType === 'touch') { attente = { id: e.pointerId, q, x: e.clientX, y: e.clientY }; return; }
    agir(q, e); });
  function agir(q, e) {
    if (outil === 'enduit') { let touche = false; for (const d of defauts) { if (d.rebouche) continue; const near = d.k === 'fissure' ? d.path.some(([a, b2]) => Math.hypot(a - q.x, b2 - q.y) < 40) : Math.hypot(d.x - q.x, d.y - q.y) < 46; if (near) { d.rebouche = true; touche = true; const t0 = performance.now(); const an = (n) => { d.anim = Math.min(1, (n - t0) / 400); redraw(); if (d.anim < 1) requestAnimationFrame(an); }; requestAnimationFrame(an); } }
      const reste = defauts.filter((d) => !d.rebouche).length; if (touche) dire(reste ? `Rebouché à l'enduit. Encore ${reste} à faire.` : 'Tout est rebouché. En vrai, on laisse sécher une nuit et on ponce. Prenez le rouleau et choisissez une teinte.'); else dire('Les trous sont sur le mur du fond, l\'éclat près de la plinthe, la fissure sur le mur de gauche.'); if (!reste) setOutil('rouleau'); return; }
    if (!surMur(q.x, q.y)) return; down = true; trait++; passeSurTrou = false; prev = q; tampon(q.x, q.y); try { cv.setPointerCapture(e.pointerId); } catch (er) {} redraw(); }
  cv.addEventListener('pointermove', (e) => {
    if (attente && e.pointerId === attente.id) { const dx = e.clientX - attente.x, dy = e.clientY - attente.y;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { const a = attente; attente = null; if (outil === 'rouleau') agir(a.q, e); }
      else if (Math.abs(dy) > 8) attente = null;
      if (attente || !down) return; }
    const q = point(e); survol = q; if (down) { const d = Math.hypot(q.x - prev.x, q.y - prev.y), n = Math.max(1, Math.ceil(d / 7)); for (let k = 1; k <= n; k++) tampon(prev.x + (q.x - prev.x) * (k / n), prev.y + (q.y - prev.y) * (k / n)); prev = q; } redraw(); });
  const fin = () => { if (down) { down = false; apresTrait(); } };
  cv.addEventListener('pointerup', (e) => { if (attente && e.pointerId === attente.id) { const a = attente; attente = null; agir(a.q, e); fin(); return; } fin(); });
  cv.addEventListener('pointercancel', () => { attente = null; fin(); }); cv.addEventListener('pointerleave', () => { survol = null; redraw(); });
  function setOutil(o) { outil = o; $$('.outil').forEach((b2) => b2.setAttribute('aria-pressed', String(b2.dataset.o === o))); cv.style.cursor = o === 'rouleau' ? 'none' : 'pointer'; if (o === 'rouleau' && defauts.some((d) => !d.rebouche)) dire('Vous pouvez peindre tout de suite, mais regardez ce que deviennent les trous non rebouchés.'); else if (o === 'rouleau') dire('Glissez sur les murs, de haut en bas. Une passe, c\'est une couche.'); redraw(); }
  $$('.outil').forEach((b2) => b2.addEventListener('click', () => setOutil(b2.dataset.o)));
  $$('[name=fin]').forEach((i) => i.addEventListener('change', () => { finition = +i.value; dire(['Mat : il cache les petits défauts du mur, mais se lave mal.', 'Velours : un léger reflet près de la fenêtre. Le plus posé au séjour et dans les couloirs.', 'Satin : il se lave, mais en lumière rasante il montre chaque bosse.'][finition]); redraw(); }));
  $$('.lum').forEach((b2) => b2.addEventListener('click', () => { soir = b2.dataset.l === '1'; $$('.lum').forEach((x2) => x2.setAttribute('aria-pressed', String(x2 === b2))); dire(soir ? 'Le soir, la lumière jaune réchauffe tout. Les bleus virent au gris, les blancs crèment. On regarde toujours un échantillon aux deux heures.' : 'À midi, la lumière de Marseille écrase les teintes claires.'); redraw(); }));
  $('#reset').addEventListener('click', () => { p.clearRect(0, 0, W, H); couches.fill(0); dernier.fill(-1); defauts.forEach((d) => { d.rebouche = false; d.anim = 0; }); couverture(); setOutil('enduit'); dire('Touchez les trous et la fissure pour les reboucher. Peindre par-dessus sans reboucher, c\'est les garder.'); });

  // ---------- nuancier, et la page qui se repeint ----------
  const root = document.documentElement, tBox = $('#teintes'), puces = $('#puces');
  function choisir(i, depuis) { teinte = i; const [nom, hex] = TEINTES[i]; root.style.setProperty('--peinture', hex); root.style.setProperty('--peinture-t', texteSur(hex)); const clair = lum(hex) > .6; root.style.setProperty('--peinture-trait', clair ? '#8E8B82' : hex); root.style.setProperty('--peinture-contour', clair ? 'rgba(22,24,29,.3)' : 'transparent'); $('#nom-calcul').textContent = nom; $('meta[name=theme-color]').setAttribute('content', hex);
    $$('.teinte').forEach((b2, k) => b2.setAttribute('aria-pressed', String(k === i))); $$('.puce button').forEach((b2, k) => b2.setAttribute('aria-pressed', String(k === i))); nouveauMotif(); redraw();
    if (depuis === 'puce') dire(`${nom} chargé sur le rouleau. Remontez à la chambre pour l'essayer.`); }
  TEINTES.forEach(([nom, hex, pourquoi], i) => {
    const b2 = document.createElement('button'); b2.type = 'button'; b2.className = 'teinte'; b2.style.background = hex; b2.innerHTML = `<span>${nom}</span>`; b2.title = nom; b2.addEventListener('click', () => { choisir(i); if (outil !== 'rouleau') setOutil('rouleau'); }); tBox.appendChild(b2);
    const li = document.createElement('li'); li.className = 'puce'; li.innerHTML = `<button type="button"><span class="aplat" style="background:${hex}"></span><span class="txt"><b>${nom}</b><small>${pourquoi}</small></span></button>`; $('button', li).addEventListener('click', () => choisir(i, 'puce')); puces.appendChild(li);
  });
  choisir(0); couverture(); dessiner(null);

  // ---------- le calcul au m² ----------
  { const f = $('#calc'), fmt = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 }), eur = (n) => (Math.round(n / 10) * 10).toLocaleString('fr-FR') + ' €';
    const run = () => { const lo = +f.lo.value || 0, la = +f.la.value || 0, h = +f.h.value || 0, fe = +f.f.value || 0, etat = +f.etat.value, pl = f.plafond.checked, mo = f.moulures.checked;
      const tot = $('#r-total'); tot.classList.toggle('vide', !(lo > 0 && la > 0 && h > 0));
      if (!(lo > 0 && la > 0 && h > 0)) { ['#r-murs', '#r-plaf', '#r-litres', '#r-jours'].forEach((s) => { $(s).textContent = '?'; }); tot.textContent = 'Indiquez la longueur, la largeur et la hauteur.'; return; }
      const murs2 = Math.max(0, 2 * (lo + la) * h - 1.6 - fe * 2.2), plaf = pl ? lo * la : 0, PX = [[28, 33], [32, 38], [38, 46]][etat], PP = mo ? [36, 46] : [30, 38];
      const min = murs2 * PX[0] + plaf * PP[0], max = murs2 * PX[1] + plaf * PP[1], litres = Math.ceil(((murs2 + plaf) * 2) / 10), jours = Math.max(1, Math.round(((murs2 + plaf) / (etat === 2 ? 14 : 18)) * 2) / 2);
      $('#r-murs').textContent = fmt(murs2) + ' m²'; $('#r-plaf').textContent = pl ? fmt(plaf) + ' m²' : 'non'; $('#r-litres').textContent = `${litres} litres`; $('#r-jours').textContent = `${fmt(jours)} jour${jours > 1 ? 's' : ''}`; $('#r-total').textContent = `${eur(min)} à ${eur(max)}`; };
    f.addEventListener('input', run); f.addEventListener('change', run); run(); }

  // ---------- formulaire ----------
  { const f = $('#form'), m = $('#fmsg'); f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Rémi vous appelle pour fixer la visite. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
  // ---------- menu mobile ----------
  { const btn = document.querySelector('.menu-btn'), nav = document.getElementById(btn.getAttribute('aria-controls')), hd = btn.closest('header');
    const ouvert = () => btn.getAttribute('aria-expanded') === 'true';
    const fermer = (rendreFocus) => { hd.classList.remove('menu-ouvert'); btn.setAttribute('aria-expanded', 'false'); if (rendreFocus) btn.focus(); };
    btn.addEventListener('click', () => { if (ouvert()) { fermer(false); return; } hd.classList.add('menu-ouvert'); btn.setAttribute('aria-expanded', 'true'); const a = nav.querySelector('a'); if (a) a.focus(); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a') && ouvert()) fermer(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) fermer(true); });
    document.addEventListener('click', (e) => { if (ouvert() && !hd.contains(e.target)) fermer(false); });
    addEventListener('resize', () => { if (ouvert() && getComputedStyle(btn).display === 'none') fermer(false); }); }
  window.__atelier = { choisir, setOutil, peindre: (pts) => { trait++; pts.forEach(([a, b2]) => tampon(a, b2)); apresTrait(); redraw(); }, defauts };
})();
