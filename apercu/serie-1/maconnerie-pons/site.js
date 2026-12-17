// Mini-jeu « Monter le mur d’aplomb » : un bloc glisse, on le pose ; ce qui dépasse du rang du dessous est coupé.
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, BH = 34;
  const rangsEl = box.querySelector('[data-rangs]'), recEl = box.querySelector('[data-record]'), msg = box.querySelector('.ap-msg');
  let pile, cur, dir, speed, over, record = +(localStorage.getItem('pons-record') || 0), raf;
  recEl.textContent = record;
  const reset = () => { pile = [{ x: 120, w: 240 }]; speed = 2.6; dir = 1; over = false; cur = { x: 0, w: 240 }; rangsEl.textContent = 0; msg.textContent = 'Cliquez, touchez ou appuyez sur Espace pour poser le bloc.'; };
  const brique = (x, y, w, h, c) => {
    ctx.fillStyle = c; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#7a3a1c'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; for (let i = x + 40; i < x + w - 8; i += 48) { ctx.beginPath(); ctx.moveTo(i, y + 4); ctx.lineTo(i, y + h - 4); ctx.stroke(); }
  };
  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const off = Math.max(0, (pile.length - 11) * BH);
    ctx.fillStyle = '#4a3420'; ctx.fillRect(0, H - 20 + off, W, 20);
    pile.forEach((b, i) => brique(b.x, H - 20 - (i + 1) * BH + off, b.w, BH, i % 2 ? '#c9643a' : '#b8552e'));
    if (!over) brique(cur.x, H - 20 - (pile.length + 1) * BH + off, cur.w, BH, '#f6c700');
    // fil à plomb
    ctx.strokeStyle = '#f6c700'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(pile[0].x + pile[0].w / 2, 0); ctx.lineTo(pile[0].x + pile[0].w / 2, H); ctx.stroke(); ctx.setLineDash([]);
  };
  const tick = () => {
    if (!over) { cur.x += dir * speed; if (cur.x + cur.w > W || cur.x < 0) dir *= -1; }
    draw(); raf = requestAnimationFrame(tick);
  };
  const poser = () => {
    if (over) { reset(); return; }
    const top = pile[pile.length - 1];
    const l = Math.max(cur.x, top.x), r = Math.min(cur.x + cur.w, top.x + top.w);
    if (r - l <= 4) {
      over = true; const n = pile.length - 1;
      if (n > record) { record = n; localStorage.setItem('pons-record', n); recEl.textContent = n; }
      msg.textContent = n >= 10 ? `${n} rangs : un mur de ${(n * 0.2).toFixed(1).replace('.', ',')} m. Vous pouvez venir travailler avec nous. Cliquez pour recommencer.` : `Le bloc est tombé à côté, après ${n} rang${n > 1 ? 's' : ''}. Cliquez pour recommencer.`;
      return;
    }
    const coupe = Math.round(cur.w - (r - l));
    pile.push({ x: l, w: r - l }); rangsEl.textContent = pile.length - 1;
    msg.textContent = coupe < 4 ? 'Parfait, pile d’aplomb.' : `${Math.max(1, Math.round(coupe / 4))} cm coupés à la disqueuse.`;
    cur = { x: dir > 0 ? 0 : W - (r - l), w: r - l }; speed = Math.min(7, speed + .25);
  };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); poser(); });
  cv.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); poser(); } });
  box.querySelector('[data-go]').addEventListener('click', poser);
  reset();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) speed = 1.6;
  new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) tick(); }).observe(cv);
})();
