// Serrurerie Bonnafous : la serrure en coupe, le crochetage, l'horloge des majorations, le délai par code postal.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg', el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eur = (n) => Math.round(n) + ' €';

  // ---------- l'heure à Toulouse : jour ou nuit, et la majoration en cours ----------
  const MAJ = (h, dim) => (dim ? .6 : h >= 7 && h < 19 ? 0 : h >= 19 && h < 22 ? .3 : .6);
  const TRANCHE = (h, dim) => (dim ? 'Dimanche ou jour férié, +60 %' : h >= 7 && h < 19 ? 'Journée, tarif de base' : h >= 19 && h < 22 ? 'Soirée, +30 %' : 'Nuit, +60 %');
  function maintenant() { const p = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23', timeZone: 'Europe/Paris' }).formatToParts(new Date()), g = (t) => p.find((x) => x.type === t).value; return { h: +g('hour'), m: +g('minute'), dim: g('weekday') === 'Sun' }; }
  function majTop() {
    const n = maintenant(), maj = MAJ(n.h, n.dim); document.body.classList.toggle('nuit', n.h >= 19 || n.h < 7);
    $$('.ticket td[data-base]').forEach((td, i) => { const b = +td.dataset.base, m = i < 2 || i === 3 ? maj : 0; td.textContent = eur(b * (1 + m)); td.classList.toggle('maj', m > 0); });
    $('#ticket-note').textContent = maj ? `Il est ${n.h} h ${String(n.m).padStart(2, '0')} à Toulouse : ${TRANCHE(n.h, n.dim).toLowerCase()} sur les ouvertures, déjà comptée. Déplacement compris dans Toulouse, prix écrit sur le devis avant de commencer.` : 'Prix TTC en journée, déplacement compris dans Toulouse. Annoncé au téléphone, écrit sur le devis avant de commencer.';
  }
  majTop(); setInterval(majTop, 60000);

  // ---------- le délai par code postal ----------
  { const CP = { '31000': ['Toulouse centre, Capitole, Carmes, Saint-Aubin', '15 à 25 min', 0], '31100': ['Mirail, Bagatelle, Saint-Simon, Lardenne sud', '25 à 40 min', 0], '31200': ['Minimes, Croix-Daurade, Borderouge, Sept Deniers', '20 à 30 min', 0], '31300': ['Saint-Cyprien, Purpan, Casselardit, Lardenne', '20 à 30 min', 0], '31400': ['Saint-Michel, Rangueil, Empalot, Pouvourville', '20 à 35 min', 0], '31500': ['Côte Pavée, Bonnefoy, Soupetard, Jolimont', '15 à 30 min', 0],
      '31700': ['Blagnac', '30 à 45 min', 15], '31770': ['Colomiers', '35 à 50 min', 15], '31170': ['Tournefeuille', '30 à 45 min', 15], '31130': ['Balma', '25 à 40 min', 15], '31240': ["L'Union", '30 à 45 min', 15], '31520': ['Ramonville-Saint-Agne', '25 à 40 min', 15], '31650': ['Saint-Orens-de-Gameville', '30 à 45 min', 15], '31270': ['Cugnaux', '35 à 50 min', 15] };
    const i = $('#cp-in'), o = $('#cp-out'), f = $('#cp');
    const maj = () => { const v = i.value.replace(/\D/g, '').slice(0, 5); i.value = v; if (v.length < 5) { o.textContent = 'Sur place en 30 minutes en moyenne dans Toulouse.'; return; } const z = CP[v]; o.innerHTML = z ? `${z[0]} : sur place en <b>${z[1]}</b>, déplacement ${z[2] ? `<b>+${z[2]} €</b>` : '<b>compris</b>'}.` : 'Hors de notre secteur habituel. Appelez quand même : on vous dit franchement si on peut venir, ou on vous donne le nom d\'un confrère.'; };
    i.addEventListener('input', maj); f.addEventListener('submit', (e) => { e.preventDefault(); maj(); }); }

  // ---------- la serrure en coupe ----------
  const svg = $('#serrure'), cap = $('#s-legende');
  const PX = [270, 360, 450, 540, 630], SHEAR = 290, REST = 378, TOP = 138, DRV = 70, KEY_LEN = 640;
  const BONNE = [3, 1, 4, 2, 5], MAUVAISE = [2, 4, 1, 5, 3];
  const kTop = (b) => 378 - b * 9, L = BONNE.map((b) => kTop(b) - SHEAR); // longueur des goupilles du bas
  const defs = el('defs', {}, svg);
  const grad = (id, stops, v = true) => { const g = el('linearGradient', { id, x1: 0, y1: 0, x2: v ? 0 : 1, y2: v ? 1 : 0 }, defs); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g)); };
  grad('stator', [[0, '#E6C766'], [.35, '#C9A227'], [1, '#8C6D12']]); grad('rotor', [[0, '#F3DB8C'], [.5, '#D9B444'], [1, '#A88620']]); grad('acier', [[0, '#E9ECEF'], [.5, '#B8BEC5'], [1, '#7D858E']], false); grad('maillechort', [[0, '#F2F3F1'], [.6, '#C9CCC8'], [1, '#9DA19C']]);
  // corps
  el('rect', { x: 140, y: 110, width: 620, height: 300, rx: 16, fill: 'url(#stator)' }, svg);
  const rotor = el('rect', { x: 140, y: SHEAR, width: 600, height: 110, fill: 'url(#rotor)' }, svg);
  el('rect', { x: 140, y: 328, width: 600, height: 62, fill: '#3B3226' }, svg);
  for (const x of PX) { el('rect', { x: x - 18, y: TOP - 4, width: 36, height: 328 - TOP + 4, fill: '#4A3D24' }, svg); }
  const ligne = el('line', { x1: 130, y1: SHEAR, x2: 770, y2: SHEAR, stroke: '#111214', 'stroke-width': 2, 'stroke-dasharray': '7 6' }, svg);
  // ressorts, goupilles
  const pins = PX.map((x, i) => { const g = el('g', { class: 'gp', 'data-i': i }, svg);
    const ressort = el('path', { fill: 'none', stroke: '#6E757D', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
    const haut = el('rect', { x: x - 15, width: 30, height: DRV, rx: 3, fill: 'url(#acier)', stroke: '#5E656D', 'stroke-width': 1 }, g);
    const bas = el('path', { fill: 'url(#rotor)', stroke: '#7A5E10', 'stroke-width': 1.2 }, g);
    const zone = el('rect', { x: x - 26, y: TOP - 6, width: 52, height: 250, fill: 'transparent' }, g);
    return { x, g, ressort, haut, bas, zone, botK: REST, botD: REST - L[i], set: false, spool: false, cible: null };
  });
  // la clé
  const cle = el('g', {}, svg); const lame = el('path', { fill: 'url(#maillechort)', stroke: '#7E827D', 'stroke-width': 1.5 }, cle);
  el('path', { d: 'M-68 358a58 58 0 1 1 116 0a58 58 0 1 1-116 0zM-24 358a14 14 0 1 0 28 0a14 14 0 1 0-28 0z', 'fill-rule': 'evenodd', fill: 'url(#maillechort)', stroke: '#7E827D', 'stroke-width': 1.5 }, cle);
  // outils de crochetage
  const outils = el('g', { opacity: 0 }, svg);
  el('path', { d: 'M40 392h112v-10h8v22H40z', fill: '#2B2D31' }, outils);
  const crochet = el('path', { d: 'M20 372h300l10-14 6 4-9 18H20z', fill: '#B8BEC5', stroke: '#5E656D' }, outils);
  // étiquettes
  const lab = (x, y, t, anchor = 'start') => { const e = el('text', { x, y, class: 't-lab', 'text-anchor': anchor }, svg); e.textContent = t; return e; };
  lab(776, 160, 'ressorts'); lab(776, 236, 'goupilles du haut'); const labL = lab(776, SHEAR + 5, 'ligne de coupe'); lab(776, 350, 'goupilles du bas'); lab(150, 428, 'stator, fixe dans la porte'); lab(450, 428, 'barillet, il tourne avec la clé');
  // vue de face, en médaillon
  const face = el('g', { transform: 'translate(820 470)' }, svg); el('circle', { r: 58, fill: 'url(#stator)', stroke: '#8C6D12', 'stroke-width': 2 }, face); const fr = el('g', {}, face); el('circle', { r: 40, fill: 'url(#rotor)' }, fr); el('rect', { x: -4, y: -30, width: 8, height: 52, rx: 3, fill: '#3B3226' }, fr);
  const pene = el('rect', { x: 690, y: 520, width: 70, height: 22, rx: 3, fill: 'url(#acier)', stroke: '#5E656D' }, svg); lab(600, 536, 'pêne');

  const keyProfile = (bits) => { const pts = [[KEY_LEN + 50, 388], [KEY_LEN + 50, 378], [KEY_LEN + 28, 326]]; for (let i = PX.length - 1; i >= 0; i--) { const x = PX[i] - 140 + 95, y = kTop(bits[i]); pts.push([x + 16, 328], [x + 6, y], [x - 6, y], [x - 16, 328]); } pts.push([60, 328], [0, 328], [0, 388]); return pts; };
  let bits = BONNE, prof = keyProfile(bits), off = -KEY_LEN, mode = 'cle', tourne = 0, cyl = 0, essais = 0, t0 = 0, ordre = [], next = 0;
  const profAt = (xl) => { for (let k = 0; k < prof.length - 1; k++) { const [x1, y1] = prof[k], [x2, y2] = prof[k + 1]; if ((xl <= x1 && xl >= x2) || (xl >= x1 && xl <= x2)) { if (x1 === x2) return Math.min(y1, y2); return y1 + (y2 - y1) * ((xl - x1) / (x2 - x1)); } } return 388; };
  function dessiner() {
    lame.setAttribute('d', 'M' + prof.map(([x, y]) => `${x} ${y}`).join('L') + 'Z'); cle.setAttribute('transform', `translate(${45 + off} 0)`); cle.style.display = mode === 'cle' ? '' : 'none';
    let ok = true;
    pins.forEach((p, i) => {
      if (mode === 'cle') { const xl = p.x - (45 + off); const under = xl > 0 && xl < KEY_LEN + 50; p.botK = under ? Math.min(REST, profAt(xl) - 1) : REST; p.botD = p.botK - L[i]; }
      const topK = p.botK - L[i], topD = p.botD - DRV;
      p.bas.setAttribute('d', `M${p.x - 15} ${topK + 3}q0-3 3-3h24q3 0 3 3V${p.botK - 9}l-15 9-15-9z`);
      p.haut.setAttribute('y', topD); p.haut.setAttribute('fill', p.set ? 'url(#acier)' : 'url(#acier)');
      let d = `M${p.x} ${TOP}`; const n = 9, hh = (topD - TOP) / n; for (let k = 1; k <= n; k++) d += `L${p.x + (k % 2 ? 12 : -12)} ${TOP + hh * k - hh / 2}`; d += `L${p.x} ${topD}`; p.ressort.setAttribute('d', d);
      if (Math.abs(topK - SHEAR) > 1.5 && !(mode === 'crochet' && p.set)) ok = false;
    });
    ligne.setAttribute('stroke', ok ? '#2F8F4E' : '#111214'); ligne.setAttribute('stroke-width', ok ? 4 : 2); labL.classList.toggle('ok', ok);
    fr.setAttribute('transform', `rotate(${tourne * 90})`); pene.setAttribute('x', 690 - tourne * 46); rotor.setAttribute('fill', tourne > 0 ? 'url(#stator)' : 'url(#rotor)');
    return ok;
  }
  // mode clé
  const glisse = $('#s-glisse'), btnT = $('#s-tourne'), btnM = $('#s-mauvaise');
  const majCle = () => { off = -KEY_LEN + (+glisse.value / 100) * KEY_LEN; tourne = 0; const ok = dessiner(), full = +glisse.value >= 99;
    btnT.disabled = !(ok && full);
    cap.textContent = +glisse.value < 3 ? 'Sans clé, chaque goupille du haut traverse la ligne de coupe : le barillet ne peut pas tourner.' : !full ? 'Chaque dent de la clé soulève une goupille. Tant que la clé n\'est pas au fond, elles montent et descendent.' : ok ? 'La bonne clé place le haut de chaque goupille du bas exactement sur la ligne de coupe. Rien ne la traverse plus : vous pouvez tourner.' : 'Mauvaise clé : certaines goupilles dépassent la ligne de coupe, d\'autres n\'y arrivent pas. Le barillet reste bloqué.'; };
  glisse.addEventListener('input', majCle);
  btnT.addEventListener('click', () => { anim(0, 1, 700, (k) => { tourne = k; dessiner(); }); cap.textContent = 'Le barillet tourne, la came pousse le pêne : la porte s\'ouvre. Toute la sécurité tient dans ces quelques dixièmes de millimètre.'; btnT.disabled = true; });
  btnM.addEventListener('click', () => { bits = bits === BONNE ? MAUVAISE : BONNE; prof = keyProfile(bits); btnM.textContent = bits === BONNE ? 'Essayer une autre clé' : 'Reprendre la bonne clé'; majCle(); });
  function anim(a, b, ms, f, done) { if (reduce) { f(b); done && done(); return; } const s = performance.now(); const go = (n) => { const k = Math.min(1, (n - s) / ms); f(a + (b - a) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); else done && done(); }; requestAnimationFrame(go); }
  // mode crochetage
  const btns = $$('.mode'), panC = $('#s-cle'), panK = $('#s-crochet');
  function nouvelleSerrure() { ordre = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); next = 0; essais = 0; t0 = 0; tourne = 0; pins.forEach((p, i) => { p.set = false; p.spool = cyl === 2 && (i === 1 || i === 3); p.faux = false; p.botK = REST; p.botD = REST - L[i]; }); dessiner(); }
  function setMode(m) { mode = m; btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); panC.hidden = m !== 'cle'; panK.hidden = m !== 'crochet'; svg.classList.toggle('crochet', m === 'crochet'); outils.setAttribute('opacity', m === 'crochet' ? 1 : 0);
    if (m === 'crochet') { nouvelleSerrure(); cap.textContent = cyl ? 'Un A2P 2 étoiles : deux goupilles en forme de diabolo donnent un faux positionnement, et une erreur fait tout retomber.' : 'Un cylindre de base. Le tendeur, en bas, tourne légèrement le barillet : une seule goupille à la fois se coince. Trouvez laquelle.'; } else { glisse.value = 0; majCle(); } }
  btns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $$('.cyl').forEach((b) => b.addEventListener('click', () => { cyl = +b.dataset.cyl; $$('.cyl').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); setMode('crochet'); }));
  let busy = false;
  pins.forEach((p, i) => p.g.addEventListener('click', () => {
    if (mode !== 'crochet' || busy || tourne > 0 || p.set) return; if (!t0) t0 = performance.now(); essais++; busy = true;
    crochet.setAttribute('transform', `translate(${p.x - 320} 0)`);
    const bK = p.botK, bD = p.botD, lift = SHEAR + L[i] - .5 - p.botK;
    anim(0, 1, 260, (k) => { p.botK = bK + lift * k; p.botD = p.botK - L[i]; crochet.setAttribute('transform', `translate(${p.x - 320} ${-k * (REST - SHEAR - 20) * .4})`); dessiner(); }, () => {
      const bon = ordre[next] === i;
      if (bon && p.spool && !p.faux) { p.faux = true; cap.textContent = 'Faux positionnement : la goupille en diabolo a coincé, le barillet a tourné d\'un cheveu… mais rien n\'est ouvert. Il faut relâcher et repousser la même.'; }
      else if (bon) { p.set = true; next++; cap.textContent = next < 5 ? `Goupille ${i + 1} en place : le haut reste coincé au-dessus de la ligne. ${5 - next} à trouver.` : ''; }
      else if (cyl === 2) { pins.forEach((q, j) => { q.set = false; q.faux = false; q.botK = REST; q.botD = REST - L[j]; }); next = 0; cap.textContent = 'Erreur : sur un A2P, une mauvaise goupille fait retomber toutes les autres. On recommence à zéro.'; }
      else cap.textContent = `Ce n'était pas la goupille qui coince : elle retombe. Essai ${essais}.`;
      const fin = () => { busy = false; crochet.setAttribute('transform', 'translate(0 0)'); dessiner();
        if (next === 5) { const s = Math.round((performance.now() - t0) / 1000); anim(0, 1, 700, (k) => { tourne = k; dessiner(); }); cap.textContent = cyl ? `Ouvert en ${essais} essais et ${s} secondes, sur un dessin. Sur une vraie porte, un A2P 2 étoiles a tenu au moins 10 minutes aux essais d'effraction, et il résiste aussi au perçage.` : `Ouvert en ${essais} essais et ${s} secondes. Un cylindre de base se crochète souvent en moins d'une minute. C'est pour ça qu'on vous propose un A2P quand on le change.`; } };
      if (p.set) { anim(0, 1, 220, (k) => { p.botK = SHEAR + L[i] - .5 + (REST - SHEAR - L[i]) * k; p.botD = SHEAR; dessiner(); }, fin); }
      else { const sK = p.botK; anim(0, 1, 220, (k) => { p.botK = sK + (REST - sK) * k; p.botD = p.botK - L[i]; dessiner(); }, fin); }
    });
  }));
  majCle();

  // ---------- l'horloge des majorations ----------
  { const s = $('#cadran'), C = 210, R = 168; let h = 14, dim = false;
    const pt = (hr, r) => { const a = (hr / 24) * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
    const arc = (h0, h1, r, col, w) => { const [x0, y0] = pt(h0, r), [x1, y1] = pt(h1, r), big = ((h1 - h0 + 24) % 24) > 12 ? 1 : 0; return el('path', { d: `M${x0} ${y0}A${r} ${r} 0 ${big} 1 ${x1} ${y1}`, fill: 'none', stroke: col, 'stroke-width': w }, s); };
    el('circle', { cx: C, cy: C, r: R + 30, fill: 'var(--bloc)', stroke: 'var(--filet)' }, s);
    const arcs = [arc(7, 19, R, '#E8E2CC', 26), arc(19, 22, R, '#D9B33A', 26), arc(22, 7, R, '#2B2D31', 26)];
    for (let k = 0; k < 24; k++) { const [a, b] = pt(k, R - 22), [c, d] = pt(k, R - (k % 3 ? 28 : 34)); el('line', { x1: a, y1: b, x2: c, y2: d, stroke: 'var(--encre)', 'stroke-width': k % 3 ? 1 : 2.5 }, s); if (k % 3 === 0) { const [tx, ty] = pt(k, R - 60); const t = el('text', { x: tx, y: ty + 5, 'text-anchor': 'middle' }, s); t.textContent = k + ' h'; } }
    [[13, 'jour'], [20.5, 'soirée'], [2.5, 'nuit']].forEach(([k, t]) => { const [x, y] = pt(k, R); const e = el('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'tr-lab' }, s); e.textContent = t; e.style.fill = k === 2.5 ? '#E9EBEC' : '#111214'; e.style.stroke = k === 2.5 ? '#2B2D31' : k === 13 ? '#E8E2CC' : '#D9B33A'; e.style.strokeWidth = '6px'; e.style.strokeLinejoin = 'round'; e.style.paintOrder = 'stroke'; });
    const aig = el('line', { x1: C, y1: C, stroke: 'var(--encre)', 'stroke-width': 6, 'stroke-linecap': 'round' }, s); el('circle', { cx: C, cy: C, r: 12, fill: '#C9A227' }, s);
    const PR = [['Porte claquée', 89], ['Porte fermée à clé, cylindre changé', 189], ['Fermeture provisoire', 120]];
    const maj = () => { const [x, y] = pt(h, R - 98); aig.setAttribute('x2', x); aig.setAttribute('y2', y); s.setAttribute('aria-valuenow', h); s.setAttribute('aria-valuetext', `${h} h`);
      arcs[0].setAttribute('stroke', dim ? '#D9B33A' : '#E8E2CC'); $('#h-heure').textContent = `${h} h`; $('#h-tranche').textContent = TRANCHE(h, dim); const m = MAJ(h, dim);
      $('#h-prix').innerHTML = PR.map(([n, b]) => `<tr><th scope="row">${n}</th><td${m ? ' class="maj"' : ''}>${eur(b * (1 + m))}</td></tr>`).join(''); };
    const fromEv = (e) => { const r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 420 - C, y = (e.clientY - r.top) / r.height * 420 - C; let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += Math.PI * 2; h = Math.round((a / (Math.PI * 2)) * 24) % 24; maj(); };
    let dr = false; s.addEventListener('pointerdown', (e) => { dr = true; s.setPointerCapture(e.pointerId); fromEv(e); }); s.addEventListener('pointermove', (e) => dr && fromEv(e)); s.addEventListener('pointerup', () => { dr = false; });
    s.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); h = (h + d + 24) % 24; maj(); } });
    $$('.j').forEach((b) => b.addEventListener('click', () => { dim = b.dataset.j === '1'; $$('.j').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); maj(); }));
    const n = maintenant(); h = n.h; dim = n.dim; $$('.j').forEach((x) => x.setAttribute('aria-pressed', String((x.dataset.j === '1') === dim))); maj(); }

  // ---------- formulaire ----------
  { const f = $('#form'), m = $('#fmsg'); f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((x) => !x.value.trim()); req.forEach((x) => x.setAttribute('aria-invalid', String(bad.includes(x)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Martine vous rappelle dans la journée. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
  // ---------- menu mobile ----------
  { const btn = document.querySelector('.menu-btn'), nav = document.getElementById(btn.getAttribute('aria-controls')), hd = btn.closest('header');
    const ouvert = () => btn.getAttribute('aria-expanded') === 'true';
    const fermer = (rendreFocus) => { hd.classList.remove('menu-ouvert'); btn.setAttribute('aria-expanded', 'false'); if (rendreFocus) btn.focus(); };
    btn.addEventListener('click', () => { if (ouvert()) { fermer(false); return; } hd.classList.add('menu-ouvert'); btn.setAttribute('aria-expanded', 'true'); const a = nav.querySelector('a'); if (a) a.focus(); });
    nav.addEventListener('click', (e) => { if (e.target.closest('a') && ouvert()) fermer(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) fermer(true); });
    document.addEventListener('click', (e) => { if (ouvert() && !hd.contains(e.target)) fermer(false); });
    addEventListener('resize', () => { if (ouvert() && getComputedStyle(btn).display === 'none') fermer(false); }); }
  window.__serrure = { setMode, glisse: (v) => { glisse.value = v; majCle(); }, pins, ordre: () => ordre };
})();
