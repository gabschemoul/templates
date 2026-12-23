// Petites éphémérides de L'Œil nu : soleil, lune, planètes, nuit noire. Précision d'une fraction de degré, assez pour l'œil nu.
(function (g) {
  const D = Math.PI / 180, LAT = 44.66, LON = 3.04, S = Math.sin, C = Math.cos, m = (x) => ((x % 360) + 360) % 360;
  const jd = (t) => +t / 864e5 + 2440587.5;
  const eq = (la, be, T) => { const e = (23.4393 - .013 * T) * D; la *= D; be *= D; return [m(Math.atan2(S(la) * C(e) - Math.tan(be) * S(e), C(la)) / D), Math.asin(S(be) * C(e) + C(be) * S(e) * S(la)) / D]; };
  const tsl = (t) => m(280.46061837 + 360.98564736629 * (jd(t) - 2451545) + LON);
  const soleil = (t) => { const n = jd(t) - 2451545, T = n / 36525, M = m(357.529 + .98560028 * n) * D, L = m(280.459 + .98564736 * n) + 1.915 * S(M) + .02 * S(2 * M); return { la: m(L), eq: eq(L, 0, T) }; };
  const lune = (t) => {
    const T = (jd(t) - 2451545) / 36525, L = m(218.3165 + 481267.8813 * T), d = m(297.8502 + 445267.1115 * T) * D, M = m(357.5291 + 35999.0503 * T) * D, A = m(134.9634 + 477198.8676 * T) * D, F = m(93.2721 + 483202.0175 * T) * D;
    const la = L + 6.289 * S(A) + 1.274 * S(2 * d - A) + .658 * S(2 * d) + .214 * S(2 * A) - .186 * S(M) - .114 * S(2 * F) + .059 * S(2 * d - 2 * A) + .057 * S(2 * d - M - A) + .053 * S(2 * d + A) + .046 * S(2 * d - M) - .041 * S(M - A) - .035 * S(d) - .03 * S(M + A);
    const be = 5.128 * S(F) + .281 * S(A + F) + .278 * S(A - F) + .173 * S(2 * d - F) + .055 * S(2 * d - A + F) + .046 * S(2 * d - A - F) + .033 * S(2 * d + F);
    const age = m(la - soleil(t).la); return { eq: eq(la, be, T), age, part: (1 - C(age * D)) / 2 };
  };
  const EL = { terre: [1.00000261, .00000562, .01671123, -.00004392, -.00001531, -.01294668, 100.46457166, 35999.37244981, 102.93768193, .32327364, 0, 0], Vénus: [.72333566, .0000039, .00677672, -.00004107, 3.39467605, -.0007889, 181.9790995, 58517.81538729, 131.60246718, .00268329, 76.67984255, -.27769418], Mars: [1.52371034, .00001847, .0933941, .00007882, 1.84969142, -.00813131, -4.55343205, 19140.30268499, -23.94362959, .44441088, 49.55953891, -.29257343], Jupiter: [5.202887, -.00011607, .04838624, -.00013253, 1.30439695, -.00183714, 34.39644051, 3034.74612775, 14.72847983, .21252668, 100.47390909, .20469106], Saturne: [9.53667594, -.0012506, .05386179, -.00050991, 2.48599187, .00193609, 49.95424423, 1222.49362201, 92.59887831, -.41897216, 113.66242448, -.28867794] };
  const helio = (e, T) => { const v = [0, 2, 4, 6, 8, 10].map((i) => e[i] + e[i + 1] * T), [a, ex, I, L, w, O] = v, M = m(L - w) * D; let E = M; for (let i = 0; i < 6; i++) E = M + ex * S(E); const x = a * (C(E) - ex), y = a * Math.sqrt(1 - ex * ex) * S(E), o = (w - O) * D, i = I * D, n = O * D; return [(C(o) * C(n) - S(o) * S(n) * C(i)) * x + (-S(o) * C(n) - C(o) * S(n) * C(i)) * y, (C(o) * S(n) + S(o) * C(n) * C(i)) * x + (-S(o) * S(n) + C(o) * C(n) * C(i)) * y, S(o) * S(i) * x + C(o) * S(i) * y]; };
  const planetes = (t) => { const T = (jd(t) - 2451545) / 36525, z = helio(EL.terre, T); return ['Vénus', 'Mars', 'Jupiter', 'Saturne'].map((n) => { const p = helio(EL[n], T), x = p[0] - z[0], y = p[1] - z[1], w = p[2] - z[2]; return { n, eq: eq(m(Math.atan2(y, x) / D), Math.atan2(w, Math.hypot(x, y)) / D, T) }; }); };
  const alt = ([ra, de], t) => { const h = (tsl(t) - ra) * D; return Math.asin(S(LAT * D) * S(de * D) + C(LAT * D) * C(de * D) * C(h)) / D; };
  // décalage de Paris (heure d'été comprise), en heures
  const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  const decal = (t) => { const p = {}; for (const x of fmt.formatToParts(t)) p[x.type] = +x.value; return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(+t / 6e4) * 6e4) / 36e5); };
  // instant réel d'une heure de Paris, pour la nuit qui commence le jour j (h peut dépasser 24)
  const instant = (j, h) => { const u = Date.UTC(j.getUTCFullYear(), j.getUTCMonth(), j.getUTCDate()) + h * 36e5; return new Date(u - decal(new Date(u - 36e5)) * 36e5); };
  const hhmm = (t) => { const x = new Date(Math.round(+t / 6e4) * 6e4 + decal(t) * 36e5), h = x.getUTCHours(), n = x.getUTCMinutes(); return h + ' h' + (n ? ' ' + String(n).padStart(2, '0') : ''); };
  // la nuit qui suit le jour j : coucher, nuit noire, lune, heures sans lune
  const nuit = (j, pas = 5) => {
    const o = { sansLune: 0, noire: 0 }, a = instant(j, 14), N = 1200 / pas; let ps = 90, pl = null;
    for (let i = 0; i <= N; i++) {
      const t = new Date(+a + i * pas * 6e4), s = alt(soleil(t).eq, t), L = lune(t), l = alt(L.eq, t) - .1;
      if (ps > -.8 && s <= -.8) o.coucher = t; if (ps > -18 && s <= -18) o.debut = t; if (ps <= -18 && s > -18) o.fin = t; if (ps <= -.8 && s > -.8) o.lever = t;
      if (pl !== null) { if (pl < 0 && l >= 0) o.luneLever = t; if (pl >= 0 && l < 0) o.luneCoucher = t; }
      if (s <= -18) { o.noire += pas / 60; if (l < 0 || L.part < .08) o.sansLune += pas / 60; }
      ps = s; pl = l;
    }
    const mi = instant(j, 24), L = lune(mi); o.part = L.part; o.age = L.age; o.luneMinuit = alt(L.eq, mi); return o;
  };
  const phase = (a) => a < 8 || a > 352 ? 'nouvelle lune' : a < 82 ? 'premier croissant' : a < 98 ? 'premier quartier' : a < 172 ? 'lune gibbeuse' : a <= 188 ? 'pleine lune' : a < 262 ? 'lune gibbeuse' : a < 278 ? 'dernier quartier' : 'dernier croissant';
  g.Astro = { LAT, LON, D, tsl, soleil, lune, planetes, alt, instant, hhmm, nuit, phase, decal };
})(typeof window === 'undefined' ? globalThis : window);
