// La coupe : tout ce qui se tranche sur le site, à 15 degrés. Aucune photo ni aucun texte n'est préparé d'avance, on peut tout changer dans contenu.mjs.
(function (g) {
  const A = Math.PI / 12, T = Math.tan(A), SI = Math.sin(A), CO = Math.cos(A), R = 60;
  const axe = (d, x = 0) => `translate3d(${(d * SI + x).toFixed(2)}px,${(-d * CO).toFixed(2)}px,0)`;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), liss = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); };

  // n lames d'un même contenu, posées l'une contre l'autre
  class Lames {
    constructor(box, src, n, o = {}) {
      this.box = box; this.n = n; this.o = o; this.el = document.createElement('div'); this.el.className = 'lms'; this.el.setAttribute('aria-hidden', 'true'); this.L = [];
      for (let i = 0; i < n; i++) {
        const l = document.createElement('div'), c = src.cloneNode(true); l.className = 'lm';
        [c, ...c.querySelectorAll('*')].forEach((x) => { x.removeAttribute('id'); x.classList && x.classList.contains('nom') && x.tagName === 'H1' && 0; if (x.tagName === 'IMG') { x.alt = ''; x.loading = 'eager'; x.removeAttribute('fetchpriority'); } });
        c.querySelectorAll('h1').forEach((h) => { const p = document.createElement('p'); p.className = h.className; p.textContent = h.textContent; h.replaceWith(p); });
        l.append(c); if (o.miroir) { const s = c.matches('img') ? c : c.querySelector('picture') || c.querySelector('img'), k = s.cloneNode(true), m = k.matches('img') ? k : k.querySelector('img'); m.style.transform = `translateX(${i % 2 ? -100 : 100}%) scaleX(-1)`; s.after(k); } // la photo continue sur le côté qui se découvre
        if (i || o.bord) { const f = document.createElement('i'); f.className = 'fil'; l.append(f); } this.el.append(l); this.L.push(l);
      }
      box.append(this.el); this.taille();
    }
    prete() { return Promise.all([...this.el.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => {}) : 0))); }
    x(i) { const { w, h } = this; return this.o.bord ? T * h / 2 + (w - T * h / 2) * i / this.n : w * i / this.n; }
    taille() {
      const w = this.w = this.box.clientWidth, h = this.h = this.box.clientHeight, m = T * (h / 2 + R), n = this.n;
      this.L.forEach((l, i) => { const a = i || this.o.bord ? this.x(i) : -m - 400, b = i === n - 1 ? w + m + 400 : this.x(i + 1); l.style.clipPath = `polygon(${(a + m).toFixed(1)}px ${-R}px,${(b + m).toFixed(1)}px ${-R}px,${(b - m).toFixed(1)}px ${h + R}px,${(a - m).toFixed(1)}px ${h + R}px)`; const f = l.querySelector(':scope>.fil'); if (f) f.style.left = a.toFixed(1) + 'px'; });
    }
    pose(i, d, x = 0) { this.L[i].style.transform = d || x ? axe(d, x) : 'none'; }
    ote() { this.el.remove(); }
  }

  // un titre en deux moitiés
  const titre = (h, k) => {
    const e = document.createElement('span'); e.className = 'e'; e.append(...h.childNodes); h.append(e); const m = ['a', 'b'].map((c) => { const s = document.createElement('span'); s.className = c; s.setAttribute('aria-hidden', 'true'); s.innerHTML = e.innerHTML; h.append(s); return s; });
    h.classList.add('tc'); h.style.setProperty('--x', [54, 43, 61, 48][k % 4] + '%');
    const o = { h, m, d: 1, taille() { const f = parseFloat(getComputedStyle(h).fontSize); o.H = h.offsetHeight; o.f = f; h.style.setProperty('--q', (T * (o.H / 2 + f * .3)).toFixed(1) + 'px'); o.pose(); }, pose() { const r = o.f * .045, z = r + (o.H * 1.2 + o.f * .4) * o.d; m[0].style.transform = axe(-z); m[1].style.transform = axe(z); } };
    o.taille(); h.classList.add('coupe'); return o;
  };

  // l'aperçu de la carte : des tranches côte à côte, une seule grande ouverte (empilées sur téléphone)
  class Tranches {
    constructor(ol, o = {}) {
      this.ol = ol; this.o = o; this.li = [...ol.children]; this.n = this.li.length; this.a = Math.max(0, this.li.findIndex((l) => l.classList.contains('la'))); this.p = this.li.map((_, i) => (i === this.a ? 3.3 : 1)); this.d = this.li.map(() => 0);
      this.im = this.li.map((l) => l.querySelector('.tr-i')); this.no = this.li.map((l) => l.querySelector('.tr-b span')); this.de = this.li.map((l) => l.querySelector('.tr-d'));
      this.li.forEach((l, i) => { l.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !this.debout) this.ouvre(i); }); const b = l.querySelector('.tr-b'); b.addEventListener('click', () => this.ouvre(i)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) this.ouvre(i); }); });
      this.taille();
    }
    ouvre(i) { if (i === this.a) return; this.a = i; this.li.forEach((l, k) => { l.classList.toggle('la', k === i); l.querySelector('.tr-b').setAttribute('aria-expanded', k === i); }); if (this.o.vite) { this.p = this.p.map((_, k) => this.but(k)); this.pose(); } else this.o.reveille && this.o.reveille(); }
    but(i) { return i === this.a ? (this.debout ? 3.7 : 3.3) : 1; }
    taille() {
      const W = this.W = this.ol.clientWidth, H = this.H = this.ol.clientHeight, v = this.debout = innerWidth <= 820; this.tot = (v ? H + T * W : W + T * H); const k = v ? 3.7 : 3.3, g = this.tot * k / (k + this.n - 1);
      this.im.forEach((m) => { this.iw = v ? W : Math.max(g + T * H + 24, H * .9); this.ih = v ? g + T * W + 24 : H; m.style.width = this.iw + 'px'; m.style.height = this.ih + 'px'; });
      this.de.forEach((d, i) => {
        d.style.top = '0'; d.style.bottom = 'auto'; if (v) { d.style.setProperty('--lw', W * .8 + 'px'); return; }
        const a = i * (this.tot - g) / (this.n - 1), bas = Math.max(26, H * .062); let l = 560; // la largeur du texte tient dans la tranche, à sa hauteur
        for (let k = 0; k < 3; k++) { d.style.setProperty('--lw', l + 'px'); const x0 = Math.max(24, a - T * H + T * (bas + d.offsetHeight) + 40), x1 = Math.min(W - 24, a + g - T * H + T * bas - 26); l = Math.min(560, x1 - x0); } d.style.setProperty('--lw', l + 'px');
      }); this.dh = this.de.map((d) => d.offsetHeight); this.pose();
    }
    avance(dt) { let m = 0; const k = 1 - Math.pow(.0012, dt / 1000); this.p.forEach((p, i) => { const b = this.but(i), d = b - p; if (Math.abs(d) > .001) { this.p[i] = p + d * k; m = 1; } else this.p[i] = b; }); this.pose(); return m; }
    pose() {
      const { W, H, n, debout: v, tot } = this, s = this.p.reduce((a, b) => a + b, 0), G = v ? 3 : 3.5, px = (a) => a.toFixed(1) + 'px'; let c = v ? -T * W / 2 : -T * H / 2;
      for (let i = 0; i < n; i++) {
        const w = tot * this.p[i] / s, a = c + (i ? G : 0), b = c + w - (i < n - 1 ? G : 0), m = (a + b) / 2; c += w; const l = this.li[i], t = T * (v ? W : H) / 2;
        if (!v) {
          l.style.clipPath = `polygon(${px(a + t)} 0,${px(b + t)} 0,${px(b - t)} ${H}px,${px(a - t)} ${H}px)`; this.im[i].style.transform = `translate3d(${px(m - this.iw / 2)},0,0)`;
          const y = Math.min(H - 46, H / 2 + (m - 34) / T); this.no[i].style.transform = `translate(${px(m - T * (y - H / 2) - this.no[i].offsetHeight * 0)},${px(y - this.no[i].offsetHeight / 2)}) rotate(-75deg)`;
          const bas = Math.max(26, H * .062); this.de[i].style.transform = `translate(${px(Math.max(24, a - t + T * (bas + this.dh[i]) + 40))},${px(H - bas - this.dh[i])})`;
        } else {
          l.style.clipPath = `polygon(0 ${px(a + t)},100% ${px(a - t)},100% ${px(b - t)},0 ${px(b + t)})`; this.im[i].style.transform = `translate3d(0,${px(m - this.ih / 2)},0)`;
          const nx = Math.min(Math.max(22, W / 2 - (H - 26 - m) / T), W - 18 - this.no[i].offsetWidth * CO), ny = m + T * (W / 2 - nx), y1 = ny > H - 28 ? Math.max(H - 28, ny - (b - a) / 2 + 20) : ny; this.no[i].style.transform = `translate(${px(nx)},${px(y1 - this.no[i].offsetHeight / 2)}) rotate(-15deg)`; this.de[i].style.transform = `translate(22px,${px(b + t - T * (22 + W * .8) - 14 - this.dh[i])})`;
        }
        l.style.transform = this.d[i] ? (v ? `translate3d(${px(this.d[i] * CO)},${px(-this.d[i] * SI)},0)` : axe(this.d[i])) : 'none';
      }
    }
  }
  g.Coupe = { T, axe, borne, liss, Lames, titre, Tranches };
})(window);
