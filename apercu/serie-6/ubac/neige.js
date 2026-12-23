// La neige se pose sur les lettres et sur les rebords.
// Chaque ligne de texte devient un relief (le premier pixel plein de chaque colonne) ; la neige s'y accumule, glisse au-delà d'une certaine pente, et tombe quand on la touche.
(function (g) {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, doigt = matchMedia('(hover:none)').matches, DPR = Math.min(g.devicePixelRatio || 1, doigt ? 2 : 1.6);
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), alea = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const bruit = (x, k = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return alea(i + k * 57) * (1 - u) + alea(i + 1 + k * 57) * u; };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const mel = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), rgb = (c, a = 1) => `rgba(${c.join(',')},${a})`;

  // ep : épaisseur visée (en fraction du corps). pente : ce que la neige supporte. lisse : à quel point elle s'arrondit
  const ETATS = {
    poudreuse: { ep: .125, pente: 2.4, lisse: .3, bord: .34, haut: [250, 252, 253], bas: [150, 168, 180], ombre: [126, 145, 158], grain: .5, sec: 1 },
    neve: { ep: .13, pente: 1.5, lisse: .5, bord: .55, haut: [226, 236, 241], bas: [112, 138, 154], ombre: [92, 116, 131], grain: .16, sec: .25, strates: 1 },
    sel: { ep: .1, pente: .85, lisse: .2, bord: 0, haut: [244, 243, 240], bas: [170, 172, 172], ombre: [130, 134, 136], grain: 0, sec: .7, grains: 1 },
    redoux: { ep: .08, pente: 1.4, lisse: .6, bord: .2, haut: [246, 246, 244], bas: [158, 170, 176], ombre: [128, 142, 150], grain: .1, sec: .3, goutte: 1 },
    givre: { ep: 0, aiguilles: 1, haut: [240, 246, 249] },
    eau: { ep: 0, eau: 1 },
    fond: { ep: .1, pente: 1.4, lisse: .55, bord: .2, haut: [246, 246, 244], bas: [168, 172, 174], ombre: [138, 144, 148], grain: .1, sec: .3 },
    rebord: { ep: 0, pente: 1.5, lisse: .3, bord: .3, haut: [250, 252, 253], bas: [158, 175, 186], ombre: [132, 150, 162], grain: .4, sec: 1 },
  };
  const BANDES = {}, L = 48;
  const bandes = (cle) => {
    if (BANDES[cle]) return BANDES[cle]; const e = ETATS[cle], c = toile(L + 1, 64), x = c.getContext('2d');
    for (let i = 0; i <= L; i++) { const l = i / L, d = x.createLinearGradient(0, 0, 0, 64); d.addColorStop(0, rgb(mel(e.ombre, e.haut, .5 + l * .5))); d.addColorStop(.3, rgb(mel(e.ombre, e.haut, .3 + l * .58))); d.addColorStop(1, rgb(mel(e.bas, e.ombre, 1 - l * .75))); x.fillStyle = d; x.fillRect(i, 0, 1, 64); }
    return (BANDES[cle] = c);
  };
  let GRAIN = null; const grain = () => { if (GRAIN) return GRAIN; const c = toile(180, 180), x = c.getContext('2d'); for (let i = 0; i < 5200; i++) { const a = alea(i * 3), o = alea(i * 3 + 1), t = alea(i * 3 + 2); x.fillStyle = t > .5 ? `rgba(255,255,255,${.5 * alea(i + 9)})` : `rgba(96,118,134,${.34 * alea(i + 5)})`; x.fillRect(a * 180, o * 180, 1 + (t > .93), 1); } return (GRAIN = c); };
  let SEL = null; const cristaux = () => { if (SEL) return SEL; SEL = [0, 1, 2, 3].map((k) => { const c = toile(24, 24), x = c.getContext('2d'), n = 5 + k; x.translate(12, 12); x.beginPath(); for (let i = 0; i < n; i++) { const a = (i + alea(k * 9 + i) * .5) / n * 6.283, r = 8 + alea(k * 5 + i) * 3; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); const d = x.createLinearGradient(-7, -9, 6, 10); d.addColorStop(0, '#ffffff'); d.addColorStop(.5, '#dfe2e2'); d.addColorStop(1, '#8d9698'); x.fillStyle = d; x.fill(); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(-5, -4); x.lineTo(0, -7); x.lineTo(1, -1); x.closePath(); x.fill(); return c; }); return SEL; };
  const FLOC = {}; const flocon = (r, doux) => { const k = r + '-' + doux; if (FLOC[k]) return FLOC[k]; const t = Math.ceil(r * 2 + 4), c = toile(t, t), x = c.getContext('2d'), d = x.createRadialGradient(t / 2, t / 2, 0, t / 2, t / 2, r); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(doux ? .25 : .55, `rgba(250,252,253,${doux ? .55 : .9})`); d.addColorStop(1, 'rgba(244,248,250,0)'); x.fillStyle = d; x.fillRect(0, 0, t, t); return (FLOC[k] = c); };

  const CAPES = []; let air = null;

  class Cape {
    constructor(el, o = {}) {
      Object.assign(this, { el, cle: 'poudreuse', k: 1, plein: 0, fond: 0, vue: false, lance: false, actif: true, q: 0, t: 0, repos: 0, gouttes: [] }, o); this.e = ETATS[this.cle];
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; this.c = toile(1, 1); this.c.className = 'cape'; this.c.setAttribute('aria-hidden', 'true'); el.append(this.c); this.x = this.c.getContext('2d'); CAPES.push(this);
      new IntersectionObserver((V) => V.forEach((v) => { this.vue = v.isIntersecting; if (this.vue && !this.lance && !this.attend) this.lance = true; if (this.vue) this.actif = true; if (this.video) this.vue ? this.video.play().catch(() => {}) : this.video.pause(); }), { rootMargin: this.fixe ? '0px' : '-4% 0px -4%' }).observe(el);
      if (!doigt && !calme && !this.sage) { let p = null; const z = this.zone || el; z.addEventListener('pointermove', (ev) => { const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; if (p) this.souffle(x, y, x - p[0], y - p[1]); p = [x, y]; }); z.addEventListener('pointerleave', () => { p = null; }); } else if (doigt && !calme && !this.sage && !this.rebord) el.addEventListener('click', () => this.secoue());
      this.mesure(); this.cv = Promise.resolve();
    }
    // le relief : chaque ligne de texte est dessinée à part, on garde la première et la dernière ligne pleines de chaque colonne
    mesure() {
      const el = this.el, st = getComputedStyle(el), fs = this.fs = parseFloat(st.fontSize), w = el.offsetWidth, h = el.offsetHeight; if (!w) { this.lignes = []; return; } if (calme && !this.fond) this.plein = 1; this.w = w; this.h = h; this.ep = this.epx || this.e.ep * fs * this.k; this.M = Math.ceil(Math.max(10, fs * .06)); this.H = Math.ceil(this.ep * 2.1 + 10 + (this.e.aiguilles ? fs * .14 : 0)); this.B = this.fil ? this.fil + 3 : this.e.goutte || this.fond ? Math.round(Math.min(170, fs * .9 + 40)) : this.e.aiguilles ? Math.ceil(fs * .1) : 2;
      const W = Math.round((w + this.M * 2) * DPR), Hh = Math.round((h + this.H + this.B) * DPR); this.c.width = W; this.c.height = Hh; this.c.style.cssText = `position:absolute;left:${-this.M}px;top:${-this.H}px;width:${W / DPR}px;height:${Hh / DPR}px;pointer-events:none;max-width:none`;
      const vieux = this.lignes; this.lignes = []; this.W = W;
      if (this.rebord) { const top = new Float32Array(W).fill(NaN), a = Math.round((this.M + (this.ra || 0)) * DPR), b = Math.round((this.M + w - (this.ra || 0)) * DPR); for (let x = a; x < b; x++) top[x] = this.H * DPR + (this.fil ? Math.sin((x - a) / (b - a) * Math.PI) * this.fil * DPR : 0); this.ligne(top, null, vieux && vieux[0]); return; }
      const R = el.getBoundingClientRect(), ech = R.width / w || 1, tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ra = document.createRange(), Li = []; let n;
      const m = toile(W, Hh), x = m.getContext('2d', { willReadFrequently: true }); const police = () => { x.font = `${st.fontStyle} ${st.fontWeight} ${fs * DPR}px ${st.fontFamily}`; x.textBaseline = 'alphabetic'; }; police(); const asc = x.measureText('H').fontBoundingBoxAscent / DPR, maj = st.textTransform === 'uppercase';
      while ((n = tw.nextNode())) { const t = n.data; for (let i = 0; i < t.length; i++) { if (/\s/.test(t[i])) continue; ra.setStart(n, i); ra.setEnd(n, i + 1); const r = ra.getClientRects()[0]; if (!r || !r.width) continue; const lx = (r.left - R.left) / ech, ly = (r.top - R.top) / ech; let l = Li.find((o) => Math.abs(o.y - ly) < fs * .4); if (!l) Li.push((l = { y: ly, c: [] })); l.c.push([maj ? t[i].toUpperCase() : t[i], lx]); } }
      this.masque = null; const tout = this.e.aiguilles || this.e.eau ? toile(W, Hh) : null, tx = tout && tout.getContext('2d');
      Li.forEach((l, k) => {
        x.clearRect(0, 0, W, Hh); x.fillStyle = '#000'; l.c.forEach(([c, lx]) => x.fillText(c, (lx + this.M) * DPR, (l.y + asc + this.H) * DPR)); if (tx) { tx.drawImage(m, 0, 0); return; }
        const y0 = Math.max(0, Math.floor((l.y + this.H - fs * .1) * DPR)), hh = Math.min(Hh - y0, Math.ceil(fs * 1.35 * DPR)); if (hh < 2) return; const D = x.getImageData(0, y0, W, hh).data, top = new Float32Array(W).fill(NaN), bot = new Float32Array(W).fill(NaN);
        for (let cx = 0; cx < W; cx++) { for (let y = 0; y < hh; y++) { const a = D[(y * W + cx) * 4 + 3]; if (a > 127) { top[cx] = y0 + y - (y ? D[((y - 1) * W + cx) * 4 + 3] / 255 : 0); break; } } if (top[cx] === top[cx]) for (let y = hh - 1; y >= 0; y--) if (D[(y * W + cx) * 4 + 3] > 127) { bot[cx] = y0 + y + 1; break; } }
        this.ligne(top, bot, vieux && vieux[k]);
      });
      if (tout) { this.masque = tout; if (this.e.aiguilles) this.pousses(tx.getImageData(0, 0, W, Hh).data, W, Hh); } this.actif = true;
    }
    ligne(top, bot, avant) {
      const W = this.W, s = new Float32Array(W), hold = new Float32Array(W), lim = new Float32Array(W), segs = [], J = Math.max(2.4, this.fs * DPR * .012), ep = this.ep * DPR; let a = -1;
      for (let x = 0; x <= W; x++) { const ok = x < W && top[x] === top[x], lie = ok && x > 0 && top[x - 1] === top[x - 1] && Math.abs(top[x] - top[x - 1]) < J; if (a >= 0 && !lie) { if (x - a > 3) segs.push([a, x - 1]); a = -1; } if (ok && a < 0) a = x; }
      segs.forEach((g) => { const [p, q] = g; g.mg = p > 0 && top[p - 1] < top[p] - J; g.md = q < W - 1 && top[q + 1] < top[q] - J; for (let x = p; x <= q; x++) { const i = Math.max(p, x - 3), j = Math.min(q, x + 3), pe = Math.abs(top[j] - top[i]) / Math.max(1, j - i); hold[x] = (.62 + .76 * bruit(x / DPR / Math.max(14, this.fs * .16), this.graine || 1)) / (1 + Math.pow(pe * .75, 3)); } const w = q - p, S = Math.min(ep, w * (g.mg || g.md ? 3 : .8)), R = Math.max(2, Math.min(S * .85, w / 2)), be = this.e.bord; for (let x = p; x <= q; x++) { const d = Math.min(g.mg ? 1e9 : x - p, g.md ? 1e9 : q - x), u = 1 - Math.min(1, d / R), c = hold[x] * ep * (g.mg && g.md ? 1.7 : 1); lim[x] = Math.min(c, S * 1.15) * (be + (1 - be) * Math.sqrt(1 - u * u)); } });
      if (avant && avant.s.length === W) s.set(avant.s); else if (this.plein) segs.forEach(([p, q]) => { for (let x = p; x <= q; x++) s[x] = lim[x] * this.plein; });
      const l = { top, bot, s, lim, segs }; this.lignes.push(l); if (this.plein || calme) for (let i = 0; i < 26; i++) this.tasse(l);
      if (bot && (this.e.goutte || this.fond)) { const F = Math.round(this.fs * DPR * .05), P = []; for (let x = F; x < W - F; x += 2) { const y = bot[x]; if (y !== y) continue; let m = true; for (let k = -F; k <= F && m; k += 2) if (bot[x + k] > y) m = false; if (m && (!P.length || x - P[P.length - 1][0] > this.fs * DPR * .22)) P.push([x, y]); } P.sort((u, v) => alea(u[0]) - alea(v[0])); P.slice(0, 9).forEach(([x, y], i) => this.gouttes.push({ x: x + (alea(x) - .5) * F, y, t: -alea(x + 3) * 3.2 - i * .15, v: 0, d: 0 })); }
    }
    pousses(D, W, H) {
      const A = this.A = [], p = Math.max(3, Math.round(3.4 * DPR)), al = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : D[(y * W + x) * 4 + 3]), V = [-.83, -.56], fs = this.fs * DPR;
      for (let y = p; y < H - p; y += p) for (let x = p; x < W - p; x += p) { const xx = Math.round(x + (alea(x + y * 7) - .5) * p), yy = Math.round(y + (alea(y + x * 3) - .5) * p); if (al(xx, yy) < 128) continue; const b = 3, gx = al(xx - b, yy) - al(xx + b, yy) + (al(xx - b, yy - b) - al(xx + b, yy + b)) * .5, gy = al(xx, yy - b) - al(xx, yy + b) + (al(xx + b, yy - b) - al(xx - b, yy + b)) * .5, n = Math.hypot(gx, gy); if (n < 90) continue; const nx = -gx / n, ny = -gy / n, f = nx * V[0] + ny * V[1]; if (f < -.35 && alea(x * 5 + y) > .12) continue; const l = fs * (.022 + .115 * Math.pow(alea(x * 11 + y * 13), 2.2)) * (.35 + .75 * Math.max(0, f + .2)) * this.k; A.push({ x: xx, y: yy, a: Math.atan2(ny * .75 + V[1] * .5, nx * .75 + V[0] * .5) + (alea(x + y) - .5) * .7, l, r: alea(x * 2 + y * 9), v: 1 }); }
    }
    tasse(l) {
      const { top, s, segs } = l, m = this.e.pente, li = this.e.lisse; for (const g of segs) { const [a, b] = g;
        for (let x = a; x < b; x++) { const d = (s[x] - top[x]) - (s[x + 1] - top[x + 1]); if (d > m) { const q = Math.min(s[x], (d - m) * .5); s[x] -= q; s[x + 1] += q; } else if (d < -m) { const q = Math.min(s[x + 1], (-d - m) * .5); s[x + 1] -= q; s[x] += q; } }
        for (let x = b; x > a; x--) { const d = (s[x] - top[x]) - (s[x - 1] - top[x - 1]); if (d > m) { const q = Math.min(s[x], (d - m) * .5); s[x] -= q; s[x - 1] += q; } }
        for (let x = a + 1; x < b; x++) { const c = ((s[x - 1] - top[x - 1] + s[x + 1] - top[x + 1]) / 2 - (s[x] - top[x])) * li; s[x] = Math.max(0, s[x] + c); }
        if (l.lim) { const w = Math.min(b - a, 40); if (!g.mg) for (let x = a; x < a + w; x++) if (s[x] > l.lim[x] * 1.12) s[x] = l.lim[x] * 1.12; if (!g.md) for (let x = b; x > b - w; x--) if (s[x] > l.lim[x] * 1.12) s[x] = l.lim[x] * 1.12; } }
    }
    pas(dt) {
      if (!this.lance || !this.lignes) return; this.t += dt; const e = this.e; if (e.eau) return;
      if (e.aiguilles) { const q = this.q; this.q = Math.min(1, this.q + dt * .34); if (this.q !== q) this.actif = true; if (this.casse) { let r = 0; for (const a of this.A) if (a.v < 1) { a.v = Math.min(1, a.v + dt * .22); r = 1; } this.casse = r; this.actif = true; } return; }
      const fond = this.fond && this.t > (this.delai || .9), v = this.t < (this.elan || 5) && !this.fond ? this.vite || .55 : fond ? .42 : .16; this.repos = Math.max(0, this.repos - dt); const k = this.repos > 0 && !fond ? 0 : 1 - Math.exp(-dt * v); let ch = 0;
      if (!this.dort) for (const l of this.lignes) { for (const [a, b] of l.segs) for (let x = a; x <= b; x++) { const d = ((fond ? 0 : l.lim[x]) - l.s[x]) * k; if (d > 0 || fond || this.fond) { l.s[x] += d; const u = d < 0 ? -d : d; if (u > ch) ch = u; } } for (let i = 0; i < 4; i++) this.tasse(l); }
      if (ch > .004 || this.touche) { this.actif = true; this.touche = 0; } else if (!this.repos && this.t > 6 && !this.e.goutte) this.dort = true;
      if (this.gouttes.length && (e.goutte || fond)) { const G = 900 * DPR; for (const o of this.gouttes) { o.t += dt * (fond ? 1.5 : 1); if (o.t > 1.5) { o.v += G * dt; o.d += o.v * dt; if (o.y + o.d > this.c.height + 8) { o.t = fond && this.t > 9 ? -1e9 : -.4 - Math.random() * 2.6; o.v = o.d = 0; } } } this.actif = true; }
    }
    depose(x, q = 1) { const cx = Math.round((x + this.M) * DPR); for (const l of this.lignes) { if (!(l.top[cx] === l.top[cx])) continue; const r = Math.ceil(3 * DPR); for (let i = -r; i <= r; i++) { const k = cx + i; if (l.top[k] === l.top[k] && l.s[k] < this.ep * DPR * 1.7) l.s[k] += q * DPR * Math.exp(-i * i / (r * .9)); } this.touche = 1; return; } }
    // hauteur (en px css, dans le repère de l'élément) de la surface de neige sous un flocon
    sol(x) { const cx = Math.round((x + this.M) * DPR); for (const l of this.lignes || []) { const t = l.top[cx]; if (t === t) return (t - l.s[cx]) / DPR - this.H; } return null; }
    souffle(x, y, vx, vy, force = 1) {
      if (!this.lance || calme) return; if (this.A) { let n = 0; const X = (x + this.M) * DPR, Y = (y + this.H) * DPR, R = Math.max(30, this.fs * .16) * DPR; for (const a of this.A) { const d = Math.hypot(a.x - X, a.y - Y); if (d < R && a.v > .4 && alea(a.r * 99 + this.t) > .35) { a.v = 0; if (n++ < 14 && air) air.eclat(this, a.x / DPR - this.M, a.y / DPR - this.H, vx, vy); } } if (n) this.casse = 1; return; }
      const R = Math.max(26, this.fs * .11), v = Math.min(1, Math.hypot(vx, vy) / 14) * force; if (v < .05) return; for (const l of this.lignes) { const cx = (x + this.M) * DPR, r = R * DPR, a = Math.max(0, Math.round(cx - r * 2)), b = Math.min(this.W - 1, Math.round(cx + r * 2)); let vol = 0, my = 0, mx = 0;
        for (let i = a; i <= b; i++) { const s = l.s[i]; if (s < .6) continue; const dy = (y + this.H) * DPR - (l.top[i] - s / 2); if (Math.abs(dy) > r * 1.5) continue; const f = Math.exp(-Math.pow((i - cx) / r, 2) * 1.6) * .5 * v; l.s[i] -= s * f; vol += s * f; my += (l.top[i] - s) * s * f; mx += i * s * f; }
        if (vol > 2) { this.touche = 1; this.repos = 1.6; this.dort = false; if (air) air.poudre(this, mx / vol / DPR - this.M, my / vol / DPR - this.H, vol / DPR / DPR, vx, vy, R); } }
    }
    // la neige lâche entre deux abscisses (px css)
    lache(x0, x1) { if (calme || !this.lignes || !this.lance) return; for (const l of this.lignes) { let vol = 0, y = 0, n = 0; const a = Math.max(0, Math.round((x0 + this.M) * DPR)), b = Math.min(this.W - 1, Math.round((x1 + this.M) * DPR)); for (let i = a; i <= b; i++) { const s = l.s[i]; if (s < .4) continue; vol += s * .92; l.s[i] = s * .08; y += l.top[i]; n++; } if (n && air) { const p = 26; for (let x = x0; x < x1; x += p) air.poudre(this, x + p / 2, y / n / DPR - this.H, vol / DPR / DPR * p / (x1 - x0), (Math.random() - .5) * 3, 1.5, p); } if (n) this.touche = 1; } this.repos = 1.4; this.dort = false; }
    secoue() { if (!this.lignes) return; if (this.A) { this.A.forEach((a) => { if (alea(a.r * 7 + this.t) > .4) a.v = 0; }); this.casse = 1; return; } const p = Math.max(24, this.fs * .2); for (const l of this.lignes) for (const [a, b] of l.segs) for (let x = a; x < b; x += p * DPR) { const i = Math.round(x + alea(x) * p); let vol = 0; for (let k = i; k < Math.min(b, i + p * DPR); k++) { vol += l.s[k] * .85; l.s[k] *= .15; } if (vol > 3 && air) air.poudre(this, i / DPR - this.M, l.top[Math.min(b, i)] / DPR - this.H, vol / DPR / DPR, (alea(i) - .5) * 6, 2, p); } this.touche = 1; this.repos = 1.2; this.dort = false; }
    dessine() {
      if (!this.actif || !this.lance) return; const x = this.x, e = this.e, W = this.W; this.actif = false;
      if (e.eau) { const v = this.video; if (!v || v.readyState < 2 || !this.masque) { this.actif = true; return; } const H = this.c.height, r = Math.max(W / v.videoWidth, H / v.videoHeight * (this.zoom || 1)), w = v.videoWidth * r, h = v.videoHeight * r; x.globalCompositeOperation = 'copy'; x.drawImage(v, (W - w) / 2, (H - h) * .35, w, h); x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgb(104,126,134)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'destination-in'; x.drawImage(this.masque, 0, 0); if (!this.pret) { this.pret = 1; this.el.classList.add('mouille'); } this.actif = true; return; }
      x.clearRect(0, 0, W, this.c.height);
      if (e.aiguilles) { x.lineCap = 'round'; const Q = [new Path2D(), new Path2D()]; for (const a of this.A) { const q = borne(this.q * 1.8 - a.r * .8) * a.v; if (q < .03) continue; const l = a.l * q, P = Q[a.r > .5 ? 0 : 1], cx = Math.cos(a.a), cy = Math.sin(a.a); P.moveTo(a.x - cx * 2, a.y - cy * 2); P.lineTo(a.x + cx * l, a.y + cy * l); if (l > 5 * DPR) for (let k = 1; k < 5; k++) { const f = k / 5.4, b = l * .34 * (1 - f) * (.6 + alea(a.r * 40 + k)); if (b < 1) continue; const px = a.x + cx * l * f, py = a.y + cy * l * f; for (const s of [-1, 1]) { const an = a.a + s * .95; P.moveTo(px, py); P.lineTo(px + Math.cos(an) * b, py + Math.sin(an) * b); } } } x.strokeStyle = 'rgba(243,248,250,.95)'; x.lineWidth = Math.max(1, .8 * DPR); x.stroke(Q[0]); x.strokeStyle = 'rgba(205,220,229,.8)'; x.lineWidth = Math.max(.8, .6 * DPR); x.stroke(Q[1]); return; }
      const B = bandes(this.cle);
      for (const l of this.lignes) { const { top, s, segs } = l;
        if (e.grains) { const C = cristaux(), r = Math.max(2.2, this.fs * .013) * DPR; for (const [a, b] of segs) for (let i = a + r * .4, n = 0; i < b; i += r * 1.25, n++) { const cx = Math.min(b, Math.round(i)), h = s[cx], N = Math.ceil(h / (r * 1.15)); for (let j = 0; j < N; j++) { const u = alea(cx * 3.1 + j * 17.7), t = r * (1.9 + u * .9); x.drawImage(C[Math.floor(u * 3.99)], i + (alea(cx + j * 5) - .5) * r - t / 2, top[cx] - j * r * 1.15 - r * .8 - t / 2, t, t); } } continue; }
        for (const g of segs) { const [a, b] = g, om = borne(this.fs * .012, 1.4, 5) * DPR, o = Math.round(borne(s[a] * .5, 0, om)), q = Math.round(borne(s[b] * .5, 0, om));
          for (let i = a - (g.mg ? 0 : o); i <= b + (g.md ? 0 : q); i++) { let h, t; if (i < a) { const u = (a - i) / (o + 1); h = s[a] * Math.sqrt(1 - u * u); t = top[a] + om * .55 * (1 - u * u); } else if (i > b) { const u = (i - b) / (q + 1); h = s[b] * Math.sqrt(1 - u * u); t = top[b] + om * .55 * (1 - u * u); } else { h = s[i]; t = top[i] + 1; } if (h < .35) continue; const p = Math.max(a, Math.min(b, i - 3)), r = Math.max(a, Math.min(b, i + 3)), n = r > p ? ((s[r] - top[r]) - (s[p] - top[p])) / (r - p) : 0, lum = Math.round(borne(.62 + n * .34) * L); x.drawImage(B, lum, 0, 1, 64, i, t - h, 1, h + .6); } }
        if (e.strates) { x.globalAlpha = .34; x.strokeStyle = 'rgb(84,108,124)'; x.lineWidth = Math.max(1, DPR * .8); for (const f of [.3, .52, .76]) { x.beginPath(); for (const [a, b] of segs) for (let i = a + 2; i < b - 1; i += 3) { const y = top[i] - s[i] * f + bruit(i / 24, f * 10) * 2; if (s[i] < 7 || i === a + 2) x.moveTo(i, y); else x.lineTo(i, y); } x.stroke(); } x.globalAlpha = 1; } }
      if (e.grain) { x.globalCompositeOperation = 'source-atop'; x.globalAlpha = e.grain; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, W, this.c.height); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
      if (this.gouttes.length && (e.goutte || this.fond)) for (const o of this.gouttes) { if (o.t < 0) continue; const u = borne(o.t / 1.5), r = Math.max(1.5, Math.min(3.1, this.fs * .02)) * DPR * u, y = o.y + r * .7 + o.d, al = o.d ? borne(1.3 - o.d / (this.B * DPR)) : 1, et = o.d ? 1 + Math.min(1.6, o.v / (520 * DPR)) : 1 + u * .25; if (al <= 0) continue; x.globalAlpha = al; x.fillStyle = 'rgba(214,224,228,.72)'; x.beginPath(); x.ellipse(o.x, y, r / Math.sqrt(et), r * et, 0, 0, 6.3); x.fill(); x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(o.x - r * .28, y - r * .3, r * .3, 0, 6.3); x.fill(); x.globalAlpha = 1; }
    }
  }

  // ---------- l'air : flocons, poudre, éclats ----------
  class Air {
    constructor(c) {
      Object.assign(this, { c, x: c.getContext('2d'), dens: 0, cible: 0, vent: 6, vit: 1, P: [], y: scrollY, tombe: 0 }); this.taille(); this.F = []; const N = this.N = Math.round(borne(innerWidth * innerHeight / 4600, 60, 330) * (doigt ? .62 : 1));
      for (let i = 0; i < N; i++) this.F.push(this.neuf({ i, s: i / N }, true));
    }
    taille() { this.W = this.c.width = innerWidth; this.Hh = this.c.height = innerHeight; }
    neuf(f, partout) { const u = Math.random(); f.p = u < .5 ? 0 : u < .93 ? 1 : 2; f.r = f.p === 0 ? .9 + Math.random() * .7 : f.p === 1 ? 1.5 + Math.random() * 1.4 : 5 + Math.random() * 7; f.v = f.p === 0 ? 26 + Math.random() * 20 : f.p === 1 ? 48 + Math.random() * 34 : 120 + Math.random() * 70; f.x = Math.random() * (this.W + 160) - 80; f.y = partout ? Math.random() * this.Hh : -14 - Math.random() * 60; f.o = Math.random() * 6.3; f.a = 0; f.im = flocon(f.r < 2 ? 2 : Math.round(f.r * 1.3), f.p === 2 ? 1 : 0); return f; }
    poudre(cape, x, y, vol, vx, vy, R) { const r = cape.el.getBoundingClientRect(), X = r.left + x, Y = r.top + y, n = Math.min(34, 5 + vol / 9), sec = cape.e.sec ?? 1; if (this.P.length > 700) return; for (let i = 0; i < n; i++) { const mo = Math.random() > sec * .62; this.P.push({ m: mo, x: X + (Math.random() - .5) * R * 1.7, y: Y + (Math.random() - .3) * 10, vx: vx * (mo ? 4 : 9) + (Math.random() - .5) * 46, vy: vy * 3 - Math.random() * (mo ? 40 : 62), r: mo ? 1.2 + Math.random() * 2.4 : 5 + Math.random() * 12, t: 0, d: mo ? 1.5 : .9 + Math.random() * 1.3 }); } }
    // une bouffée au pied de ce qui vient de tomber
    bouffee(x, y, w) { const n = Math.min(26, 8 + w / 60); if (this.P.length > 600) return; for (let i = 0; i < n; i++) { const mo = Math.random() > .6, u = Math.random(); this.P.push({ m: mo, x: x + u * w, y: y - Math.random() * 14, vx: (u - .5) * 90 + (Math.random() - .5) * 60, vy: -Math.random() * 90, r: mo ? 1.2 + Math.random() * 2 : 9 + Math.random() * 18, t: 0, d: mo ? 1.2 : 1 + Math.random() * 1.2 }); } }
    eclat(cape, x, y, vx, vy) { const r = cape.el.getBoundingClientRect(); this.P.push({ m: 2, x: r.left + x, y: r.top + y, vx: vx * 5 + (Math.random() - .5) * 60, vy: vy * 4 - Math.random() * 50, r: 3 + Math.random() * 6, a: Math.random() * 3, w: (Math.random() - .5) * 9, t: 0, d: 1.1 }); }
    pas(dt, vus) {
      const x = this.x, W = this.W, H = this.Hh, dy = scrollY - this.y; this.y = scrollY; this.dens += (this.cible - this.dens) * Math.min(1, dt * 2.4); const T = performance.now() / 1000; this.vent += ((bruit(T * .13, 3) - .42) * 46 - this.vent) * dt * .8; const vide = this.dens < .004 && !this.P.length; if (vide) { if (!this.nu) { x.clearRect(0, 0, W, H); this.nu = 1; } return; } this.nu = 0; x.clearRect(0, 0, W, H);
      const S = []; for (const c of vus) { if (c.e.eau || c.A || c.sansflocon || !c.lance || !c.lignes || !c.lignes.length) continue; const r = c.el.getBoundingClientRect(); S.push([c, r.left, r.top, r.right]); if (S.length > 6) break; }
      for (const f of this.F) { const on = f.s < this.dens; f.a += ((on ? 1 : 0) - f.a) * Math.min(1, dt * 3); if (!on && f.a < .02) continue; const ya = f.y; f.y += f.v * this.vit * dt - dy * [.25, 1, 1.25][f.p]; f.x += (this.vent * (f.p + 1) * .7 + Math.sin(T * (.7 + f.s) + f.o) * 13) * dt;
        if (f.p === 1 && f.y > ya) for (const [c, a, t, b] of S) { if (f.x < a || f.x > b) continue; const h = c.sol(f.x - a); if (h === null) continue; if (ya - t <= h + 3 && f.y - t >= h - 1) { c.depose(f.x - a, .8); this.tombe++; this.neuf(f); break; } }
        if (f.y > H + 20) { if (dy < -30) f.y = (f.y + 60) % (H + 80) - 60; else this.neuf(f); } while (f.y < -80) f.y += H + 90; if (f.x > W + 90) f.x -= W + 170; else if (f.x < -90) f.x += W + 170;
        x.globalAlpha = f.a * [.62, .92, .3][f.p]; const k = f.im.width * (f.p === 2 ? 1 : f.r / 2 > 1 ? 1 : f.r / 1.6); x.drawImage(f.im, f.x - k / 2, f.y - k / 2, k, k); }
      for (let i = this.P.length - 1; i >= 0; i--) { const p = this.P[i]; p.t += dt; if (p.t > p.d || p.y > H + 40) { this.P[i] = this.P[this.P.length - 1]; this.P.pop(); continue; } const q = p.t / p.d; p.y += p.vy * dt - dy; p.x += p.vx * dt; if (p.m === 2) { p.vy += 520 * dt; p.a += p.w * dt; x.globalAlpha = 1 - q; x.strokeStyle = '#eef5f8'; x.lineWidth = 1; x.beginPath(); x.moveTo(p.x - Math.cos(p.a) * p.r, p.y - Math.sin(p.a) * p.r); x.lineTo(p.x + Math.cos(p.a) * p.r, p.y + Math.sin(p.a) * p.r); x.stroke(); } else if (p.m) { p.vy += 620 * dt; p.vx *= 1 - dt * 1.2; x.globalAlpha = .95 * (1 - q * q); const im = flocon(4, 0), k = p.r * 2.4; x.drawImage(im, p.x - k / 2, p.y - k / 2, k, k); } else { p.vy += (46 - p.vy) * dt * 2.6; p.vx += (this.vent * 2 - p.vx) * dt * 2.2; x.globalAlpha = .5 * (1 - q) * Math.min(1, p.t * 14); const im = flocon(16, 1), k = p.r * (1.6 + q * 3.4); x.drawImage(im, p.x - k / 2, p.y - k / 2, k, k); } }
      x.globalAlpha = 1;
    }
  }

  const N = (g.Neige = { calme, DPR, CAPES, ETATS, bruit, alea,
    air(c) { return (air = N.a = calme ? null : new Air(c)); },
    pose: (el, o) => new Cape(el, o),
    tour(dt) { const vus = CAPES.filter((c) => c.vue); for (const c of vus) { if (calme) { if (!c.fini) { c.fini = 1; c.lance = true; c.t = 99; c.q = 1; if (c.fond) c.lignes.forEach((l) => l.s.fill(0)); c.actif = true; c.dessine(); } continue; } c.pas(dt); c.dessine(); } if (air) air.pas(dt, vus); },
    mesure() { CAPES.forEach((c) => { c.gouttes = []; c.mesure(); c.dort = false; c.actif = true; c.fini = 0; }); if (air) air.taille(); } });
})(window);
