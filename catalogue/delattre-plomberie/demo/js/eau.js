// Delattre Plomberie Chauffage : l'eau qui monte, la vanne, les gestes, le bon, la chaudière, la carte.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = (n, d = 2) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, at = {}, par) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; };

  // ---------- ouvert ou fermé, à l'heure de Lille ----------
  const etat = $('#etat');
  function majEtat() {
    const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' }).formatToParts(new Date()).find((x) => x.type === 'hour').value);
    const ouvert = h >= 7 && h < 23; etat.classList.toggle('ferme', !ouvert);
    $('b', etat).textContent = ouvert ? 'On décroche en ce moment, 7 jours sur 7 jusqu\'à 23 h' : 'Fermé jusqu\'à 7 h : coupez l\'eau et rappelez à 7 h';
  }
  majEtat(); setInterval(majEtat, 60000);

  // ---------- l'eau qui monte ----------
  const hero = $('#fuite'), cv = $('#eau'), cx = cv.getContext('2d'), pipe = $('.tuyau-casse');
  let W = 0, H = 0, dpr = 1, cols = [], N = 0, level = 0, leaking = true, litres = 0, drops = [], bubbles = [], visible = true, last = 0;
  const litresEl = $('#litres'), cptEl = $('.compteur');
  // sur téléphone, le tuyau se place juste au-dessus de la vanne, à droite : le jet tombe à côté du dessin
  const vBloc = $('.vanne-bloc');
  function placerTuyau() { if (innerWidth <= 640) { pipe.style.bottom = 'auto'; pipe.style.top = Math.max(0, vBloc.offsetTop - pipe.getBoundingClientRect().height * .85 - 4) + 'px'; } else { pipe.style.top = pipe.style.bottom = ''; } }
  function size() {
    placerTuyau();
    const r = hero.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    N = Math.max(40, Math.round(W / 7)); cols = Array.from({ length: N }, () => ({ h: 0, v: 0 }));
    if (!level) level = H * 0.07;
  }
  const maxLevel = () => H * (W < 700 ? 0.2 : 0.3);
  function nozzle() { const r = pipe.getBoundingClientRect(), h = hero.getBoundingClientRect(); return { x: r.left - h.left + r.width * (335 / 420), y: r.top - h.top + r.height * (50 / 140) }; }
  function surfaceAt(x) { const i = Math.max(0, Math.min(N - 1, Math.round((x / W) * (N - 1)))); return H - level + cols[i].h; }
  function poke(x, f) { const i = Math.max(0, Math.min(N - 1, Math.round((x / W) * (N - 1)))); cols[i].v += f; }
  function step(dt) {
    // le niveau
    if (leaking) { litres += dt * 0.2; level = Math.min(maxLevel(), level + dt * H * 0.012); }
    else level = Math.max(H * 0.035, level - dt * H * 0.02);
    // le jet
    if (leaking) {
      const n = nozzle(), k = Math.round(dt * 220);
      for (let i = 0; i < k; i++) drops.push({ x: n.x + (Math.random() - .5) * 4, y: n.y + (Math.random() - .5) * 6, vx: -(15 + Math.random() * 70), vy: -10 + Math.random() * 50, r: 1 + Math.random() * 1.8, s: 0 });
    }
    for (const d of drops) {
      d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (!d.s && d.y > surfaceAt(d.x)) { d.dead = true; poke(d.x, d.r * 1.1); if (Math.random() < .25) drops.push({ x: d.x, y: d.y - 2, vx: (Math.random() - .5) * 160, vy: -120 - Math.random() * 160, r: 1 + Math.random(), s: 1 }); if (Math.random() < .08) bubbles.push({ x: d.x, y: d.y + 10 + Math.random() * 40, r: 1.5 + Math.random() * 3, v: 30 + Math.random() * 40 }); }
      if (d.s && d.vy > 0 && d.y > surfaceAt(d.x)) d.dead = true;
      if (d.y > H + 10 || d.x < -20) d.dead = true;
    }
    drops = drops.filter((d) => !d.dead).slice(-900);
    // la surface : ressorts et propagation
    for (const c of cols) { c.v += (-0.03 * c.h - 0.04 * c.v) * 60 * dt; c.v = Math.max(-6, Math.min(6, c.v)); c.h = Math.max(-22, Math.min(22, c.h + c.v * 60 * dt * 0.5)); }
    for (let p = 0; p < 4; p++) for (let i = 0; i < N; i++) { const l = i ? cols[i - 1].h : cols[i].h, r = i < N - 1 ? cols[i + 1].h : cols[i].h; cols[i].v += (l + r - 2 * cols[i].h) * 0.1; }
    const t = performance.now() / 1000; for (let i = 0; i < N; i += 9) cols[i].v += Math.sin(t * 1.3 + i * .37) * 0.02;
    for (const b of bubbles) { b.y -= b.v * dt; b.x += Math.sin(b.y * .05) * .3; if (b.y < surfaceAt(b.x)) b.dead = true; }
    bubbles = bubbles.filter((b) => !b.dead);
  }
  function draw() {
    cx.clearRect(0, 0, W, H);
    const top = H - level, g = cx.createLinearGradient(0, top - 10, 0, H);
    g.addColorStop(0, 'rgba(120,196,245,.78)'); g.addColorStop(.35, 'rgba(38,124,214,.86)'); g.addColorStop(1, 'rgba(8,52,118,.95)');
    cx.beginPath(); cx.moveTo(0, H);
    for (let i = 0; i < N; i++) cx.lineTo((i / (N - 1)) * W, top + cols[i].h);
    cx.lineTo(W, H); cx.closePath(); cx.fillStyle = g; cx.fill();
    // reflets qui bougent sous la surface
    const t = performance.now() / 1000; cx.save(); cx.clip();
    cx.globalAlpha = .13; cx.strokeStyle = '#fff'; cx.lineWidth = 2;
    for (let k = 0; k < 7; k++) { const y = top + 18 + k * (level / 7); cx.beginPath(); for (let x = 0; x <= W; x += 24) cx.lineTo(x, y + Math.sin(x * .02 + t * (1 + k * .2) + k) * 4); cx.stroke(); }
    cx.restore(); cx.globalAlpha = 1;
    // ligne de surface
    cx.beginPath(); for (let i = 0; i < N; i++) cx.lineTo((i / (N - 1)) * W, top + cols[i].h + 1);
    cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 2; cx.stroke();
    cx.fillStyle = 'rgba(255,255,255,.55)'; for (const b of bubbles) { cx.beginPath(); cx.arc(b.x, b.y, b.r, 0, 7); cx.fill(); }
    if (leaking) { const n = nozzle(), t2 = performance.now() / 1000; cx.beginPath(); let x = n.x, y = n.y; cx.moveTo(x, y);
      for (let k = 1; k < 60; k++) { const tt = k * 0.012; x = n.x - 38 * tt + Math.sin(t2 * 9 + k) * 0.8; y = n.y + 0.5 * 1500 * tt * tt; if (y > surfaceAt(x)) { cx.lineTo(x, surfaceAt(x)); break; } cx.lineTo(x, y); }
      const sg = cx.createLinearGradient(0, n.y, 0, y); sg.addColorStop(0, 'rgba(150,210,250,.95)'); sg.addColorStop(1, 'rgba(60,150,230,.55)'); cx.strokeStyle = sg; cx.lineWidth = 6; cx.lineCap = 'round'; cx.stroke(); cx.strokeStyle = 'rgba(255,255,255,.7)'; cx.lineWidth = 1.5; cx.stroke(); }
    for (const d of drops) { cx.fillStyle = d.s ? 'rgba(220,240,255,.9)' : 'rgba(95,180,240,.9)'; cx.beginPath(); cx.ellipse(d.x, d.y, d.r, d.r * 1.8, Math.atan2(d.vy, d.vx) + Math.PI / 2, 0, 7); cx.fill(); }
  }
  function loop(now) {
    requestAnimationFrame(loop); if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now;
    step(dt); draw(); litresEl.textContent = fr(litres, 1);
  }
  size(); addEventListener('resize', () => { const l = level / H; size(); level = l * H; });
  if (document.fonts) document.fonts.ready.then(placerTuyau); addEventListener('load', placerTuyau);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(hero);
  if (reduce) { leaking = true; level = maxLevel() * .6; draw(); setInterval(() => { if (leaking) { litres += 0.2; litresEl.textContent = fr(litres, 1); } }, 1000); }
  else requestAnimationFrame(loop);

  // ---------- la vanne ----------
  const vanne = $('#vanne'), lev = $('.levier', vanne), cap = $('#vanne-txt'), bloc = $('.vanne-bloc');
  let ang = 0, drag = null, moved = false;
  const setAng = (a) => { ang = Math.max(0, Math.min(90, a)); lev.setAttribute('transform', `rotate(${ang} 160 84)`); };
  function setFerme(f) {
    leaking = !f; vanne.setAttribute('aria-checked', String(f)); bloc.classList.toggle('ferme', f); cptEl.classList.toggle('stop', f);
    vanne.setAttribute('aria-label', f ? 'Robinet d\'arrêt : fermé. Tourner pour rouvrir l\'eau' : 'Robinet d\'arrêt : ouvert. Tourner d\'un quart de tour pour fermer l\'eau');
    cap.textContent = f ? `Voilà, l'eau est coupée : ${fr(litres, 1)} litres sont passés. Poignée en travers du tuyau, plus rien ne passe. Maintenant, appelez-nous au 03 53 01 64 20.` : 'Le robinet d\'arrêt, juste avant le compteur d\'eau. Poignée dans l\'axe du tuyau : l\'eau passe. Tournez-la d\'un quart de tour.';
    if (reduce && !f) level = maxLevel() * .6; if (reduce) { if (f) level = H * .035; draw(); }
  }
  const pivot = () => { const r = vanne.getBoundingClientRect(); return { x: r.left + r.width * (160 / 320), y: r.top + r.height * (84 / 240) }; };
  const angleOf = (e) => { const p = pivot(); return Math.atan2(e.clientY - p.y, e.clientX - p.x) * 180 / Math.PI; };
  vanne.addEventListener('pointerdown', (e) => { drag = { a0: angleOf(e), s: ang }; moved = false; vanne.setPointerCapture(e.pointerId); });
  vanne.addEventListener('pointermove', (e) => { if (!drag) return; let d = angleOf(e) - drag.a0; if (d > 180) d -= 360; if (d < -180) d += 360; if (Math.abs(d) > 3) moved = true; setAng(drag.s + d); });
  vanne.addEventListener('pointerup', () => { if (!drag) return; drag = null; if (moved) { const f = ang > 45; anim(f ? 90 : 0); setFerme(f); } });
  vanne.addEventListener('click', () => { if (moved) { moved = false; return; } const f = ang < 45; anim(f ? 90 : 0); setFerme(f); });
  function anim(to) { const from = ang, t0 = performance.now(); const go = (n) => { const k = Math.min(1, (n - t0) / 260); setAng(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }

  // ---------- onglets ----------
  const tabs = $$('[role=tab]');
  function choisir(t, focus) { tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); }
  tabs.forEach((t, i) => { t.addEventListener('click', () => choisir(t)); t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); choisir(tabs[(i + d + tabs.length) % tabs.length], true); } }); });

  // ---------- fuite : la petite roue du compteur ----------
  { const roue = $('#d-roue'), idx = $('#d-index'), bR = $('#b-robinets'), bA = $('#b-arret'), v = $('#v-fuite'), lv = $('.d-levier'); let a = 0, m3 = 412.8, ro = false, ar = false;
    const maj = () => {
      bR.setAttribute('aria-pressed', String(ro)); bA.setAttribute('aria-pressed', String(ar)); lv.setAttribute('transform', ar ? 'rotate(90 80 111)' : '');
      v.className = 'verdict' + (ar ? ' ok' : ro ? ' ko' : '');
      v.textContent = ar ? 'La roue s\'arrête : la fuite est après le compteur, donc chez vous. L\'eau est coupée, appelez-nous.' : ro ? 'Tous les robinets sont fermés et la roue tourne encore. L\'eau part quelque part : c\'est une fuite.' : 'Des robinets sont ouverts : la roue tourne, c\'est normal.';
    };
    bR.addEventListener('click', () => { ro = !ro; if (!ro) ar = false; maj(); }); bA.addEventListener('click', () => { ar = !ar; maj(); });
    let l = 0; const tick = (n) => { requestAnimationFrame(tick); const dt = Math.min(.05, (n - l) / 1000 || 0); l = n; const sp = ar ? 0 : ro ? 40 : 420; a += sp * dt; m3 += sp * dt * 0.00002; roue.setAttribute('transform', `translate(250 205) rotate(${a})`); idx.textContent = fr(m3, 1).replace(/\s/g, '').padStart(7, '0'); };
    requestAnimationFrame(tick); maj(); }

  // ---------- chaudière : le manomètre ----------
  { const aig = $('#d-aiguille'), bar = $('#d-bar'), code = $('#d-code'), v = $('#v-pression'), b = $('#b-remplir'), grad = $('#d-grad'), knob = $('#d-remplir'); let p = 0.4, filling = false, l = 0, crache = 0;
    const A = (x) => -135 + (x / 4) * 270, pt = (deg, r) => { const t = (deg - 90) * Math.PI / 180; return [130 + Math.cos(t) * r, 170 + Math.sin(t) * r]; };
    const arc = (a0, a1, r) => { const [x0, y0] = pt(A(a0), r), [x1, y1] = pt(A(a1), r); return `M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`; };
    $('#d-zone').setAttribute('d', arc(1, 2, 56)); $('#d-rouge').setAttribute('d', arc(3, 4, 56));
    for (let i = 0; i <= 40; i++) { const x = i / 10, big = i % 10 === 0, [a1, b1] = pt(A(x), 49), [a2, b2] = pt(A(x), big ? 38 : 44); el('line', { x1: a1, y1: b1, x2: a2, y2: b2, stroke: '#0F2233', 'stroke-width': big ? 2.5 : 1 }, grad); if (big) { const [tx, ty] = pt(A(x), 28); el('text', { x: tx, y: ty + 5, 'text-anchor': 'middle', class: 'petit' }, grad).textContent = x; } }
    const maj = () => {
      aig.setAttribute('transform', `rotate(${A(p)} 130 170)`); bar.textContent = fr(p, 1); code.textContent = p < 0.8 ? 'F.22' : crache ? 'F.--' : '55 °C';
      knob.setAttribute('transform', `translate(280 239) rotate(${filling ? 90 : 0})`);
      if (crache) { v.className = 'verdict ko'; v.textContent = 'Plus de 3 bar : la soupape crache de l\'eau pour se protéger. Trop rempli. Purgez un radiateur pour redescendre.'; }
      else if (p < 0.8) { v.className = 'verdict'; v.textContent = `${fr(p, 1)} bar : trop bas, la chaudière s'est mise en sécurité.`; }
      else if (p < 1) { v.className = 'verdict'; v.textContent = 'Presque. Continuez jusqu\'à 1,2 bar environ.'; }
      else if (p <= 2) { v.className = 'verdict ok'; v.textContent = filling ? `${fr(p, 1)} bar : c'est bon, relâchez.` : `${fr(p, 1)} bar, robinet refermé. Relancez la chaudière : elle repart.`; }
      else { v.className = 'verdict ko'; v.textContent = `${fr(p, 1)} bar : vous en avez trop mis. Refermez.`; }
    };
    const start = (e) => { e.preventDefault(); filling = true; b.classList.add('actif'); maj(); }, stop = () => { filling = false; b.classList.remove('actif'); maj(); };
    for (const t of [b, knob]) { t.addEventListener('pointerdown', start); t.addEventListener('pointerup', stop); t.addEventListener('pointerleave', stop); t.addEventListener('pointercancel', stop); }
    knob.style.cursor = 'pointer';
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !filling) start(e); }); b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') stop(); });
    const tick = (n) => { requestAnimationFrame(tick); const dt = Math.min(.05, (n - l) / 1000 || 0); l = n; if (filling) { p += dt * 0.42; if (p > 3) { crache = 1.6; p = 2.4; filling = false; b.classList.remove('actif'); } maj(); } if (crache > 0) { crache -= dt; if (crache <= 0) { crache = 0; maj(); } } };
    requestAnimationFrame(tick); maj(); }

  // ---------- radiateur : la purge ----------
  { const g = $('#d-rad'), b = $('#b-purge'), v = $('#v-radiateur'), f1 = $('#d-front'), f2 = $('#d-front2'), cle = $('#d-cle'), bul = $('#d-bulles'), temp = $('#d-temp');
    const x0 = 50, n = 9, w = 30, gap = 3, y0 = 58, h = 200; let d = '';
    for (let i = 0; i < n; i++) { const x = x0 + i * (w + gap); d += `M${x + 6} ${y0}h${w - 12}a6 6 0 0 1 6 6v${h - 12}a6 6 0 0 1-6 6h-${w - 12}a6 6 0 0 1-6-6v-${h - 12}a6 6 0 0 1 6-6z`; }
    el('rect', { x: x0, y: y0 + 18, width: n * (w + gap) - gap, height: 14, fill: '#C9D3DE' }, g); el('rect', { x: x0, y: y0 + h - 32, width: n * (w + gap) - gap, height: 14, fill: '#C9D3DE' }, g);
    el('path', { d, fill: 'url(#chaleur)', stroke: '#8A97A6', 'stroke-width': 1.5 }, g);
    el('rect', { x: 20, y: y0 + h - 30, width: 30, height: 10, fill: '#B8733F' }, g); el('rect', { x: x0 + n * (w + gap) - gap, y: y0 + 12, width: 30, height: 10, fill: '#B8733F' }, g);
    let front = 0.42, state = 0, l = 0, parts = [];
    const maj = () => { f1.setAttribute('offset', front); f2.setAttribute('offset', Math.min(1, front + 0.08)); temp.textContent = `en haut : ${Math.round(24 + (front - .42) / .58 * 33)} °C, en bas : 58 °C`; cle.setAttribute('transform', state === 1 ? 'rotate(-90 41 0)' : ''); b.setAttribute('aria-pressed', String(state === 1)); };
    b.addEventListener('click', () => {
      if (state === 0) { state = 1; b.textContent = 'Refermer la vis'; v.className = 'verdict'; v.textContent = 'Ça siffle : l\'air sort. Attendez que l\'eau arrive.'; }
      else if (state === 1) { state = 2; b.textContent = 'Recommencer'; const ok = front > .95; v.className = 'verdict ' + (ok ? 'ok' : 'ko'); v.textContent = ok ? 'Radiateur chaud jusqu\'en haut. Pensez à vérifier la pression de la chaudière.' : 'Refermé trop tôt : il reste de l\'air en haut. Rouvrez.'; if (!ok) { state = 0; b.textContent = 'Ouvrir la vis de purge d\'un quart de tour'; } }
      else { state = 0; front = .42; b.textContent = 'Ouvrir la vis de purge d\'un quart de tour'; v.className = 'verdict'; v.textContent = 'Chaud en bas, froid en haut : il y a de l\'air dans le radiateur.'; }
      maj();
    });
    const tick = (now) => { requestAnimationFrame(tick); const dt = Math.min(.05, (now - l) / 1000 || 0); l = now;
      if (state === 1) { const was = front; front = Math.min(1, front + dt * .16); if (front < 1 && Math.random() < dt * 30) parts.push({ x: 352, y: 70, vx: 20 + Math.random() * 40, vy: -20 - Math.random() * 40, t: 0, eau: false }); if (front >= 1 && Math.random() < dt * 4) parts.push({ x: 352, y: 74, vx: 6, vy: 0, t: 0, eau: true }); if (was < 1 && front >= 1) { v.className = 'verdict ok'; v.textContent = 'L\'eau sort : refermez la vis maintenant.'; } maj(); }
      bul.textContent = ''; parts = parts.filter((p) => (p.t += dt) < (p.eau ? 1.2 : .6));
      for (const p of parts) { if (p.eau) { p.vy += 300 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; el('circle', { cx: p.x, cy: p.y, r: p.eau ? 3.5 : 2 + p.t * 6, fill: p.eau ? '#5FB4F0' : 'none', stroke: p.eau ? 'none' : '#8A97A6', opacity: 1 - p.t / (p.eau ? 1.2 : .6) }, bul); } };
    requestAnimationFrame(tick); maj(); }

  // ---------- eau chaude : le contacteur jour/nuit ----------
  { const btns = $$('[data-pos]'), cur = $('#d-curseur'), v = $('#v-chaude'), t = $('#d-bal-t'), f1 = $('#d-bal-front'), f2 = $('#d-bal-front2'); let pos = 0, temp = 18, l = 0;
    const txt = ['Contacteur sur 0 : le ballon ne chauffe jamais. On le retrouve souvent comme ça après des travaux.', 'Sur auto, il chauffe la nuit, en heures creuses. L\'eau sera chaude demain matin. Si elle ne l\'est pas, appelez-nous.', 'Sur I, il chauffe tout de suite, en heures pleines. Utile pour dépanner, puis remettez-le sur auto.'];
    btns.forEach((b) => b.addEventListener('click', () => { pos = +b.dataset.pos; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); cur.setAttribute('cx', [263, 295, 327][pos]); v.className = 'verdict' + (pos ? ' ok' : ''); v.textContent = txt[pos]; }));
    const tick = (n) => { requestAnimationFrame(tick); const dt = Math.min(.05, (n - l) / 1000 || 0); l = n; const goal = pos ? 60 : 18; temp += (goal - temp) * dt * (pos === 2 ? .5 : pos ? .22 : .4); const k = (temp - 18) / 42; f1.setAttribute('offset', Math.max(0, .9 - k * .9)); f2.setAttribute('offset', Math.min(1, .98 - k * .9)); t.textContent = Math.round(temp) + ' °C'; };
    requestAnimationFrame(tick); }

  // ---------- évier : la ventouse ----------
  { const b = $('#b-ventouse'), v = $('#v-bouche'), ven = $('#d-ventouse'), eau = $('#d-eau-evier'), glou = $('#d-glou'); let n = 0, busy = false;
    const niveau = (k) => { const y = 150 + (202 - 150) * k; eau.setAttribute('d', `M${86 + (k * 8)} ${y}h${228 - k * 16}l-${8 - k * 8} ${202 - y}H94z`); };
    b.addEventListener('click', () => {
      if (busy) return; if (n >= 5) { n = 0; niveau(0); b.textContent = 'Donner un coup de ventouse'; v.className = 'verdict'; v.textContent = 'L\'eau ne descend plus. Bouchez le trop-plein avec un chiffon mouillé, puis ventouse.'; return; }
      busy = true; n++; ven.animate([{ transform: 'translate(200px,40px)' }, { transform: 'translate(200px,92px) scaleY(.92)' }, { transform: 'translate(200px,40px)' }], { duration: 420, easing: 'ease-in-out' });
      for (let i = 0; i < 3; i++) { const c = el('circle', { cx: 160 + Math.random() * 80, cy: 160, r: 3 + Math.random() * 4, fill: '#fff', opacity: .8 }, glou); c.animate([{ transform: 'translateY(0)', opacity: .8 }, { transform: 'translateY(-14px)', opacity: 0 }], { duration: 500 + i * 120 }).onfinish = () => c.remove(); }
      setTimeout(() => { busy = false; if (n < 5) { v.className = 'verdict'; v.textContent = ['', 'Glouglou. Encore.', 'Ça bouge un peu.', 'Continuez, l\'eau commence à baisser.', 'Dernier coup.'][n]; niveau(n * 0.08); } else { const t0 = performance.now(); const dr = (now) => { const k = Math.min(1, (now - t0) / 1200); niveau(.32 + k * .68); if (k < 1) requestAnimationFrame(dr); }; requestAnimationFrame(dr); v.className = 'verdict ok'; v.textContent = 'Ça descend. Faites couler l\'eau chaude une minute pour rincer. Si ça se rebouche dans la semaine, le bouchon est plus loin : appelez-nous.'; b.textContent = 'Recommencer'; } }, 430);
    }); }

  // ---------- le bon d'intervention ----------
  { const CAS = {
      flexible: [['Flexible inox 50 cm', 1, 14], ['Joints fibre', 2, 1.5]],
      wc: [['Mécanisme de chasse complet', 1, 38]],
      groupe: [['Groupe de sécurité 3/4', 1, 39]],
      evier: [['Furet manuel, siphon démonté', 1, 20]],
      vase: [['Regonflage du vase d\'expansion', 1, 0]],
    }, MO = { flexible: 1, wc: 1, groupe: 1, evier: 1.25, vase: 1 };
    const form = $('#bon-choix'), body = $('#bon-lignes'), tot = $('#bon-total'), eur = (x) => fr(x, 2) + ' €';
    const render = () => {
      const cas = form.cas.value, q = form.quand.value, maj = q === 'jour' ? 1 : 1.5, h = MO[cas];
      const L = [['Déplacement et diagnostic', 1, 49], [`Main-d'œuvre${maj > 1 ? ' majorée 50 %' : ''}`, fr(h, 2).replace(',00', '') + ' h', 62 * h * maj], ...CAS[cas].map(([d, n, p]) => [d, n, n * p])];
      body.innerHTML = ''; let s = 0;
      L.forEach(([d, n, m], i) => { s += m; const tr = document.createElement('tr'); tr.className = 'nouv'; tr.style.animationDelay = i * .18 + 's'; tr.innerHTML = `<td>${d}</td><td class="q">${n}</td><td class="m">${m ? eur(m) : 'compris'}</td>`; body.appendChild(tr); });
      tot.textContent = eur(s);
    };
    form.addEventListener('change', render); render(); }

  // ---------- l'âge de la chaudière ----------
  { const r = $('#age'), out = $('#age-val'), ti = $('#age-titre'), tx = $('#age-texte'), ch = $('#age-chiffres'), fl = $$('#ch-flammes path'), rouille = $('#ch-rouille'), ecran = $('#ch-ecran');
    const P = [
      [4, 'Neuve : l\'entretien annuel suffit', 'Gardez les attestations d\'entretien : la plupart des fabricants conditionnent leur garantie à une visite par an faite par un professionnel.', [['Entretien annuel', '135 € TTC'], ['Contrat avec dépannage', '159 € par an']]],
      [11, 'Entretien et surveillance', 'L\'âge où s\'usent les petites pièces : électrode d\'allumage, sonde, circulateur. Une réparation à 150 ou 300 € vaut largement le coup.', [['Électrode ou sonde', '120 à 180 € TTC'], ['Circulateur', '320 à 450 € TTC']]],
      [17, 'On commence à y penser', 'Le rendement baisse et les pièces deviennent chères. Notre règle : une réparation de plus de 600 € sur une chaudière de plus de 15 ans, on vous fait aussi un devis de remplacement pour comparer.', [['Carte électronique', '450 à 700 € TTC'], ['Chaudière à condensation', 'dès 4 200 € TTC']]],
      [24, 'À remplacer avant qu\'elle lâche en janvier', 'Les pièces deviennent introuvables et une panne en plein hiver vous laisse plusieurs jours sans chauffage. Mieux vaut choisir la date. Dans une maison isolée, on regarde aussi la pompe à chaleur.', [['Chaudière à condensation', 'dès 4 200 € TTC'], ['Pompe à chaleur air/eau', '11 500 à 16 000 € avant aides']]],
      [99, 'Elle a fait son temps', 'Flammes jaunes, suie, odeur : signes d\'une combustion qui se dégrade, avec un risque de monoxyde de carbone. Posez un détecteur de CO en attendant. Si c\'est une chaudière fioul, on ne peut plus la remplacer par une chaudière fioul neuve depuis juillet 2022.', [['Détecteur de CO', '35 € TTC'], ['Remplacement', 'devis sous 48 h']]],
    ];
    const maj = () => { const a = +r.value, p = P.find((x) => a <= x[0]); out.textContent = a ? `${a} an${a > 1 ? 's' : ''}` : 'neuve'; ti.textContent = p[1]; tx.textContent = p[2]; ch.innerHTML = p[3].map(([d, v]) => `<div><dt>${d}</dt><dd>${v}</dd></div>`).join('');
      const k = a / 30; fl.forEach((f, i) => f.setAttribute('fill', k > .65 ? (i % 2 ? '#F2C200' : '#E89A1C') : k > .45 ? (i % 2 ? '#7FC0EE' : '#E8A93A') : (i % 2 ? '#5FB4F0' : '#0B5FD9'))); rouille.setAttribute('opacity', Math.max(0, (k - .35) * 1.4)); ecran.textContent = a > 24 ? '-- °C' : '55 °C'; };
    r.addEventListener('input', maj); maj(); }

  // ---------- la carte des délais ----------
  { const svg = $('#carte'), V = [
      ['Lille', 50.6366, 3.0635, '45 à 90 min', 'Le centre, Wazemmes, Fives, Moulins, Vauban, le Vieux-Lille. C\'est chez nous.', 14, -6],
      ['Lomme', 50.6436, 2.9871, '60 à 100 min', 'Par l\'avenue de Dunkerque. Beaucoup de maisons des années 50 avec chaudières au sol.', -14, 4],
      ['Lambersart', 50.6501, 3.0254, '60 à 100 min', 'Maisons des années 30 du Canon d\'Or : vieilles canalisations, désembouage fréquent.', -14, -10],
      ['La Madeleine', 50.6549, 3.0710, '60 à 100 min', 'Juste au nord du Vieux-Lille. Beaucoup d\'appartements, on prévient le syndic si besoin.', 14, -4],
      ['Marcq-en-Barœul', 50.6717, 3.0973, '75 à 110 min', 'Un technicien de maintenance y habite : les contrats d\'entretien passent souvent le matin.', -14, -12],
      ['Mons-en-Barœul', 50.6411, 3.1100, '60 à 100 min', 'Par Fives, sans passer par le périphérique aux heures de pointe.', 14, 6],
      ['Villeneuve-d\'Ascq', 50.6233, 3.1450, '75 à 120 min', 'Maisons des années 70 du Triolo et de l\'Hôtel de Ville : chauffe-eau et pompes à chaleur.', 14, 6],
      ['Ronchin', 50.6036, 3.0901, '60 à 100 min', 'À dix minutes de Wazemmes par la porte de Douai.', 14, 8],
      ['Loos', 50.6110, 3.0130, '60 à 100 min', 'Par la rue d\'Esquermes, le plus court de tous après Lille.', -14, 8],
      ['Wasquehal', 50.6697, 3.1303, '75 à 110 min', 'Par le Grand Boulevard, comme Marcq.', 14, 10],
      ['Roubaix', 50.6942, 3.1746, '90 à 120 min', 'Maisons de courée et filatures transformées en lofts : beaucoup de plomb à remplacer.', 14, 6],
      ['Tourcoing', 50.7239, 3.1612, '90 à 120 min', 'Le plus loin de notre secteur. Pour une fuite, coupez l\'eau et attendez-nous tranquillement.', 14, 6],
    ];
    const DEP = [50.6262, 3.0496], cos = Math.cos(50.65 * Math.PI / 180), KM = 111.2;
    const xs = V.map((v) => v[2] * cos).concat(DEP[1] * cos), ys = V.map((v) => v[1]).concat(DEP[0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), M = 60, S = Math.min((600 - 2 * M - 90) / (x1 - x0), (460 - 2 * M) / (y1 - y0));
    const X = (lon) => M + 40 + (lon * cos - x0) * S, Y = (lat) => 460 - M - (lat - y0) * S, pxKm = S / KM;
    const dx = X(DEP[1]), dy = Y(DEP[0]);
    for (const km of [3, 6, 10]) { el('circle', { cx: dx, cy: dy, r: km * pxKm, class: 'anneau' }, svg); el('text', { x: dx + km * pxKm * .71 + 4, y: dy + km * pxKm * .71 + 4, class: 'anneau-t' }, svg).textContent = km + ' km'; }
    for (const v of V) el('line', { x1: dx, y1: dy, x2: X(v[2]), y2: Y(v[1]), class: 'route' }, svg);
    const trajet = el('path', { class: 'trajet' }, svg);
    const dep = el('g', { class: 'depot' }, svg); el('rect', { x: dx - 120, y: dy + 10, width: 112, height: 22, rx: 3 }, dep); el('text', { x: dx - 64, y: dy + 26, 'text-anchor': 'middle' }, dep).textContent = 'Atelier, Wazemmes'; el('circle', { cx: dx, cy: dy, r: 6, fill: '#D5281B' }, dep);
    const villes = V.map((v) => { const g = el('g', { class: 'ville', tabindex: 0, role: 'button', 'aria-label': `${v[0]} : ${v[3]}` }, svg), x = X(v[2]), y = Y(v[1]); el('circle', { cx: x, cy: y, r: 9 }, g); el('text', { x: x + v[5], y: y + v[6] + 5, 'text-anchor': v[5] < 0 ? 'end' : 'start' }, g).textContent = v[0]; g._v = v; return g; });
    const sel = (g) => { villes.forEach((x) => x.classList.toggle('sel', x === g)); const v = g._v; $('#delai-ville').textContent = v[0]; $('#delai-min').textContent = v[3]; $('#delai-txt').textContent = v[4]; trajet.setAttribute('d', `M${dx} ${dy}L${X(v[2])} ${Y(v[1])}`); };
    villes.forEach((g) => { g.addEventListener('click', () => sel(g)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel(g); } }); });
    sel(villes[0]); }

// ---------- menu ----------
  { const mb = document.getElementById('menu-b'), mn = document.getElementById('menu');
    const ouvrir = (o) => { mb.setAttribute('aria-expanded', String(o)); mn.hidden = !o; };
    mb.addEventListener('click', () => ouvrir(mn.hidden));
    mn.addEventListener('click', (e) => { if (e.target.closest('a')) ouvrir(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mn.hidden) { ouvrir(false); mb.focus(); } });
    document.addEventListener('click', (e) => { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) ouvrir(false); }); }

  // ---------- formulaire ----------
  { const f = $('#form'), m = $('#fmsg');
    f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((x) => !x.value.trim()); req.forEach((x) => x.setAttribute('aria-invalid', String(bad.includes(x)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Christine vous rappelle pour fixer la visite. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
})();
