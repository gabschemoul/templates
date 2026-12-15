// Électricité Morizot : les plans de chaque pièce, dessinés à partir de quelques coordonnées.
// Murs et meubles se tracent (anim.js), puis les symboles apparaissent un par un.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  // symboles : p prise, l point lumineux, i interrupteur, r prise RJ45, s circuit spécialisé (lettre), t tableau
  const sym = (g, [type, x, y, rot = 0, txt = ''], k) => {
    const s = el('g', { class: 'sym ' + type, transform: `translate(${x} ${y}) rotate(${rot})`, style: `--k:${k}` }, g);
    if (type === 'p') { el('path', { d: 'M-7 0a7 7 0 0 1 14 0z' }, s); el('path', { d: 'M0 0v8' }, s); }
    else if (type === 'l') { el('circle', { r: 8 }, s); el('path', { d: 'M-5.6-5.6l11.2 11.2M5.6-5.6l-11.2 11.2' }, s); }
    else if (type === 'i') { el('circle', { r: 4 }, s); el('path', { d: 'M3 -3l8 -8' }, s); }
    else if (type === 'r') { el('path', { d: 'M-7 6h14L0-6z' }, s); }
    else if (type === 's') { el('rect', { x: -9, y: -9, width: 18, height: 18 }, s); const t = el('text', { y: 4, 'text-anchor': 'middle', transform: `rotate(${-rot})` }, s); t.textContent = txt; }
    else if (type === 't') { el('rect', { x: -14, y: -8, width: 28, height: 16 }, s); el('path', { d: 'M-8-8v16M-2-8v16M4-8v16M10-8v16' }, s); }
  };
  const PLANS = {
    sejour: { murs: 'M20 20h360v260H20zM20 20', meubles: ['M150 110h110v60H150z', 'M120 200h170v30H120z', 'M300 40h60v20h-60z'], baies: ['M120 20h100M260 20h70', 'M380 90v80'], porte: 'M20 210v50M20 210a50 50 0 0 1 50 50', cotes: [['6,0 m', 200, 298], ['5,0 m', 396, 150, 90]],
      s: [['p', 40, 22, 180], ['p', 360, 22, 180], ['p', 378, 60, 270], ['p', 378, 200, 270], ['p', 378, 255, 270], ['p', 300, 278], ['p', 130, 278], ['p', 22, 120, 90], ['l', 200, 140], ['i', 34, 196], ['r', 280, 268], ['r', 32, 80]] },
    cuisine: { murs: 'M20 20h360v260H20z', meubles: ['M22 22h356v60H22z', 'M318 82h60v196h-60z', 'M140 160h100v60H140z'], baies: ['M140 20h100'], porte: 'M20 200v60M20 200a60 60 0 0 1 60 60', cotes: [['3,5 m', 200, 298], ['3,0 m', 396, 150, 90]],
      s: [['p', 60, 24, 180], ['p', 110, 24, 180], ['p', 270, 24, 180], ['p', 330, 24, 180], ['p', 378, 160, 270], ['p', 22, 120, 90], ['s', 200, 50, 0, 'P'], ['s', 348, 130, 0, 'F'], ['s', 348, 200, 0, 'LV'], ['s', 348, 252, 0, 'LL'], ['l', 190, 120], ['i', 34, 186]] },
    chambre: { murs: 'M20 20h360v260H20z', meubles: ['M120 22h160v170H120z', 'M120 22h160v40H120z', 'M300 200h76v76h-76z'], baies: ['M20 90v100'], porte: 'M330 280h-50M330 280a50 50 0 0 0-50-50', cotes: [['3,5 m', 200, 298], ['3,2 m', 396, 150, 90]],
      s: [['p', 100, 22, 180], ['p', 300, 22, 180], ['p', 22, 230, 90], ['l', 200, 140], ['i', 340, 266, 0], ['i', 106, 40], ['r', 22, 60, 90]] },
    sdb: { murs: 'M20 20h360v260H20z', meubles: ['M22 22h120v236H22z', 'M240 22h80v50h-80z', 'M330 200h48v78h-48z'], vol: ['M142 22h60v236h-60z'], baies: [], porte: 'M250 280h-60M250 280a60 60 0 0 0-60-60', cotes: [['3,0 m', 200, 298], ['2,8 m', 396, 150, 90]],
      s: [['p', 300, 22, 180], ['l', 260, 150], ['i', 270, 266], ['s', 300, 160, 0, 'SS']] },
    entree: { murs: 'M20 120h360v80H20zM20 120v-100h110v100', meubles: ['M24 24h40v90H24z'], baies: [], porte: 'M20 140v50M20 140a50 50 0 0 1 50 50', cotes: [['6,0 m', 200, 222]],
      s: [['t', 44, 60, 90], ['p', 200, 198], ['l', 80, 160], ['l', 280, 160], ['i', 34, 132], ['i', 366, 188], ['r', 120, 32, 270]] }
  };
  document.querySelectorAll('svg.plan[data-plan]').forEach((svg) => {
    const P = PLANS[svg.dataset.plan]; if (!P) return;
    const g = el('g', { class: 'traits' }, svg);
    (P.vol || []).forEach((d) => el('path', { d, class: 'vol' }, g));
    el('path', { d: P.murs, class: 'mur' }, g);
    P.meubles.forEach((d) => el('path', { d, class: 'meuble' }, g));
    P.baies.forEach((d) => el('path', { d, class: 'baie' }, g));
    el('path', { d: P.porte, class: 'porte' }, g);
    const c = el('g', { class: 'cotes' }, svg);
    P.cotes.forEach(([t, x, y, r]) => { const e = el('text', { x, y, 'text-anchor': 'middle' }, c); if (r) e.setAttribute('transform', `rotate(${r} ${x} ${y})`); e.textContent = t; });
    const s = el('g', { class: 'syms' }, svg); P.s.forEach((d, k) => sym(s, d, k));
  });
  // le tableau du chapitre 6 : deux interrupteurs différentiels de type AC, un de type A, et la réserve
  const tab = document.querySelector('svg.plan-tableau');
  if (tab) {
    const g = el('g', { class: 'traits' }, tab); el('path', { d: 'M20 20h360v260H20z', class: 'mur' }, g);
    const rangees = [[['ID', 'AC'], 'd', 'd', 'd', 'd', 'd', 'r'], [['ID', 'AC'], 'd', 'd', 'd', 'd', 'r', 'r'], [['ID', 'A'], 'd', 'd', 'd', 'd', 'd', 'r']];
    const s = el('g', { class: 'syms' }, tab); let k = 0;
    rangees.forEach((r, j) => { const y = 50 + j * 80; el('path', { d: `M36 ${y + 54}h328`, class: 'meuble' }, g);
      let x = 40; r.forEach((m) => { const w = Array.isArray(m) ? 70 : 40; const mod = el('g', { class: 'sym mod ' + (m === 'r' ? 'res' : Array.isArray(m) ? 'id' : 'dj'), style: `--k:${k++}` }, s);
        el('rect', { x, y, width: w - 6, height: 50, rx: 3 }, mod);
        if (Array.isArray(m)) { const t = el('text', { x: x + (w - 6) / 2, y: y + 22, 'text-anchor': 'middle' }, mod); t.textContent = m[0]; const t2 = el('text', { x: x + (w - 6) / 2, y: y + 38, 'text-anchor': 'middle' }, mod); t2.textContent = m[1]; }
        else if (m === 'd') el('path', { d: `M${x + 17} ${y + 14}v22` }, mod);
        x += w; }); });
  }
  const f = document.getElementById('form'), msg = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { msg.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; } msg.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Laurence vous rappelle dans la journée. (Démonstration : rien n'est envoyé.)`; f.reset(); });
})();
