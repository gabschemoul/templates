// Géométrie d'une face de lunettes, en millimètres, lue par Node et par le navigateur.
// Une forme = 120 rayons autour du centre du verre : on passe de l'une à l'autre en les mélangeant.
const N = 120, TAU = Math.PI * 2;
const arrondi = (P, r) => { const S = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], q = (p, m) => { const d = Math.hypot(p[0] - b[0], p[1] - b[1]), t = Math.min(m / d, .5); return [b[0] + (p[0] - b[0]) * t, b[1] + (p[1] - b[1]) * t]; }, R = b[2] ?? r, s = q(a, R), e = q(c, R); for (let k = 0; k <= 10; k++) { const t = k / 10; S.push([(1 - t) ** 2 * s[0] + 2 * t * (1 - t) * b[0] + t * t * e[0], (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * b[1] + t * t * e[1]]); } } return S; };
const rayons = (S) => { const R = []; for (let i = 0; i < N; i++) { const t = i / N * TAU, dx = Math.cos(t), dy = Math.sin(t); let m = 0; for (let k = 0; k < S.length; k++) { const a = S[k], b = S[(k + 1) % S.length], ex = b[0] - a[0], ey = b[1] - a[1], D = dx * ey - dy * ex; if (Math.abs(D) < 1e-9) continue; const u = (a[0] * ey - a[1] * ex) / D, v = (a[0] * dy - a[1] * dx) / D; if (u > m && v >= -1e-6 && v <= 1.000001) m = u; } R[i] = m; } let g = 0; for (let i = 0; i < N; i++) g = Math.max(g, Math.abs(R[i] * Math.cos(i / N * TAU))); return R.map((x) => x / g); };
// x vers la tempe, y vers le bas, demi-largeur 1
export const FORMES = {
  pantos: rayons(arrondi([[-.8, -.86], [.86, -.9], [1.06, -.2], [.62, .92], [-.5, .96], [-1.02, 0]], .62)),
  ronde: rayons(Array.from({ length: 48 }, (_, i) => [Math.cos(i / 48 * TAU), .965 * Math.sin(i / 48 * TAU)])),
  carree: rayons(arrondi([[-.94, -.78], [1.02, -.84], [.96, .8], [-.86, .82]], .5)),
  rectangle: rayons(arrondi([[-.95, -.6], [1.03, -.66], [.98, .62], [-.86, .64]], .38)),
  hexagone: rayons(arrondi([[-.52, -.86], [.56, -.88], [1.04, -.04], [.58, .84], [-.5, .84], [-1.02, 0]], .22)),
  papillon: rayons(arrondi([[-.86, -.5], [.2, -.72], [1.2, -.98, .34], [.92, .62], [-.3, .84], [-1, .28]], .56)),
  pilote: rayons(arrondi([[-.92, -.74], [.96, -.84], [1.06, -.05], [.46, .94], [-.4, .8], [-1, .02]], .52)),
};
export const NOMS = { pantos: 'Pantos', ronde: 'Ronde', carree: 'Carrée', rectangle: 'Rectangulaire', hexagone: 'Hexagonale', papillon: 'Papillon', pilote: 'Pilote' };
export const cle = (nom) => Object.keys(NOMS).find((k) => NOMS[k] === nom) || 'pantos';
export const mele = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const contour = (R, w, d, cx, s, f) => { const L = []; for (let i = 0; i < N; i++) { const t = i / N * TAU, r = R[i] * w / 2 + (typeof d === 'function' ? d(t) : d); L.push(f(cx + s * r * Math.cos(t), r * Math.sin(t))); } return s < 0 ? L.reverse() : L; };
// g = { R, verre, pont, k (pixels par mm), x, y, a (angle) }
const place = (g) => { const c = Math.cos(g.a || 0) * (g.k || 1), s = Math.sin(g.a || 0) * (g.k || 1); return (x, y) => [(g.x || 0) + x * c - y * s, (g.y || 0) + x * s + y * c]; };
export const entraxe = (g) => (g.verre + g.pont) / 2;
export const verres = (g, d = 0) => { const f = place(g), e = entraxe(g); return [contour(g.R, g.verre, d, -e, -1, f), contour(g.R, g.verre, d, e, 1, f)]; };
// les morceaux de la face, élargis de D millimètres : cercles, pont, tenons
export function morceaux(g, D = 0) {
  const f = place(g), e = entraxe(g), jante = (t) => 3.3 + 1.5 * Math.max(0, -Math.sin(t)) + 1.1 * Math.max(0, Math.cos(t + .7)) + D, S = [contour(g.R, g.verre, jante, -e, -1, f), contour(g.R, g.verre, jante, e, 1, f)];
  const y0 = -.25 * g.verre * g.R[Math.round(N * .75)], h = 7.4 + D, xi = g.pont / 2 + 6, P = [];
  // le haut du pont rejoint le bord du cercle, sans cran
  let yr = 0, m = 1e9; for (let i = 60; i < N; i++) { const t = i / N * TAU, r = g.R[i] * g.verre / 2 + jante(t), q = Math.abs(e + r * Math.cos(t) - xi); if (q < m) { m = q; yr = r * Math.sin(t); } }
  const ym = y0 - h / 2 + .8, ye = Math.max(y0 - h / 2 - 1.6, yr + .5);
  for (let i = 0; i <= 20; i++) { const x = -xi + 2 * xi * i / 20, u = x / xi; P.push(f(x, Math.max(ym, ye - 1) + (ye - Math.max(ym, ye - 1)) * u * u)); }
  for (let i = 20; i >= 0; i--) { const x = -xi + 2 * xi * i / 20, u = x / xi; P.push(f(x, y0 + h / 2 + 8 * u ** 4 - 1.1 * (1 - u * u))); } S.push(P);
  const t = -.2 * g.verre * g.R[Math.round(N * .75)], i = Math.round(N * .955), xt = e + g.R[i] * Math.cos(i / N * TAU) * g.verre / 2;
  for (const s of [-1, 1]) { const Q = [[-7, -5.2 - D * .5], [3.6 + D, -5.6 - D * .5], [6.8 + D, -4.6], [7.4 + D, -2.6], [7.4 + D, 1.4], [6.2 + D, 3], [3.4 + D, 3.8], [1.2 + D, 6.4], [-1, 11]].map(([x, y]) => f(s * (xt + x), y + t)); S.push(s < 0 ? Q.reverse() : Q); }
  return S;
}
export const d = (L, n = 1) => L.map((P) => 'M' + P.map((p) => p[0].toFixed(n) + ' ' + p[1].toFixed(n)).join('L') + 'Z').join('');
export const chemin = (g, m = 0) => d(verres(g, m));
export const largeur = (g) => 2 * g.verre + g.pont;
// dessine la face dans un canevas 2D ; motif = CanvasPattern ou couleur
export function face(c, g, D, motif, o = {}) {
  const trace = (P) => { P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  c.save(); if (o.ombre) { c.shadowColor = 'rgba(27,15,10,.42)'; c.shadowBlur = 3.4 * g.k * o.dpr; c.shadowOffsetY = 1.7 * g.k * o.dpr; } c.beginPath(); morceaux(g, D).forEach(trace); c.fillStyle = motif; c.fill('nonzero'); c.restore();
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); verres(g).forEach(trace); c.fill(); c.globalCompositeOperation = 'source-over';
  if (o.arete) { c.beginPath(); verres(g, .35).forEach(trace); c.lineWidth = .55 * g.k; c.strokeStyle = `rgba(255,214,186,${o.arete})`; c.stroke(); }
}
let n = 0;
// la même face en SVG, en millimètres (gabarit, icônes, version sans JavaScript)
export function svg(g, { fond = '#1b0f0a', cls = 'gab', marge = 2, titre = '' } = {}) {
  const w = largeur(g) + 18 + marge * 2, h = g.verre * 1.0 + 12 + marge * 2, id = 'g' + ++n; return `<svg class="${cls}" viewBox="${(-w / 2).toFixed(1)} ${(-h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" style="--w:${w.toFixed(1)}"${titre ? ` role="img" aria-label="${titre}"` : ' aria-hidden="true"'}><mask id="${id}"><path d="${d(morceaux(g), 2)}" fill="#fff"/><path d="${d(verres(g), 2)}" fill="#000"/></mask><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="${fond}" mask="url(#${id})"/></svg>`;
}
export const icone = (k, v = 48, p = 18) => { const g = { R: FORMES[k], verre: v, pont: p }; return `<svg class="ico" viewBox="-62 -29 124 58" aria-hidden="true"><path d="${d(verres(g))}"/><path d="M${-p / 2 - .5} ${-6}Q0 ${-11} ${p / 2 + .5} -6"/></svg>`; };
