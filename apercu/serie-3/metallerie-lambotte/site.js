// Métallerie Lambotte : garde-corps réglable (norme NF P01-012, prix estimé), puis le nœud soudé à l'atelier.
(() => {
  const box = document.querySelector('[data-gc]'); if (!box) return;
  const svg = box.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const rempli = svg.querySelector('.gc-rempli'), cadre = svg.querySelector('.gc-cadre'), tete = svg.querySelector('.gc-tete'), cote = svg.querySelector('.gc-cote');
  const iH = box.querySelector('[data-h]'), iE = box.querySelector('[data-e]'), iL = box.querySelector('[data-l]');
  const out = { hv: box.querySelector('[data-hv]'), ev: box.querySelector('[data-ev]'), lv: box.querySelector('[data-lv]'), vd: box.querySelector('[data-vd]'), vr: box.querySelector('[data-vr]'), px: box.querySelector('[data-px]') };
  const PRIX = { barreaux: 290, tole: 340, verre: 550 };
  let style = 'barreaux';
  const K = 3, SOL = 352, X0 = 70, X1 = 496;
  const r = (p, a) => { const e = document.createElementNS(NS, 'rect'); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const dessine = () => {
    const h = +iH.value, e = +iE.value, L = +iL.value;
    const haut = SOL - h * K, bas = SOL - 8 * K;
    rempli.textContent = ''; cadre.textContent = '';
    if (style === 'barreaux') {
      const pas = (e + 1.6) * K; let x = X0 + 10 + e * K;
      const xs = []; while (x < X1 - 10) { r(rempli, { x, y: haut + 10, width: 1.6 * K, height: bas - haut - 10, class: 'gc-b' }); xs.push(x); x += pas; }
      const mid = xs.reduce((a, b) => (Math.abs(b - 283) < Math.abs(a - 283) ? b : a), xs[0]);
      tete.style.display = ''; tete.setAttribute('transform', `translate(${mid - e * K / 2} ${SOL - 58 * K})`);
      tete.classList.toggle('passe', e > 11);
    } else if (style === 'tole') {
      r(rempli, { x: X0 + 8, y: haut + 10, width: X1 - X0 - 16, height: bas - haut - 10, class: 'gc-tole', fill: 'url(#gc-trous)' });
      tete.style.display = 'none';
    } else {
      r(rempli, { x: X0 + 14, y: haut + 18, width: X1 - X0 - 28, height: bas - haut - 26, class: 'gc-verre' });
      [[X0 + 10, haut + 26], [X1 - 22, haut + 26], [X0 + 10, bas - 22], [X1 - 22, bas - 22]].forEach(([x, y]) => r(rempli, { x, y, width: 12, height: 14, class: 'gc-pince' }));
      tete.style.display = 'none';
    }
    r(cadre, { x: X0, y: haut, width: 10, height: SOL - haut, class: 'gc-m' }); r(cadre, { x: X1 - 10, y: haut, width: 10, height: SOL - haut, class: 'gc-m' });
    r(cadre, { x: X0 - 6, y: haut - 4, width: X1 - X0 + 12, height: 14, class: 'gc-mc' });
    r(cadre, { x: X0, y: bas, width: X1 - X0, height: 8, class: 'gc-m' });
    const l = cote.querySelector('line'), t = cote.querySelector('text');
    l.setAttribute('y1', SOL); l.setAttribute('y2', haut); const my = (SOL + haut) / 2; t.setAttribute('x', 24); t.setAttribute('y', my); t.setAttribute('transform', `rotate(-90 24 ${my})`); t.textContent = (h / 100).toFixed(2).replace('.', ',') + ' m';
    cote.classList.toggle('ko', h < 100);
    out.hv.textContent = h + ' cm'; out.ev.textContent = e + ' cm'; out.lv.textContent = L + ' m';
    const ko = []; if (h < 100) ko.push('Trop bas : il faut un mètre au moins depuis le sol fini.'); if (style === 'barreaux' && e > 11) ko.push('Trop large : au-delà de 11 cm, la tête d’un enfant passe entre deux barreaux.');
    box.classList.toggle('ko', ko.length > 0);
    out.vd.textContent = ko.length ? 'Pas conforme à la norme NF P01-012' : 'Conforme à la norme NF P01-012';
    out.vr.textContent = ko.length ? ko.join(' ') : style === 'barreaux' ? 'Hauteur et écart dans les règles.' : 'Hauteur dans les règles, remplissage plein.';
    const prix = Math.round((L * PRIX[style]) / 10) * 10;
    out.px.textContent = `Environ ${prix.toLocaleString('fr-FR')} € posé${style === 'verre' ? '' : ', thermolaqué'}, pour ${L} m`;
  };
  const defs = document.createElementNS(NS, 'defs'); defs.innerHTML = '<pattern id="gc-trous" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#3c4954"/><circle cx="6" cy="6" r="3" fill="#dfe4e8"/></pattern>'; svg.prepend(defs);
  const styles = [...box.querySelectorAll('[data-s]')], er = box.querySelector('[data-er]');
  const choisir = (b) => { styles.forEach((x) => x.setAttribute('aria-checked', String(x === b))); style = b.dataset.s; er.hidden = style !== 'barreaux'; dessine(); };
  styles.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (ev) => { if (!['ArrowLeft', 'ArrowRight'].includes(ev.key)) return; const n = styles[(i + (ev.key === 'ArrowRight' ? 1 : styles.length - 1)) % styles.length]; n.focus(); choisir(n); ev.preventDefault(); }); });
  [iH, iE, iL].forEach((i) => i.addEventListener('input', dessine));
  dessine();
})();

// L'atelier : le nœud d'un garde-corps, relevé, dessiné, soudé, meulé, posé.
(() => {
  const fig = document.querySelector('.at-fig'); if (!fig) return;
  const cv = fig.querySelector('.at-cv'), c = cv.getContext('2d');
  const items = [...document.querySelectorAll('[data-at]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, k = 0, t0 = performance.now(), vu = false, part = [], timer = null;
  const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  const montre = (i) => { k = i; t0 = performance.now(); part = []; items.forEach((li, j) => li.classList.toggle('on', j === i)); };
  items.forEach((li, i) => li.addEventListener('click', () => { clearTimeout(timer); montre(i); }));
  const tube = (x, y, w, h, peint) => { const g = c.createLinearGradient(x, y, x + (w < h ? w : 0), y + (w < h ? 0 : h)); if (peint) { g.addColorStop(0, '#2a2d30'); g.addColorStop(.4, '#4a4f54'); g.addColorStop(1, '#16181a'); } else { g.addColorStop(0, '#8d969d'); g.addColorStop(.45, '#c9d0d5'); g.addColorStop(1, '#5d666d'); } c.fillStyle = g; c.fillRect(x, y, w, h); };
  const frame = (now) => {
    requestAnimationFrame(frame); if (!vu || !W) return;
    const t = reduce ? 9 : (now - t0) / 1000;
    c.fillStyle = k === 1 ? '#1d3a57' : '#1b2026'; c.fillRect(0, 0, W, H);
    const th = H * .14, tw = W * .14, yR = H * .3, xV = W * .5 - tw / 2;
    if (k === 1) { c.strokeStyle = '#cfe2f3'; c.setLineDash([7, 5]); c.lineWidth = 1.5; c.strokeRect(W * .06, yR, W * .88, th); c.strokeRect(xV, yR + th, tw, H * .62); c.setLineDash([]); c.fillStyle = '#cfe2f3'; c.font = '600 13px Barlow, sans-serif'; c.fillText('Tube 40 × 40 × 2, S235', W * .06, yR - 10); return; }
    tube(W * .06, yR, W * .88, th, k === 4); tube(xV, yR + th, tw, H * .62, k === 4);
    if (k === 0) { const p = Math.min(1, t / 1.2); c.strokeStyle = '#ffb35c'; c.lineWidth = 2; const x1 = W * .06, x2 = x1 + W * .88 * p; c.beginPath(); c.moveTo(x1, yR - 18); c.lineTo(x2, yR - 18); c.moveTo(x1, yR - 26); c.lineTo(x1, yR - 10); c.moveTo(x2, yR - 26); c.lineTo(x2, yR - 10); c.stroke(); c.fillStyle = '#ffb35c'; c.font = '700 14px Barlow, sans-serif'; c.fillText(Math.round(1120 * p) + ' mm', x1 + 6, yR - 26); return; }
    const sy = yR + th, x0 = xV - 6, x1 = xV + tw + 6;
    if (k === 2 || k === 3) {
      const p = k === 2 ? Math.min(1, t / 2.2) : 1;
      c.fillStyle = k === 3 ? '#b9c1c7' : '#7a6a58'; c.beginPath(); c.ellipse((x0 + x0 + (x1 - x0) * p) / 2, sy, (x1 - x0) * p / 2 + .1, k === 3 ? 3 : 6, 0, 0, Math.PI * 2); c.fill();
      if (k === 2 && p < 1) { const xp = x0 + (x1 - x0) * p; const g = c.createRadialGradient(xp, sy, 0, xp, sy, 40); g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(.25, 'rgba(255,190,90,.7)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(xp - 40, sy - 40, 80, 80); if (!reduce) for (let i = 0; i < 4; i++) part.push({ x: xp, y: sy, vx: (Math.random() - .5) * 220, vy: -Math.random() * 200, l: .6 + Math.random() * .5 }); }
      if (k === 3 && t < 2.4 && !reduce) { const xp = x0 + (x1 - x0) * ((t * .8) % 1); for (let i = 0; i < 6; i++) part.push({ x: xp, y: sy, vx: 160 + Math.random() * 260, vy: -60 - Math.random() * 160, l: .5 + Math.random() * .4 }); }
    }
    const dt = 1 / 60; c.lineWidth = 1.6;
    part = part.filter((q) => (q.l -= dt) > 0);
    part.forEach((q) => { q.vy += 520 * dt; const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; c.strokeStyle = `rgba(255,${150 + Math.random() * 90 | 0},60,${Math.min(1, q.l * 1.6)})`; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(nx, ny); c.stroke(); q.x = nx; q.y = ny; });
  };
  requestAnimationFrame(frame);
  const suite = () => { timer = setTimeout(() => { montre((k + 1) % 5); suite(); }, k === 2 ? 2800 : 2200); };
  montre(reduce ? 4 : 0);
  new IntersectionObserver((e) => { vu = e[0].isIntersecting; if (vu && !timer && !reduce) { montre(0); suite(); } }, { threshold: .25 }).observe(fig);
})();
