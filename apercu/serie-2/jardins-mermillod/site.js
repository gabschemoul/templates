// Jardins Mermillod : courbes de niveau générées (bruit simple) et calcul des terrasses d'un talus.
(() => {
  // --- courbes de niveau de l'en-tête ---
  const topo = document.querySelector('.mh-topo g');
  if (topo) {
    const hill = (x, y) => {
      // trois collines + une pente générale, valeurs entre 0 et ~1
      const h = (cx, cy, r, a) => a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * r * r));
      return h(930, 220, 230, 1) + h(1080, 560, 180, .55) + h(260, 640, 260, .45) + (1 - y / 700) * .25 + x / 1200 * .15;
    };
    // marching squares grossier sur une grille
    const S = 14, W = 1200, H = 700, cols = Math.ceil(W / S) + 1, rows = Math.ceil(H / S) + 1;
    const v = []; for (let j = 0; j < rows; j++) { v[j] = []; for (let i = 0; i < cols; i++) v[j][i] = hill(i * S, j * S); }
    const lerp = (a, b, t) => a + (b - a) * t;
    let html = '';
    for (let k = 1; k < 26; k++) {
      const lv = k * 0.05; let d = '';
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], e = v[j + 1][i];
        const pts = [];
        const edge = (p, q, x1, y1, x2, y2) => { if ((p < lv) !== (q < lv)) { const t = (lv - p) / (q - p); pts.push([lerp(x1, x2, t), lerp(y1, y2, t)]); } };
        const x = i * S, y = j * S;
        edge(a, b, x, y, x + S, y); edge(b, c, x + S, y, x + S, y + S); edge(e, c, x, y + S, x + S, y + S); edge(a, e, x, y, x, y + S);
        if (pts.length >= 2) d += `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}L${pts[1][0].toFixed(1)} ${pts[1][1].toFixed(1)}`;
      }
      html += `<path class="${k % 5 === 0 ? 'maj' : ''}" d="${d}"/>`;
    }
    topo.innerHTML = html;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let t = 0; const svg = topo.ownerSVGElement;
      const drift = () => { t += 0.0025; svg.style.transform = `translate(${Math.sin(t) * 12}px, ${Math.cos(t * .8) * 8}px) scale(1.04)`; requestAnimationFrame(drift); };
      drift();
    }
  }
  // --- calcul des terrasses ---
  const fig = document.querySelector('.pente-fig svg'); if (!fig) return;
  const ip = document.querySelector('[data-i="p"]'), il = document.querySelector('[data-i="l"]');
  const op = document.querySelector('[data-o="p"]'), ol = document.querySelector('[data-o="l"]'), out = document.querySelector('[data-r-out]');
  const sol = fig.querySelector('.pf-sol'), ter = fig.querySelector('.pf-ter'), murs = fig.querySelector('.pf-murs'), cote = fig.querySelector('.pf-cote');
  const grid = fig.querySelector('.pf-grid');
  for (let x = 40; x <= 600; x += 40) grid.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="20" x2="${x}" y2="310"/>`);
  const fmt = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const draw = () => {
    const p = +ip.value / 100, L = +il.value, D = p * L; // dénivelé en m
    op.textContent = `${ip.value} %`; ol.textContent = `${L} m`;
    const n = Math.max(1, Math.ceil(D / 1)); // murets de 1 m maximum
    const hMur = D / n, lPal = L / n;
    // échelle : 560 px pour L, hauteur proportionnelle (bornée)
    const sx = 560 / L, sy = Math.min(560 / L, 250 / Math.max(D, .5));
    const X = (m) => 40 + m * sx, Y = (m) => 300 - m * sy;
    sol.setAttribute('d', `M${X(0)} ${Y(0)} L${X(L)} ${Y(D)}`);
    let d = `M${X(0)} ${Y(0)}`, mh = '';
    for (let k = 0; k < n; k++) {
      const x0 = k * lPal, hBas = k * hMur, hHaut = (k + 1) * hMur;
      d += ` L${X(x0)} ${Y(hHaut)} L${X(x0 + lPal)} ${Y(hHaut)}`;
      mh += `<rect x="${X(x0) - 5}" y="${Y(hHaut)}" width="10" height="${(hHaut - hBas) * sy}"/>`;
    }
    ter.setAttribute('d', d + ` L${X(L)} 310 L${X(0)} 310 Z`);
    murs.innerHTML = mh;
    cote.innerHTML = `<text x="${X(L) - 4}" y="${Y(D) - 10}" text-anchor="end">${fmt(D)} m de dénivelé</text>`;
    out.textContent = `${fmt(D)} m de dénivelé : ${n} muret${n > 1 ? 's' : ''} de ${fmt(hMur)} m, et ${n} palier${n > 1 ? 's' : ''} de ${fmt(lPal)} m de profondeur.${lPal < 2.5 ? ' Les paliers sont étroits : on prévoit plutôt des plantations couvre-sol sur une partie du talus.' : ''}`;
  };
  ip.addEventListener('input', draw); il.addEventListener('input', draw); draw();
})();
