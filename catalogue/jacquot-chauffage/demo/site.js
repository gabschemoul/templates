// Cadran 24 h : plages de chauffage dessinées, aiguille réglée sur l’heure réelle, lecture confort / réduit.
(() => {
  const svg = document.querySelector('.cadran svg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const ang = (h) => (h / 24) * 360 - 90; // 0 h en haut
  const pt = (h, r) => { const a = ang(h) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
  const arc = (h1, h2, r) => { const [x1, y1] = pt(h1, r), [x2, y2] = pt(h2, r); return `M${x1} ${y1}A${r} ${r} 0 ${h2 - h1 > 12 ? 1 : 0} 1 ${x2} ${y2}`; };
  const plages = [[6, 8.5, 'confort'], [8.5, 17, 'reduit'], [17, 22.5, 'confort'], [22.5, 30, 'reduit']];
  const g = svg.querySelector('.cd-plages');
  plages.forEach(([a, b, c], i) => { const p = el('path', { d: arc(a, b, 168), class: c }); const L = (b - a) / 24 * 2 * Math.PI * 168; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.transition = `stroke-dashoffset 1.2s ${0.3 + i * 0.25}s cubic-bezier(.2,.8,.2,1)`; g.appendChild(p); });
  const gr = svg.querySelector('.cd-grad'), hr = svg.querySelector('.cd-heures');
  for (let i = 0; i < 96; i++) { const h = i / 4; const big = i % 12 === 0; const [x1, y1] = pt(h, big ? 140 : 147), [x2, y2] = pt(h, 154); gr.appendChild(el('line', { x1, y1, x2, y2, class: big ? 'big' : '' })); }
  for (let h = 0; h < 24; h += 3) { const [x, y] = pt(h, 122); const t = el('text', { x, y }); t.textContent = h + ' h'; hr.appendChild(t); }
  const hand = svg.querySelector('.cd-aiguille');
  const H = document.querySelector('[data-h]'), T = document.querySelector('[data-t]'), M = document.querySelector('[data-m]');
  const set = (h) => {
    hand.style.transform = `rotate(${(h / 24) * 360}deg)`;
    const conf = (h >= 6 && h < 8.5) || (h >= 17 && h < 22.5);
    H.textContent = String(Math.floor(h)).padStart(2, '0') + ' h ' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
    T.textContent = conf ? '19 °C' : '16 °C'; M.textContent = conf ? 'confort' : 'réduit'; M.classList.toggle('is-reduit', !conf);
  };
  const now = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  set(0);
  requestAnimationFrame(() => { g.querySelectorAll('path').forEach((p) => (p.style.strokeDashoffset = 0)); setTimeout(() => set(now()), 400); });
  setInterval(() => set(now()), 60000);
  // Survol du cadran : on lit le programme à l’heure pointée
  svg.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    let a = Math.atan2(y, x) * 180 / Math.PI + 90; if (a < 0) a += 360; hand.style.transition = 'transform .15s'; set(a / 360 * 24);
  });
  svg.addEventListener('pointerleave', () => { hand.style.transition = ''; set(now()); });
})();
