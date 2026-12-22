// La pile. Un vrai mur de schiste, photographié puis découpé pierre par pierre (mur-donnees.js). Chaque pierre tombe à sa place, dans l'ordre où on la poserait : jamais avant celles qui la portent.
// Les lettres sont des corps pesants (Matter) qui se posent sur le dessus réel du mur.
(() => {
  const G = 3600, M = window.MUR;
  const trace = (q, s, ox, oy) => { const p = new Path2D(), n = q.length / 2, R = 5 * s; for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, x = q[i * 2] * s + ox, y = q[i * 2 + 1] * s + oy, dx = q[a * 2] * s + ox - x, dy = q[a * 2 + 1] * s + oy - y, ex = q[b * 2] * s + ox - x, ey = q[b * 2 + 1] * s + oy - y, k = Math.min(.5, R / Math.hypot(dx, dy)), l = Math.min(.5, R / Math.hypot(ex, ey)); i ? p.lineTo(x + dx * k, y + dy * k) : p.moveTo(x + dx * k, y + dy * k); p.quadraticCurveTo(x, y, x + ex * l, y + ey * l); } p.closePath(); return p; };
  const cadre = (l) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; l.forEach((q) => { for (let i = 0; i < q.length; i += 2) { a = Math.min(a, q[i]); c = Math.max(c, q[i]); b = Math.min(b, q[i + 1]); d = Math.max(d, q[i + 1]); } }); return [a, b, c, d]; };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

  class Pile {
    // o.vue(w, h) => { s, x } : échelle de la photo et point de la photo calé à gauche. o.max : nombre de pierres utiles.
    constructor(cv, img, o) { this.cv = cv; this.c = cv.getContext('2d'); this.img = img; this.o = o; this.n = 0; this.but = 0; this.fin = 0; this.sec = 0; this.poser = null; this.taille(); }
    taille() {
      const { cv, o } = this, W = this.w = cv.clientWidth, H = this.h = cv.clientHeight, d = this.d = Math.min(devicePixelRatio || 1, o.dpr || 1.75), v = o.vue(W, H), s = v.s, ox = -v.x * s, oy = H - M.h * s + (v.y || 0); this.s = s; this.ox = ox; this.oy = oy; cv.width = Math.round(W * d); cv.height = Math.round(H * d); this.mur = toile(W * d, H * d); this.mc = this.mur.getContext('2d');
      const av = this.p; this.p = []; const e = (this.img.naturalWidth || this.img.width) / M.w;
      M.p.forEach(([q, js]) => { const b = cadre([q]); if (b[2] * s + ox < -2 || b[0] * s + ox > W + 2) return; const P = { q, x: b[0] * s + ox, y: b[1] * s + oy, l: (b[2] - b[0]) * s, k: (b[3] - b[1]) * s, on: 0, t0: 0, T: 1 }; if (P.y + P.k < -4) return; P.sp = this.decoupe([q], b, e); if (js.length) { const bj = cadre(js); P.j = this.decoupe(js, bj, e); P.jx = bj[0] * s + ox; P.jy = bj[1] * s + oy; } P.D = P.y + P.k + 60; P.T = Math.sqrt(2 * P.D / G); P.r = ((this.p.length * 137.5) % 2 - 1) * .16; this.p.push(P); });
      if (av) { const f = this.p.length / av.length; this.n = this.but = Math.min(this.p.length, Math.round(this.but * f)); this.p.forEach((P, i) => { P.on = i < this.n ? 2 : 0; }); } this.refais();
    }
    decoupe(qs, b, e) { const k = this.s * this.d, m = 2, c = toile((b[2] - b[0]) * k + m * 2, (b[3] - b[1]) * k + m * 2), x = c.getContext('2d'); qs.forEach((q) => { x.save(); x.clip(trace(q, k, m - b[0] * k, m - b[1] * k)); x.drawImage(this.img, b[0] * e, b[1] * e, (b[2] - b[0]) * e, (b[3] - b[1]) * e, m, m, (b[2] - b[0]) * k, (b[3] - b[1]) * k); x.restore(); }); return c; }
    colle(P) { const d = this.d, c = this.mc; if (P.j) c.drawImage(P.j, P.jx * d - 2, P.jy * d - 2); c.drawImage(P.sp, P.x * d - 2, P.y * d - 2); }
    refais() { this.mc.clearRect(0, 0, this.mur.width, this.mur.height); this.p.forEach((P) => { if (P.on === 2) this.colle(P); }); }
    // hauteur du mur au point x si n pierres sont posées
    // ligne d'appui d'un objet à fond plat posé entre x et x + l : l'arête de l'enveloppe du mur qui passe sous son centre
    appui(x, l, n) { const p = Array.from({ length: 13 }, (_, i) => { const X = x + l * i / 12; return [X, this.haut(Math.max(2, Math.min(this.w - 2, X)), n)]; }), h = []; p.forEach((q) => { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) <= 0) h.pop(); else break; } h.push(q); }); const c = x + l / 2, i = Math.max(1, h.findIndex((q) => q[0] >= c)), [a, b] = [h[i - 1], h[i]], k = Math.max(-.15, Math.min(.15, (b[1] - a[1]) / (b[0] - a[0]))), y = Math.min(a[1] + (c - a[0]) * k, b[1] + (c - b[0]) * k); return [y - l / 2 * k, y + l / 2 * k]; }
    haut(x, n = this.but) { const X = (x - this.ox) / this.s; let y = 1e9; for (let i = 0; i < n; i++) { const q = this.p[i].q, m = q.length / 2; for (let a = 0; a < m; a++) { const b = (a + 1) % m, x1 = q[a * 2], x2 = q[b * 2]; if ((x1 <= X) !== (x2 <= X)) { const t = (X - x1) / (x2 - x1); y = Math.min(y, q[a * 2 + 1] + t * (q[b * 2 + 1] - q[a * 2 + 1])); } } } return y > 1e8 ? this.h : y * this.s + this.oy; }
    // nombre de pierres pour que le mur atteigne en moyenne la fraction f de l'écran
    pour(f) { for (let n = 1; n <= this.p.length; n++) { let m = 0; for (let i = 0; i < 24; i++) m += Math.min(this.h, this.haut((i + .5) / 24 * this.w, n)); if (this.h - m / 24 >= f * this.h) return n; } return this.p.length; }
    // le plus de pierres possible sans dépasser la fraction f de l'écran
    sousBarre(f) { let n = 0; for (const P of this.p) { if (P.y < this.h * (1 - f)) break; n++; } return n; }
    vers(n) { this.but = Math.max(0, Math.min(this.p.length, Math.round(n))); }
    tout() { this.p.forEach((P, i) => { P.on = i < this.but ? 2 : 0; }); this.n = this.but; this.refais(); this.sale = 1; }
    rend(t) {
      const { c, d, p } = this; t /= 1000; let bouge = 0;
      while (this.n < this.but) { const P = p[this.n]; if (P.on === 3) { P.on = 0; } this.fin = Math.max(t + P.T, this.fin + (this.but - this.n > 8 ? .035 : .085)); P.t0 = this.fin - P.T; P.on = 1; this.n++; }
      if (this.n > this.but) { let r = 0; while (this.n > this.but) { const P = p[--this.n]; if (P.on === 2) r = 1; P.on = 3; P.t0 = t + (r ? .02 * (this.n - this.but) : 0); } this.fin = 0; if (r) this.refais(); }
      const vol = p.filter((P) => P.on === 1 || P.on === 3); if (!vol.length && this.sec < .05 && !this.sale) return false;
      vol.forEach((P) => { if (P.on === 1 && t - P.t0 > P.T + .32) { P.on = 2; this.colle(P); } else if (P.on === 3 && t - P.t0 > .5) P.on = 0; });
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); const sy = this.sec * Math.sin(t * 90) * d; this.sec *= .86; c.drawImage(this.mur, 0, sy);
      vol.forEach((P) => { if (P.on !== 1 && P.on !== 3) return; bouge = 1; const u = t - P.t0; let y, r; if (P.on === 1) { if (u < 0) return; const f = Math.min(1, u / P.T), w = Math.max(0, u - P.T); y = -P.D * (1 - f * f); r = P.r * (1 - f); if (w > 0) { if (!P.tap) { P.tap = 1; this.sec = Math.min(2.4, this.sec + P.l * P.k / 5e4); } const g = Math.exp(-w * 13); r = Math.sin(w * 44) * .011 * g * Math.min(1, 260 / P.l); y = -Math.abs(Math.sin(w * 22)) * 5 * g; if (P.j) { c.globalAlpha = Math.min(1, w * 6); c.drawImage(P.j, P.jx * d - 2, P.jy * d - 2); c.globalAlpha = 1; } } } else { P.tap = 0; const f = Math.max(0, u) / .5; y = -P.D * f * f; r = P.r * f; }
        c.setTransform(1, 0, 0, 1, (P.x + P.l / 2) * d, (P.y + P.k / 2 + y) * d); c.rotate(r); c.drawImage(P.sp, -P.l / 2 * d - 2, -P.k / 2 * d - 2); }); c.setTransform(1, 0, 0, 1, 0, 0); this.sale = bouge; return true;
    }
  }

  // Lettres posées. rangs : du bas vers le haut, [{ t, x, h, e }] (texte, gauche, hauteur de capitale, espace entre lettres)
  class Lettres {
    constructor(pile, police, encre) { this.pile = pile; this.f = police; this.encre = encre; this.l = []; this.tenue = 1; }
    mesure(ch) { const c = this.pile.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = `200px ${this.f}`; const m = c.measureText(ch); c.restore(); return { g: -m.actualBoundingBoxLeft / 200, l: (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 200, a: m.actualBoundingBoxAscent / 200, b: m.actualBoundingBoxDescent / 200 }; }
    largeur(t, h, e) { const cap = this.mesure('I').a; let x = 0; [...t].forEach((ch) => { x += ch === ' ' ? h * .34 : this.mesure(ch).l * h / cap + e; }); return x - e; }
    monte(rangs, n) {
      const { Engine, Bodies, Body, Vertices, Composite } = Matter, P = this.pile; this.m = Engine.create({ enableSleeping: false, positionIterations: 10, velocityIterations: 8 }); this.m.gravity.scale = .0024; const w = this.m.world, sol = []; this.l = []; this.libre = 0; this.t = 0; this.acc = 0; this.der = 0; const pas = Math.max(26, Math.min(48, P.w / 30));
      for (let x = -pas * 8; x < P.w + pas * 8; x += pas) { const H = (q) => P.haut(Math.max(2, Math.min(P.w - 2, q)), n), a0 = H(x), b0 = H(x + pas) , a = a0 + 4, b = b0 + 4, v = [{ x, y: a }, { x: x + pas, y: b }, { x: x + pas, y: P.h + 300 }, { x, y: P.h + 300 }], c = Vertices.centre(v); sol.push(Bodies.fromVertices(c.x, c.y, [v], { isStatic: true, friction: 1, restitution: 0 })); } Composite.add(w, sol);
      [-60, P.w + 60].forEach((x, i) => sol.push(Bodies.rectangle(x + (i ? -5 : 5), P.h / 2 - 400, 120, P.h + 2400, { isStatic: true, friction: 0 }))); Composite.add(w, sol.slice(-2));
      const cap = this.mesure('I').a; rangs.forEach((r, ri) => { let x = r.x; [...r.t].forEach((ch, i) => { if (ch === ' ') { x += r.h * .34; return; } const g = this.mesure(ch), k = r.h / cap, l = g.l * k, h = (g.a + g.b) * k, cx = x + l / 2, y = -h * .7 - 30; if (!ri) { const [ya, yb] = P.appui(x, l, n), v = [{ x: x + 1, y: ya }, { x: x + l - 1, y: yb }, { x: x + l - 1, y: P.h + 400 }, { x: x + 1, y: P.h + 400 }], q = Vertices.centre(v); Composite.add(w, Bodies.fromVertices(q.x, q.y, [v], { isStatic: true, friction: 1, restitution: 0 })); } x += l + r.e; const o = { collisionFilter: { category: ri ? 4 : 2, mask: ri ? 3 : 5, group: 0 }, friction: .25, frictionStatic: .4, restitution: .04, density: .004, slop: .02 }; let b;
        if (ch === 'T') { b = Body.create({ parts: [Bodies.rectangle(cx, y - h * .345, l, h * .31, o), Bodies.rectangle(cx, y + h * .155, l * .46, h * .69, o)], ...o }); } else if (ch === 'A') { const v = [{ x: cx - l * .27, y: y - h / 2 }, { x: cx + l * .27, y: y - h / 2 }, { x: cx + l / 2, y: y + h / 2 }, { x: cx - l / 2, y: y + h / 2 }], q = Vertices.centre(v); b = Bodies.fromVertices(q.x, q.y, [v], o); } else b = Bodies.rectangle(cx, y, l, h, { ...o, chamfer: { radius: 'SC0365892'.includes(ch) ? h * .07 : 2 } });
        const L = { b, ch, dx: cx - b.position.x, dy: y - b.position.y, h: cx, k, g, H: h, quand: r.d + i * .075, dans: 0, r0: (((i * 7 + ri * 3) % 5) - 2) * .05 / Math.sqrt(this.tenue) }; this.l.push(L); }); }); this.on = 1;
    }
    tombe() { if (this.libre || !this.on) return; this.libre = 1; const { Body } = Matter; this.l.forEach((L, i) => { if (!L.dans) return; const b = L.b, s = (L.h / this.pile.w - .5) * 2; b.collisionFilter = { ...b.collisionFilter, mask: 0 }; b.parts.forEach((p) => { p.collisionFilter = { ...p.collisionFilter, mask: 0 }; }); Body.setVelocity(b, { x: s * 3.5 + ((i * 5) % 3 - 1) * 1.2, y: -5 - (i * 3) % 4 }); Body.setAngularVelocity(b, (((i * 37) % 7) / 3 - 1) * .07 + s * .03); }); }
    pas(t) {
      const { Engine, Body, Composite } = Matter; if (!this.der) this.der = t; let dt = Math.min(.05, t - this.der); this.der = t; this.acc += dt; let k = 0;
      while (this.acc >= 1 / 120 && k++ < 6) { this.acc -= 1 / 120; this.t += 1 / 120; this.l.forEach((L) => { if (!L.dans && !this.libre && this.t > L.quand) { L.dans = 1; Body.setAngle(L.b, L.r0); Body.setVelocity(L.b, { x: 0, y: 9 }); Composite.add(this.m.world, L.b); } if (L.dans && !this.libre && this.pris !== L) { const b = L.b; Body.setVelocity(b, { x: b.velocity.x * .93 + (L.h - L.dx - b.position.x) * .018, y: b.velocity.y }); Body.setAngularVelocity(b, (b.angularVelocity - b.angle * .003 * this.tenue) * (this.tenue > 1 ? .95 : 1)); } }); if (this.pris && this.main) { const b = this.pris.b; Body.setVelocity(b, { x: (this.main.x - b.position.x) * .22, y: (this.main.y - b.position.y) * .22 }); } Engine.update(this.m, 1000 / 120); } if (this.acc > .1) this.acc = 0;
      return this.l.some((L) => L.dans && L.b.position.y < this.pile.h + 600);
    }
    dessine() { const P = this.pile, c = P.c, d = P.d; c.fillStyle = this.encre; this.l.forEach((L) => { if (!L.dans) return; const b = L.b, a = b.angle; if (b.position.y > P.h + 500) return; c.setTransform(d, 0, 0, d, b.position.x * d, b.position.y * d); c.rotate(a); c.font = `${200}px ${this.f}`; const z = L.k / 200; c.scale(z, z); c.fillText(L.ch, (L.dx / z) - (L.g.g + L.g.l / 2) * 200, (L.dy / z) + (L.g.a - L.g.b) * 100); }); c.setTransform(1, 0, 0, 1, 0, 0); }
    prend(L) { this.pris = L; this.l.forEach((q) => q.b.parts.forEach((p) => { p.collisionFilter = { category: 2, mask: 7, group: 0 }; })); }
    sous(x, y) { return this.l.find((L) => L.dans && Matter.Bounds.contains(L.b.bounds, { x, y }) && L.b.parts.some((p) => Matter.Vertices.contains(p.vertices, { x, y }))); }
  }
  window.Pile = Pile; window.Lettres = Lettres;
})();
