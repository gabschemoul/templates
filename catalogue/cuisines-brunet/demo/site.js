// Cuisines Brunet : cuisine en L avec îlot en 3D (Three.js). On sélectionne une zone en la touchant, puis on change sa couleur, le plan et les poignées.
(() => {
  const box = document.querySelector('[data-config]'); if (!box) return;
  const cv = box.querySelector('.cf-cv'), selEl = box.querySelector('[data-sel]');
  const COUL = [['Blanc mat', 0xf1efe9], ['Vert sauge', 0x8a9a7e], ['Gris argile', 0xb7aca0], ['Bleu nuit', 0x2f3a52], ['Terracotta', 0xb86a4b], ['Chêne naturel', 0xc49a6a]];
  const PLANS = { chene: 0xb88a56, quartz: 0xf2f1ee, beton: 0x9a9893, noir: 0x26272a };
  const POIG = { noir: 0x1c1c1c, laiton: 0xc8a052 };
  const NOMS = { hauts: 'Meubles hauts', bas: 'Meubles bas', ilot: 'Îlot' };
  const st = { zone: 'bas', c: { hauts: 0, bas: 1, ilot: 5 }, p: 'chene', h: 'noir' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sw = box.querySelector('[data-sw]');
  COUL.forEach(([n, c], i) => sw.insertAdjacentHTML('beforeend', `<button type="button" role="radio" aria-label="${n}" style="--c:#${c.toString(16).padStart(6, '0')}" data-c="${i}"></button>`));
  const groupe = (sel, fn) => { const bs = [...box.querySelectorAll(sel)]; bs.forEach((b, i) => { b.addEventListener('click', () => fn(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); fn(n); e.preventDefault(); }); }); return bs; };
  let maj = () => {};
  const majUI = () => {
    box.querySelectorAll('[data-z]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.z === st.zone)));
    box.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.c === st.c[st.zone])));
    box.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.p === st.p)));
    box.querySelectorAll('[data-h]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.h === st.h)));
    selEl.textContent = `${NOMS[st.zone]} · ${COUL[st.c[st.zone]][0]}`;
    maj();
  };
  groupe('[data-z]', (b) => { st.zone = b.dataset.z; majUI(); });
  groupe('[data-c]', (b) => { st.c[st.zone] = +b.dataset.c; majUI(); });
  groupe('[data-p]', (b) => { st.p = b.dataset.p; majUI(); });
  groupe('[data-h]', (b) => { st.h = b.dataset.h; majUI(); });
  majUI();
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 100);
    S.add(new T.HemisphereLight(0xffffff, 0xb9ad9c, 1.6));
    const sun = new T.DirectionalLight(0xfff4e2, 1.8); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); S.add(sun);
    const L = (c) => new T.MeshLambertMaterial({ color: c });
    const add = (g, m, x, y, z, parent = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
    // pièce : sol, deux murs
    add(new T.BoxGeometry(6, .05, 5), L(0xd8cbb6), 0, -.025, 0);
    add(new T.BoxGeometry(6, 2.7, .1), L(0xf4f1ea), 0, 1.35, -2.5);
    add(new T.BoxGeometry(.1, 2.7, 5), L(0xefebe3), -3, 1.35, 0);
    const mats = { hauts: L(COUL[0][1]), bas: L(COUL[1][1]), ilot: L(COUL[5][1]) };
    const zones = { hauts: [], bas: [], ilot: [] }, poignees = [];
    const plan = L(PLANS.chene), mPoig = new T.MeshLambertMaterial({ color: POIG.noir });
    // meubles bas en L : le long du mur du fond (x -2,9 → 2,3) et du mur gauche
    const bas = (x, z, w, d, rotY) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; S.add(g);
      const n = Math.round(w / .6);
      for (let i = 0; i < n; i++) {
        const f = add(new T.BoxGeometry(.58, .72, .02), mats.bas, -w / 2 + .3 + i * .6, .46, d / 2 + .01, g); zones.bas.push(f);
        poignees.push(add(new T.BoxGeometry(.3, .02, .03), mPoig, -w / 2 + .3 + i * .6, .78, d / 2 + .04, g));
      }
      add(new T.BoxGeometry(w, .1, d - .05), L(0x2a2a2a), 0, .05, -.02, g);
      add(new T.BoxGeometry(w, .72, d - .04), L(0xe9e4da), 0, .46, -.02, g);
      add(new T.BoxGeometry(w + .02, .04, d + .03), plan, 0, .84, .01, g);
      return g;
    };
    bas(-.3, -2.18, 5.2, .6, 0);
    bas(-2.68, -.6, 2.4, .6, Math.PI / 2);
    // meubles hauts le long du mur du fond
    for (let i = 0; i < 7; i++) {
      const x = -2.6 + i * .6;
      add(new T.BoxGeometry(.58, .72, .34), L(0xe9e4da), x, 1.9, -2.28);
      const f = add(new T.BoxGeometry(.58, .72, .02), mats.hauts, x, 1.9, -2.1); zones.hauts.push(f);
      poignees.push(add(new T.BoxGeometry(.02, .22, .03), mPoig, x + .22, 1.68, -2.08));
    }
    // îlot
    const ilot = new T.Group(); ilot.position.set(.6, 0, -.1); S.add(ilot);
    add(new T.BoxGeometry(2.2, .86, .9), mats.ilot, 0, .43, 0, ilot); zones.ilot.push(ilot.children[0]);
    add(new T.BoxGeometry(2.4, .04, 1.05), plan, 0, .88, 0, ilot);
    // plaque, évier, hotte, suspensions
    add(new T.BoxGeometry(.6, .01, .5), L(0x111111), .6, .905, -.1);
    add(new T.BoxGeometry(.7, .02, .4), L(0xcfd3d6), -1.4, .865, -2.18);
    for (const x of [.2, 1]) { add(new T.CylinderGeometry(.005, .005, .9, 6), L(0x222222), x, 2.25, -.1); const s2 = add(new T.ConeGeometry(.16, .2, 24, 1, true), new T.MeshLambertMaterial({ color: 0x2a2a2a, side: T.DoubleSide }), x, 1.75, -.1); s2.castShadow = false; }
    maj = () => {
      for (const z of ['hauts', 'bas', 'ilot']) mats[z].color.setHex(COUL[st.c[z]][1]);
      plan.color.setHex(PLANS[st.p]);
      poignees.forEach((p) => (p.visible = st.h !== 'sans')); if (st.h !== 'sans') mPoig.color.setHex(POIG[st.h]);
      for (const z of ['hauts', 'bas', 'ilot']) mats[z].emissive.setHex(z === st.zone ? 0x222222 : 0x000000);
    };
    maj();
    // sélection en touchant la scène
    const ray = new T.Raycaster(), ptr = new T.Vector2();
    const cibles = [...zones.hauts, ...zones.bas, ...zones.ilot];
    let down = null;
    cv.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
    cv.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
      const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(cibles)[0];
      if (hit) { st.zone = zones.hauts.includes(hit.object) ? 'hauts' : zones.bas.includes(hit.object) ? 'bas' : 'ilot'; majUI(); }
    });
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let vu = true; new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!vu) return;
      const t = reduce ? 0 : now / 1000;
      const az = .42 + Math.sin(t * .15) * .18;
      cam.position.set(Math.sin(az) * 6.2, 2.9, Math.cos(az) * 6.2); cam.lookAt(-.3, 1, -.9);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// La pose en 3D au défilement : meubles bas, hauts et colonnes, plan, façades et électroménager, finitions.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), jour = sec.querySelector('[data-jour]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 100);
    S.add(new T.HemisphereLight(0xfffaf2, 0x8a7a66, 1.5));
    const sun = new T.DirectionalLight(0xfff3e0, 1.9); sun.position.set(5, 9, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); S.add(sun);
    const M = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const bois = (base, veine) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 64); for (let i = 0; i < 18; i++) { g.strokeStyle = veine; g.globalAlpha = .1 + Math.random() * .15; g.lineWidth = 1 + Math.random() * 1.5; g.beginPath(); const y = Math.random() * 64; g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 30 + i) * 2); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    // la pièce : dalle, parquet, deux murs (fenêtre au-dessus de l'évier)
    add(new T.BoxGeometry(7.6, .35, 6.6), M(0xcfc8bb), 0, -.18, 0);
    add(new T.BoxGeometry(7.4, .02, 6.4), M(0xffffff, { map: bois('#d9b78c', '#9a7148') }), 0, .01, 0);
    const mur = M(0xf2eee6), Hm = 2.7;
    add(new T.BoxGeometry(2.5, Hm, .2), mur, -2.45, Hm / 2, -3.1); add(new T.BoxGeometry(3.5, Hm, .2), mur, 1.95, Hm / 2, -3.1);
    add(new T.BoxGeometry(1.4, 1, .2), mur, -.5, .5, -3.1); add(new T.BoxGeometry(1.4, .6, .2), mur, -.5, 2.4, -3.1);
    add(new T.BoxGeometry(1.4, 1.1, .04), M(0xcfe6f0, { transparent: true, opacity: .5 }), -.5, 1.55, -3.1); add(new T.BoxGeometry(.05, 1.1, .1), M(0xffffff), -.5, 1.55, -3.08);
    add(new T.BoxGeometry(.2, Hm, 6.6), mur, -3.8, Hm / 2, -.1);
    // arrivées d'eau et boîtiers électriques, visibles avant la pose
    const reseaux = new T.Group(); S.add(reseaux);
    add(new T.CylinderGeometry(.025, .025, .25, 8), M(0xd2412f), -.65, .45, -2.9, reseaux).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.025, .025, .25, 8), M(0x2f6fd2), -.45, .45, -2.9, reseaux).rotation.x = Math.PI / 2; add(new T.CylinderGeometry(.05, .05, .25, 8), M(0xaaaaaa), -.25, .3, -2.9, reseaux).rotation.x = Math.PI / 2;
    [[-2.6, 1.1], [1, 1.1], [1.7, .3]].forEach(([x, y]) => add(new T.BoxGeometry(.08, .08, .02), M(0xffffff), x, y, -2.99, reseaux));
    // bâche de protection du sol
    const bache = add(new T.BoxGeometry(7.2, .01, 6.2), M(0xb9bec4, { transparent: true, opacity: .85 }), 0, .03, 0);
    // laser de mise à niveau
    const laser = new T.Group(); S.add(laser); const rouge = new T.MeshBasicMaterial({ color: 0xff2d2d });
    add(new T.BoxGeometry(7.2, .012, .005), rouge, 0, .87, -2.995, laser); add(new T.BoxGeometry(.005, .012, 6.2), rouge, -3.695, .87, -.1, laser);
    // un meuble : caisson, façade(s) qui viennent ensuite. Repère local : façade vers +z
    const SAUGE = 0x8a9a7e, BLANC = 0xf1efe9, CHENE = 0xc49a6a, NOIR = 0x1c1c1c;
    const caissons = [], facades = [], hauts = [], colonnes = [];
    const meuble = (x, z, rot, o) => {
      const { w = .6, h = .72, d = .58, y0 = .12, coul = SAUGE, type = 'porte' } = o;
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = rot; S.add(g);
      const c = add(new T.BoxGeometry(w - .01, h, d), M(0xe9e5dc), 0, y0 + h / 2, 0, g);
      const f = { g, type, pieces: [] }; const fm = M(coul), pm = M(NOIR);
      if (type === 'tiroirs') { for (let i = 0; i < 3; i++) { const hh = h / 3 - .01, t = new T.Group(); t.position.set(0, y0 + hh / 2 + i * (h / 3) + .005, d / 2 + .01); g.add(t); add(new T.BoxGeometry(w - .02, hh, .02), fm, 0, 0, 0, t); add(new T.BoxGeometry(.3, .015, .03), pm, 0, hh / 2 - .05, .02, t); f.pieces.push({ o: t, z0: t.position.z }); } }
      else if (type === 'four') { const t = new T.Group(); t.position.set(0, y0 + h / 2, d / 2 + .01); g.add(t); add(new T.BoxGeometry(w - .02, h - .02, .02), fm, 0, 0, 0, t); add(new T.BoxGeometry(w - .08, .5, .025), M(0x1d1f22, { emissive: 0xff7a2a, emissiveIntensity: 0 }), 0, -.1, .005, t); f.four = t.children[1]; f.pieces.push({ o: t, z0: t.position.z }); }
      else { const p = new T.Group(); p.position.set(-w / 2 + .01, y0 + h / 2, d / 2 + .01); g.add(p); add(new T.BoxGeometry(w - .02, h - .02, .02), fm, (w - .02) / 2, 0, 0, p); add(new T.BoxGeometry(.015, Math.min(.3, h * .4), .03), pm, w - .08, h / 2 - .2 > 0 ? 0 : 0, .02, p); f.pieces.push({ o: p, porte: true }); }
      if (o.plinthe !== false && y0 > 0) add(new T.BoxGeometry(w, y0 - .01, .02), M(0x55534f), 0, y0 / 2, d / 2 - .04, g).userData.plinthe = true;
      f.pieces.forEach((pc) => (pc.o.visible = false));
      return { g, c, f };
    };
    // linéaire du fond : 8 meubles bas, puis deux colonnes (four, frigo)
    for (let i = 0; i < 8; i++) { const m = meuble(-3.1 + .6 * i, -2.71, 0, { type: i === 2 || i === 6 ? 'tiroirs' : 'porte' }); m.k = i; caissons.push(m); }
    [['four', 1.7], ['porte', 2.3]].forEach(([type, x], i) => { const m = meuble(x, -2.71, 0, { h: 2.2, type }); m.k = i; colonnes.push(m); });
    // retour en L contre le mur de gauche, 4 meubles bas
    for (let j = 0; j < 4; j++) { const m = meuble(-3.41, -1.8 + .6 * j, Math.PI / 2, { type: j === 1 ? 'tiroirs' : 'porte' }); m.k = 8 + j; caissons.push(m); }
    // îlot de 4 meubles, façades chêne vers la pièce
    for (let i = 0; i < 4; i++) { const m = meuble(-1.8 + .6 * i, .9, 0, { coul: CHENE, type: i === 1 ? 'tiroirs' : 'porte' }); m.k = 12 + i; caissons.push(m); }
    const dosIlot = add(new T.BoxGeometry(2.4, .84, .02), M(CHENE), -.9, .42, .6); dosIlot.visible = false;
    // meubles hauts : fond (de part et d'autre de la fenêtre) et mur de gauche
    [-3.1, -2.5, -1.9, .5, 1.1].forEach((x, i) => { const m = meuble(x, -2.825, 0, { h: .72, d: .35, y0: 1.46, coul: BLANC, plinthe: false }); m.k = i; hauts.push(m); });
    [-1.2, -.6].forEach((z, j) => { const m = meuble(-3.525, z, Math.PI / 2, { h: .72, d: .35, y0: 1.46, coul: BLANC, plinthe: false }); m.k = 5 + j; hauts.push(m); });
    [...caissons, ...hauts, ...colonnes].forEach((m) => { m.y = m.g.position.y; m.g.visible = false; });
    // plans de travail en chêne, évier, mitigeur, plaque
    const chene = M(0xffffff, { map: bois('#c99a60', '#8a5f33') });
    const plans = [add(new T.BoxGeometry(4.86, .04, .64), chene, -1.03, .86, -2.68), add(new T.BoxGeometry(.64, .04, 2.38), chene, -3.38, .86, -.67), add(new T.BoxGeometry(2.6, .04, 1.05), chene, -.9, .86, .7)];
    plans.forEach((p) => { p.userData.y = p.position.y; p.visible = false; });
    const evier = add(new T.BoxGeometry(.78, .03, .44), M(0x6b6d70), -.5, .87, -2.7); evier.visible = false;
    const mitigeur = new T.Group(); mitigeur.position.set(-.5, .88, -2.93); S.add(mitigeur); add(new T.CylinderGeometry(.02, .025, .32, 10), M(0x2b2b2b), 0, .16, 0, mitigeur); add(new T.BoxGeometry(.03, .03, .2), M(0x2b2b2b), 0, .31, .09, mitigeur); mitigeur.visible = false;
    const plaque = add(new T.BoxGeometry(.6, .01, .52), M(0x111214), -1.3, .885, .75); plaque.visible = false;
    const feux = [[-1.45, .62], [-1.15, .62], [-1.45, .88], [-1.15, .88]].map(([x, z]) => { const r = add(new T.TorusGeometry(.08, .008, 6, 24), M(0x333333, { emissive: 0xff3a1a, emissiveIntensity: 0 }), x, .892, z); r.rotation.x = Math.PI / 2; r.visible = false; return r; });
    // finitions : crédence, rubans de LED, suspensions, plante
    const credence = add(new T.BoxGeometry(4.8, .58, .02), M(0xd5dfd2), -1, 1.17, -2.99); const cred2 = add(new T.BoxGeometry(.02, .58, 2.4), M(0xd5dfd2), -3.69, 1.17, -.65);
    const fenEvier = [credence, cred2]; fenEvier.forEach((c) => (c.visible = false));
    const leds = [[-2.5, -2.68, 1.8], [.8, -2.68, 1.2]].map(([x, z, l]) => { const s = add(new T.BoxGeometry(l, .015, .03), new T.MeshBasicMaterial({ color: 0xfff0c8 }), x, 1.45, z); s.castShadow = false; s.visible = false; return s; });
    const ledL = [new T.PointLight(0xffe2b0, 0, 3, 1.5), new T.PointLight(0xffe2b0, 0, 3, 1.5)]; ledL[0].position.set(-2.5, 1.3, -2.6); ledL[1].position.set(.8, 1.3, -2.6); ledL.forEach((l) => S.add(l));
    const susp = [-1.5, -.3].map((x) => { const g = new T.Group(); g.position.set(x, 0, .7); S.add(g); add(new T.CylinderGeometry(.005, .005, .9, 4), M(0x222222), 0, 2.25, 0, g); add(new T.SphereGeometry(.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0x2f3a33, { side: T.DoubleSide }), 0, 1.8, 0, g); const b = add(new T.SphereGeometry(.06, 10, 8), new T.MeshBasicMaterial({ color: 0xfff0c8 }), 0, 1.76, 0, g); const pl = new T.PointLight(0xffd9a0, 0, 4, 1.4); pl.position.set(0, 1.7, 0); g.add(pl); g.visible = false; return { g, pl, b }; });
    const plante = new T.Group(); plante.position.set(-.1, .88, .75); S.add(plante); add(new T.CylinderGeometry(.09, .07, .18, 10), M(0xe9e2d4), 0, .09, 0, plante); add(new T.IcosahedronGeometry(.2, 0), M(0x5f8f4a, { flatShading: true }), 0, .32, 0, plante); plante.visible = false;
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const pose = (m, t, haut) => { m.g.visible = t > 0; m.g.position.y = m.y + (1 - ease(t)) * haut; };
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pB = ph(.04, .26), pH = ph(.26, .44), pP = ph(.46, .62), pF = ph(.64, .82), pN = ph(.84, 1);
      caissons.forEach((m) => pose(m, cl((pB - m.k / 16 * .8) / .2), 1.6));
      laser.visible = pB > 0 && pB < 1; laser.children.forEach((l) => (l.material.opacity = 1));
      dosIlot.visible = pB > .9;
      hauts.forEach((m) => pose(m, cl((pH - m.k / 7 * .6) / .4), 1.2));
      colonnes.forEach((m) => pose(m, cl((pH - .5 - m.k * .2) / .3), 1.4));
      plans.forEach((p, i) => { const t = cl((pP - i * .25) / .45); p.visible = t > 0; p.position.y = p.userData.y + (1 - ease(t)) * 1.2; });
      evier.visible = mitigeur.visible = pP > .85; plaque.visible = pP > .9; feux.forEach((f) => (f.visible = plaque.visible));
      // façades : les portes se referment, les tiroirs rentrent
      [...caissons, ...colonnes, ...hauts].forEach((m, i, arr) => { const t = cl((pF - i / arr.length * .75) / .25); m.f.pieces.forEach((pc) => { pc.o.visible = t > 0; if (pc.porte) pc.o.rotation.y = -1.35 * (1 - ease(t)); else pc.o.position.z = pc.z0 + (1 - ease(t)) * .35; }); m.g.children.forEach((c) => { if (c.userData.plinthe) c.visible = t > 0; }); });
      const four = colonnes[0].f.four; if (four) four.material.emissiveIntensity = pF > .95 && pN < .5 ? .25 : 0;
      feux.forEach((f, i) => (f.material.emissiveIntensity = pF > .95 && pN < .6 && i === 0 ? .9 : 0));
      // finitions
      fenEvier.forEach((c) => { const t = ease(cl(pN / .35)); c.visible = t > 0; c.scale.set(c === credence ? Math.max(.01, t) : 1, 1, c === cred2 ? Math.max(.01, t) : 1); });
      credence.position.x = -3.4 + 2.4 * credence.scale.x; cred2.position.z = -2.95 + 1.2 * cred2.scale.z + .1;
      const led = cl((pN - .35) / .15); leds.forEach((s) => (s.visible = led > 0)); ledL.forEach((l) => (l.intensity = led * 2.2));
      susp.forEach((s, i) => { const t = cl((pN - .5 - i * .1) / .25); s.g.visible = t > 0; s.g.position.y = (1 - ease(t)) * 1.2; s.pl.intensity = t * 2.5; });
      plante.visible = pN > .85; plante.scale.setScalar(Math.max(.01, ease(cl((pN - .85) / .15))));
      bache.visible = pN < .92; bache.material.opacity = .85 * (1 - cl((pN - .75) / .17));
      reseaux.visible = pB < .6;
      jour.textContent = prog < .26 ? 1 : prog < .62 ? 2 : prog < .82 ? 3 : 4; bar.style.width = Math.round(prog * 100) + '%';
      const a = .95 - prog * .5, rad = (11.2 - prog * 1.6) * k, y = (6 - prog * 1.2) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(-1.1, .95, -1.1);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
