// Étanchéité Dufossez : un toit-terrasse sous l'averse. Relevés, évacuation bouchée, trop-plein : l'eau passe ou ne passe pas.
(() => {
  const fig = document.querySelector('[data-toit]'); if (!fig) return;
  const svg = fig.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const iH = fig.querySelector('[data-h]'), iB = fig.querySelector('[data-bouche]'), iT = fig.querySelector('[data-tp]'), go = fig.querySelector('[data-pluie]');
  const hv = fig.querySelector('[data-hv]'), v = fig.querySelector('[data-v]');
  const eau = svg.querySelector('.tt-eau'), rels = [...svg.querySelectorAll('.tt-rel')], cote = svg.querySelector('.tt-cote'), pluie = svg.querySelector('.tt-pluie');
  const K = 3, Z = 200, TP = 4, MAXP = 12;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gouttes = Array.from({ length: 46 }, () => { const l = document.createElementNS(NS, 'line'); l.setAttribute('class', 'gt'); pluie.appendChild(l); return { l, x: 40 + Math.random() * 400, y: Math.random() * 190, v: 260 + Math.random() * 120 }; });
  let niveau = 0, pleut = false, t0 = 0, anim = null, deborde = false, issue = '';
  const regle = () => {
    const h = +iH.value; hv.textContent = h + ' cm';
    rels.forEach((r) => { r.setAttribute('y', Z + 14 - h * K - 14); r.setAttribute('height', h * K + 14); });
    const l = cote.querySelector('line'), tx = cote.querySelector('text'); l.setAttribute('y1', Z); l.setAttribute('y2', Z - h * K); tx.setAttribute('y', Z - h * K / 2 + 5); tx.textContent = h + ' cm';
    fig.classList.toggle('bouche', iB.checked); fig.classList.toggle('avec-tp', iT.checked);
  };
  const dessineEau = () => { const hpx = Math.max(0, niveau) * K; eau.setAttribute('y', Z - hpx); eau.setAttribute('height', hpx); };
  const fin = () => {
    const h = +iH.value;
    if (!iB.checked) issue = 'Aucun souci : l’évacuation avale l’averse, l’eau ne monte pas.';
    else if (iT.checked) issue = `L’eau monte jusqu’au trop-plein, à ${TP} cm, et part en façade. Les relevés restent au sec. Il faudra quand même nettoyer l’évacuation.`;
    else if (deborde) issue = `Infiltration : l’eau a dépassé le relevé de ${h} cm et coule derrière, jusqu’au plafond. Il faut 15 cm au moins, et un trop-plein.`;
    else issue = `L’eau monte à ${MAXP} cm et s’arrête sous le relevé de ${h} cm. Rien n’est entré, mais l’évacuation est à nettoyer d’urgence.`;
    v.textContent = issue; fig.classList.toggle('ko', deborde); fig.classList.toggle('ok', !deborde);
  };
  const tick = (now) => {
    const dt = Math.min(.05, (now - (tick.p || now)) / 1000); tick.p = now;
    const t = (now - t0) / 1000, h = +iH.value;
    if (pleut && t > 6) { pleut = false; fig.classList.remove('pluie'); }
    if (pleut) niveau += (iB.checked ? 2.1 : .6) * dt;
    if (!iB.checked) niveau = Math.max(0, niveau - 1.5 * dt);
    if (iB.checked && iT.checked && niveau > TP) { niveau = TP; fig.classList.add('jet'); }
    if (iB.checked && niveau >= h) { niveau = h; if (!deborde) { deborde = true; fig.classList.add('infiltre'); } }
    niveau = Math.min(niveau, MAXP);
    dessineEau();
    gouttes.forEach((g) => { if (pleut) { g.y += g.v * dt; if (g.y > Z - niveau * K) { g.y = -10; g.x = 40 + Math.random() * 400; } } g.l.setAttribute('x1', g.x); g.l.setAttribute('y1', g.y); g.l.setAttribute('x2', g.x - 3); g.l.setAttribute('y2', g.y + 12); });
    if (pleut || (!iB.checked && niveau > 0)) anim = requestAnimationFrame(tick); else { anim = null; fin(); }
  };
  const averse = () => {
    cancelAnimationFrame(anim); tick.p = 0; niveau = 0; deborde = false; fig.classList.remove('jet', 'infiltre', 'ko', 'ok');
    v.textContent = 'Averse d’orage en cours…';
    if (reduce) { const h = +iH.value; if (iB.checked) { niveau = iT.checked ? TP : Math.min(h, MAXP); deborde = !iT.checked && h <= MAXP; if (iT.checked) fig.classList.add('jet'); if (deborde) fig.classList.add('infiltre'); } dessineEau(); fin(); return; }
    pleut = true; t0 = performance.now(); fig.classList.add('pluie'); anim = requestAnimationFrame(tick);
  };
  go.addEventListener('click', averse);
  [iH, iB, iT].forEach((i) => i.addEventListener('input', () => { regle(); if (!pleut) { cancelAnimationFrame(anim); niveau = 0; deborde = false; dessineEau(); fig.classList.remove('jet', 'infiltre', 'ko', 'ok'); v.textContent = 'Réglez le toit, puis lancez l’averse.'; } }));
  regle(); dessineEau();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); setTimeout(averse, 700); } }, { threshold: .4 }).observe(svg);
})();

// Les points singuliers éclairent la pièce correspondante du toit, à gauche
(() => {
  const fig = document.querySelector('[data-toit]'); if (!fig) return;
  document.querySelectorAll('[data-hl]').forEach((li) => {
    li.tabIndex = 0;
    const on = () => fig.classList.add('hl-' + li.dataset.hl), off = () => fig.classList.remove('hl-' + li.dataset.hl);
    li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off); li.addEventListener('focus', on); li.addEventListener('blur', off);
  });
})();
