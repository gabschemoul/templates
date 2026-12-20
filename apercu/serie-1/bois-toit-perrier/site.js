// Accueil 3D : une maison en ossature bois se monte au défilement (Three.js chargé depuis jsDelivr).
// Six étapes : dalle, murs (montants), contreventement (OSB), charpente, bardage, couverture.
(() => {
  const scene0 = document.querySelector('.scene'); if (!scene0) return;
  const cv = scene0.querySelector('.sc-canvas'), hudE = scene0.querySelector('[data-etape]'), hudN = scene0.querySelector('[data-nom]'), bar = scene0.querySelector('[data-bar]');
  const NOMS = ['La dalle', 'Les murs', 'Le contreventement', 'La charpente', 'Le bardage', 'Hors d’eau'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene();
    const cam = new T.PerspectiveCamera(36, 1, .1, 200);
    S.add(new T.HemisphereLight(0xf8fbe4, 0x3c4f1f, 1.6));
    const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(12, 18, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); S.add(sun);
    const ground = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshLambertMaterial({ color: 0xa9b832 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    const M = {
      beton: new T.MeshLambertMaterial({ color: 0xbdbab0 }), bois: new T.MeshLambertMaterial({ color: 0xe0b97f }), bois2: new T.MeshLambertMaterial({ color: 0xcf9f5e }),
      osb: new T.MeshLambertMaterial({ color: 0xd9b46a, transparent: true, opacity: .92 }), meleze: new T.MeshLambertMaterial({ color: 0xa8743f }), toit: new T.MeshLambertMaterial({ color: 0x2b2f2a }),
    };
    const pieces = []; // { mesh, step, t0 } t0 : ordre d’apparition dans l’étape
    const add = (geo, mat, x, y, z, step, k, rot) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; m.userData.y = y; S.add(m); pieces.push({ m, step, k }); return m; };
    const Lx = 10, Lz = 7, H = 2.6;
    add(new T.BoxGeometry(Lx + .6, .25, Lz + .6), M.beton, 0, .125, 0, 0, 0);
    // murs : montants tous les 60 cm, avec deux ouvertures sur la façade avant
    let k = 0;
    const stud = new T.BoxGeometry(.07, H, .14);
    const trous = (x) => (x > -3.4 && x < -1.6) || (x > 1.2 && x < 3.4);
    for (let x = -Lx / 2; x <= Lx / 2 + .01; x += .6) { add(stud, M.bois, x, .25 + H / 2, Lz / 2, 1, k++ * .4); if (!trous(x)) add(stud, M.bois, x, .25 + H / 2, -Lz / 2, 1, k++ * .4); }
    for (let z = -Lz / 2 + .6; z < Lz / 2; z += .6) { add(stud, M.bois, Lx / 2, .25 + H / 2, z, 1, k++ * .4); add(stud, M.bois, -Lx / 2, .25 + H / 2, z, 1, k++ * .4); }
    [[Lx, .1, .16, 0, Lz / 2], [Lx, .1, .16, 0, -Lz / 2], [.16, .1, Lz, Lx / 2, 0], [.16, .1, Lz, -Lx / 2, 0]].forEach(([a, b, c, x, z], i) => add(new T.BoxGeometry(a, b, c), M.bois2, x, .25 + H, z, 1, 30 + i));
    // OSB (contreventement) : panneaux sur trois façades
    const osb = (w, x, z, ry) => add(new T.BoxGeometry(w, H, .03), M.osb, x, .25 + H / 2, z, 2, Math.random() * 6, [0, ry, 0]);
    for (let x = -Lx / 2 + .6; x < Lx / 2; x += 1.25) if (!trous(x)) osb(1.24, x, -Lz / 2 - .09, 0);
    for (let x = -Lx / 2 + .6; x < Lx / 2; x += 1.25) osb(1.24, x, Lz / 2 + .09, 0);
    for (let z = -Lz / 2 + .6; z < Lz / 2; z += 1.25) { osb(1.24, Lx / 2 + .09, z, Math.PI / 2); osb(1.24, -Lx / 2 - .09, z, Math.PI / 2); }
    // charpente : fermes tous les 1,2 m, pente 40°
    const top = .25 + H + .05, demi = Lz / 2 + .5, hFait = demi * Math.tan(40 * Math.PI / 180), rLen = Math.hypot(demi, hFait);
    let kk = 0;
    for (let x = -Lx / 2; x <= Lx / 2 + .01; x += 1.25) {
      add(new T.BoxGeometry(.08, .2, Lz + 1), M.bois2, x, top, 0, 3, kk);
      add(new T.BoxGeometry(.08, .18, rLen), M.bois, x, top + hFait / 2, -demi / 2, 3, kk + .3, [-40 * Math.PI / 180, 0, 0]);
      add(new T.BoxGeometry(.08, .18, rLen), M.bois, x, top + hFait / 2, demi / 2, 3, kk + .3, [40 * Math.PI / 180, 0, 0]);
      add(new T.BoxGeometry(.08, hFait, .1), M.bois2, x, top + hFait / 2, 0, 3, kk + .6); kk++;
    }
    add(new T.BoxGeometry(Lx + 1.2, .2, .2), M.bois2, 0, top + hFait, 0, 3, kk + 1);
    // bardage mélèze sur la façade avant et le pignon
    let kb = 0;
    for (let x = -Lx / 2; x < Lx / 2; x += .16) if (!trous(x)) add(new T.BoxGeometry(.12, H, .025), M.meleze, x + .06, .25 + H / 2, -Lz / 2 - .13, 4, kb++ * .15);
    for (let z = -Lz / 2; z < Lz / 2; z += .16) add(new T.BoxGeometry(.025, H, .12), M.meleze, -Lx / 2 - .13, .25 + H / 2, z + .06, 4, kb++ * .15);
    // couverture : deux pans
    const pan = (s) => add(new T.BoxGeometry(Lx + 1.2, .08, rLen + .2), M.toit, 0, top + hFait / 2 + .12, s * demi / 2, 5, s > 0 ? 1 : 0, [s * 40 * Math.PI / 180, 0, 0]);
    pan(1); pan(-1);
    // pignons fermés en mélèze sous les deux pans
    const yb = hFait * (1 - (Lz / 2) / demi), sh = new T.Shape();
    sh.moveTo(-Lz / 2, 0); sh.lineTo(Lz / 2, 0); sh.lineTo(Lz / 2, yb); sh.lineTo(0, hFait - .05); sh.lineTo(-Lz / 2, yb); sh.closePath();
    const pg = new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false });
    [-1, 1].forEach((sx) => add(pg, M.meleze, sx * (Lx / 2 + .05) - .025, top - .05, 0, 5, sx > 0 ? .5 : 1.5, [0, Math.PI / 2, 0]));
    const byStep = [0, 1, 2, 3, 4, 5].map((s) => pieces.filter((p) => p.step === s));
    byStep.forEach((arr) => { const mx = Math.max(...arr.map((p) => p.k)) || 1; arr.forEach((p) => (p.n = p.k / mx)); });
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let target = 0, prog = 0;
    const last = scene0.querySelector('.st:last-child');
    // la maison doit être finie quand la dernière carte arrive au milieu de l’écran, puis rester finie jusqu’à la sortie de la scène
    const onScroll = () => { const r = scene0.getBoundingClientRect(); const fin = last ? last.offsetTop + last.offsetParent.offsetTop - innerHeight * .45 : scene0.offsetHeight - innerHeight; target = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let t0 = performance.now();
    const frame = (now = performance.now()) => {
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      prog += (target - prog) * (reduce ? 1 : 1 - Math.pow(.92, dt * 60)); if (target === 1 && 1 - prog < .002) prog = 1;
      const p = prog * 6.4; // 0..6,4
      pieces.forEach((it) => {
        const local = it.step === 0 ? 1 : Math.max(0, Math.min(1, (p - it.step - it.n * .7) / .3)); // la dalle est là dès l’ouverture
        it.m.visible = local > 0; it.m.position.y = it.m.userData.y + (1 - ease(local)) * 4; it.m.scale.setScalar(.6 + .4 * ease(local));
      });
      const ang = -.7 + prog * 1.5, rad = innerWidth < 700 ? 25 : 19;
      cam.position.set(Math.sin(ang) * rad, 7 + prog * 3, Math.cos(ang) * rad); cam.lookAt(innerWidth < 700 ? 0 : -2.5, 2.2, 0);
      const st = Math.min(5, Math.floor(Math.max(0, p - .05))); hudE.textContent = '0' + (st + 1); hudN.textContent = NOMS[st]; bar.style.width = Math.round(prog * 100) + '%';
      R.render(S, cam); requestAnimationFrame(frame);
    };
    frame();
  }).catch(() => { scene0.classList.add('sans-3d'); });
})();

// Un mur en coupe : ossature, laine de bois, fibre de bois, lame d'air et bardage, frein-vapeur et plaque, puis vue éclatée.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), epEl = sec.querySelector('[data-ep]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .05, 60);
    S.add(new T.HemisphereLight(0xfffbea, 0x6f6a4a, 1.5));
    const sun = new T.DirectionalLight(0xfff4dc, 2.2); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); S.add(sun);
    const back = new T.DirectionalLight(0xfff4dc, .8); back.position.set(-3, 4, -5); S.add(back);
    const M = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const bruit = (base, fonce, n, fibre) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128); g.fillStyle = fonce; for (let i = 0; i < n; i++) { g.globalAlpha = .15 + Math.random() * .25; fibre ? g.fillRect(Math.random() * 128, Math.random() * 128, 3 + Math.random() * 7, 1) : g.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 1.5); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; };
    const Wd = 2.4, Hd = 2.5, cm = .01;
    // dalle, bande d'arase, lisse basse
    add(new T.BoxGeometry(3.2, .2, 1.4), M(0xbdbab0), 0, -.1, 0);
    const arase = add(new T.BoxGeometry(Wd, .006, .16), M(0x222222), 0, .003, 0);
    const bois = M(0xffffff, { map: bruit('#e3bd84', '#a77b45', 260, true) });
    const lisse = add(new T.BoxGeometry(Wd, .045, .145), bois, 0, .029, 0);
    // ossature : montants tous les 60 cm, lisse haute
    const os = [];
    for (let i = 0; i <= 4; i++) { const x = Math.min(Wd / 2 - .0225, -Wd / 2 + .0225 + i * .6); os.push(add(new T.BoxGeometry(.045, Hd - .09, .145), bois, x, .05 + (Hd - .09) / 2, 0)); }
    os.push(add(new T.BoxGeometry(Wd, .045, .145), bois, 0, Hd - .0225 + .005, 0));
    // laine de bois entre les montants
    const laine = []; const lm = M(0xffffff, { map: bruit('#cfa96e', '#8f6c3c', 900, true) });
    for (let i = 0; i < 4; i++) { const x0 = -Wd / 2 + .045 + i * .6, x1 = Math.min(Wd / 2 - .045, x0 + .555); const l = add(new T.BoxGeometry(x1 - x0, Hd - .135, .145), lm, (x0 + x1) / 2, .05 + (Hd - .135) / 2, 0); l.userData.k = i; laine.push(l); }
    // dehors : fibre de bois 60 mm (un peu en retrait pour montrer la coupe), tasseaux, bardage
    const ext = new T.Group(); S.add(ext);
    const fibre = add(new T.BoxGeometry(Wd - .3, Hd, .06), M(0xffffff, { map: bruit('#bb9d6f', '#866a45', 700, false) }), -.15, Hd / 2 + .005, .0725 + .03, ext);
    const tass = []; for (let x = -Wd / 2 + .05; x < Wd / 2 - .55; x += .6) tass.push(add(new T.BoxGeometry(.04, Hd, .027), bois, x, Hd / 2, .1325 + .0135, ext));
    const bard = []; const bm = M(0xffffff, { map: bruit('#cf9a68', '#94653e', 300, true) });
    for (let x = -Wd / 2 + .07, i = 0; x < Wd / 2 - .7; x += .145, i++) { const b = add(new T.BoxGeometry(.13, Hd - .05, .022), bm, x, Hd / 2 + .02, .1595 + .011, ext); b.userData.k = i; bard.push(b); }
    // dedans : frein-vapeur, tasseaux du vide technique, gaine et boîtier, plaque de plâtre (en retrait de l'autre côté)
    const int = new T.Group(); S.add(int);
    const frein = add(new T.BoxGeometry(Wd - .15, Hd - .05, .003), M(0x7fb0d6, { transparent: true, opacity: .7 }), .075, Hd / 2, -.0745, int);
    const tassI = []; for (let x = -Wd / 2 + .3; x < Wd / 2; x += .6) tassI.push(add(new T.BoxGeometry(.045, Hd - .05, .045), bois, x, Hd / 2, -.076 - .0225, int));
    const gaine = add(new T.CylinderGeometry(.01, .01, 1.1, 8), M(0x6d7377), .05, .85, -.1, int); const boitier = add(new T.CylinderGeometry(.033, .033, .04, 14), M(0x2b2f33), .05, .3, -.1, int); boitier.rotation.x = Math.PI / 2;
    const plaque = add(new T.BoxGeometry(Wd - .55, Hd - .05, .013), M(0xf1efe8), .275, Hd / 2, -.121 - .0065, int);
    const prise = add(new T.BoxGeometry(.08, .08, .01), M(0xffffff), .05, .3, -.133, int);
    const couches = [{ o: [fibre], z: .5 }, { o: [...tass, ...bard], z: .8 }, { o: [frein], z: -.35 }, { o: [...tassI, gaine, boitier], z: -.6 }, { o: [plaque, prise], z: -.85 }];
    [fibre, ...tass, ...bard, frein, ...tassI, gaine, boitier, plaque, prise, ...os, ...laine, lisse, arase].forEach((o) => { o.userData.p = o.position.clone(); o.visible = false; });
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .04, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x)), lisse2 = (t) => t * t * (3 - 2 * t);
    const vient = (o, t, dx, dy, dz) => { o.visible = t > 0; const e = 1 - ease(t); o.position.set(o.userData.p.x + dx * e, o.userData.p.y + dy * e, o.userData.p.z + dz * e); };
    // angle de caméra au fil des cartes : dehors, puis on passe côté intérieur, puis vue d'ensemble
    const ANG = [[0, .62], [.66, .9], [.72, 1.3], [.84, 2.55], [.9, 2.4], [1, .75]];
    const angle = (p) => { for (let i = 1; i < ANG.length; i++) if (p <= ANG[i][0]) return ANG[i - 1][1] + (ANG[i][1] - ANG[i - 1][1]) * lisse2((p - ANG[i - 1][0]) / (ANG[i][0] - ANG[i - 1][0])); return .75; };
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const p0 = ph(0, .08), pO = ph(.06, .2), pI = ph(.22, .36), pF = ph(.38, .5), pB = ph(.52, .68), pN = ph(.7, .84), pX = ph(.88, 1);
      vient(arase, 1, 0, 0, 0); vient(lisse, Math.max(.3, p0), 0, .6, 0);
      os.forEach((o, i) => vient(o, cl((pO - i * .12) / .4), 0, 1.4, 0));
      laine.forEach((l) => { const t = cl((pI - l.userData.k * .18) / .46); l.visible = t > 0; l.scale.y = Math.max(.01, ease(t)); l.position.y = .05 + (Hd - .135) * l.scale.y / 2; });
      vient(fibre, pF, 0, 0, .9);
      tass.forEach((o, i) => vient(o, cl((pB - i * .08) / .3), 0, 0, .6));
      bard.forEach((o) => vient(o, cl((pB - .3 - o.userData.k / bard.length * .5) / .2), 0, 0, .5));
      vient(frein, cl(pN / .3), 0, 0, -.6); tassI.forEach((o, i) => vient(o, cl((pN - .2 - i * .06) / .25), 0, 0, -.5));
      vient(gaine, cl((pN - .45) / .2), 0, .6, 0); vient(boitier, cl((pN - .5) / .2), 0, 0, -.4);
      vient(plaque, cl((pN - .65) / .3), 0, 0, -.7); vient(prise, cl((pN - .9) / .1), 0, 0, -.2);
      // vue éclatée : chaque couche s'écarte de l'ossature
      const ex = ease(pX) * (reduce ? 0 : 1);
      couches.forEach((c) => c.o.forEach((o) => { if (o.visible) o.position.z += c.z * ex; }));
      const ep = 14.5 * ease(pO) + 6 * ease(pF) + 4.9 * ease(pB) + 5.8 * ease(pN);
      epEl.textContent = `${ep.toFixed(1).replace('.', ',')} cm`; bar.style.width = Math.round(prog * 100) + '%';
      const a = angle(prog), rad = (8.4 + ex * 1.2) * k, y = (3 + prog * .5) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(0, 1.1, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
