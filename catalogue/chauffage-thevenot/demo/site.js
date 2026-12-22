// Chauffage Thévenot : purger six radiateurs dans l'ordre, chauffage arrêté, sans laisser tomber la pression, puis relancer.
(() => {
  const jeu = document.querySelector('[data-jeu]'); if (!jeu) return;
  const svg = jeu.querySelector('.pg-maison'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const msg = jeu.querySelector('[data-msg]'), barEl = jeu.querySelector('[data-bar]'), aig = jeu.querySelector('.pr-aig');
  const bChauf = jeu.querySelector('[data-chauf]'), bEau = jeu.querySelector('[data-eau]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // décor : maison en coupe, chaudière, tuyaux
  el('polygon', { class: 'mz-toit', points: '20,64 280,10 540,64' });
  el('rect', { class: 'mz-etage', x: 30, y: 64, width: 500, height: 140 }); el('rect', { class: 'mz-rdc', x: 30, y: 204, width: 500, height: 140 });
  el('rect', { class: 'mz-plancher', x: 30, y: 200, width: 500, height: 8 }); el('rect', { class: 'mz-sol', x: 0, y: 344, width: 560, height: 16 });
  const tuy = el('g', { class: 'mz-tuy' });
  el('path', { d: 'M90 330 H500 M90 336 H500 M120 330 V190 H500 M126 336 V196 H500' }, tuy);
  const chaud = el('g', { class: 'mz-chaud' }); el('rect', { x: 44, y: 250, width: 50, height: 86, rx: 4 }, chaud); el('path', { class: 'mz-flamme', d: 'M69 318 c-8 -8 -2 -16 0 -22 c2 6 8 12 0 22 z' }, chaud);
  const lb = el('text', { class: 'mz-lab', x: 69, y: 244, 'text-anchor': 'middle' }); lb.textContent = 'Chaudière';
  const R = [[150, 280, .35, 'rez-de-chaussée, près de la chaudière'], [290, 280, .5, 'rez-de-chaussée, au milieu'], [430, 280, .2, 'rez-de-chaussée, au fond'], [150, 140, .6, 'étage, au-dessus de la chaudière'], [290, 140, .4, 'étage, au milieu'], [430, 140, .7, 'étage, au fond']];
  const rads = R.map(([x, y, air, nom], i) => {
    const g = el('g', { class: 'rad' });
    el('rect', { class: 'rd-corps', x, y, width: 84, height: 44, rx: 4 }, g);
    const chaud = el('rect', { class: 'rd-chaud', x, y, width: 84, height: 44, rx: 4 }, g);
    const froid = el('rect', { class: 'rd-air', x, y, width: 84, height: 44 * air, rx: 4 }, g);
    for (let k = 1; k < 7; k++) el('line', { class: 'rd-ail', x1: x + k * 12, y1: y + 3, x2: x + k * 12, y2: y + 41 }, g);
    const vis = el('g', { class: 'rd-vis', tabindex: 0, role: 'button', 'aria-label': `Vis de purge du radiateur, ${nom}` }, g);
    el('circle', { cx: x + 84, cy: y + 4, r: 11, class: 'rd-zone' }, vis); el('circle', { cx: x + 84, cy: y + 4, r: 5 }, vis);
    const souffle = el('g', { class: 'rd-souffle' }, g); [0, 1, 2].forEach((k) => el('circle', { cx: x + 92 + k * 6, cy: y - 4 - k * 6, r: 3 + k }, souffle));
    return { g, vis, froid, chaud, air, air0: air, i, nom };
  });
  let marche = true, pression = 1.4, prochain = 0, erreurs = 0, fini = false, soupape = false;
  const affP = () => { barEl.textContent = pression.toFixed(1).replace('.', ',') + ' bar'; aig.setAttribute('transform', `rotate(${-90 + Math.max(0, Math.min(4, pression)) / 4 * 180} 60 64)`); jeu.classList.toggle('basse', pression < 1); jeu.classList.toggle('haute', pression > 2.5); };
  const dit = (t, k = '') => { msg.textContent = t; msg.className = 'pg-msg ' + k; };
  const majChauf = () => { bChauf.setAttribute('aria-pressed', String(marche)); bChauf.lastChild.textContent = marche ? 'Chauffage en marche' : 'Chauffage arrêté'; jeu.classList.toggle('marche', marche); };
  bChauf.addEventListener('click', () => { if (fini) return; marche = !marche; majChauf(); dit(marche ? 'Chauffage relancé.' : 'Chauffage arrêté, le circulateur ne tourne plus. Purgez maintenant, dans l’ordre.', marche ? '' : 'ok'); });
  const purger = (r) => {
    if (fini) return;
    if (marche) { erreurs++; return dit('Le circulateur tourne : l’air est brassé dans tout le circuit. Arrêtez d’abord le chauffage.', 'ko'); }
    if (r.air <= 0) return dit('Ce radiateur est déjà purgé : il ne sort plus que de l’eau.');
    const bon = r.i === prochain || rads.slice(0, r.i).every((x) => x.air <= 0);
    if (!bon) { erreurs++; dit('Pas dans l’ordre : on part du radiateur le plus proche de la chaudière, en bas, puis on s’éloigne et on monte.', 'ko'); }
    r.air = 0; r.froid.setAttribute('height', 0); r.g.classList.remove('souffle'); void r.g.getBoundingClientRect(); r.g.classList.add('souffle');
    pression = Math.max(0, pression - .18); affP();
    while (prochain < rads.length && rads[prochain].air <= 0) prochain++;
    if (bon) dit(pression < 1 ? 'Purgé : l’air siffle, puis l’eau coule. La pression passe sous 1 bar, remettez de l’eau.' : 'Purgé : l’air siffle, puis l’eau coule. Refermez, au suivant.', pression < 1 ? 'ko' : 'ok');
  };
  rads.forEach((r) => { r.vis.addEventListener('click', () => purger(r)); r.vis.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); purger(r); } }); });
  bEau.addEventListener('click', () => {
    if (fini) return;
    pression += .2;
    if (pression > 3) { erreurs++; soupape = true; pression = 2.5; jeu.classList.remove('soupape'); void jeu.offsetWidth; jeu.classList.add('soupape'); affP(); return dit('Trop d’eau : à 3 bars, la soupape de sécurité s’ouvre et crache. On remplit doucement, jusqu’à 1,5 bar.', 'ko'); }
    affP(); dit(pression >= 1 && pression <= 2 ? `Pression à ${pression.toFixed(1).replace('.', ',')} bar : dans la zone verte.` : pression > 2 ? 'Assez : au-delà de 2 bars à froid, vous risquez la soupape.' : 'Encore un peu.', pression >= 1 && pression <= 2 ? 'ok' : '');
  });
  jeu.querySelector('[data-relance]').addEventListener('click', () => {
    if (fini) return;
    const reste = rads.filter((r) => r.air > 0);
    if (pression < 1) { erreurs++; return dit('La chaudière se met en sécurité : pression trop basse. Remettez de l’eau avant de relancer.', 'ko'); }
    marche = true; majChauf(); fini = true; jeu.classList.add('chauffe');
    if (reste.length) return dit(`Chauffage relancé, mais ${reste.length} radiateur${reste.length > 1 ? 's restent froids' : ' reste froid'} en haut : il y a encore de l’air.`, 'ko');
    dit(erreurs ? `Toute la maison chauffe, pression à ${pression.toFixed(1).replace('.', ',')} bar. ${erreurs} erreur${erreurs > 1 ? 's' : ''} en route, mais le résultat y est.` : `Sans faute : six radiateurs purgés dans l’ordre, pression à ${pression.toFixed(1).replace('.', ',')} bar. Vous n’aurez plus besoin de nous pour ça.`, 'ok');
  });
  const raz = () => { marche = true; pression = 1.4; prochain = 0; erreurs = 0; fini = false; soupape = false; rads.forEach((r) => { r.air = r.air0; r.froid.setAttribute('height', 44 * r.air0); r.g.classList.remove('souffle'); }); jeu.classList.remove('chauffe', 'soupape'); majChauf(); affP(); dit('Des radiateurs sont froids en haut. Commencez par arrêter le chauffage.'); };
  jeu.querySelector('[data-raz]').addEventListener('click', raz);
  raz();
})();
