// Piscines Arnaud : un bassin en 3D (Three.js depuis jsDelivr). Forme et liner au choix, eau animée, rotation au glisser.
(() => {
  const box = document.querySelector('[data-bassin]'); if (!box) return;
  const cv = box.querySelector('.ba-cv');
  const F = {
    rect: { w: 8, l: 4, d: 1.5, prix: '32 000 €', vol: 48 },
    couloir: { w: 12, l: 2.5, d: 1.4, prix: '41 000 €', vol: 42 },
    plage: { w: 7, l: 3.5, d: 1.5, plage: 1.6, prix: '35 900 €', vol: 30 },
  };
  const LINER = { blanc: [0xeef3f2, 0x5fd2dc], sable: [0xe3d2ad, 0x63c9b4], gris: [0x4c5359, 0x1f6f86], bleu: [0x4b8fc6, 0x2a8fd0] };
  let forme = 'rect', liner = 'blanc';
  const vEl = box.querySelector('[data-v]'), pEl = box.querySelector('[data-p]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const radios = (sel, set) => { const bs = [...box.querySelectorAll(sel)]; bs.forEach((b) => b.addEventListener('click', () => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); set(b); })); };
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene();
    const cam = new T.PerspectiveCamera(38, 1, .1, 200);
    S.add(new T.HemisphereLight(0xeaf6ff, 0xc9b28a, 1.5));
    const sun = new T.DirectionalLight(0xfff3dc, 2.4); sun.position.set(10, 16, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); S.add(sun);
    const groupe = new T.Group(); S.add(groupe);
    // pelouse et terrasse
    const herbeMat = new T.MeshLambertMaterial({ color: 0x9ab77a });
    const pierre = new T.MeshLambertMaterial({ color: 0xe8dcc7 });
    const palmier = () => { const g = new T.Group(); const tronc = new T.Mesh(new T.CylinderGeometry(.12, .18, 4, 8), new T.MeshLambertMaterial({ color: 0x8a6a48 })); tronc.position.y = 2; tronc.castShadow = true; g.add(tronc); for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.ConeGeometry(.25, 2.2, 4), new T.MeshLambertMaterial({ color: 0x4f7f3a })); f.position.set(Math.cos(i) * .7, 4, Math.sin(i) * .7); f.rotation.set(Math.sin(i) * 1.2, 0, Math.PI / 2.4 * (i % 2 ? 1 : -1)); f.castShadow = true; g.add(f); } return g; };
    const p1 = palmier(); p1.position.set(-8, 0, -4.5); S.add(p1);
    const p2 = palmier(); p2.position.set(9, 0, -4); p2.scale.setScalar(.8); S.add(p2);
    let eau = null, eauGeo = null;
    const build = () => {
      while (groupe.children.length) { const c = groupe.children.pop(); c.geometry && c.geometry.dispose(); }
      const f = F[forme], [cl, ce] = LINER[liner];
      const W = f.w, L = f.l, D = f.d, m = 1.2; // margelles et plage de 1,2 m
      // terrasse avec trou
      const sh = new T.Shape(); sh.moveTo(-W / 2 - m, -L / 2 - m); sh.lineTo(W / 2 + m, -L / 2 - m); sh.lineTo(W / 2 + m, L / 2 + m); sh.lineTo(-W / 2 - m, L / 2 + m); sh.closePath();
      const h = new T.Path(); h.moveTo(-W / 2, -L / 2); h.lineTo(-W / 2, L / 2); h.lineTo(W / 2, L / 2); h.lineTo(W / 2, -L / 2); h.closePath(); sh.holes.push(h);
      // pelouse percée à la taille de la terrasse
      const gz = new T.Shape(); gz.absarc(0, 0, 30, 0, Math.PI * 2, false);
      const gt = new T.Path(); gt.moveTo(-W / 2 - m, -L / 2 - m); gt.lineTo(-W / 2 - m, L / 2 + m); gt.lineTo(W / 2 + m, L / 2 + m); gt.lineTo(W / 2 + m, -L / 2 - m); gt.closePath(); gz.holes.push(gt);
      const herbe = new T.Mesh(new T.ShapeGeometry(gz, 48), herbeMat); herbe.rotation.x = -Math.PI / 2; herbe.receiveShadow = true; groupe.add(herbe);
      const fond = new T.Mesh(new T.PlaneGeometry(W + 2 * m, L + 2 * m), pierre); fond.rotation.x = -Math.PI / 2; fond.position.y = -D - .2; groupe.add(fond);
      const terr = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .12, bevelEnabled: false }), pierre); terr.rotation.x = -Math.PI / 2; terr.receiveShadow = true; terr.castShadow = true; groupe.add(terr);
      const lm = new T.MeshLambertMaterial({ color: cl, side: T.BackSide });
      const cuve = new T.Mesh(new T.BoxGeometry(W, D, L), lm); cuve.position.y = -D / 2 + .1; cuve.receiveShadow = true; groupe.add(cuve);
      if (f.plage) { const pl = new T.Mesh(new T.BoxGeometry(f.plage, D - .25, L), new T.MeshLambertMaterial({ color: cl })); pl.position.set(-W / 2 + f.plage / 2, -.25 - (D - .25) / 2, 0); groupe.add(pl); }
      eauGeo = new T.PlaneGeometry(W - .02, L - .02, Math.round(W * 6), Math.round(L * 6));
      eau = new T.Mesh(eauGeo, new T.MeshPhongMaterial({ color: ce, transparent: true, opacity: .72, shininess: 120, specular: 0xffffff }));
      eau.rotation.x = -Math.PI / 2; eau.position.y = -.08; groupe.add(eau);
      eauGeo.userData.base = Float32Array.from(eauGeo.attributes.position.array);
      // transats
      for (const s of [-1, 1]) { const t = new T.Mesh(new T.BoxGeometry(.7, .25, 1.9), new T.MeshLambertMaterial({ color: 0xffffff })); t.position.set(s * 1.4, .25, L / 2 + m + 1.6); t.rotation.x = -.15; t.castShadow = true; groupe.add(t); }
      vEl.textContent = `${f.vol} m³`; pEl.textContent = f.prix;
    };
    build();
    radios('[data-f]', (b) => { forme = b.dataset.f; build(); });
    radios('[data-l]', (b) => { liner = b.dataset.l; build(); });
    // rotation au glisser
    let az = .6, el = .7, drag = null;
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, az, el]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; az = drag[2] - (e.clientX - drag[0]) * .008; el = Math.max(.25, Math.min(1.2, drag[3] + (e.clientY - drag[1]) * .004)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    cv.tabIndex = 0;
    cv.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') az -= .15; if (e.key === 'ArrowRight') az += .15; });
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let vu = true; new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const t0 = performance.now();
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!vu) return;
      const t = (now - t0) / 1000;
      if (!drag && !reduce) az += .0012;
      const rad = forme === 'couloir' ? 14 : 11;
      cam.position.set(Math.sin(az) * rad * Math.cos(el), Math.sin(el) * rad, Math.cos(az) * rad * Math.cos(el)); cam.lookAt(0, -.7, 0);
      if (eauGeo && !reduce) {
        const p = eauGeo.attributes.position, b = eauGeo.userData.base;
        for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; p.array[i * 3 + 2] = Math.sin(x * 1.6 + t * 1.8) * .025 + Math.cos(y * 2.1 + t * 1.3) * .02; }
        p.needsUpdate = true; eauGeo.computeVertexNormals();
      }
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// Le chantier en 3D au défilement : terrassement, radier, murs, réseaux, margelles, liner et mise en eau.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), sem = sec.querySelector('[data-sem]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 200);
    S.add(new T.HemisphereLight(0xeaf6ff, 0x8a6a48, 1.4));
    const sun = new T.DirectionalLight(0xfff1d6, 2.4); sun.position.set(9, 14, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); S.add(sun);
    const L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const W = 8, Lg = 4, D = 1.5, fx = W + .6, fz = Lg + .6, fd = 1.8;
    // terrain en diorama : un bloc de terre percé, posé sur la couleur de la bande
    const rr = (x0, z0, x1, z1, r) => { const p = new T.Shape(); p.moveTo(x0 + r, z0); p.lineTo(x1 - r, z0); p.quadraticCurveTo(x1, z0, x1, z0 + r); p.lineTo(x1, z1 - r); p.quadraticCurveTo(x1, z1, x1 - r, z1); p.lineTo(x0 + r, z1); p.quadraticCurveTo(x0, z1, x0, z1 - r); p.lineTo(x0, z0 + r); p.quadraticCurveTo(x0, z0, x0 + r, z0); return p; };
    const trou = () => { const h = new T.Path(); h.moveTo(-fx / 2, -fz / 2); h.lineTo(-fx / 2, fz / 2); h.lineTo(fx / 2, fz / 2); h.lineTo(fx / 2, -fz / 2); h.closePath(); return h; };
    const sh = rr(-8, -5.6, 10, 5.6, 1.2); sh.holes.push(trou());
    const sol = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false, curveSegments: 10 }), [L(0x9ab77a), L(0x8d6a45)]);
    sol.rotation.x = -Math.PI / 2; sol.position.y = -2.4; sol.receiveShadow = true; S.add(sol);
    add(new T.BoxGeometry(fx, fd, fz), L(0x9b7a52, { side: T.BackSide }), 0, -fd / 2, 0);
    // décor : haie au fond, deux oliviers
    const haie = add(new T.BoxGeometry(14, .9, .7), L(0x5d8a44), 1, .45, -4.7);
    const olivier = (x, z, s) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); add(new T.CylinderGeometry(.1, .16, 1.4, 7), L(0x7a5f45), 0, .7, 0, g); [[0, 1.75, 0, .75], [.45, 1.55, .2, .5], [-.4, 1.6, -.15, .55]].forEach(([a, b, c, r]) => add(new T.IcosahedronGeometry(r, 0), L(0x8fa86a, { flatShading: true }), a, b, c, g)); };
    olivier(-6.4, 3.6, 1); olivier(8.4, 3.9, .85);
    // terre à creuser
    const terre = add(new T.BoxGeometry(fx - .02, 1, fz - .02), L(0x8a6a44), 0, 0, 0);
    // pelle mécanique
    const pelle = new T.Group(); pelle.position.set(fx / 2 + 2.2, 0, 1); S.add(pelle);
    const jaune = L(0xf2b632);
    add(new T.BoxGeometry(2.2, .5, 1.6), L(0x333333), 0, .25, 0, pelle);
    add(new T.BoxGeometry(1.8, .9, 1.5), jaune, 0, .95, 0, pelle);
    add(new T.BoxGeometry(.8, .8, .9), L(0x2a3a44), .3, 1.75, .25, pelle);
    const bras = new T.Group(); bras.position.set(-.8, 1.3, 0); pelle.add(bras);
    const b1 = add(new T.BoxGeometry(2.4, .25, .25), jaune, -1.2, 0, 0, bras);
    const av = new T.Group(); av.position.set(-2.4, 0, 0); bras.add(av);
    add(new T.BoxGeometry(.25, 1.8, .22), jaune, 0, -.9, 0, av);
    add(new T.BoxGeometry(.5, .4, .5), L(0x444444), 0, -1.9, 0, av);
    // radier
    const radier = add(new T.BoxGeometry(W + .4, .2, Lg + .4), L(0xbdbab0), 0, -fd + .1, 0);
    // murs en blocs (6 rangs de 25 cm), instanciés
    const blocs = []; const bm = L(0xcfcbc0), bg = new T.BoxGeometry(.49, .24, .2);
    for (let r = 0; r < 6; r++) {
      const y = -fd + .2 + .125 + r * .25, rang = [];
      for (let x = -W / 2 + .25; x < W / 2; x += .5) { rang.push(add(bg, bm, x, y, -Lg / 2 - .1)); rang.push(add(bg, bm, x, y, Lg / 2 + .1)); }
      for (let z = -Lg / 2 + .25; z < Lg / 2; z += .5) { const a = add(bg, bm, -W / 2 - .1, y, z); a.rotation.y = Math.PI / 2; rang.push(a); const b2 = add(bg, bm, W / 2 + .1, y, z); b2.rotation.y = Math.PI / 2; rang.push(b2); }
      rang.forEach((b, i) => { b.userData.r = r; b.userData.k = Math.floor(i / 2) / (rang.length / 2); blocs.push(b); });
    }
    // réseaux et local technique
    const tuyaux = []; const tm = L(0xe9e9e9);
    const tube = (x1, z1, x2, z2, y) => { const l = Math.hypot(x2 - x1, z2 - z1); const t = add(new T.CylinderGeometry(.05, .05, l, 10), tm, (x1 + x2) / 2, y, (z1 + z2) / 2); t.rotation.z = Math.PI / 2; t.rotation.y = -Math.atan2(z2 - z1, x2 - x1); tuyaux.push(t); return t; };
    tube(-W / 2 + .5, -Lg / 2 - .7, W / 2 + 2.2, -Lg / 2 - .7, .06); tube(-W / 2 + .5, Lg / 2 + .7, W / 2 + 2.2, Lg / 2 + .7, .06); tube(W / 2 + 2.2, -Lg / 2 - .7, W / 2 + 2.2, Lg / 2 + .7, .06);
    const tranchee = new T.Group(); S.add(tranchee); const tr = L(0x7d6040);
    [[1.35, -Lg / 2 - .7, W + 1.7, .45], [1.35, Lg / 2 + .7, W + 1.7, .45], [W / 2 + 2.2, 0, .45, Lg + 1.85]].forEach(([x, z, w, l]) => { const m = new T.Mesh(new T.PlaneGeometry(w, l), tr); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, z); m.receiveShadow = true; tranchee.add(m); });
    const local = add(new T.BoxGeometry(1.6, 1.2, 1.4), L(0xe8dcc7), W / 2 + 2.8, .6, -.5);
    // margelles et plage
    const marg = []; const mm = L(0xeee5d4);
    const nL = Math.round((W + .7) / .5), wL = (W + .7) / nL, gL = new T.BoxGeometry(wL - .015, .05, .35);
    const nC = Math.round(Lg / .5), wC = Lg / nC, gC = new T.BoxGeometry(.35, .05, wC - .015);
    for (let i = 0; i < nL; i++) { const x = -(W + .7) / 2 + wL * (i + .5); marg.push(add(gL, mm, x, .025, -Lg / 2 - .175)); marg.push(add(gL, mm, x, .025, Lg / 2 + .175)); }
    for (let i = 0; i < nC; i++) { const z = -Lg / 2 + wC * (i + .5); marg.push(add(gC, mm, -W / 2 - .175, .025, z)); marg.push(add(gC, mm, W / 2 + .175, .025, z)); }
    marg.forEach((m, i) => (m.userData.k = i / marg.length));
    const ps = new T.Shape(); ps.moveTo(-W / 2 - 1.5, -Lg / 2 - 1.5); ps.lineTo(W / 2 + 3.6, -Lg / 2 - 1.5); ps.lineTo(W / 2 + 3.6, Lg / 2 + 1.5); ps.lineTo(-W / 2 - 1.5, Lg / 2 + 1.5); ps.closePath();
    const ph2 = new T.Path(); ph2.moveTo(-fx / 2, -fz / 2); ph2.lineTo(-fx / 2, fz / 2); ph2.lineTo(fx / 2, fz / 2); ph2.lineTo(fx / 2, -fz / 2); ph2.closePath(); ps.holes.push(ph2);
    const plage = new T.Mesh(new T.ShapeGeometry(ps), L(0xe2d6bf)); plage.rotation.x = -Math.PI / 2; plage.position.y = .012; plage.receiveShadow = true; S.add(plage);
    // liner et eau
    const liner = add(new T.BoxGeometry(W - .02, 1.6, Lg - .02), L(0x5fb8d0, { side: T.BackSide, transparent: true, opacity: 0 }), 0, -.79, 0);
    const eau = add(new T.BoxGeometry(W - .06, 1, Lg - .06), new T.MeshPhongMaterial({ color: 0x47b9d6, transparent: true, opacity: .62, shininess: 120 }), 0, 0, 0);
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1;
    size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const p1 = ph(0, .16), p2 = ph(.1, .24), p3 = ph(.26, .44), p4 = ph(.46, .62), p5 = ph(.64, .82), p6 = ph(.84, .9), p7 = ph(.9, 1);
      // terrassement : la terre descend, la pelle travaille puis repart
      const ht = Math.max(.001, fd * (1 - p1)); terre.scale.y = ht; terre.position.y = -fd + ht / 2; terre.visible = p1 < 1;
      const dep = ease(p2); pelle.visible = p5 < .25; pelle.position.set(fx / 2 + 2.2 + dep * 2.3, 0, 1 - dep * 4); pelle.rotation.y = dep * .5;
      const cycle = reduce ? 0 : Math.sin(now / 420);
      bras.rotation.z = -.35 + (p1 < 1 ? cycle * .25 : .3); av.rotation.z = .5 + (p1 < 1 ? cycle * .35 : 0);
      radier.visible = p2 > 0; radier.scale.set(1, Math.max(.01, ease(p2)), 1);
      blocs.forEach((b) => { const l = cl((p3 * 6 - b.userData.r) * 1.6 - b.userData.k * .55); b.visible = l > 0; b.position.y = -fd + .325 + b.userData.r * .25 + (1 - ease(l)) * .6; });
      tuyaux.forEach((t, i) => { const l = cl(p4 * 3 - i); t.visible = l > 0; t.scale.y = Math.max(.01, l); });
      local.visible = p4 > .2; local.scale.setScalar(.3 + .7 * ease(cl((p4 - .2) / .3)));
      marg.forEach((m) => { const l = cl((p5 - m.userData.k * .8) / .2); m.visible = l > 0; m.position.y = .025 + (1 - ease(l)) * .5; });
      plage.visible = p5 > .85; tranchee.visible = p4 > 0 && !plage.visible; if (plage.visible) tuyaux.forEach((t) => (t.visible = false));
      liner.material.opacity = ease(p6); liner.visible = p6 > 0;
      const he = Math.max(.001, 1.45 * ease(p7)); eau.visible = p7 > 0; eau.scale.y = he; eau.position.y = -1.58 + he / 2;
      const semaine = prog < .14 ? 1 : prog < .45 ? 2 : prog < .63 ? 3 : prog < .83 ? 4 : prog < .92 ? 5 : 6;
      sem.textContent = semaine; bar.style.width = Math.round(prog * 100) + '%';
      const a = .75 - prog * 1.2, rad = (22 - prog * 4.5) * k, y = (12.5 - prog * 4) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(1 + prog * .3, -.8 + prog * .5, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
