// Lais : une affiche découpée en lés de papier. Chaque lé se plie, montre son envers bleu, se décolle ou se colle.
(function () {
  const poly = (P) => 'polygon(' + P.map(([x, y]) => x.toFixed(1) + 'px ' + y.toFixed(1) + 'px').join(',') + ')';
  class Lais {
    // hote : boîte positionnée, faire(i) : rend un nœud qui reproduit l'affiche entière
    constructor(hote, faire, n, o = {}) {
      this.h = hote; this.n = n; this.o = o; this.b = document.createElement('div'); this.b.className = 'lais'; this.b.setAttribute('aria-hidden', 'true'); this.L = [];
      for (let i = 0; i < n; i++) {
        const l = document.createElement('div'), f = document.createElement('div'), d = document.createElement('div'), s = document.createElement('i'), m = document.createElement('i'), c = faire(i); l.className = 'le'; f.className = 'le-f'; d.className = 'le-d'; m.className = 'le-m'; c.classList.add('le-c'); f.append(c); d.append(s); l.append(m, f, d); this.b.append(l); this.L.push({ l, f, d, s, m, c, p: -1, a: (i % 2 ? 1 : -1) * (.045 + .042 * ((i * 7) % 5) / 5) });
      }
      hote.append(this.b); this.mesure();
    }
    mesure() { const r = this.h.getBoundingClientRect(); this.W = Math.round(this.h.offsetWidth); this.H = Math.round(this.h.offsetHeight); const w = this.W / this.n; this.L.forEach((e, i) => { const x0 = Math.floor(i * w), x1 = Math.ceil((i + 1) * w); e.w = x1 - x0; e.l.style.cssText = `left:${x0}px;width:${e.w}px;height:${this.H}px`; e.c.style.width = this.W + 'px'; e.c.style.height = this.H + 'px'; e.c.style.left = -x0 + 'px'; const v = e.p; e.p = -1; if (v >= 0) this.plie(e, v); }); }
    // p : 0 collé, 1 parti. Le pli remonte du bas vers le haut.
    plie(e, p) {
      if (Math.abs(p - e.p) < .0004) return; e.p = p; const { w } = e, H = this.H, vis = p < .999, plein = p <= .001; e.l.style.visibility = vis ? '' : 'hidden'; if (!vis) return;
      e.d.style.display = e.m.style.display = plein ? 'none' : ''; if (plein) { e.f.style.clipPath = ''; return; }
      const s = w * e.a * Math.sin(Math.PI * Math.min(1, p * 1.1)) * 2, f = (H + 40) * (1 - p * 1.04) - 10; const L = [0, f + s], R = [w, f - s]; e.f.style.clipPath = poly([[0, -2], [w, -2], R, L]);
      const dx = R[0] - L[0], dy = R[1] - L[1], q = dx * dx + dy * dy, mir = ([x, y]) => { const t = ((x - L[0]) * dx + (y - L[1]) * dy) / q, px = L[0] + t * dx, py = L[1] + t * dy; return [2 * px - x, 2 * py - y]; };
      const A = w * .8, K = H * 1.2, dec = ([x, y]) => [x + A, y + K]; e.d.style.clipPath = poly([L, R, mir([w, H + 2]), mir([0, H + 2])].map(dec)); const an = Math.atan2(dy, dx); e.s.style.transform = `translate(${A}px,${(f + s + K).toFixed(1)}px) rotate(${an.toFixed(4)}rad)`;
      const ht = Math.min(130, (H - f) * .5); e.m.style.transform = `translate(0,${(f + s).toFixed(1)}px) rotate(${an.toFixed(4)}rad) scaleY(${(ht / 130).toFixed(3)})`;
    }
    // avance générale 0..1, avec un décalage par lé
    va(P, ordre, dec = .11) { const n = this.n, k = 1 - dec * (n - 1); this.L.forEach((e, i) => { const t = (P - (ordre ? ordre[i] : i) * dec) / k; this.plie(e, Math.min(1, Math.max(0, t))); }); }
    retire() { this.b.remove(); }
  }
  window.Lais = Lais;
})();
