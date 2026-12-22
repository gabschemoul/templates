// Portes Rouhaud : la porte du garage se lève au défilement, la télécommande mène aux sections, le configurateur dessine la porte et donne un ordre de prix.
(() => {
  const gar = document.querySelector('[data-gar]'); if (!gar) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = gar.querySelector('.gar-v');
  let raf = 0;
  const maj = () => {
    raf = 0;
    const r = gar.getBoundingClientRect(), course = gar.offsetHeight - v.offsetHeight;
    const p = reduce ? 1 : Math.max(0, Math.min(1, -r.top / (course * .8 || 1)));
    gar.style.setProperty('--p', p.toFixed(4));
    v.style.setProperty('--led', p > 0 && p < 1 ? '1' : '.3');
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(maj); }, { passive: true });
  addEventListener('resize', maj);
  maj();
})();

// Télécommande : la diode clignote quand on appuie
(() => {
  const t = document.querySelector('.telec'); if (!t) return;
  t.addEventListener('click', (e) => { if (!e.target.closest('a')) return; t.classList.remove('emet'); void t.offsetWidth; t.classList.add('emet'); });
})();

// Configurateur : type, largeur, couleur, hublots
(() => {
  const box = document.querySelector('[data-cfg]'); if (!box) return;
  const g = box.querySelector('.cfg-d'), NS = 'http://www.w3.org/2000/svg';
  const PRIX = { sectionnelle: { 2.4: 1890, 2.5: 1960, 3: 2290, 4: 2790, 5: 3390 }, enroulable: { 2.4: 1690, 2.5: 1750, 3: 2050, 4: 2590, 5: 3190 } };
  const COUL = { 9016: ['#f1f0ea', 'blanc'], 7035: ['#c5c7c4', 'gris clair'], 7016: ['#383e42', 'anthracite'], 9005: ['#141416', 'noir'], 6005: ['#114232', 'vert mousse'], 3004: ['#6b1c23', 'rouge pourpre'], 8014: ['#4a3526', 'brun sépia'] };
  const OPT = { couleur: 120, hublots: 160 };
  const larg = (L) => (Number.isInteger(L) ? String(L) : L.toFixed(2).replace('.', ',')) + ' m';
  const val = (n) => box.querySelector(`input[name="${n}"]:checked`).value;
  const fmt = (n) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ') + ' €';
  const mk = (n, at, p = g, txt) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const hub = box.querySelector('[data-hub]'), hubNote = box.querySelector('[data-hub-note]');
  const mix = (hex, k) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, f = (c) => Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); return `rgb(${f(r)}, ${f(gg)}, ${f(b)})`; };
  const dessiner = () => {
    const type = val('cf-type'), L = +val('cf-l'), c = val('cf-c');
    const enr = type === 'enroulable';
    hub.querySelectorAll('input').forEach((i) => { i.disabled = enr && i.value !== '0'; if (enr && i.value === '0') i.checked = true; });
    hubNote.hidden = !enr;
    const H = +val('cf-h');
    const [col, nomC] = COUL[c], fonce = ['7016', '9005', '6005', '3004', '8014'].includes(c);
    g.textContent = '';
    // façade, sol pavé
    mk('rect', { x: 0, y: 0, width: 640, height: 380, class: 'cd-mur' });
    for (let y = 30; y < 380; y += 46) mk('line', { x1: 0, x2: 640, y1: y, y2: y, class: 'cd-joint', opacity: .35 });
    mk('rect', { x: 0, y: 380, width: 640, height: 40, class: 'cd-sol' });
    for (let x = 0; x < 640; x += 32) mk('line', { x1: x, x2: x - 12, y1: 380, y2: 420, class: 'cd-joint' });
    const k = 104, w = L * k, h = 208, x0 = 320 - w / 2 + 40, y0 = 380 - h;
    mk('rect', { x: x0 - 14, y: y0 - 22, width: w + 28, height: 22, class: 'cd-lin' });
    mk('rect', { x: x0 - 6, y: y0, width: w + 12, height: h, class: 'cd-ombre' });
    const d = mk('g', { class: 'cd-porte' });
    if (enr) {
      mk('rect', { x: x0, y: y0, width: w, height: 30, fill: mix(col, fonce ? .12 : -.08) }, d);
      for (let y = y0 + 30; y < 380; y += 9) mk('rect', { x: x0, y, width: w, height: 9, fill: col, stroke: mix(col, fonce ? .18 : -.16), 'stroke-width': 1 }, d);
    } else {
      const ph = h / 4;
      for (let i = 0; i < 4; i++) {
        const y = y0 + i * ph;
        mk('rect', { x: x0, y, width: w, height: ph, fill: col, stroke: mix(col, fonce ? .2 : -.2), 'stroke-width': 1.5 }, d);
        mk('line', { x1: x0 + 4, x2: x0 + w - 4, y1: y + ph / 2, y2: y + ph / 2, stroke: mix(col, fonce ? .1 : -.1), 'stroke-width': 1 }, d);
      }
      if (H) { const hw = 46, hh = 18, gap = (w - H * hw) / (H + 1); for (let i = 0; i < H; i++) mk('rect', { x: x0 + gap + i * (hw + gap), y: y0 + h / 4 + (h / 4 - hh) / 2, width: hw, height: hh, rx: 4, fill: '#9fb4c2', stroke: mix(col, fonce ? .25 : -.25), 'stroke-width': 2 }, d); }
      mk('rect', { x: 320 + 40 - 18, y: 380 - 24, width: 36, height: 6, rx: 3, fill: mix(col, fonce ? .35 : -.4) }, d);
    }
    // personnage pour l'échelle (1,75 m) et cote
    const px = x0 - 70;
    mk('circle', { cx: px, cy: 380 - 182 + 13, r: 13, class: 'cd-perso' });
    mk('path', { d: `M${px - 18} ${380 - 150}h36l-4 74h-8l-2 76h-8l-2 -76h-8z`, class: 'cd-perso' });
    mk('path', { d: `M${x0} ${y0 - 40}v-10M${x0 + w} ${y0 - 40}v-10M${x0} ${y0 - 45}H${x0 + w}`, class: 'cd-cote' });
    mk('text', { x: x0 + w / 2, y: y0 - 52, 'text-anchor': 'middle', class: 'cd-ct' }, g, larg(L));
    // prix
    const p = PRIX[type][L] + (c !== '9016' ? OPT.couleur : 0) + (H ? OPT.hublots : 0);
    box.querySelector('[data-cp]').textContent = fmt(p);
    box.querySelector('[data-cral]').textContent = c;
    const lib = `Porte ${type} de ${larg(L)}, ${nomC}${H ? ', quatre hublots' : ''}`;
    box.querySelector('[data-cv]').textContent = lib;
    box.dataset.lib = `${lib} (RAL ${c}), ordre de prix ${fmt(p)}.`;
  };
  box.addEventListener('change', () => { box.classList.add('change'); dessiner(); requestAnimationFrame(() => box.classList.remove('change')); });
  dessiner();
  // « Demander ce devis » : la configuration passe dans le formulaire
  const go = box.querySelector('[data-cfg-devis]');
  go.addEventListener('click', () => {
    const f = document.querySelector('[data-form]'); if (!f) return;
    const m = f.querySelector('[name=message]'); if (m && !m.value.trim()) m.value = box.dataset.lib;
    const s = f.querySelector('[name=sujet]'); const t = val('cf-type');
    if (s) { const o = [...s.options].find((x) => x.textContent.toLowerCase().includes(t)); if (o) s.value = o.value; }
  });
})();
