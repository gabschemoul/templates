// La date du jour en tête du journal
(() => { const d = document.querySelector('[data-date]'); if (d) d.textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); })();
// Maçonnerie Rivaud : un arc en pierre monté sur cintre, voussoir par voussoir, puis la clé et le décintrage. Sans la clé, il tombe.
(() => {
  const fig = document.querySelector('[data-arc]'); if (!fig) return;
  const svg = fig.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const cx = 260, cy = 300, ri = 110, ro = 165, N = 11;
  const mur = svg.querySelector('.ar-mur'), cin = svg.querySelector('.ar-cintre'), gv = svg.querySelector('.ar-v');
  // mur en pierre de taille, percé de l'arc et de la baie
  el('path', { class: 'ar-int', d: `M${cx - ro} ${cy} A${ro} ${ro} 0 0 1 ${cx + ro} ${cy} V392 H${cx - ro} Z` }, mur);
  el('path', { class: 'ar-fond', 'fill-rule': 'evenodd', d: `M20 50 H500 V392 H20 Z M${cx - ro} ${cy} A${ro} ${ro} 0 0 1 ${cx + ro} ${cy} H${cx + ri} V392 H${cx - ri} V${cy} Z` }, mur);
  const cl = el('clipPath', { id: 'ar-clip' }, mur); el('path', { 'clip-rule': 'evenodd', d: `M20 50 H500 V392 H20 Z M${cx - ro} ${cy} A${ro} ${ro} 0 0 1 ${cx + ro} ${cy} H${cx + ri} V392 H${cx - ri} V${cy} Z` }, cl);
  const assises = el('g', { 'clip-path': 'url(#ar-clip)', class: 'ar-joints' }, mur);
  for (let y = 50, r = 0; y < 392; y += 38, r++) { el('line', { x1: 20, y1: y, x2: 500, y2: y }, assises); for (let x = 20 + (r % 2) * 46; x < 500; x += 92) el('line', { x1: x, y1: y, x2: x, y2: y + 38 }, assises); }
  // cintre en bois et étais
  el('path', { class: 'ci-bois', d: `M${cx - ri + 2} ${cy} A${ri - 2} ${ri - 2} 0 0 1 ${cx + ri - 2} ${cy} Z` }, cin);
  el('rect', { class: 'ci-planche', x: cx - ri - 4, y: cy, width: (ri + 4) * 2, height: 12 }, cin);
  [cx - 62, cx + 62].forEach((x) => el('rect', { class: 'ci-etai', x: x - 6, y: cy + 12, width: 12, height: 392 - cy - 12 }, cin));
  el('line', { class: 'ci-croix', x1: cx - 56, y1: cy + 20, x2: cx + 56, y2: 386 }, cin); el('line', { class: 'ci-croix', x1: cx + 56, y1: cy + 20, x2: cx - 56, y2: 386 }, cin);
  // voussoirs, de la naissance gauche à la naissance droite ; la clé au milieu
  const P = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
  const vs = []; for (let i = 0; i < N; i++) { const a0 = Math.PI - i * Math.PI / N, a1 = Math.PI - (i + 1) * Math.PI / N; const g = el('g', { class: 'vs' + (i === 5 ? ' cle' : '') }, gv); el('path', { d: `M${P(ri, a0)} L${P(ro + (i === 5 ? 12 : 0), a0)} A${ro} ${ro} 0 0 1 ${P(ro + (i === 5 ? 12 : 0), a1)} L${P(ri, a1)} A${ri} ${ri} 0 0 0 ${P(ri, a0)} Z` }, g); vs.push(g); }
  const n = fig.querySelector('[data-n]'), t = fig.querySelector('[data-t]');
  const T = ['Le cintre en bois est posé sur ses étais. C’est lui qui portera les pierres jusqu’à la clé.', 'Les voussoirs se posent deux par deux, depuis les naissances, sur un lit de mortier de chaux.', 'La clé ferme l’arc. Chaque pierre pousse maintenant sur ses voisines.', 'Décintrage : le cintre descend, l’arc porte seul. Il tiendra des siècles.'];
  const TS = 'Sans la clé, rien ne tient : les pierres glissent vers l’ouverture. On ne décintre jamais avant la clé et la prise du mortier.';
  const cap = (k, txt) => { n.textContent = k; t.textContent = txt; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];
  const plus = (ms, f) => timers.push(setTimeout(f, ms));
  const reset = () => { timers.forEach(clearTimeout); timers = []; fig.classList.remove('decintre'); vs.forEach((v) => { v.classList.remove('pose', 'tombe'); v.style.removeProperty('--dx'); v.style.removeProperty('--r'); v.style.removeProperty('--d'); }); };
  const jouer = (avecCle) => {
    reset(); cap(1, T[0]);
    if (reduce) { vs.forEach((v) => v.classList.add('pose')); fig.classList.add('decintre'); cap(4, T[3]); return; }
    const ordre = [[0, 10], [1, 9], [2, 8], [3, 7], [4, 6]];
    let ms = 900;
    plus(ms, () => cap(2, T[1]));
    ordre.forEach((pr) => { plus(ms, () => pr.forEach((i) => vs[i].classList.add('pose'))); ms += 420; });
    if (avecCle) {
      ms += 300; plus(ms, () => { vs[5].classList.add('pose'); cap(3, T[2]); });
      ms += 1500; plus(ms, () => { fig.classList.add('decintre'); cap(4, T[3]); });
    } else {
      ms += 600; plus(ms, () => { fig.classList.add('decintre'); cap('!', TS); });
      ms += 350; plus(ms, () => vs.forEach((v, i) => { if (i === 5) return; const g = i < 5; v.style.setProperty('--dx', (g ? 1 : -1) * (40 + (4 - Math.abs(i - 5)) * 12) + 'px'); v.style.setProperty('--r', (g ? 1 : -1) * (25 + Math.random() * 40) + 'deg'); v.style.setProperty('--d', (Math.abs(i - 5) * -.04 + .25).toFixed(2) + 's'); v.classList.add('tombe'); }));
    }
  };
  fig.querySelector('[data-rejouer]').addEventListener('click', () => jouer(true));
  fig.querySelector('[data-sans]').addEventListener('click', () => jouer(false));
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); jouer(true); } }, { threshold: .35 }).observe(fig);
})();
