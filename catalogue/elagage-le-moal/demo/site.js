// Élagage Le Moal : la taille raisonnée. Bois mort, branche qui frotte, branche sur le toit, gourmand : et pas plus d'un quart du feuillage.
(() => {
  const jeu = document.querySelector('[data-jeu]'); if (!jeu) return;
  const svg = jeu.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const msg = jeu.querySelector('[data-msg]'), barre = jeu.querySelector('[data-barre]'), pc = jeu.querySelector('[data-pc]');
  // décor : ciel, maison, sol, tronc
  el('rect', { class: 'el-sol', x: 0, y: 408, width: 560, height: 22 });
  el('polygon', { class: 'el-toit', points: '388,302 560,302 560,212' }); el('rect', { class: 'el-mur', x: 398, y: 302, width: 162, height: 106 }); el('rect', { class: 'el-fen', x: 450, y: 330, width: 40, height: 46 });
  el('path', { class: 'el-tronc', d: 'M214 410 C 218 330 222 260 224 196 L 240 196 C 242 260 246 330 252 410 Z' });
  // branches : [type, départ, contrôle, arrivée, épaisseur, feuillage, description]
  const B = [
    ['saine', [230, 330], [170, 290], [110, 270], 13, 8, 'grosse branche basse à gauche, feuillue'],
    ['saine', [231, 300], [150, 230], [88, 188], 12, 10, 'branche à gauche, feuillue'],
    ['morte', [231, 284], [185, 215], [140, 172], 7, 0, 'branche grise, sans feuilles'],
    ['saine', [232, 255], [175, 170], [138, 106], 11, 10, 'branche haute à gauche, feuillue'],
    ['saine', [232, 222], [195, 130], [170, 58], 10, 9, 'branche haute, feuillue'],
    ['fleche', [232, 200], [240, 120], [238, 36], 14, 14, 'la flèche, au sommet du tronc'],
    ['toit', [230, 334], [330, 306], [414, 296], 12, 6, 'branche basse qui touche le toit de la maison'],
    ['saine', [231, 296], [320, 232], [384, 196], 12, 10, 'branche à droite, feuillue'],
    ['saine', [232, 250], [310, 160], [352, 106], 11, 10, 'branche haute à droite, feuillue'],
    ['croise', [232, 236], [290, 236], [352, 266], 7, 4, 'branche qui croise et frotte sa voisine'],
    ['morte', [232, 214], [275, 168], [312, 150], 6, 0, 'petite branche grise, sans feuilles'],
    ['gourmand', [228, 384], [220, 360], [216, 334], 4, 2, 'petite pousse droite au pied du tronc'],
  ];
  const TOTAL = B.reduce((a, b) => a + b[5], 0);
  let s = 9; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const qp = (t, a, c, b) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];
  const gB = el('g', { class: 'el-branches' });
  const br = B.map(([type, a, c, b, w, f, desc], i) => {
    const g = el('g', { class: 'br ' + type, tabindex: 0, role: 'button', 'aria-label': `Couper : ${desc}` }, gB);
    const d = `M${a} Q${c} ${b}`;
    el('path', { class: 'br-bois', d, 'stroke-width': w }, g);
    if (type === 'morte') for (let k = 0; k < 3; k++) { const p = qp(.45 + k * .2, a, c, b); el('line', { class: 'br-brin', x1: p[0], y1: p[1], x2: p[0] + (rnd() - .5) * 26, y2: p[1] - 10 - rnd() * 14 }, g); }
    const feuilles = el('g', { class: 'br-f' }, g);
    for (let k = 0; k < f * 2; k++) { const t = .55 + rnd() * .45, p = qp(t, a, c, b); el('circle', { cx: p[0] + (rnd() - .5) * 34, cy: p[1] + (rnd() - .6) * 30, r: 9 + rnd() * 10, class: 'fe f' + (k % 3) }, feuilles); }
    el('path', { class: 'br-hit', d }, g);
    return { g, type, f, coupe: false };
  });
  const coupes = () => br.filter((b) => b.coupe);
  const pct = () => Math.round(coupes().reduce((a, b) => a + b.f, 0) / TOTAL * 100);
  const majJauge = () => { const p = pct(); barre.style.width = Math.min(100, p * 2) + '%'; pc.textContent = p + ' %'; jeu.classList.toggle('trop', p > 25); };
  const TXT = { morte: 'Bois mort : bien vu, il serait tombé seul au premier coup de vent.', toit: 'Elle frottait sur les ardoises : coupée au col, l’arbre poussera vers le jardin.', croise: 'Deux branches qui frottent s’abîment l’une l’autre : on garde la plus belle.', gourmand: 'Un gourmand : une pousse droite qui pompe la sève pour rien.', saine: 'Branche saine coupée : l’arbre en avait besoin pour se nourrir.', fleche: 'Vous avez coupé la flèche : c’est un étêtage, l’arbre ne retrouvera jamais sa forme.' };
  let fini = false;
  const couper = (b) => {
    if (b.coupe || fini) return;
    b.coupe = true; b.g.classList.add('coupe'); b.g.setAttribute('tabindex', '-1'); b.g.setAttribute('aria-disabled', 'true');
    majJauge(); msg.textContent = TXT[b.type] + (pct() > 25 ? ' Attention : plus d’un quart du feuillage est parti.' : '');
    msg.className = 'tl-msg ' + (b.type === 'saine' || b.type === 'fleche' ? 'ko' : 'ok');
  };
  br.forEach((b) => { b.g.addEventListener('click', () => couper(b)); b.g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); couper(b); } }); });
  jeu.querySelector('[data-fin]').addEventListener('click', () => {
    if (fini) return; fini = true;
    const mauvaises = br.filter((b) => ['morte', 'toit', 'croise', 'gourmand'].includes(b.type));
    const trouvees = mauvaises.filter((b) => b.coupe).length, saines = br.filter((b) => b.type === 'saine' && b.coupe).length, fl = br.find((b) => b.type === 'fleche').coupe, p = pct();
    mauvaises.filter((b) => !b.coupe).forEach((b) => b.g.classList.add('indice'));
    let t;
    if (fl) t = `Étêté : la flèche est partie. L’arbre réagira par des rejets fragiles et pourrira par le haut. ${p} % du feuillage retiré.`;
    else if (p > 25) t = `Trop taillé : ${p} % du feuillage parti. L’arbre va s’épuiser à refaire des feuilles l’été prochain.`;
    else if (trouvees === mauvaises.length && !saines) t = `Taille parfaite : les cinq branches à problème, rien d’autre. ${p} % du feuillage, l’arbre s’en apercevra à peine.`;
    else t = `${trouvees} branche${trouvees > 1 ? 's' : ''} à problème sur ${mauvaises.length}` + (saines ? `, et ${saines} branche${saines > 1 ? 's' : ''} saine${saines > 1 ? 's' : ''} coupée${saines > 1 ? 's' : ''} pour rien` : '') + `. ${p} % du feuillage. Celles qu’il fallait couper sont entourées.`;
    msg.textContent = t; msg.className = 'tl-msg ' + (!fl && p <= 25 && trouvees === mauvaises.length && !saines ? 'ok' : 'ko');
    jeu.classList.add('fini');
  });
  jeu.querySelector('[data-raz]').addEventListener('click', () => { fini = false; br.forEach((b) => { b.coupe = false; b.g.classList.remove('coupe', 'indice'); b.g.setAttribute('tabindex', '0'); b.g.removeAttribute('aria-disabled'); }); jeu.classList.remove('fini', 'trop'); majJauge(); msg.className = 'tl-msg'; msg.textContent = 'Repérez ce qui doit partir. Une coupe ne se rattrape pas.'; });
  majJauge();
})();
