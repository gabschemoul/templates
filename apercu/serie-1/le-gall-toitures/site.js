// Toit d’ardoises dessiné en SVG, pluie sur canvas qui s’arrête au défilement (« hors d’eau »), ardoises qui se soulèvent au survol.
(() => {
  const hero = document.querySelector('.toit'); if (!hero) return;
  const svg = hero.querySelector('.ardoises'), cv = hero.querySelector('.pluie'), ctx = cv.getContext('2d');
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => {
    const W = hero.clientWidth, H = hero.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = '';
    const w = 64, h = 44;
    for (let y = -10, r = 0; y < H + h; y += h * 0.62, r++) for (let x = (r % 2) * -w / 2 - 4; x < W + w; x += w) {
      const re = document.createElementNS(NS, 'rect'); re.setAttribute('x', x); re.setAttribute('y', y); re.setAttribute('width', w - 3); re.setAttribute('height', h); re.setAttribute('rx', 4);
      if (Math.random() < .08) re.classList.add('mouille'); svg.appendChild(re);
    }
    cv.width = W; cv.height = H;
  };
  draw(); let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 200); });
  svg.addEventListener('pointerover', (e) => { if (e.target.tagName === 'rect') { e.target.classList.add('lift'); setTimeout(() => e.target.classList.remove('lift'), 900); } });
  // pluie
  const out = document.querySelector('[data-gouttes]'); let n = 0, drops = [];
  const mk = () => ({ x: Math.random() * cv.width, y: Math.random() * -cv.height, v: 9 + Math.random() * 8, l: 12 + Math.random() * 18 });
  for (let i = 0; i < 160; i++) drops.push(mk());
  let intens = 1;
  const tick = () => {
    const vis = hero.getBoundingClientRect(); intens = Math.max(0, Math.min(1, 1 + vis.top / (vis.height * .55)));
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.strokeStyle = 'rgba(205,220,228,.5)'; ctx.lineWidth = 1.3; ctx.beginPath();
    const count = Math.round(drops.length * intens);
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i]; d.y += d.v; d.x -= d.v * .22;
      if (d.y > cv.height) { if (i < count) { n++; } drops[i] = mk(); drops[i].y = -20; continue; }
      if (i < count) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * .22, d.y - d.l); }
    }
    ctx.stroke(); if (out) out.textContent = n.toLocaleString('fr-FR');
    if (vis.bottom > 0) requestAnimationFrame(tick); else setTimeout(() => requestAnimationFrame(tick), 400);
  };
  if (!reduce) requestAnimationFrame(tick);
  // coupe : lecture des points
  const t = document.querySelector('.coupe-t');
  document.querySelectorAll('.pt').forEach((p) => {
    const on = () => { document.querySelectorAll('.pt').forEach((x) => x.classList.toggle('is-on', x === p)); t.textContent = p.dataset.t; };
    p.addEventListener('mouseenter', on); p.addEventListener('focus', on);
    p.addEventListener('click', (e) => { if (!p.classList.contains('is-on')) { e.preventDefault(); on(); } });
  });
})();
