// Marées de Roscoff, calcul harmonique approché (écart courant : moins d'un quart d'heure). Heures données à titre indicatif.
(function (g) {
  const R = Math.PI / 180, Z0 = 5.35;
  // ondes : amplitude (m), situation (degrés, temps universel), multiples de T s h p N p', terme fixe
  const O = [['M2', 2.685, 142.4, [2, -2, 2, 0], 0], ['S2', 1.005, 187.4, [2, 0, 0, 0], 0], ['N2', .533, 124.2, [2, -3, 2, 1], 0], ['K2', .285, 184.8, [2, 0, 2, 0], 0], ['NU2', .103, 119, [2, -3, 4, -1], 0], ['L2', .085, 137, [2, -1, 2, -1], 180], ['2N2', .068, 104, [2, -4, 2, 2], 0], ['MU2', .085, 133, [2, -4, 4, 0], 0], ['T2', .057, 180, [2, 0, -1, 0], 283], ['K1', .079, 78, [1, 0, 1, 0], 90], ['O1', .069, 330, [1, -2, 1, 0], -90], ['P1', .026, 70, [1, 0, -1, 0], -90], ['M4', .14, 134, [4, -4, 4, 0], 0], ['MS4', .09, 184, [4, -2, 2, 0], 0]];
  function hauteur(ms) {
    const j = (ms - Date.UTC(2000, 0, 1, 12)) / 864e5, c = j / 36525, T = ((ms / 864e5) % 1) * 360, s = 218.3165 + 481267.8813 * c, h = 280.4661 + 36000.7698 * c, p = 83.3532 + 4069.0137 * c, N = (125.0445 - 1934.1363 * c) * R;
    const f2 = 1 - .037 * Math.cos(N), u2 = -2.1 * Math.sin(N), fk = 1.024 + .286 * Math.cos(N), uk = -17.7 * Math.sin(N); let z = Z0;
    for (const [n, A, G, m, k] of O) { let f = 1, u = 0; if (/^(M2|N2|NU2|2N2|MU2|L2|MS4)$/.test(n)) { f = f2; u = u2; } else if (n === 'K2') { f = fk; u = uk; } else if (n === 'M4') { f = f2 * f2; u = 2 * u2; } else if (n === 'K1') { f = 1.006 + .115 * Math.cos(N); u = -8.9 * Math.sin(N); } else if (n === 'O1') { f = 1.009 + .187 * Math.cos(N); u = 10.8 * Math.sin(N); } z += f * A * Math.cos((m[0] * T + m[1] * s + m[2] * h + m[3] * p + k + u - G) * R); }
    return z;
  }
  // pleines et basses mers entre deux instants
  function etales(a, b) { const L = [], P = 6e5; let x = hauteur(a - P), y = hauteur(a); for (let t = a; t < b; t += P) { const z = hauteur(t + P); if ((y >= x && y > z) || (y <= x && y < z)) { const d = (x - z) / (2 * (x - 2 * y + z)); L.push({ t: t + d * P, h: y - (x - z) * d / 4, haute: y > z }); } x = y; y = z; } return L; }
  // fenêtres où la route est à sec (cote de la chaussée en mètres)
  function passages(a, b, cote) { const L = [], P = 3e5; let o = hauteur(a) < cote ? a : null; for (let t = a; t < b; t += P) { const y = hauteur(t), z = hauteur(t + P); if ((y < cote) !== (z < cote)) { const q = t + P * (cote - y) / (z - y); if (z < cote) o = q; else if (o !== null) { L.push([o, q]); o = null; } } } if (o !== null) L.push([o, b]); return L; }
  const F = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' }), heure = (t) => { const [h, m] = F.format(new Date(Math.round(t / 3e5) * 3e5)).split(':'); return `${+h}\u00a0h${m === '00' ? '' : '\u00a0' + m}`; };
  // minuit à Paris pour une date AAAA-MM-JJ
  const minuit = (iso) => { const u = Date.parse(iso + 'T00:00:00Z'); for (const d of [2, 1]) { const t = u - d * 36e5; if (+new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date(t)).slice(0, 2) === 0) return t; } return u - 36e5; };
  const M = { hauteur, etales, passages, heure, minuit }; if (typeof module !== 'undefined') module.exports = M; else g.Maree = M;
})(this);
