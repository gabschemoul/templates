// Dix sur dix : le mur qu'on casse et qu'on repose, le mur à composer, les photos en panneaux de carreaux, la salle de bain jour par jour, le bassin qui se remplit, le numéro posé en carreaux.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);
  let lenis = null; if (window.Lenis && !doux && matchMedia('(pointer: fine)').matches) lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .5 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const L = () => H.clientWidth, col = () => (innerWidth >= 820 ? 21 : 9), trame = () => H.style.setProperty('--t', L() / col() + 'px'); trame(); addEventListener('resize', trame);
  const al = (x, y, n) => { const v = Math.sin(x * 12.9898 + y * 78.233 + n * 37.7) * 43758.5453; return v - Math.floor(v); }, pioche = (l, r) => l[Math.floor(r * l.length * .9999)];

  // ---------- les photos arrivent carreau par carreau ----------
  // un petit voile d'un pixel par carreau, agrandi : on efface les pixels l'un après l'autre
  const voiles = [];
  if (!doux) $$('[data-carreaux]').forEach((b) => { const c = document.createElement('canvas'); c.className = 'voile'; b.append(c); voiles.push({ b, c, t0: 0, fait: false }); const v = voiles[voiles.length - 1]; const pose = () => { if (v.fait) return; const t = L() / col(); c.width = v.w = Math.max(1, Math.round(b.clientWidth / t)); c.height = v.h = Math.max(1, Math.round(b.clientHeight / t)); v.x = c.getContext('2d'); v.x.fillStyle = getComputedStyle(b).getPropertyValue('--fond').trim() || '#e9e4d6'; v.x.fillRect(0, 0, v.w, v.h); }; pose(); addEventListener('resize', pose);
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { v.t0 = performance.now(); o.disconnect(); } }, { threshold: .22 }).observe(b); });
  const leve = (t) => voiles.forEach((v) => { if (!v.t0 || v.fait) return; const q = (t - v.t0) / 1300, n = v.w * v.h; if (q >= 1) { v.fait = true; v.c.remove(); return; } v.x.clearRect(0, 0, v.w, v.h); for (let y = 0; y < v.h; y++) for (let x = 0; x < v.w; x++) { const d = ((v.h - 1 - y) / v.h) * .55 + (x / v.w) * .12 + al(x, y, 8) * .2; const a = 1 - borne((q - d) / .10); if (a > 0) { v.x.globalAlpha = a; v.x.fillRect(x, y, 1, 1); } } v.x.globalAlpha = 1; return n; });

  const videos = $$('[data-video]'); const joue = new IntersectionObserver((e) => e.forEach((x) => { if (x.isIntersecting && !doux) x.target.play().catch(() => {}); else x.target.pause(); }), { rootMargin: '15% 0px' }); videos.forEach((v) => joue.observe(v));

  const mur = $('[data-mur]');
  if (!mur) { requestAnimationFrame(function f(t) { if (lenis) lenis.raf(t); leve(t); requestAnimationFrame(f); }); return; }

  const V = '#0f5a41', B = '#efe8d8', J = '#ffc02e';
  // « 10 x 10 », sur une ligne ou empilé au téléphone
  const titre = (x, y, nx, ny) => { const T = nx > 12 ? Mur.lettres(['10x10'], true) : Mur.lettres(['10', 'x', '10']); return T.dans(x - Math.round((nx - T.W) / 2), y - Math.round((ny - T.H) / 2)) ? B : V; };
  // un soir sur la plage : ciel, soleil, mer
  const soir = (x, y, nx, ny) => { const r = (n) => al(x, y, n), hz = Math.round(ny * .42), sx = nx * .6, d = Math.hypot(x - sx, y - hz + .5); if (y >= hz) { if (d < Math.max(1.9, nx * .17)) return r(1) < .85 ? J : '#f7cf5a'; const k = (y - hz) / (ny - hz) + r(2) * .22; return k < .28 ? '#e2603f' : k < .55 ? '#ea8d6c' : k < .85 ? '#f0c3a6' : '#efe3cf'; } return Math.abs(x - sx) < nx * .1 * (1 - (hz - y) / hz * .5) + .6 && r(3) < .62 ? (r(4) < .6 ? J : '#f0dca8') : pioche(['#0f6f7d', '#1590a0', '#0c4f66', '#5fbcc0'], r(5) * .92); };

  // ---------- le mur à composer ----------
  const EMAUX = [['vert bouteille', '#0f5a41'], ['lait', '#efe8d8'], ['safran', '#ffc02e'], ['corail', '#e2603f'], ['lagon', '#1590a0'], ['rose', '#e59a88'], ['brique', '#9c3a22'], ['ciel', '#9cc7d6'], ['tilleul', '#a9b45c'], ['encre', '#23211f']];
  const POSES = [['Damier', 'en damier', (x, y) => (x + y) % 2], ['Uni', 'uni', () => 0], ['Rayures', 'en rayures', (x, y) => (y % 3 === 0 ? 1 : 0)], ['Semis', 'en semis', (x, y) => (al(x, y, 21) < .16 ? 1 : 0)], ['Losanges', 'en losanges', (x, y) => { const a = Math.min(x % 6, 6 - (x % 6)), b = Math.min(y % 6, 6 - (y % 6)); return a + b === 3 ? 1 : 0; }], ['Croix', 'en croix', (x, y) => { const a = x % 4, b = (y + (Math.floor(x / 4) % 2) * 2) % 4; return (a === 1 && b < 3) || (b === 1 && a < 3) ? 1 : 0; }]];
  const E = { a: 4, b: 1, pose: 0, m2: 6, peints: new Map() }, compo = $('[data-compo]'), cM = $('[data-m2]'), c3 = $('[data-m3]'), poses = $('[data-poses]'), garde = $('[data-garde]');
  const teinte = (x, y, e = E) => { const p = e.peints.get(x + ',' + y); return EMAUX[p !== undefined ? p : POSES[e.pose][2](x, y) ? e.b : e.a][1]; };
  let M = null, C = null, T = null, change = 0, envoye = false;
  const radio = (nom, i, coche, txt, dedans) => `<label title="${txt}"><input type="radio" name="${nom}" value="${i}"${coche ? ' checked' : ''}><span class="sr">${txt}</span>${dedans}</label>`;
  poses.insertAdjacentHTML('beforeend', POSES.map((p, i) => radio('pose', i, i === E.pose, p[0], '<canvas width="6" height="6" aria-hidden="true"></canvas>')).join(''));
  $$('[data-emaux]').forEach((f) => f.insertAdjacentHTML('beforeend', EMAUX.map((e, i) => radio('e' + f.dataset.emaux, i, i === E[f.dataset.emaux], e[0], `<i style="background-color:${e[1]}"></i>`)).join('')));
  const mini = (c, n, m, f) => { c.width = n; c.height = m; const x = c.getContext('2d'); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { x.fillStyle = f(i, m - 1 - j); x.fillRect(i, j, 1, 1); } };
  const phraseMur = () => { const p = POSES[E.pose]; return `Un mur ${p[1]}, ${EMAUX[E.a][0]}${E.pose === 1 ? '' : ' et ' + EMAUX[E.b][0]}, ${E.m2} m².`; };
  const nb = (n) => n.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
  const compte = () => {
    const n = E.m2 * 100, plus = Math.round(n * .1), boites = Math.ceil((n + plus) / 50), j = Math.max(1, Math.ceil(E.m2 / 4)) + 1; $('[data-surf]').textContent = E.m2 + ' m²';
    $('[data-compte]').textContent = `Ça fait ${nb(n)} carreaux, et ${nb(plus)} de plus pour les coupes. ${boites} boîtes à monter, ${j} jours à deux avec les joints.`; $('[data-prix]').textContent = `dès ${nb(Math.max(380, E.m2 * 95))} €`;
    $$('[data-emaux]').forEach((f) => { $('b', f).textContent = EMAUX[E[f.dataset.emaux]][0]; }); compo.style.setProperty('--ea', EMAUX[E.a][1]); compo.style.setProperty('--eb', EMAUX[E.b][1]);
    $$('canvas', poses).forEach((c, i) => mini(c, 6, 6, (x, y) => EMAUX[POSES[i][2](x, y) ? E.b : E.a][1])); compo.classList.toggle('un', E.pose === 1);
    if (envoye) dedans();
  };
  const paint3 = () => { const t = L() / col(), n = Math.max(3, Math.round(c3.clientWidth / t)), m = Math.max(3, Math.round(c3.clientHeight / t)); mini(c3, n, m, teinte); };
  const dedans = () => { const z = $('#ecrire textarea'); if (z && (!z.value || /^Un mur /.test(z.value))) z.value = phraseMur(); paint3(); };
  const secours2 = () => { const t = L() / col(); mini(cM, Math.round(cM.clientWidth / t), Math.round(cM.clientHeight / t), teinte); };
  const repose = (fait) => { const avant = C ? { ...E, peints: new Map(E.peints) } : null; fait(); E.peints.clear(); compte(); paint3(); if (!C) { secours2(); return; } C.o.motifs = [(x, y) => teinte(x, y, avant), (x, y) => teinte(x, y)]; C.motif(0); C.motif(1); change = performance.now(); };
  compo.addEventListener('change', (e) => { const i = +e.target.value; if (e.target.name === 'pose') repose(() => { E.pose = i; }); if (e.target.name === 'ea') repose(() => { E.a = i; }); if (e.target.name === 'eb') repose(() => { E.b = i; if (E.pose === 1) { E.pose = 0; $('input', poses).checked = true; } }); });
  $('[data-moins]').addEventListener('click', () => { E.m2 = Math.max(1, E.m2 - 1); compte(); }); $('[data-plus]').addEventListener('click', () => { E.m2 = Math.min(60, E.m2 + 1); compte(); });
  garde.addEventListener('click', (e) => { e.preventDefault(); envoye = true; dedans(); const f = $('#ecrire'); if (lenis) lenis.scrollTo(f); else f.scrollIntoView({ behavior: doux ? 'auto' : 'smooth' }); });
  cM.addEventListener('click', (e) => { const r = cM.getBoundingClientRect(); let x, y; if (C) { x = Math.floor((e.clientX - r.left) / C.m); y = Math.floor((r.height / 2 - (e.clientY - r.top)) / C.m + C.ny / 2); } else { x = Math.floor((e.clientX - r.left) / r.width * cM.width); y = cM.height - 1 - Math.floor((e.clientY - r.top) / r.height * cM.height); } const k = x + ',' + y, m = EMAUX.findIndex((c) => c[1] === teinte(x, y)); E.peints.set(k, m === E.a ? E.b : m === E.b ? (E.a + 3) % EMAUX.length : E.a); paint3(); if (C) C.motif(1); else secours2(); });
  compte();

  // ---------- huit jours dans une salle de bain ----------
  const jours = $('[data-jours]'), bain = $('[data-bain]'), jl = $$('li', jours), jb = $$('[data-rang] i'), bx = bain.getContext('2d'), PH = new Image(), PL = new Image(); let jp = -1; PH.src = 'med/bain.webp'; PL.src = 'med/platre.webp';
  const W = 900, Ht = 1200, S = 90, BAS = 54, NR = 13;  // rangs : 0 = la coupe du bas, 1 à 12 pleins, 13 = la coupe du haut
  const rang = (r) => (r === 0 ? [Ht - BAS, BAS] : [Math.max(0, Ht - BAS - r * S), r === NR ? Ht - BAS - 12 * S : S]);
  const bainDraw = (p) => {
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.drawImage(PL, 0, 0, W, Ht);
    if (p < 1.05) for (let y = 0; y < 11; y++) for (let x = 0; x < 6; x++) { const d = (y / 11) * .5 + al(x, y, 3) * .42, q = part(p, .08 + d * .8, .2 + d * .8); if (q >= 1) continue; const g = al(x, y, 5); bx.save(); bx.translate(x * 150 + 75, y * 110 + 55 + q * q * 900); bx.rotate((g - .5) * q * 3); bx.globalAlpha = .93; bx.fillStyle = g < .5 ? '#b79a72' : g < .85 ? '#ad8f66' : '#a48457'; bx.fillRect(-73, -53, 146, 106); bx.fillStyle = 'rgba(92,58,28,.35)'; bx.beginPath(); bx.arc(0, 0, 24, 0, 7); bx.fill(); bx.fillStyle = '#b79a72'; bx.beginPath(); bx.arc(0, 0, 13, 0, 7); bx.fill(); bx.restore(); }
    const tu = part(p, 1.05, 1.9); if (tu > 0 && p < 3.2) { bx.lineCap = 'butt'; bx.lineJoin = 'round'; [[[250, 1200], [250, 420], [420, 420], [420, 330]], [[330, 1200], [330, 500], [500, 500], [500, 330]], [[700, 1200], [700, 860], [620, 860]]].forEach((L) => { let t = 0; for (let i = 1; i < L.length; i++) t += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); [['#7c3f1f', 20], ['#c4713f', 14], ['#eab086', 4]].forEach(([c, w]) => { bx.strokeStyle = c; bx.lineWidth = w; bx.setLineDash([t * tu, t]); bx.beginPath(); L.forEach((q, i) => bx[i ? 'lineTo' : 'moveTo'](...q)); bx.stroke(); }); }); bx.setLineDash([]); }
    const bl = part(p, 2.05, 2.9); if (bl > 0) for (let i = 0; i < 6; i++) { const q = borne(bl * 6 - i); if (!q) continue; bx.fillStyle = 'rgba(38,98,158,.9)'; bx.fillRect(i * 150 - 5, 0, 160, q * Ht); bx.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 5; k++) bx.fillRect(i * 150 + 8 + k * 30, 0, 9, q * Ht); if (q < 1) { bx.fillStyle = '#d9d3c6'; bx.fillRect(i * 150 + 2, q * Ht - 14, 146, 40); } }
    const las = part(p, 2.95, 3.1) * (1 - part(p, 4.2, 4.5)); if (las) { bx.globalAlpha = las; bx.fillStyle = '#ff3a24'; bx.fillRect(0, Ht - BAS - S - 3, W, 5); bx.globalAlpha = 1; }
    const carreau = (x, r, q) => { if (q <= 0) return; const [y, h] = rang(r), e = 1 + (1 - q) * .32; bx.save(); bx.globalAlpha = borne(q * 2.2); bx.translate(x * S + S / 2, y + h / 2 - (1 - q) * 46); bx.scale(e, e); if (q < 1) { bx.shadowColor = 'rgba(0,0,0,.5)'; bx.shadowBlur = 26 * (1 - q); bx.shadowOffsetY = 20 * (1 - q); } bx.drawImage(PH, x * S * 4 / 3, y * 4 / 3, S * 4 / 3, h * 4 / 3, -S / 2 + 2.5, -h / 2 + 2.5, S - 5, h - 5); bx.restore(); };
    for (let r = 0; r <= NR; r++) for (let x = 0; x < 10; x++) { const q = r === 1 ? part(p, 3.1 + x * .07, 3.24 + x * .07) : r === NR ? part(p, 5.02 + x * .03, 5.14 + x * .03) : r === 0 ? part(p, 5.42 + x * .04, 5.56 + x * .04) : part(p, 4.02 + ((r - 2) * 10 + (r % 2 ? 9 - x : x)) * .0084, 4.10 + ((r - 2) * 10 + (r % 2 ? 9 - x : x)) * .0084); if (q >= 1) { const [y, h] = rang(r); bx.fillStyle = '#4c5a66'; bx.fillRect(x * S, y, S, h); } carreau(x, r, lisse(q)); }
    const jo = part(p, 6.05, 6.9); if (jo) { bx.fillStyle = '#eadfd2'; bx.save(); bx.beginPath(); const d = jo * 2300; bx.moveTo(0, 0); bx.lineTo(d, 0); bx.lineTo(0, d); bx.closePath(); bx.clip(); for (let x = 0; x <= 10; x++) bx.fillRect(x * S - 2.5, 0, 5, Ht); for (let r = 0; r <= NR; r++) bx.fillRect(0, rang(r)[0] - 2.5, W, 5); bx.restore(); }
    const fi = part(p, 7.02, 7.5); if (fi) { bx.globalAlpha = lisse(fi); bx.drawImage(PH, 0, 0, W, Ht); bx.globalAlpha = 1; }
  };
  const bainPret = () => { if (PH.complete && PL.complete && PH.naturalWidth && PL.naturalWidth) { jp = -1; if (doux) bainDraw(8); } }; PH.onload = PL.onload = bainPret;

  // ---------- quatre règles, dessinées en carreaux ----------
  const svg = (s, h) => { $(s).innerHTML = h; }, re = (x, y, w, h, c, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${k ? ` class="${k}"` : ''}/>`;
  { let h = ''; for (let y = 0; y < 4; y++) for (let x = 0; x < 8; x++) { const w = x === 0 ? 34 : 88; h += re(x === 0 ? 0 : 40 + (x - 1) * 94, y * 94, w, 88, x === 0 ? '#e2603f' : al(x, y, 31) < .5 ? '#1c7355' : '#17684c'); } h += re(416, 376, 88, 24, '#0a3a2a') + '<path d="M416 388 v-88 a88 88 0 0 1 88 88" fill="none" stroke="#f3efe6" stroke-width="5"/>'; svg('[data-plan]', h); }
  { let h = ''; const LOT = ['#d98f0c', '#ffd15c', '#f7e0a0', '#c97a08']; for (let y = 0; y < 8; y++) for (let x = 0; x < 14; x++) { const g = x < 7 ? (x < 3 ? (y < 4 ? 0 : 1) : y < 3 ? 2 : y < 6 ? 0 : 3) : Math.floor(al(x, y, 44) * 3.999); h += re(x * 50 + (x > 6 ? 6 : -6), y * 50, 45, 45, LOT[g], x > 6 ? 'mel' : ''); } svg('[data-lots]', h); }
  { let h = ''; const f = (x) => 372 - x * .085; for (let x = 0; x < 8; x++) { const X = x * 88; for (let y = 0; y < 3; y++) h += re(X, 26 + y * 88, 82, 82, al(x, y, 51) < .5 ? '#f0866a' : '#f39a80'); h += `<path d="M${X} 290 h82 V${f(X + 82) - 6} L${X} ${f(X) - 6} Z" fill="#8f2c14"/>`; } h += `<path d="M0 ${f(0)} L700 ${f(700)} V400 H0 Z" fill="#191714"/><path class="las" d="M0 285 H700" stroke="#fff6d8" stroke-width="5"/>`; svg('[data-niveau]', h); }
  svg('[data-joint]', `<g class="jg">${re(-60, -20, 380, 440, '#7cc9cc')}</g><g class="jd">${re(380, -20, 380, 440, '#58b3ba')}</g><text x="350" y="212" text-anchor="middle" class="jt">2 mm</text>`);

  // ---------- la note : dix carreaux, moins une écornure ----------
  $('[data-note]').innerHTML = Array.from({ length: 10 }, (_, i) => `<i style="--i:${i}"></i>`).join('');

  // ---------- la boucle ----------
  const lampe = { x: -2.5, y: 2, cx: -2.5, cy: 2, t: 0 }; addEventListener('pointermove', (e) => { lampe.cx = (e.clientX / innerWidth - .5) * 14; lampe.cy = -(e.clientY / innerHeight - .5) * 9 + .6; lampe.t = performance.now(); }, { passive: true });
  const etiq = $('[data-etiq]'), nus = $$('[data-nu]'), fin = $('[data-fin]'), bassin = $('[data-bassin]'), eau = $('[data-eau]'), ba = $('[data-ba]'), bb = $('[data-bb]');
  const vu = (e, m = 0) => { const r = e.getBoundingClientRect(); return r.bottom > -m && r.top < innerHeight + m; }, avance = (e) => { const r = e.getBoundingClientRect(); return borne(-r.top / (r.height - innerHeight)); };
  const tour = (t) => {
    if (lenis) lenis.raf(t); requestAnimationFrame(tour); leve(t);
    if (t - lampe.t > 2600) { lampe.cx = Math.sin(t / 3100) * 4.4 - .6; lampe.cy = Math.cos(t / 4300) * 1.7 + 1.5; } lampe.x += (lampe.cx - lampe.x) * .06; lampe.y += (lampe.cy - lampe.y) * .06;
    if (vu(mur)) {
      const p = avance(mur);
      etiq.style.opacity = .99 * (1 - part(p, .03, .08)); const a = part(p, .27, .33) * (1 - part(p, .44, .47)), b = part(p, .49, .52) * (1 - part(p, .60, .63)); [a, b].forEach((o, i) => { nus[i].style.opacity = o; nus[i].style.visibility = o ? 'visible' : 'hidden'; });
      if (M) { Object.assign(M.s, { tombe: part(p, .07, .36), laser: part(p, .475, .485) * (1 - part(p, .66, .70)), pose: part(p, .53, .86), joint: part(p, .87, .955), voile: part(p, .88, .93) * (1 - part(p, .955, .995)) * .8 }); M.f = [lampe.x, lampe.y]; M.rend(); }
    }
    if (C && vu(cM)) { const q = change ? borne((t - change) / 1250) : 1; C.s = q < 1 ? { tombe: borne(q * 2.2), pose: borne((q - .22) / .78), joint: 0, voile: 0, laser: 0 } : { tombe: 1, pose: 1, joint: change ? borne((t - change - 1250) / 500) : 1, voile: 0, laser: 0 }; C.f = [lampe.x * .5, lampe.y * .6 + 1]; C.rend(); }
    if (vu(jours)) { const p = avance(jours) * 8.25; if (Math.abs(p - jp) > .001 && PH.naturalWidth && PL.naturalWidth) { jp = p; bainDraw(p); const k = Math.min(7, Math.floor(p)); jl.forEach((l, i) => l.classList.toggle('on', i === k)); jb.forEach((b, i) => b.classList.toggle('on', i <= k)); } }
    if (vu(bassin)) { const p = avance(bassin), n = 104 - lisse(part(p, .18, .92)) * 112, P = []; for (let i = 0; i <= 16; i++) P.push(`${(i * 6.25).toFixed(2)}% ${(n + Math.sin(i * .9 + t / 700) * 1.1 + Math.sin(i * 1.7 - t / 1100) * .8).toFixed(2)}%`); eau.style.clipPath = `polygon(${P.join(',')},100% 110%,0% 110%)`; ba.style.opacity = 1 - part(p, .5, .62); bb.style.opacity = part(p, .74, .86); bb.style.visibility = p > .74 ? 'visible' : 'hidden'; }
    if (T && vu(fin)) { T.f = [lampe.x * 2.2, lampe.y + 1]; T.rend(); }
  };
  new IntersectionObserver((e) => e.forEach((x) => x.isIntersecting && x.target.classList.add('vu')), { threshold: .3 }).observe($('[data-barres]')); const oR = new IntersectionObserver((e) => e.forEach((x) => x.target.classList.toggle('vu', x.isIntersecting)), { threshold: .35 }); $$('.regles > div, .note-c').forEach((x) => oR.observe(x));
  addEventListener('resize', () => { paint3(); if (!C) secours2(); });
  try {
    if (doux) throw 0;
    M = new Mur($('[data-cv]'), { colonnes: col, motifs: [titre, soir] });
    C = new Mur(cM, { colonnes: () => (innerWidth >= 820 ? 13 : 9), motifs: [(x, y) => teinte(x, y), (x, y) => teinte(x, y)] });
    T = new Mur($('[data-tel]'), { colonnes: () => (innerWidth >= 820 ? 51 : 19), dpr: 2, joint: [.90, .86, .74], motifs: [(x, y, nx, ny) => { const L = Mur.lettres(nx > 30 ? ['04 65 71 10 10'] : ['04 65', '71 10', '10']); return L.dans(x - Math.round((nx - L.W) / 2), y - Math.round((ny - L.H) / 2)) ? '#8c1f12' : al(x, y, 6) < .82 ? '#ffc738' : '#ffd667'; }, () => B] });
    H.classList.add('gl'); let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => [M, C, T].forEach((x) => { if (x.cv.clientWidth !== x.w || Math.abs(x.cv.clientHeight - x.h) > 90) x.taille(); }), 120); });
    requestAnimationFrame(tour);
  } catch (e) { H.classList.add('sans-gl'); M = C = T = null; if (e) console.info(e); secours2(); if (!doux) requestAnimationFrame(tour); else { jl.forEach((l) => l.classList.add('on')); bainPret(); } }
  paint3();
})();
