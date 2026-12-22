// Forages Vasseur : sous le héros, la page est un forage. Le défilement fait descendre la tige, la jauge donne la profondeur, l’eau apparaît à 31 m.
(() => {
  const desc = document.querySelector('[data-desc]'); if (!desc) return;
  const tube = desc.querySelector('[data-tube]'), tige = desc.querySelector('[data-tige]'), eau = desc.querySelector('[data-eau]');
  const prof = desc.querySelector('[data-prof]'), couche = desc.querySelector('[data-couche]');
  const cous = [...desc.querySelectorAll('.cou[data-de]')];
  const sol = desc.querySelector('.c-vege'), nappe = desc.querySelector('.c-eau');
  const NAPPE = 31;
  let geo = null;
  // positions dans le document, recalculées au redimensionnement
  const mesure = () => {
    const d0 = desc.getBoundingClientRect().top + scrollY;
    geo = { d0, sol: sol.getBoundingClientRect().top + scrollY, eau: nappe.getBoundingClientRect().top + scrollY, fin: d0 + desc.offsetHeight,
      c: cous.map((c) => ({ top: c.getBoundingClientRect().top + scrollY, h: c.offsetHeight, de: +c.dataset.de, a: +c.dataset.a, nom: c.dataset.nom })) };
    tube.style.top = (geo.sol - d0) + 'px';
  };
  const fmt = (m) => (m < 10 ? m.toFixed(1).replace('.', ',') : String(Math.round(m))) + ' m';
  let derniere = '', arret = 0;
  const maj = () => {
    if (!geo) mesure();
    const y = scrollY + innerHeight * .55;
    let m = 0, nom = 'Surface';
    for (const c of geo.c) if (y >= c.top) { m = c.de + (c.a - c.de) * Math.min(1, (y - c.top) / c.h); nom = c.nom; }
    const fond = geo.fin - geo.sol, h = Math.max(0, Math.min(fond, y - geo.sol));
    tube.style.height = h + 'px'; tige.style.height = h + 'px';
    const ze = geo.eau - geo.sol; eau.style.top = ze + 'px'; eau.style.height = Math.max(0, h - ze) + 'px';
    const mouille = m >= NAPPE;
    desc.classList.toggle('mouille', mouille);
    const txt = fmt(m), nm = mouille ? nom + ', dans l’eau' : nom;
    if (txt !== derniere) { prof.textContent = txt; derniere = txt; }
    if (couche.textContent !== nm) couche.textContent = nm;
    desc.classList.toggle('dehors', geo.fin < scrollY + innerHeight * .6);
    // la tête tourne tant qu’on descend
    if (h > 0 && h < fond) { desc.classList.add('fore'); clearTimeout(arret); arret = setTimeout(() => desc.classList.remove('fore'), 220); }
  };
  addEventListener('scroll', maj, { passive: true });
  addEventListener('resize', () => { mesure(); maj(); });
  addEventListener('load', () => { mesure(); maj(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { mesure(); maj(); }).observe(desc);
  mesure(); maj();
  // remonter à la surface
  const haut = desc.querySelector('[data-haut]');
  if (haut) haut.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
})();

// Où est l’eau chez vous : la coupe la plus courante, commune par commune, d’après les forages du dépôt.
(() => {
  const box = document.querySelector('[data-ou]'); if (!box) return;
  const g = box.querySelector('.ou-g'), NS = 'http://www.w3.org/2000/svg';
  const C = [
    ['Beauvais', 'beauvais', [12, 30], 8, [['Alluvions', 0, 'al'], ['Craie', 7, 'cr']], 'Fond de vallée : la nappe est proche, parfois à moins de 10 m. Sur les hauteurs, vers Saint-Lucien ou Voisinlieu, il faut descendre plus.'],
    ['Allonne', 'allonne', [15, 35], 16, [['Limons', 0, 'li'], ['Argile à silex', 3, 'ar'], ['Craie', 9, 'cr']], 'Entre vallée et plateau : la profondeur change d’un quartier à l’autre.'],
    ['Goincourt', 'goincourt', [10, 20], 6, [['Alluvions', 0, 'al'], ['Craie', 5, 'cr']], 'Vallée de l’Avelon. Des forages peu profonds, surtout pour l’arrosage.'],
    ['Tillé', 'tille', [35, 45], 31, [['Limons', 0, 'li'], ['Argile à silex', 6, 'ar'], ['Craie à silex', 14, 'cr']], 'Plateau au nord de Beauvais. C’est la coupe que vous venez de traverser : l’eau arrive dans la craie fissurée.'],
    ['Warluis', 'warluis', [20, 35], 18, [['Limons', 0, 'li'], ['Argile à silex', 4, 'ar'], ['Craie', 10, 'cr']], 'Maisons récentes. Forages d’arrosage, et sondes de géothermie qui descendent plus bas.'],
    ['Auneuil', 'auneuil', [15, 45], 20, [['Limons', 0, 'li'], ['Sables et argiles', 3, 'sa'], ['Craie', 12, 'cr']], 'Au bord du pays de Bray, les terrains changent d’un hameau à l’autre. On regarde les coupes voisines avant de chiffrer.'],
    ['Bresles', 'bresles', [40, 60], 38, [['Limons', 0, 'li'], ['Argile à silex', 6, 'ar'], ['Craie à silex', 16, 'cr']], 'Plateau. Les forages descendent loin dans la craie, et beaucoup de vieux puits restent à reboucher.'],
    ['Saint-Paul', 'saint-paul', [12, 20], 6, [['Alluvions', 0, 'al'], ['Craie', 5, 'cr']], 'Vallée de l’Avelon. Forages courts, eau abondante : 6 m³/h sur notre dernier forage pour un maraîcher.'],
    ['Savignies', 'savignies', [35, 45], 30, [['Limons', 0, 'li'], ['Argile à silex', 5, 'ar'], ['Craie à silex', 13, 'cr']], 'Village de potiers sur le plateau. Les forages tournent autour de 40 m.'],
    ['Marseille-en-Beauvaisis', 'marseille-en-beauvaisis', [40, 55], 35, [['Limons', 0, 'li'], ['Argile à silex', 6, 'ar'], ['Craie à silex', 15, 'cr']], 'Bourg du plateau picard. Forages domestiques et agricoles, assez profonds.'],
  ];
  const Y0 = 24, K = 7, X = 64, W = 140, FOND = 60, y = (m) => Y0 + m * K;
  const mk = (n, at, p = g, txt) => { const e = document.createElementNS(NS, n); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; p.appendChild(e); return e; };
  const f = { n: box.querySelector('[data-on]'), f: box.querySelector('[data-of]'), e: box.querySelector('[data-oe]'), t: box.querySelector('[data-ot]'), l: box.querySelector('[data-ol]') };
  const dessiner = (i) => {
    const [nom, slug, [a, b], eau, cs, txt] = C[i];
    g.textContent = '';
    for (let m = 0; m <= FOND; m += 10) { mk('line', { x1: X - 8, x2: X, y1: y(m), y2: y(m), class: 'ou-tk' }); mk('text', { x: X - 12, y: y(m) + 4, class: 'ou-tx', 'text-anchor': 'end' }, g, m ? m + ' m' : '0'); }
    cs.forEach(([cn, de, ty], j) => { const fin = j < cs.length - 1 ? cs[j + 1][1] : FOND; mk('rect', { x: X, y: y(de), width: W, height: (fin - de) * K, class: 'ou-c ou-' + ty }); if (ty === 'ar' || ty === 'cr') mk('rect', { x: X, y: y(de), width: W, height: (fin - de) * K, fill: 'url(#ou-sx)' }); if ((fin - de) * K >= 20) mk('text', { x: X + 55, y: y(de) + Math.min((fin - de) * K / 2, 40) + 4, class: 'ou-cn', 'text-anchor': 'middle' }, g, cn); });
    mk('rect', { x: X, y: y(eau), width: W, height: (FOND - eau) * K, class: 'ou-eau' });
    mk('path', { d: `M${X} ${y(eau)} q ${W / 8} -4 ${W / 4} 0 t ${W / 4} 0 t ${W / 4} 0 t ${W / 4} 0`, class: 'ou-ligne' });
    mk('rect', { x: X + W - 22, y: y(0), width: 10, height: b * K, class: 'ou-trou' });
    const bx = X + W + 14;
    mk('path', { d: `M${bx - 4} ${y(a)}h4v${(b - a) * K}h-4`, class: 'ou-br' });
    mk('text', { x: bx + 8, y: y((a + b) / 2) - 3, class: 'ou-lb' }, g, 'forage');
    mk('text', { x: bx + 8, y: y((a + b) / 2) + 12, class: 'ou-lb ou-lb2' }, g, `${a} à ${b} m`);
    mk('line', { x1: X + W, x2: bx + 2, y1: y(eau), y2: y(eau), class: 'ou-fl' });
    mk('text', { x: bx + 8, y: y(eau) + 4, class: 'ou-lb ou-le' }, g, `eau vers ${eau} m`);
    f.n.textContent = nom; f.f.textContent = `${a} à ${b} m`; f.e.textContent = `vers ${eau} m`; f.t.textContent = txt;
    f.l.textContent = `Forages à ${nom}`; f.l.href = `secteur/${slug}/`;
    box.classList.remove('anim'); void box.offsetWidth; box.classList.add('anim');
  };
  const bs = [...box.querySelectorAll('[data-c]')];
  const choisir = (b) => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); dessiner(+b.dataset.c); };
  bs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; const n = bs[(i + k + bs.length) % bs.length]; n.focus(); choisir(n); e.preventDefault(); }); });
  dessiner(0);
})();
