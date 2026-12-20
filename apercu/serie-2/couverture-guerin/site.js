// Couverture Guérin : un pan de toiture se monte au défilement (Three.js) : chevrons, liteaux, ardoises rang par rang, faîtage.
(() => {
  const sec = document.querySelector('.toit3d'); if (!sec) return;
  const cv = sec.querySelector('.t3-cv'), nEl = sec.querySelector('[data-n]');
  const last = sec.querySelector('.t3-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 100);
    S.add(new T.HemisphereLight(0xdfe8f5, 0x3a3f48, 1.3));
    const sun = new T.DirectionalLight(0xfff2dc, 2.6); sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); S.add(sun);
    // le pan : repère local incliné de 45°, x le long de l'égout, y vers le faîtage
    const pan = new T.Group(); pan.rotation.x = -Math.PI / 4; S.add(pan);
    const W = 6, Hp = 4.2; // largeur et longueur du rampant (m)
    const bois = new T.MeshLambertMaterial({ color: 0xb8875a }), latte = new T.MeshLambertMaterial({ color: 0xd8b98a });
    const chev = [];
    for (let x = -W / 2; x <= W / 2 + .01; x += .5) { const m = new T.Mesh(new T.BoxGeometry(.08, Hp + .3, .1), bois); m.position.set(x, Hp / 2, -.08); m.castShadow = m.receiveShadow = true; m.userData.k = (x + W / 2) / W; pan.add(m); chev.push(m); }
    const lit = [], pureau = .11, nRangs = Math.floor((Hp - .1) / pureau);
    for (let r = 0; r < nRangs; r++) { const m = new T.Mesh(new T.BoxGeometry(W + .2, .04, .025), latte); m.position.set(0, .08 + r * pureau, 0); m.castShadow = true; m.userData.k = r / nRangs; pan.add(m); lit.push(m); }
    // ardoises : 32 × 22 cm, instanciées
    const aw = .22, al = .32, cols = Math.ceil(W / aw);
    const geo = new T.BoxGeometry(aw - .006, al, .007);
    const mat = new T.MeshLambertMaterial({ color: 0xffffff });
    const N = nRangs * (cols + 1);
    const inst = new T.InstancedMesh(geo, mat, N); inst.castShadow = inst.receiveShadow = true; pan.add(inst);
    const pos = [];
    for (let r = 0; r < nRangs; r++) for (let c = 0; c <= cols; c++) {
      const x = -W / 2 + c * aw + (r % 2 ? aw / 2 : 0) - aw / 2;
      if (x < -W / 2 - .05 || x > W / 2 + .05) continue;
      pos.push([x, .08 + r * pureau + al / 2 - pureau, .03 + r * .0015, r]);
    }
    inst.count = pos.length;
    const col = new T.Color();
    pos.forEach((p, i) => { col.setHSL(.61, .16, .25 + Math.random() * .08); inst.setColorAt(i, col); });
    const faitage = new T.Mesh(new T.BoxGeometry(W + .2, .08, .2), new T.MeshLambertMaterial({ color: 0x2d333b })); faitage.position.set(0, Hp + .05, .12); faitage.castShadow = true; pan.add(faitage);
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3();
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let t0 = performance.now();
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => Math.max(0, Math.min(1, (prog - a) / (b - a)));
      const p1 = ph(0, .18), p2 = ph(.15, .34), p3 = ph(.32, .9), p4 = ph(.9, 1);
      chev.forEach((m) => { const l = Math.max(0, Math.min(1, (p1 - m.userData.k * .6) / .4)); m.visible = l > 0; m.scale.y = Math.max(.001, ease(l)); m.position.y = (Hp / 2) * ease(l); });
      lit.forEach((m) => { const l = Math.max(0, Math.min(1, (p2 - m.userData.k * .7) / .3)); m.visible = l > 0; m.scale.x = Math.max(.001, ease(l)); });
      let n = 0;
      pos.forEach(([x, y, z, r], i) => {
        const k = (r + (x + W / 2) / W) / nRangs;
        const l = Math.max(0, Math.min(1, (p3 * 1.05 - k) / .04));
        if (l > .5) n++;
        V.set(x, y + (1 - ease(l)) * .25, z + (1 - ease(l)) * .4); SC.setScalar(l > 0 ? 1 : 0);
        M4.compose(V, Q, SC); inst.setMatrixAt(i, M4);
      });
      inst.instanceMatrix.needsUpdate = true;
      nEl.textContent = n.toLocaleString('fr-FR');
      faitage.visible = p4 > 0; faitage.scale.x = Math.max(.001, ease(p4));
      // caméra : de loin vers l'égout, puis remonte le long du pan
      const a = -.35 + prog * .5;
      cam.position.set(Math.sin(a) * 9 - 1, 3.2 + prog * 2.4, Math.cos(a) * 9 + 1);
      cam.lookAt(0, 1.2 + prog * 1.2, -1);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();

// Par où l'eau entre : une maison angevine sous la pluie, quatre points de fuite visités au défilement.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), fEl = sec.querySelector('[data-f]'), labEl = sec.querySelector('[data-lab]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 200);
    S.add(new T.HemisphereLight(0xdfe6f0, 0x5a5f55, 1.5));
    const sun = new T.DirectionalLight(0xe8eef8, 1.6); sun.position.set(-10, 14, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 }); S.add(sun);
    const M = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    // ardoise : rangs réguliers, quelques ardoises plus claires
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#4c5866'; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) for (let i = 0; i < 10; i++) { const l = 70 + Math.random() * 22; g.fillStyle = `rgb(${l},${l + 10},${l + 24})`; g.fillRect(r * 32 + 1, i * 25.6 + (r % 2) * 12.8 + 1, 30, 24); }
    const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(.5, .5); tex.colorSpace = T.SRGBColorSpace;
    const ardoise = new T.MeshLambertMaterial({ map: tex }), tuffeau = M(0xeae1ca), zinc = M(0xa7adb3);
    // diorama
    const rr = (x0, z0, x1, z1, r) => { const p = new T.Shape(); p.moveTo(x0 + r, z0); p.lineTo(x1 - r, z0); p.quadraticCurveTo(x1, z0, x1, z0 + r); p.lineTo(x1, z1 - r); p.quadraticCurveTo(x1, z1, x1 - r, z1); p.lineTo(x0 + r, z1); p.quadraticCurveTo(x0, z1, x0, z1 - r); p.lineTo(x0, z0 + r); p.quadraticCurveTo(x0, z0, x0 + r, z0); return p; };
    const sol = new T.Mesh(new T.ExtrudeGeometry(rr(-9, -12.5, 9.5, 7, 1.2), { depth: 1.2, bevelEnabled: false }), [M(0x8fa772), M(0xc9bc9c)]);
    sol.rotation.x = -Math.PI / 2; sol.position.y = -1.2; sol.receiveShadow = true; S.add(sol);
    add(new T.BoxGeometry(1.2, .02, 3.6), M(0xcbbf9f), -.2, .01, 5.4);
    [[-7, 5, .9], [-7.6, 2.6, .7], [7.6, 6.5, .8], [7.2, -1, 1], [-7.2, -5, .8]].forEach(([x, z, s]) => add(new T.IcosahedronGeometry(s, 0), M(0x5f7f4a, { flatShading: true }), x, s * .8, z));
    // corps principal (10 × 7 m) et aile en retour (4,5 × 5 m), murs de 3 m en tuffeau
    add(new T.BoxGeometry(10, 3, 7), tuffeau, 0, 1.5, 0); add(new T.BoxGeometry(4.5, 3, 5), tuffeau, 2.75, 1.5, 6);
    const prisme = (u, h, long) => { const s = new T.Shape(); s.moveTo(-u, 0); s.lineTo(u, 0); s.lineTo(0, h); s.closePath(); return new T.ExtrudeGeometry(s, { depth: long, bevelEnabled: false }); };
    const tan = 3.75 / 3.9;
    const toit = add(prisme(3.9, 3.75, 10.7), ardoise, -5.3, 2.85, 0); toit.rotation.y = Math.PI / 2;
    add(prisme(2.65, 2.65 * tan, 8.9), ardoise, 2.75, 2.85, 0);
    [-1, 1].forEach((sx) => { const p = add(prisme(3.5, 3.5 * tan, .2), tuffeau, sx > 0 ? 4.8 : -5, 2.85, 0); p.rotation.y = Math.PI / 2; });
    add(prisme(2.25, 2.25 * tan, .2), tuffeau, 2.75, 2.85, 8.3);
    // fenêtres et porte
    const vitre = M(0x3c4a58), cadre = M(0xf4f1ea);
    const fen = (x, y, z, rot, w = .9, h = 1.3) => { const f = new T.Group(); f.position.set(x, y, z); f.rotation.y = rot; S.add(f); add(new T.BoxGeometry(w + .12, h + .12, .04), cadre, 0, 0, 0, f); add(new T.BoxGeometry(w, h, .06), vitre, 0, 0, .01, f); };
    fen(-3.8, 1.5, 3.51, 0); fen(-1.8, 1.5, 3.51, 0); fen(-.6, 1.1, 3.51, 0, .95, 2.1); fen(2.75, 1.5, 8.51, 0); fen(.49, 1.5, 6, -Math.PI / 2); fen(-3.8, 1.5, -3.51, Math.PI); fen(-5.01, 1.5, 0, -Math.PI / 2);
    // souche de cheminée et solin
    add(new T.BoxGeometry(.75, 2.8, .6), tuffeau, -3.2, 5.9, 1); add(new T.BoxGeometry(.85, .12, .7), M(0x8d8f8c), -3.2, 7.3, 1);
    const solin = add(new T.BoxGeometry(.95, .06, .85), M(0x7d8389), -3.2, 2.85 + 3.75 * (1 - 1 / 3.9) + .02, 1.05); solin.rotation.x = Math.atan(tan);
    // fenêtre de toit
    const th = Math.atan(tan), velux = new T.Group(); velux.position.set(-1, 2.85 + 3.75 * (1 - 2.2 / 3.9), 2.2); velux.rotation.x = th; S.add(velux);
    add(new T.BoxGeometry(.9, .08, 1.1), M(0x6b7178), 0, .04, 0, velux); add(new T.BoxGeometry(.74, .1, .92), M(0x87a7c0), 0, .06, 0, velux);
    // noue en zinc entre le corps principal et l'aile
    { const a = new T.Vector3(.1, 2.9, 3.9), b = new T.Vector3(2.75, 5.45, 1.25), n = add(new T.BoxGeometry(.32, .03, a.distanceTo(b)), M(0x9aa1a8), 0, 0, 0); n.position.copy(a).add(b).multiplyScalar(.5); n.lookAt(b); }
    // gouttières et descentes
    const gout = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), m = add(new T.CylinderGeometry(.08, .08, l, 10), zinc, (x0 + x1) / 2, 2.8, (z0 + z1) / 2); m.rotation.z = Math.PI / 2; m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); };
    gout(-5.3, 3.97, .1, 3.97); gout(.07, 3.97, .07, 8.9); gout(5.43, 3.97, 5.43, 8.9); gout(-5.3, -3.97, 5.4, -3.97);
    [[-5.25, 3.97], [.07, 8.85], [5.43, 8.85], [5.35, -3.97]].forEach(([x, z]) => add(new T.CylinderGeometry(.05, .05, 2.8, 8), zinc, x, 1.4, z));
    const feuilles = new T.Group(); S.add(feuilles); for (let i = 0; i < 9; i++) add(new T.BoxGeometry(.12, .05, .1), M([0x9b6a2f, 0xb88a3a, 0x7d5a2a][i % 3]), -.15 + Math.random() * .3, 2.86, 3.85 + Math.random() * .25, feuilles);
    // les quatre points : cheminée, noue, fenêtre de toit, gouttière
    const PTS = [[-3.2, 5.75, 1.45], [1.4, 4.2, 2.65], [-1, 4.65, 2.55], [.07, 2.95, 4.1]];
    const rouge = 0xd8402a, vert = 0x3fae6a;
    const reperes = PTS.map(([x, y, z]) => { const r = new T.Group(); r.position.set(x, y, z); S.add(r); const pt = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ color: rouge })); const halo = new T.Mesh(new T.SphereGeometry(.13, 16, 12), new T.MeshBasicMaterial({ color: rouge, transparent: true, opacity: .35, depthWrite: false })); r.add(pt, halo); r.visible = false; return { r, pt, halo }; });
    // débordement de la gouttière : un filet de gouttes le long du mur
    const filet = new T.InstancedMesh(new T.SphereGeometry(.035, 6, 4), new T.MeshBasicMaterial({ color: 0x9fc3e0 }), 40); S.add(filet);
    const fl = Array.from({ length: 40 }, (_, i) => i / 40);
    // pluie
    const N = 700, pluie = new T.InstancedMesh(new T.BoxGeometry(.012, .4, .012), new T.MeshBasicMaterial({ color: 0xd4dde8, transparent: true, opacity: .55 }), N); S.add(pluie);
    const gouttes = Array.from({ length: N }, () => [-9 + Math.random() * 18.5, Math.random() * 14, -12 + Math.random() * 19, 8 + Math.random() * 3]);
    const dum = new T.Object3D(); dum.rotation.z = -.12;
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const cl = (x) => Math.max(0, Math.min(1, x)), lisse = (t) => t * t * (3 - 2 * t);
    // caméra : une vue par carte, on s'attarde sur chacune
    const K = [[0, [13, 9.5, 16.5], [.8, 3.2, 2.5]], [.2, [-7.5, 10, 9], [-3.2, 5.8, 1.2]], [.4, [-4, 9.5, 11.5], [1.4, 4.2, 2.6]], [.6, [-7, 9.5, 10.5], [-1, 4.6, 2.4]], [.8, [-5.5, 4.8, 12.5], [.1, 2.3, 4]], [1, [12.5, 9.5, 16], [.8, 3.2, 2.5]]];
    const pos = new T.Vector3(), vise = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3();
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      let i = 1; while (i < K.length - 1 && prog > K[i][0]) i++;
      const a = K[i - 1], b = K[i], t = lisse(cl(((prog - a[0]) / (b[0] - a[0])) * 1.3 - .15));
      vise.copy(A.fromArray(a[2])).lerp(B.fromArray(b[2]), t);
      pos.copy(A.fromArray(a[1])).lerp(B.fromArray(b[1]), t).sub(vise).multiplyScalar(k).add(vise);
      cam.position.copy(pos); cam.lookAt(vise);
      // points de fuite
      const fini = prog > .9, actif = Math.round(prog * 5);
      let vus = 0;
      reperes.forEach((r, j) => {
        const n = j + 1, montre = prog > n / 5 - .09; r.r.visible = montre; if (montre) vus++;
        const col = fini ? vert : rouge; r.pt.material.color.setHex(col); r.halo.material.color.setHex(col);
        const p = !fini && actif === n && !reduce ? (now / 900) % 1 : 0;
        r.halo.scale.setScalar(1 + p * 3.2); r.halo.material.opacity = fini ? .25 : .45 * (1 - p);
        r.r.scale.setScalar(actif === n || fini ? 1.25 : .85);
      });
      fEl.textContent = `${vus} / 4`; labEl.textContent = fini ? 'Points vérifiés' : 'Points à surveiller';
      bar.style.width = Math.round(prog * 100) + '%';
      // la gouttière bouchée déborde jusqu'à la révision
      feuilles.visible = !fini; const deb = prog > .7 && !fini;
      filet.visible = deb;
      if (deb) { fl.forEach((f, j) => { const u = reduce ? f : (f + now / 1400) % 1; dum.position.set(.07 + Math.sin(j) * .03, 2.85 - u * u * 2.85, 4.12 + u * .25); dum.updateMatrix(); filet.setMatrixAt(j, dum.matrix); }); filet.instanceMatrix.needsUpdate = true; }
      // la pluie, poussée par le vent d'ouest
      gouttes.forEach((d, j) => { if (!reduce) { d[1] -= d[3] * dt; d[0] += d[3] * .12 * dt; if (d[1] < 0) { d[1] += 14; d[0] = -9 + Math.random() * 18.5; } if (d[0] > 9.5) d[0] -= 18.5; } dum.position.set(d[0], d[1], d[2]); dum.updateMatrix(); pluie.setMatrixAt(j, dum.matrix); });
      pluie.instanceMatrix.needsUpdate = true;
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
