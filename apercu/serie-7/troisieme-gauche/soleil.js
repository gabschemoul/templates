// Où est le soleil ? Position calculée pour Nancy, puis lumière projetée au sol par chaque fenêtre. Sert à la construction du site et dans le navigateur.
(function (R) {
  const rd = Math.PI / 180, LAT = 48.6921, LON = 6.1844;
  // heure légale française : +1 l'hiver, +2 entre le dernier dimanche de mars et celui d'octobre
  const decal = (a, m, j) => { const d = (mo) => { const x = new Date(Date.UTC(a, mo + 1, 0)); return x.getUTCDate() - x.getUTCDay(); }; if (m > 3 && m < 10) return 2; if (m === 3) return j >= d(2) ? 2 : 1; if (m === 10) return j < d(9) ? 2 : 1; return 1; };
  // date : [année, mois, jour], minutes légales depuis minuit. Rend [azimut depuis le nord, hauteur] en degrés
  function position([a, m, j], mn) {
    const t = Date.UTC(a, m - 1, j) / 864e5 + (mn - 60 * decal(a, m, j)) / 1440 - 10957.5, g = (357.529 + .98560028 * t) * rd, q = 280.459 + .98564736 * t, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rd, e = 23.439 * rd;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), de = Math.asin(Math.sin(e) * Math.sin(L)), st = ((18.697374558 + 24.06570982441908 * t) * 15 + LON) * rd, H = st - ra, la = LAT * rd;
    const h = Math.asin(Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H)), az = Math.atan2(-Math.sin(H), Math.tan(de) * Math.cos(la) - Math.sin(la) * Math.cos(H));
    return [((az / rd) % 360 + 360) % 360, h / rd];
  }
  const N = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] };
  const segment = (b, f) => { const [, x, y, w, h] = b.pieces[f[0]], [, c, o, l] = f; return c === 'h' ? [[x + o, y], [x + o + l, y]] : c === 'b' ? [[x + o, y + h], [x + o + l, y + h]] : c === 'g' ? [[x, y + o], [x, y + o + l]] : [[x + w, y + o], [x + w, y + o + l]]; };
  const coupe = (P, [x0, y0, x1, y1]) => { const f = (Q, dedans, inter) => { const o = []; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length], a = dedans(p), b = dedans(q); if (a) o.push(p); if (a !== b) o.push(inter(p, q)); }); return o; }, X = (v) => (p, q) => [v, p[1] + (q[1] - p[1]) * (v - p[0]) / (q[0] - p[0])], Y = (v) => (p, q) => [p[0] + (q[0] - p[0]) * (v - p[1]) / (q[1] - p[1]), v]; let Q = f(P, (p) => p[0] >= x0, X(x0)); if (Q.length) Q = f(Q, (p) => p[0] <= x1, X(x1)); if (Q.length) Q = f(Q, (p) => p[1] >= y0, Y(y0)); if (Q.length) Q = f(Q, (p) => p[1] <= y1, Y(y1)); return Q; };
  const aire = (Q) => Math.abs(Q.reduce((s, p, i) => { const q = Q[(i + 1) % Q.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  // taches de lumière : [{i: pièce, Q: polygone, a: m²}]
  function taches(b, az, h) {
    if (h < 4) return []; const r = (az - b.nord) * rd, d = [-Math.sin(r), Math.cos(r)], c = 1 / Math.tan(h * rd), T = [];
    b.fen.forEach((f) => { const n = N[f[1]], k = d[0] * n[0] + d[1] * n[1]; if (k > -.06) return; const [A, B] = segment(b, f), bas = (f[4] ? .08 : .9) * c, ht = (b.hf || 2.5) * c, [, x, y, w, l] = b.pieces[f[0]], R = [x + .06, y + .06, x + w - .06, y + l - .06], jet = (u, v) => coupe([[A, u], [B, u], [B, v], [A, v]].map(([p, L]) => [p[0] + d[0] * L, p[1] + d[1] * L]), R);
      const F = jet(0, ht); if (F.length < 3) return; const Q = jet(bas, ht), a = Q.length > 2 ? aire(Q) : 0, bord = (p, q) => R.some((v, e) => Math.abs(p[e % 2] - v) < .001 && Math.abs(q[e % 2] - v) < .001 && e !== { g: 0, h: 1, d: 2, b: 3 }[f[1]]), M = F.map((p, i) => [p, F[(i + 1) % F.length]]).filter(([p, q]) => bord(p, q)), m = M.reduce((s, [p, q]) => s + Math.hypot(p[0] - q[0], p[1] - q[1]), 0); if (a > .2 || m > .3) T.push({ i: f[0], F, Q: a > .05 ? Q : null, M, a }); });
    return T;
  }
  // plage de soleil direct dans une pièce ce jour-là, en minutes
  function plages(b, date, i) { const P = []; let o = null; for (let m = 300; m <= 1320; m += 10) { const [az, h] = position(date, m), s = taches(b, az, h).some((t) => i == null || t.i === i); if (s && o == null) o = m; if (!s && o != null) { P.push([o, m - 10]); o = null; } } return P.filter(([a, z]) => z - a >= 20); }
  const heure = (m) => `${Math.floor(m / 60)} h${Math.round(m) % 60 ? ' ' + String(Math.round(m) % 60).padStart(2, '0') : ''}`;
  R.Soleil = { position, taches, plages, segment, heure };
})(typeof globalThis !== 'undefined' ? globalThis : window);
