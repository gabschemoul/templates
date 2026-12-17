// Mini-jeu « Calepinage » : séjour en L (cotes en cm), format de carreau et décalage de grille ;
// on compte carreaux entiers, coupes et bandes trop fines (moins d’un tiers du carreau).
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const NS = 'http://www.w3.org/2000/svg', S = 1; // 1 cm = 1 unité SVG
  // pièce en L : rectangle 420 × 240 + rectangle 260 × 120 dessous (cm)
  const R = [[0, 0, 420, 240], [0, 240, 260, 120]];
  const contour = 'M0 0H420V240H260V360H0Z';
  box.querySelector('[data-clip]').setAttribute('d', contour); box.querySelector('[data-mur]').setAttribute('d', contour);
  const g = box.querySelector('[data-tiles]');
  const ent = box.querySelector('[data-entiers]'), cou = box.querySelector('[data-coupes]'), fin = box.querySelector('[data-fines]'), msg = box.querySelector('.cp-msg');
  const X = box.querySelector('[data-x]'), Y = box.querySelector('[data-y]');
  let fmt = '45', best = {};
  const inter = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const draw = () => {
    const tw = fmt === 'r' ? 60 : +fmt, th = fmt === 'r' ? 30 : +fmt;
    const ox = -(+X.value / 100) * tw, oy = -(+Y.value / 100) * th;
    g.innerHTML = ''; let e = 0, c = 0, f = 0;
    for (let y = oy; y < 360; y += th) for (let x = ox; x < 420; x += tw) {
      const t = [x, y, tw, th]; const a = R.reduce((s, r) => s + inter(t, r), 0); if (a <= 0) continue;
      const full = Math.abs(a - tw * th) < .5;
      // largeur et hauteur réellement visibles de la coupe
      const vis = R.map((r) => [Math.max(0, Math.min(x + tw, r[0] + r[2]) - Math.max(x, r[0])), Math.max(0, Math.min(y + th, r[1] + r[3]) - Math.max(y, r[1]))]).filter(([w, h]) => w > 0 && h > 0);
      const thin = !full && vis.some(([w, h]) => w < tw / 3 || h < th / 3);
      const rc = document.createElementNS(NS, 'rect'); rc.setAttribute('x', x); rc.setAttribute('y', y); rc.setAttribute('width', tw); rc.setAttribute('height', th);
      rc.setAttribute('class', 'tile' + (full ? '' : thin ? ' fine' : ' coupe')); g.appendChild(rc);
      if (full) e++; else { c++; if (thin) f++; }
    }
    ent.textContent = e; cou.textContent = c; fin.textContent = f;
    const k = fmt; const score = f * 100 + c;
    if (!(k in best) || score < best[k]) best[k] = score;
    msg.textContent = f === 0 ? (c <= best[k] ? `Aucune bande fine, ${c} coupes : c’est le calepinage qu’on poserait.` : `Aucune bande fine. Essayez de réduire encore les coupes.`) : `${f} bande${f > 1 ? 's' : ''} trop fine${f > 1 ? 's' : ''} (en rouge) : elles se cassent à la découpe et se voient. Décalez la grille.`;
  };
  box.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => { fmt = b.dataset.f; box.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }));
  [X, Y].forEach((i) => i.addEventListener('input', draw));
  draw();
})();
