// Peinture Cabrol : un mur repeint passage par passage (lessivage, rebouchage, impression, deux couches), à la couleur choisie.
(() => {
  const fig = document.querySelector('[data-mur]'); if (!fig) return;
  const cv = fig.querySelector('.mr-cv'), c = cv.getContext('2d');
  const W = 560, H = 380, d = Math.min(3, Math.max(2, Math.ceil((cv.clientWidth || W) / W)));
  cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const off = () => { const o = document.createElement('canvas'); o.width = W; o.height = H; return o; };
  const fissures = [[[80, 40], [96, 90], [88, 130], [110, 190]], [[380, 220], [402, 260], [396, 300], [420, 352]], [[250, 60], [272, 74], [300, 70]]];
  const bruit = (g, n, col, a) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.globalAlpha = a * rnd(); g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5); } g.globalAlpha = 1; };
  const L = [];
  const base = () => { s = 3; const o = off(), g = o.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfb4a3'); gr.addColorStop(1, '#a99d8b'); g.fillStyle = gr; g.fillRect(0, 0, W, H); bruit(g, 4000, '#6d6356', .5); g.fillStyle = 'rgba(90,75,55,.18)'; [[140, 250, 70, 40], [460, 90, 50, 70], [300, 330, 90, 30]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, .3, 0, 7); g.fill(); }); g.fillStyle = '#d9d1c3'; [[200, 140, 46, 22], [470, 280, 30, 40]].forEach(([x, y, w, h]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + 6); g.lineTo(x + w - 8, y + h); g.lineTo(x + 4, y + h - 4); g.fill(); }); g.strokeStyle = '#4e463c'; g.lineWidth = 2; fissures.forEach((f) => { g.beginPath(); f.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }); return o; };
  const lave = () => { const o = off(), g = o.getContext('2d'); g.fillStyle = '#d8d0c3'; g.fillRect(0, 0, W, H); bruit(g, 2500, '#8f8574', .35); g.fillStyle = '#f7f5f0'; fissures.forEach((f) => f.forEach(([x, y], i) => { if (!i) return; const [px, py] = f[i - 1]; g.save(); g.translate((x + px) / 2, (y + py) / 2); g.rotate(Math.atan2(y - py, x - px)); g.fillRect(-Math.hypot(x - px, y - py) / 2 - 8, -9, Math.hypot(x - px, y - py) + 16, 18); g.restore(); })); [[200, 140, 54, 30], [470, 280, 38, 46]].forEach(([x, y, w, h]) => g.fillRect(x - 4, y - 4, w, h)); return o; };
  const impression = () => { const o = off(), g = o.getContext('2d'); g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 28) { g.fillStyle = `rgba(0,0,0,${.015 + rnd() * .02})`; g.fillRect(x, 0, 28, H); } return o; };
  const couche = (col, a) => { const o = off(), g = o.getContext('2d'); g.drawImage(L[2], 0, 0); g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalAlpha = 1; for (let x = 0; x < W; x += 28) { g.fillStyle = a < 1 ? `rgba(255,255,255,${.04 + rnd() * .1})` : `rgba(0,0,0,${rnd() * .01})`; g.fillRect(x + rnd() * 6, 0, 22, H); } if (a < 1) bruit(g, 900, '#ffffff', .25); return o; };
  let teinte = '#6f8fb3';
  const prepare = () => { L[0] = base(); L[1] = lave(); L[2] = impression(); L[3] = couche(teinte, .72); L[4] = couche(teinte, 1); };
  prepare();
  const lum = c.createLinearGradient(0, 0, W, H); lum.addColorStop(0, 'rgba(255,255,255,.10)'); lum.addColorStop(.6, 'rgba(255,255,255,0)'); lum.addColorStop(1, 'rgba(0,0,0,.10)');
  const eclaire = () => { c.fillStyle = lum; c.fillRect(0, 0, W, H); };
  const lis = [...fig.querySelectorAll('[data-e]')], go = fig.querySelector('[data-go]');
  let cur = 0, anim = null;
  const outil = (x, y, k) => { c.save(); c.translate(x, y); if (k === 1) { c.fillStyle = '#b8bfc6'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.lineTo(14, -24); c.lineTo(-14, -24); c.fill(); c.fillStyle = '#7a4a2a'; c.fillRect(-5, -58, 10, 36); } else { c.fillStyle = k >= 3 ? teinte : '#f3f1ec'; c.strokeStyle = '#4a4038'; c.lineWidth = 2; c.fillRect(-34, -14, 68, 28); c.strokeRect(-34, -14, 68, 28); c.beginPath(); c.moveTo(34, 0); c.lineTo(46, 0); c.lineTo(46, 44); c.lineTo(52, 90); c.stroke(); c.fillStyle = '#2d2a27'; c.fillRect(47, 80, 10, 40); } c.restore(); };
  const etat = () => { lis.forEach((li, i) => li.classList.toggle('on', i === cur)); go.textContent = cur >= 4 ? 'Recommencer' : 'Passage suivant'; };
  const peint = (k, dur, fin) => {
    cancelAnimationFrame(anim); const t0 = performance.now(), N = 7, bw = W / N;
    const step = (now) => {
      const p = reduce ? 1 : Math.min(1, (now - t0) / dur);
      c.drawImage(L[k - 1], 0, 0); c.save(); c.beginPath();
      const i = Math.min(N - 1, Math.floor(p * N)), f = p * N - i;
      c.rect(0, 0, i * bw, H); const h = (p >= 1 ? 1 : f) * H; if (i % 2) c.rect(i * bw, 0, bw + 1, h); else c.rect(i * bw, H - h, bw + 1, h);
      c.clip(); c.drawImage(L[k], 0, 0); c.restore(); eclaire();
      if (p < 1) { outil(i * bw + bw / 2, i % 2 ? h : H - h, k); anim = requestAnimationFrame(step); } else { cur = k; etat(); fin && fin(); }
    };
    anim = requestAnimationFrame(step);
  };
  const montre = (k) => { cancelAnimationFrame(anim); c.drawImage(L[k], 0, 0); eclaire(); cur = k; etat(); };
  let auto = null;
  const suivant = () => { clearTimeout(auto); if (cur >= 4) { montre(0); return; } peint(cur + 1, 1600); };
  go.addEventListener('click', suivant);
  const ts = [...fig.querySelectorAll('[data-c]')];
  const choisir = (b) => { ts.forEach((x) => x.setAttribute('aria-checked', String(x === b))); teinte = b.dataset.c; s = 7; L[3] = couche(teinte, .72); L[4] = couche(teinte, 1); if (cur >= 3 && !anim) montre(cur); else if (cur >= 3) { cancelAnimationFrame(anim); montre(cur); } };
  ts.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = ts[(i + (e.key === 'ArrowRight' ? 1 : ts.length - 1)) % ts.length]; n.focus(); choisir(n); e.preventDefault(); }); });
  montre(0);
  const enchaine = () => { if (cur < 4) peint(cur + 1, 1500, () => { auto = setTimeout(enchaine, 700); }); };
  if (reduce) montre(4);
  else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); auto = setTimeout(enchaine, 600); } }, { threshold: .4 }).observe(cv);
})();
