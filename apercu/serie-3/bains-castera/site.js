// Bains Castéra : salle de bain configurable en 3D, puis la rénovation en huit jours au défilement.
const TEX = (T, kind) => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  if (kind === 'metro') { g.fillStyle = '#cfd2d4'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { const l = 245 + r() * 8; g.fillStyle = `rgb(${l},${l},${l + 2})`; g.fillRect(x * 32 + (y % 2) * 16 + 1.5, y * 16 + 1.5, 29, 13); } }
  if (kind === 'zellige') { g.fillStyle = '#e8eee6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = r(); g.fillStyle = `hsl(${150 + v * 14},${36 + v * 18}%,${30 + r() * 14}%)`; g.fillRect(x * 32 + 1.5, y * 32 + 1.5, 29, 29); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x * 32 + 4, y * 32 + 4, 10, 6); } }
  if (kind === 'beton') { g.fillStyle = '#b9b6b0'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const l = 188 + r() * 14; g.fillStyle = `rgb(${l},${l - 2},${l - 6})`; g.fillRect(x * 128 + 1, y * 128 + 1, 126, 126); } for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(80,80,80,${r() * .12})`; g.fillRect(r() * 256, r() * 256, 2, 2); } }
  if (kind === 'terrazzo') { g.fillStyle = '#efebe4'; g.fillRect(0, 0, 256, 256); const cs = ['#c98b6b', '#7a8f86', '#d9c09a', '#a7a29a', '#b46a52']; for (let i = 0; i < 380; i++) { g.fillStyle = cs[i % 5]; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1 + r() * 4, 1 + r() * 3, r() * 3, 0, 7); g.fill(); } g.strokeStyle = 'rgba(0,0,0,.08)'; g.strokeRect(0, 0, 256, 256); }
  if (kind === 'ciment') { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64, Y = y * 64; g.fillStyle = '#efe7d6'; g.fillRect(X, Y, 64, 64); g.fillStyle = '#2f4f63'; [[0, 0], [64, 0], [0, 64], [64, 64]].forEach(([a, b]) => { g.beginPath(); g.arc(X + a, Y + b, 26, 0, 7); g.fill(); }); g.fillStyle = '#b8704f'; g.beginPath(); g.arc(X + 32, Y + 32, 9, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.strokeRect(X, Y, 64, 64); } }
  if (kind === 'bois') { for (let y = 0; y < 8; y++) { const l = 160 + r() * 30; g.fillStyle = `rgb(${l + 30},${l},${l - 40})`; g.fillRect(0, y * 32, 256, 31); for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(90,60,30,.18)'; g.beginPath(); const yy = y * 32 + r() * 30; g.moveTo(0, yy); g.bezierCurveTo(80, yy + 3, 160, yy - 3, 256, yy); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(r() * 256, y * 32, 2, 31); } }
  if (kind === 'vieux') { g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#a07848' : '#c9a46e'; g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60); g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 12, 0, 7); g.fill(); } }
  if (kind === 'platre') { g.fillStyle = '#d9d4cb'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(120,110,95,${r() * .12})`; g.fillRect(r() * 256, r() * 256, 2, 2); } }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
};
const REP = { metro: [4.2, 6.5], zellige: [3.25, 5.2], beton: [2.2, 2], terrazzo: [2, 1.6], ciment: [2.6, 2], bois: [1.4, 2.4], vieux: [6, 6], platre: [2, 2] };
const PIECE = (T, S) => {
  const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .6, ...o });
  const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const LX = 2.6, LZ = 2, H = 2.4;
  const sol = add(new T.BoxGeometry(LX, .06, LZ), M(0xffffff), 0, -.03, 0);
  const murF = add(new T.BoxGeometry(LX, H, .08), M(0xffffff), 0, H / 2, -LZ / 2 - .04);
  const murG = add(new T.BoxGeometry(.08, H, LZ), M(0xffffff), -LX / 2 - .04, H / 2, 0);
  add(new T.BoxGeometry(LX + .3, .18, LZ + .3), M(0xd8d2c8), 0, -.15, 0);
  const fen = add(new T.BoxGeometry(.6, .7, .02), M(0xbfe0ee, { emissive: 0xbfe0ee, emissiveIntensity: .5 }), .6, 1.75, -LZ / 2 + .005);
  const tex = (m, kind, w, h) => { const t = TEX(T, kind); t.repeat.set(w / LX * REP[kind][0], h / H * REP[kind][1]); m.material.map = t; m.material.color.set(0xffffff); m.material.roughness = kind === 'zellige' || kind === 'metro' ? .25 : .7; m.material.needsUpdate = true; };
  // douche, baignoire, meuble, miroir
  const douche = new T.Group(); S.add(douche);
  add(new T.BoxGeometry(1.2, .04, .9), M(0xf4f4f2, { roughness: .3 }), -LX / 2 + .6, .02, -LZ / 2 + .45, douche);
  add(new T.BoxGeometry(.012, 2, .9), new T.MeshStandardMaterial({ color: 0xcfe8ef, transparent: true, opacity: .28, roughness: .05 }), -LX / 2 + 1.2, 1.02, -LZ / 2 + .45, douche);
  add(new T.CylinderGeometry(.012, .012, 1.4, 8), M(0x2a2a2a, { metalness: .6 }), -LX / 2 + .15, 1.25, -LZ / 2 + .05, douche);
  add(new T.CylinderGeometry(.12, .12, .02, 24), M(0x2a2a2a, { metalness: .6 }), -LX / 2 + .3, 1.95, -LZ / 2 + .2, douche);
  const bain = new T.Group(); S.add(bain);
  add(new T.BoxGeometry(1.7, .55, .75), M(0xf6f6f4, { roughness: .3 }), -LX / 2 + .85, .275, -LZ / 2 + .375, bain);
  add(new T.BoxGeometry(1.55, .05, .6), M(0xdfe9ee), -LX / 2 + .85, .53, -LZ / 2 + .375, bain);
  const meuble = new T.Group(); S.add(meuble);
  add(new T.BoxGeometry(.8, .45, .46), M(0x7a5c3e), .75, .62, -LZ / 2 + .23, meuble); add(new T.BoxGeometry(.8, .05, .48), M(0xf2f1ee), .75, .87, -LZ / 2 + .24, meuble);
  add(new T.CylinderGeometry(.01, .012, .2, 8), M(0x2a2a2a, { metalness: .6 }), .75, .97, -LZ / 2 + .06, meuble);
  const miroir = add(new T.BoxGeometry(.7, .75, .02), M(0xdfe8ec, { metalness: .9, roughness: .05 }), .75, 1.55, -LZ / 2 + .01, meuble);
  const led = add(new T.BoxGeometry(.7, .02, .03), new T.MeshBasicMaterial({ color: 0xfff1d0 }), .75, 1.94, -LZ / 2 + .03, meuble);
  return { add, M, sol, murF, murG, fen, douche, bain, meuble, miroir, led, tex, LX, LZ, H };
};
const LUMIERES = (T, S) => { S.add(new T.HemisphereLight(0xfffaf2, 0x9a8e80, 1.6)); const d = new T.DirectionalLight(0xfff3e2, 2.2); d.position.set(3, 5, 4); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); S.add(d); };

(() => {
  const box = document.querySelector('[data-sdb]'); if (!box) return;
  const cv = box.querySelector('.sb-cv'), prixEl = box.querySelector('[data-prix]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st = { b: 'douche', m: 'metro', s: 'terrazzo' };
  const P = { b: { douche: 500, bain: 0 }, m: { metro: 0, zellige: 900, beton: 600 }, s: { terrazzo: 0, ciment: 450, bois: 250 } };
  const prix = () => { prixEl.textContent = 'dès ' + (6900 + P.b[st.b] + P.m[st.m] + P.s[st.s]).toLocaleString('fr-FR') + ' €'; };
  let maj = () => {};
  ['b', 'm', 's'].forEach((k) => { const bs = [...box.querySelectorAll(`[data-${k}]`)]; bs.forEach((b, i) => { const go = () => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); st[k] = b.dataset[k]; prix(); maj(); }; b.addEventListener('click', go); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click(); e.preventDefault(); }); }); });
  prix();
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .05, 50);
    LUMIERES(T, S); const p = PIECE(T, S);
    maj = () => { p.tex(p.murF, st.m, p.LX, p.H); p.tex(p.murG, st.m, p.LZ, p.H); p.tex(p.sol, st.s, p.LX, p.LZ); p.douche.visible = st.b === 'douche'; p.bain.visible = st.b === 'bain'; };
    maj();
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let az = .62, drag = null, vu = false;
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = Math.max(.1, Math.min(1.45, drag[1] - (e.clientX - drag[0]) * .006)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    let t = 0;
    const frame = () => { requestAnimationFrame(frame); if (!vu) return; t += .01; const a = drag || reduce ? az : az + Math.sin(t * .4) * .12; cam.position.set(Math.sin(a) * 5.4, 2.6, Math.cos(a) * 5.4); cam.lookAt(-.15, .95, -.25); R.render(S, cam); };
    frame();
  }).catch(() => box.classList.add('sans-3d'));
})();

// Huit jours au défilement : dépose, plomberie, receveur et étanchéité, faïence rang par rang, sol, finitions.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), jour = sec.querySelector('[data-jour]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 60);
    LUMIERES(T, S); const p = PIECE(T, S);
    p.tex(p.murF, 'platre', p.LX, p.H); p.tex(p.murG, 'platre', p.LZ, p.H); p.tex(p.sol, 'platre', p.LX, p.LZ);
    p.bain.visible = false; p.douche.children.forEach((c, i) => (c.visible = i === 0)); p.douche.children[0].visible = false; p.meuble.visible = false;
    const { add, M, LX, LZ } = p;
    // l'ancienne salle de bain : faïence marron, baignoire rose
    const vieux = new T.Group(); S.add(vieux);
    const vf = add(new T.BoxGeometry(LX, 1.6, .02), M(0xffffff), 0, .8, -LZ / 2 + .01, vieux); p.tex(vf, 'vieux', LX, 1.6);
    const vg = add(new T.BoxGeometry(.02, 1.6, LZ), M(0xffffff), -LX / 2 + .01, .8, 0, vieux); p.tex(vg, 'vieux', LZ, 1.6);
    const vs = add(new T.BoxGeometry(LX, .02, LZ), M(0xffffff), 0, .01, 0, vieux); p.tex(vs, 'vieux', LX, LZ);
    const vb = add(new T.BoxGeometry(1.7, .55, .75), M(0xe6b9a8), -LX / 2 + .85, .29, -LZ / 2 + .4, vieux);
    // plomberie
    const tuy = new T.Group(); S.add(tuy);
    [[0xd0342c, -.02], [0x2f6fd2, .06]].forEach(([c, dx]) => { add(new T.BoxGeometry(.025, 1.2, .025), M(c), -LX / 2 + .15 + dx, .6, -LZ / 2 + .02, tuy); add(new T.BoxGeometry(.9, .025, .025), M(c), .3 + dx, .45 + dx, -LZ / 2 + .02, tuy); });
    add(new T.CylinderGeometry(.05, .05, 1.1, 12), M(0x9aa0a6), -.2, .05, -LZ / 2 + .45, tuy).rotation.z = Math.PI / 2;
    // étanchéité (membrane) sur la zone douche
    const memb = new T.Group(); S.add(memb); const mm = new T.MeshStandardMaterial({ color: 0x3f9f8a, transparent: true, opacity: .8 });
    add(new T.BoxGeometry(1.3, .01, 1), mm, -LX / 2 + .65, .045, -LZ / 2 + .5, memb); add(new T.BoxGeometry(1.3, 2, .01), mm, -LX / 2 + .65, 1, -LZ / 2 + .02, memb); add(new T.BoxGeometry(.01, 2, 1), mm, -LX / 2 + .02, 1, -LZ / 2 + .5, memb);
    // faïence : carreaux métro instanciés, rang par rang
    const tm = new T.MeshStandardMaterial({ color: 0xf6f6f4, roughness: .3, emissive: 0x3a3a38, emissiveIntensity: .45 });
    const tw = .15, th = .075, RANGS = 26;
    const colsF = Math.floor(LX / tw), colsG = Math.floor(LZ / tw);
    const fai = new T.InstancedMesh(new T.BoxGeometry(tw - .004, th - .004, .012), tm, RANGS * (colsF + colsG + 2)); fai.castShadow = fai.receiveShadow = true; S.add(fai);
    const dm = new T.Object3D(); let n = 0;
    for (let r = 0; r < RANGS; r++) { const y = .07 + r * th + th / 2, dec = r % 2 ? tw / 2 : 0; for (let c = 0; c <= colsF; c++) { const x = -LX / 2 + dec + c * tw + tw / 2; if (x > LX / 2 - tw / 2 + .01 || (x > .26 && x < .94 && y > 1.38 && y < 2.12)) continue; dm.position.set(x, y, -LZ / 2 + .012); dm.rotation.set(0, 0, 0); dm.updateMatrix(); fai.setMatrixAt(n++, dm.matrix); } for (let c = 0; c <= colsG; c++) { const z = -LZ / 2 + dec + c * tw + tw / 2; if (z > LZ / 2 - tw / 2 + .01) continue; dm.position.set(-LX / 2 + .012, y, z); dm.rotation.set(0, Math.PI / 2, 0); dm.updateMatrix(); fai.setMatrixAt(n++, dm.matrix); } }
    const parRang = n / RANGS; fai.count = 0;
    const solNeuf = add(new T.BoxGeometry(LX, .02, LZ), M(0xffffff), 0, .07, 0); p.tex(solNeuf, 'terrazzo', LX, LZ); solNeuf.visible = false;
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pD = ph(.04, .16), pT = ph(.2, .34), pR = ph(.38, .46), pM = ph(.46, .56), pF = ph(.58, .76), pS = ph(.78, .86), pX = ph(.88, 1);
      vieux.children.forEach((c, i) => { const t = cl(pD * 4 - i * .7); c.visible = t < 1; c.position.y = c.userData.y ?? (c.userData.y = c.position.y); c.position.y = c.userData.y - ease(t) * 2.5; });
      tuy.visible = pT > 0 && pF < .5; tuy.scale.setScalar(Math.max(.01, ease(pT)));
      p.douche.children[0].visible = pR > 0; p.douche.children[0].position.y = .02 + (1 - ease(pR)) * .8;
      memb.visible = pM > 0 && pF < .98; memb.children.forEach((c) => (c.material.opacity = .8 * ease(pM)));
      fai.count = Math.round(parRang * Math.floor(RANGS * ease(pF)));
      solNeuf.visible = pS > 0; solNeuf.scale.set(1, 1, Math.max(.01, ease(pS))); solNeuf.position.z = -LZ / 2 + LZ * ease(pS) / 2;
      p.meuble.visible = pX > 0; p.meuble.position.y = (1 - ease(cl(pX * 2))) * 1.2;
      [1, 2, 3].forEach((i) => (p.douche.children[i].visible = pX > .45));
      p.led.material.color.setRGB(1, .95, .82).multiplyScalar(pX > .8 ? 1 : .3);
      jour.textContent = prog < .18 ? 1 : prog < .36 ? 2 : prog < .57 ? 3 : prog < .68 ? 4 : prog < .77 ? 5 : prog < .87 ? 6 : prog < .95 ? 7 : 8;
      bar.style.width = Math.round(prog * 100) + '%';
      const a = .5 + prog * .5, rad = (6.2 - prog * .6) * k, y = (3 - prog * .3) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(-.2, .95, -.3);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
