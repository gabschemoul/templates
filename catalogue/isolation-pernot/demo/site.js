// Isolation Pernot : la maison à la caméra thermique (on isole poste par poste), puis un soufflage de combles en 3D au défilement.
const thermique = (t) => { const S = [[0, [26, 11, 61]], [.3, [107, 31, 138]], [.55, [214, 51, 74]], [.78, [243, 156, 43]], [1, [255, 246, 176]]]; t = Math.max(0, Math.min(1, t)); for (let i = 1; i < S.length; i++) if (t <= S[i][0]) { const k = (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0]); return S[i - 1][1].map((v, j) => Math.round(v + (S[i][1][j] - v) * k)); } return S[S.length - 1][1]; };
(() => {
  const box = document.querySelector('[data-thermo]'); if (!box) return;
  const cv = box.querySelector('.cm-cv'), pertesEl = box.querySelector('[data-pertes]'), txtEl = box.querySelector('[data-txt]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PART = { toit: 30, murs: 22, fen: 13, sol: 10 }, RESTE = { toit: 7, murs: 6, fen: 6, sol: 3 };
  const VAL = { toit: [1, .16], murs: [.68, .2], fen: [.95, .32], sol: [.55, .18] };
  const etat = { toit: false, murs: false, fen: false, sol: false };
  const bs = [...box.querySelectorAll('[data-p]')];
  const resume = () => {
    const p = 100 - Object.keys(etat).reduce((a, k) => a + (etat[k] ? PART[k] - RESTE[k] : 0), 0);
    const n = Object.values(etat).filter(Boolean).length;
    pertesEl.textContent = p + ' %';
    txtEl.textContent = n === 0 ? 'Le quart restant part par l’air renouvelé et les ponts thermiques.' : n === 4 ? 'Il reste surtout l’air renouvelé : une VMC bien réglée le maîtrise.' : 'Ordres de grandeur pour une maison des années 70.';
  };
  bs.forEach((b) => b.addEventListener('click', () => { const k = b.dataset.p; etat[k] = !etat[k]; b.setAttribute('aria-pressed', String(etat[k])); resume(); }));
  resume();
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setClearColor(0x07040f);
    const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 100);
    const mat = () => new T.MeshBasicMaterial({ color: 0x000000 });
    const els = { toit: [], murs: [], fen: [], sol: [], pont: [] };
    const add = (g, k, x, y, z, r = 0) => { const m = new T.Mesh(g, mat()); m.position.set(x, y, z); m.rotation.y = r; S.add(m); els[k].push(m); const e = new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: 0x07040f, transparent: true, opacity: .5 })); e.position.copy(m.position); e.rotation.copy(m.rotation); S.add(e); return m; };
    const sol = new T.Mesh(new T.CircleGeometry(14, 48), new T.MeshBasicMaterial({ color: 0x1a0b3d })); sol.rotation.x = -Math.PI / 2; S.add(sol);
    add(new T.BoxGeometry(8.4, .35, 6.4), 'sol', 0, .17, 0);
    add(new T.BoxGeometry(8, 2.6, .25), 'murs', 0, 1.65, 3.05); add(new T.BoxGeometry(8, 2.6, .25), 'murs', 0, 1.65, -3.05);
    add(new T.BoxGeometry(.25, 2.6, 6.1), 'murs', 3.95, 1.65, 0); add(new T.BoxGeometry(.25, 2.6, 6.1), 'murs', -3.95, 1.65, 0);
    const pg = new T.Shape(); pg.moveTo(-3.05, 0); pg.lineTo(3.05, 0); pg.lineTo(0, 2.1); pg.closePath();
    [-4, 3.95].forEach((x) => { const m = add(new T.ExtrudeGeometry(pg, { depth: .25, bevelEnabled: false }), 'murs', x, 2.95, 0, Math.PI / 2); m.position.x = x === -4 ? -4.08 : 3.83; });
    const pente = Math.atan(2.1 / 3.4), lg = 3.4 / Math.cos(pente);
    [-1, 1].forEach((sz) => { const m = add(new T.BoxGeometry(8.8, .18, lg + .3), 'toit', 0, 2.95 + 1.05, sz * 1.7); m.rotation.x = sz * pente; });
    [[-2.6, 1.6, 3.2], [0, 1.6, 3.2], [2.6, 1.6, 3.2], [-2, 1.6, -3.2], [2, 1.6, -3.2], [4.1, 1.6, -1.2], [-4.1, 1.6, 1.2]].forEach(([x, y, z]) => { const w = Math.abs(x) > 4 ? .06 : 1.1, d = Math.abs(x) > 4 ? 1.1 : .06; add(new T.BoxGeometry(w, 1.25, d), 'fen', x, y, z); });
    add(new T.BoxGeometry(.06, 1.9, .95), 'fen', 4.1, 1.3, 1.4);
    [[0, .4, 3.2, 8.2, .12, .1], [0, .4, -3.2, 8.2, .12, .1], [0, 2.95, 3.2, 8.2, .12, .1], [0, 2.95, -3.2, 8.2, .12, .1]].forEach(([x, y, z, w, h, d]) => add(new T.BoxGeometry(w, h, d), 'pont', x, y, z));
    const cur = { toit: 1, murs: .68, fen: .95, sol: .55, pont: .8 };
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let az = .7, drag = null, vu = false;
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = drag[1] - (e.clientX - drag[0]) * .008; });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = () => {
      requestAnimationFrame(frame); if (!vu) return;
      const k = reduce ? 1 : .06;
      Object.keys(VAL).forEach((n) => { cur[n] += ((etat[n] ? VAL[n][1] : VAL[n][0]) - cur[n]) * k; });
      cur.pont += ((etat.murs ? .45 : .8) - cur.pont) * k;
      Object.keys(els).forEach((n) => els[n].forEach((m, i) => { const v = cur[n] + (n === 'murs' ? (i % 2 ? -.04 : .04) : 0); m.material.color.setRGB(...thermique(v).map((c) => c / 255)).convertSRGBToLinear(); }));
      if (!drag && !reduce) az += .0016;
      cam.position.set(Math.sin(az) * 17, 7.5, Math.cos(az) * 17); cam.lookAt(0, 1.8, 0);
      R.render(S, cam);
    };
    frame();
  }).catch(() => box.classList.add('sans-3d'));
})();

// Le soufflage des combles au défilement : spots, piges, ouate, trappe, contrôle.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), epEl = sec.querySelector('[data-ep]'), hEl = sec.querySelector('[data-heure]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 100);
    const hemi = new T.HemisphereLight(0xfff6ea, 0x5a4a3a, 1.4); S.add(hemi);
    const lampe = new T.PointLight(0xffe2b0, 18, 14, 1.4); lampe.position.set(-2, 2.2, 1.5); lampe.castShadow = true; S.add(lampe);
    const M = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const L = 8, W = 6;
    // plafond vu du dessus, solives, chevrons du versant arrière, pignon
    add(new T.BoxGeometry(L + .4, .05, W + .4), M(0xe9e4da), 0, -.03, 0);
    for (let x = -L / 2 + .3; x <= L / 2; x += .6) add(new T.BoxGeometry(.07, .2, W), M(0xc99a62), x, .1, 0);
    const ang = Math.atan(2.1 / 3.2), lg = 3.2 / Math.cos(ang);
    for (let x = -L / 2 + .3; x <= L / 2; x += .6) { const c = add(new T.BoxGeometry(.07, .16, lg), M(0xb8874f), x, 1.05, -1.6); c.rotation.x = ang; }
    const sous = add(new T.BoxGeometry(L + .3, .03, lg), M(0x9b6a4a, { side: T.DoubleSide }), 0, 1.16, -1.66); sous.rotation.x = ang;
    const pg = new T.Shape(); pg.moveTo(-3.2, 0); pg.lineTo(3.2, 0); pg.lineTo(0, 2.1); pg.closePath();
    const pig = add(new T.ExtrudeGeometry(pg, { depth: .2, bevelEnabled: false }), M(0xd9cfbf), -L / 2 - .2, 0, 0); pig.rotation.y = Math.PI / 2;
    // ancien isolant tassé, nouvel isolant qui monte
    const vieux = add(new T.BoxGeometry(L, 1, W), M(0xb7ae96), 0, .04, 0); vieux.scale.y = .08;
    const ouate = add(new T.BoxGeometry(L, 1, W), M(0xd8d0bf), 0, 0, 0); ouate.visible = false;
    const grain = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 2400 }, (_, i) => (i % 3 === 1 ? 0 : (i % 3 === 0 ? (Math.random() - .5) * L : (Math.random() - .5) * W))), 3)), new T.PointsMaterial({ color: 0xbfb6a3, size: .05 })); S.add(grain); grain.visible = false;
    // spots, conduit, trappe, piges
    const spots = [[-2, 1], [1, 1.2], [1.5, -1.4], [-1.5, -1.2]].map(([x, z]) => { add(new T.CylinderGeometry(.09, .09, .03, 16), M(0xffffff, { emissive: 0xffe9b0, emissiveIntensity: .6 }), x, .02, z); const cap = add(new T.CylinderGeometry(.18, .22, .42, 16), M(0x6f7780), x, .21, z); cap.visible = false; return cap; });
    const conduit = add(new T.CylinderGeometry(.14, .14, 2.4, 16), M(0x8b8f93), 2.6, 1.2, -.6);
    const ecart = add(new T.CylinderGeometry(.32, .32, .45, 20, 1, true), M(0xcfd3d6, { side: T.DoubleSide }), 2.6, .22, -.6); ecart.visible = false;
    const trappe = add(new T.BoxGeometry(.7, .03, .7), M(0x3a2e24), -3, .02, 2.1);
    const rehausse = new T.Group(); rehausse.position.set(-3, 0, 2.1); S.add(rehausse); [[0, .4], [0, -.4], [.4, 0], [-.4, 0]].forEach(([x, z]) => add(new T.BoxGeometry(z ? .86 : .04, .42, z ? .04 : .86), M(0xc99a62), x, .21, z, rehausse)); rehausse.visible = false;
    const piges = [[-2.8, -1.8], [-.5, -2], [2, 1.9], [-1, .4], [1.2, -.2], [3, .6]].map(([x, z]) => { const g = new T.Group(); g.position.set(x, 0, z); S.add(g); add(new T.BoxGeometry(.05, .5, .08), M(0xffffff), 0, .25, 0, g); [.1, .2, .3].forEach((y) => add(new T.BoxGeometry(.06, .015, .09), M(0xd0342c), 0, y, 0, g)); add(new T.BoxGeometry(.07, .03, .1), M(0xd0342c), 0, .34, 0, g); g.scale.y = .001; g.visible = false; return g; });
    // tuyau de soufflage
    const buse = new T.Group(); S.add(buse); add(new T.CylinderGeometry(.07, .07, .5, 12), M(0x2f3a44), 0, 0, 0, buse).rotation.z = Math.PI / 2.6; buse.visible = false;
    const tuyauMat = M(0x2f3a44); let tuyau = null;
    const flocons = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(900), 3)), new T.PointsMaterial({ color: 0xe9e2d2, size: .06 })); S.add(flocons); flocons.visible = false;
    const fl = Array.from({ length: 300 }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: Math.random() }));
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const H = ['8 h 00', '8 h 20', '8 h 40', '9 h 00', '10 h 30', '11 h 00'];
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pS = ph(.1, .26), pP = ph(.3, .44), pO = ph(.5, .74), pT = ph(.76, .86), pC = ph(.9, 1);
      spots.forEach((c, i) => { const t = cl(pS * 4 - i); c.visible = t > 0; c.position.y = .21 + (1 - ease(t)) * .8; });
      ecart.visible = pS > .8;
      piges.forEach((g, i) => { const t = cl(pP * 6 - i); g.visible = t > 0; g.scale.y = Math.max(.001, ease(t)); });
      const h = .08 + .26 * ease(pO);
      ouate.visible = pO > 0; ouate.scale.y = Math.max(.001, h); ouate.position.y = h / 2; grain.visible = pO > 0; grain.position.y = h + .003; vieux.visible = pO < .15;
      const souffle = pO > 0 && pO < 1;
      buse.visible = flocons.visible = souffle;
      if (souffle) {
        const bx = Math.sin(now / 1800) * 3.2, bz = Math.sin(now / 900) * 1.8;
        buse.position.set(bx, h + .55, bz);
        { if (tuyau) { S.remove(tuyau); tuyau.geometry.dispose(); } const c = new T.CatmullRomCurve3([new T.Vector3(-3, -.4, 2.1), new T.Vector3(-3, .5, 2.1), new T.Vector3((bx - 3) / 2, h + .9, (bz + 2.1) / 2), new T.Vector3(bx, h + .58, bz)]); tuyau = new T.Mesh(new T.TubeGeometry(c, 24, .05, 8), tuyauMat); S.add(tuyau); }
        const pos = flocons.geometry.attributes.position;
        fl.forEach((f, i) => { f.t += dt * 1.6; if (f.t > 1 || f.y < h) { f.t = 0; f.x = bx + .25; f.y = h + .5; f.z = bz; f.vx = .6 + Math.random() * .8; f.vy = Math.random() * .4; f.vz = (Math.random() - .5) * .9; } f.vy -= 3.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; pos.setXYZ(i, f.x, f.y, f.z); });
        pos.needsUpdate = true;
      } else if (tuyau) { S.remove(tuyau); tuyau.geometry.dispose(); tuyau = null; }
      rehausse.visible = pT > 0; rehausse.scale.y = Math.max(.01, ease(pT));
      // contrôle : vue « caméra thermique » sur le versant et l'isolant
      const th = ease(pC); sous.material.color.setRGB(...thermique(.9 - .75 * th).map((c) => c / 255)).convertSRGBToLinear().lerp(new T.Color(0x9b6a4a), 1 - th);
      ouate.material.color.set(0xd8d0bf).lerp(new T.Color().setRGB(...thermique(.1).map((c) => c / 255)).convertSRGBToLinear(), th * .8);
      epEl.textContent = Math.round(h * 100) + ' cm'; hEl.textContent = H[Math.min(5, Math.floor(prog * 6 - .0001))] || H[0]; bar.style.width = Math.round(prog * 100) + '%';
      const a = .9 - prog * .7, rad = (12.5 - prog * 2) * k, y = (7.4 - prog * 1.4) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(0, .3, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
