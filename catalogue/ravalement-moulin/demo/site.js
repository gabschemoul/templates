// Ravalement Moulin : nettoyer une façade de canuts à la lance en 25 secondes. Haute pression interdite sur la pierre dorée.
(() => {
  const J = document.querySelector('[data-jeu]'); if (!J) return;
  const fond = J.querySelector('.la-fond'), sale = J.querySelector('.la-sale'), buse = J.querySelector('.la-buse');
  const f = fond.getContext('2d'), s = sale.getContext('2d', { willReadFrequently: true });
  const W = 600, H = 440;
  const pierre = []; // rectangles de pierre dorée (encadrements, bandeau)
  // --- façade propre ---
  const dessinerFond = () => {
    f.fillStyle = '#efc9b0'; f.fillRect(0, 0, W, H); // enduit rose
    for (let i = 0; i < 1400; i++) { f.fillStyle = `rgba(${150 + Math.random() * 60},${100 + Math.random() * 40},90,.06)`; f.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    pierre.length = 0;
    pierre.push([0, 140, W, 14], [0, 290, W, 14]); // bandeaux d'étage
    for (const y of [24, 170, 318]) for (const x of [60, 250, 440]) {
      pierre.push([x - 12, y - 10, 124, 12], [x - 12, y + 98, 124, 14], [x - 12, y - 10, 14, 122], [x + 98, y - 10, 14, 122]);
      f.fillStyle = '#3b4650'; f.fillRect(x, y, 100, 100); // vitre
      f.fillStyle = '#6f8f9e'; f.fillRect(x + 4, y + 4, 44, 92); f.fillRect(x + 52, y + 4, 44, 92);
    }
    for (const [x, y, w, h] of pierre) {
      f.fillStyle = '#dcaa4c'; f.fillRect(x, y, w, h);
      f.fillStyle = 'rgba(255,240,200,.35)'; f.fillRect(x, y, w, 3);
    }
  };
  const surPierre = (x, y, r) => pierre.some(([px, py, pw, ph]) => x + r > px && x - r < px + pw && y + r > py && y - r < py + ph);
  // --- crasse ---
  const salir = () => {
    s.globalCompositeOperation = 'source-over';
    s.fillStyle = '#5d5a4c'; s.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) { s.fillStyle = `rgba(${40 + Math.random() * 40},${50 + Math.random() * 40},${30 + Math.random() * 30},${.2 + Math.random() * .4})`; const r = 2 + Math.random() * 10; s.beginPath(); s.arc(Math.random() * W, Math.random() * H, r, 0, 7); s.fill(); }
    // coulures sous les fenêtres
    for (const x of [60, 250, 440]) for (const y of [124, 270, 418]) { const g = s.createLinearGradient(0, y, 0, y + 30); g.addColorStop(0, 'rgba(30,30,25,.8)'); g.addColorStop(1, 'rgba(30,30,25,0)'); s.fillStyle = g; s.fillRect(x + 10, y, 80, 30); }
  };
  let st = { run: false, p: 0, ec: 0, t: 25, x: W / 2, y: H / 2, down: false, last: 0, hit: 0 };
  const pctEl = J.querySelector('[data-pct]'), ecEl = J.querySelector('[data-ec]'), tEl = J.querySelector('[data-tps]'), res = J.querySelector('[data-res]');
  const voile = J.querySelector('[data-voile]'), go = J.querySelector('[data-go]');
  const pBtns = [...J.querySelectorAll('[data-p]')];
  const setP = (p) => { st.p = p; J.dataset.p = p; pBtns.forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.p === p))); };
  pBtns.forEach((b) => b.addEventListener('click', () => setP(+b.dataset.p)));
  const ecl = (x, y) => { // un éclat dans la pierre
    st.ec++; ecEl.textContent = st.ec;
    f.fillStyle = '#9a6b23'; f.beginPath();
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28, r = 3 + Math.random() * 5; f.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    f.fill();
  };
  const jet = (x, y) => {
    const r = st.p ? 20 : 14;
    s.globalCompositeOperation = 'destination-out';
    const g = s.createRadialGradient(x, y, 0, x, y, r);
    const a = st.p ? .7 : .3;
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .85})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = g; s.beginPath(); s.arc(x, y, r, 0, 7); s.fill();
    if (st.p && surPierre(x, y, 6) && performance.now() - st.hit > 140) { st.hit = performance.now(); ecl(x + (Math.random() - .5) * 20, y + (Math.random() - .5) * 20); }
  };
  const mesure = () => {
    const d = s.getImageData(0, 0, W, H).data; let clean = 0, n = 0;
    for (let i = 3; i < d.length; i += 4 * 37) { n++; if (d[i] < 60) clean++; }
    return Math.round(clean / n * 100);
  };
  const pos = (e) => { const r = sale.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  const placeBuse = () => { const r = sale.getBoundingClientRect(); buse.style.left = (st.x / W * r.width) + 'px'; buse.style.top = (st.y / H * r.height) + 'px'; };
  sale.addEventListener('pointerdown', (e) => { if (!st.run) return; st.down = true; sale.setPointerCapture(e.pointerId); [st.x, st.y] = pos(e); placeBuse(); jet(st.x, st.y); });
  const trait = (x0, y0, x1, y1) => { const r = st.p ? 20 : 14, d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / (r / 3))); for (let i = 1; i <= n; i++) jet(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); };
  sale.addEventListener('pointermove', (e) => { const [ox, oy] = [st.x, st.y]; [st.x, st.y] = pos(e); placeBuse(); buse.style.opacity = st.run ? 1 : 0; if (st.run && st.down) trait(ox, oy, st.x, st.y); });
  ['pointerup', 'pointercancel'].forEach((ev) => sale.addEventListener(ev, () => (st.down = false)));
  sale.addEventListener('pointerleave', () => { buse.style.opacity = 0; });
  sale.addEventListener('keydown', (e) => {
    if (!st.run) return;
    const k = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
    if (k) { st.x = Math.max(0, Math.min(W, st.x + k[0])); st.y = Math.max(0, Math.min(H, st.y + k[1])); placeBuse(); buse.style.opacity = 1; if (st.kb) jet(st.x, st.y); e.preventDefault(); }
    if (e.key === ' ') { st.kb = true; jet(st.x, st.y); e.preventDefault(); }
    if (e.key === 'h' || e.key === 'H') setP(st.p ? 0 : 1);
  });
  sale.addEventListener('keyup', (e) => { if (e.key === ' ') st.kb = false; });
  const boucle = (now) => {
    if (!st.run) return;
    st.t = Math.max(0, 25 - (now - st.t0) / 1000);
    tEl.textContent = `${Math.ceil(st.t)} s`;
    if (now - st.last > 400) { st.last = now; pctEl.textContent = `${mesure()} %`; }
    if (st.t <= 0) return fin();
    requestAnimationFrame(boucle);
  };
  const fin = () => {
    st.run = false; buse.style.opacity = 0;
    const pct = mesure(); pctEl.textContent = `${pct} %`;
    const score = Math.max(0, pct - st.ec * 4);
    const msg = st.ec === 0 && pct >= 60 ? 'Façade propre et pierre intacte : vous pouvez postuler chez nous.'
      : st.ec > 8 ? `${pct >= 60 ? 'La façade est propre, mais l' : 'L'}a pierre dorée est criblée d’éclats. C’est ce qu’on répare après les nettoyages trop forts.`
      : pct < 40 ? 'Il reste beaucoup de crasse. Sur l’enduit rose, la haute pression ne craint rien : gardez la basse pour la pierre.'
      : 'Pas mal. Basse pression sur la pierre, haute sur l’enduit : c’est le geste.';
    res.innerHTML = `<strong>${pct} % propre, ${st.ec} éclat${st.ec > 1 ? 's' : ''}</strong> (score ${score}). ${msg}`;
    go.textContent = 'Recommencer'; voile.hidden = false;
  };
  go.addEventListener('click', () => {
    dessinerFond(); salir(); st = { ...st, run: true, ec: 0, t: 25, down: false, last: 0, kb: false, t0: performance.now() };
    ecEl.textContent = '0'; pctEl.textContent = '0 %'; res.textContent = 'Glissez sur la façade pour nettoyer. Changez de pression avec les boutons ou la touche H.';
    voile.hidden = true; sale.focus({ preventScroll: true }); requestAnimationFrame(boucle);
  });
  dessinerFond(); salir(); setP(0);
})();
