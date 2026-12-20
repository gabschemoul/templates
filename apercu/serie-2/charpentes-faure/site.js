// Charpentes Faure : vue éclatée d'un assemblage tenon-mortaise chevillé (Three.js). Curseur d'assemblage, rotation au glisser, étiquettes.
(() => {
  const box = document.querySelector('[data-assemb]'); if (!box) return;
  const cv = box.querySelector('.as-cv'), range = box.querySelector('[data-a]'), cap = box.querySelector('[data-cap]');
  const labs = Object.fromEntries([...box.querySelectorAll('[data-lab]')].map((l) => [l.dataset.lab, l]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 100);
    S.add(new T.HemisphereLight(0xfff8ee, 0x7a5a3a, 1.4));
    const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); S.add(sun);
    // texture de fil du bois, dessinée dans un canvas
    const bois = (base, veine) => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 26; i++) { g.strokeStyle = veine; g.globalAlpha = .15 + Math.random() * .2; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * 64; g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y / 40 + i) * 4, y); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; };
    const mPot = new T.MeshLambertMaterial({ map: bois('#c99460', '#7a4f2a') });
    const mEnt = new T.MeshLambertMaterial({ map: bois('#d6a46e', '#8a5a30') });
    const mChe = new T.MeshLambertMaterial({ color: 0x9a6a3c });
    const mTrou = new T.MeshLambertMaterial({ color: 0x3a2412 });
    const ombre = (m) => { m.castShadow = m.receiveShadow = true; return m; };
    // poteau 20 × 20 cm, hauteur 2,4 m ; mortaise 6 × 14 cm traversante
    const pot = ombre(new T.Mesh(new T.BoxGeometry(.2, 2.4, .2), mPot)); pot.position.y = 1.2; S.add(pot);
    const mort = new T.Mesh(new T.BoxGeometry(.003, .14, .06), mTrou); mort.position.set(.1, 1.7, 0); S.add(mort);
    const trouChe = new T.Mesh(new T.CircleGeometry(.018, 16), mTrou); trouChe.position.set(0, 1.7, .101); S.add(trouChe);
    // entrait 16 × 22 cm, avec tenon 20 × 14 × 6 cm
    const ent = new T.Group(); S.add(ent);
    const corps = ombre(new T.Mesh(new T.BoxGeometry(1.8, .22, .16), mEnt)); corps.position.x = .9 + .2; ent.add(corps);
    const tenon = ombre(new T.Mesh(new T.BoxGeometry(.2, .14, .06), mEnt)); tenon.position.x = .1; ent.add(tenon);
    // cheville en chêne, diamètre 3,2 cm
    const che = ombre(new T.Mesh(new T.CylinderGeometry(.016, .018, .34, 16), mChe)); che.rotation.x = Math.PI / 2; S.add(che);
    // sol de l'atelier
    const sol = new T.Mesh(new T.CircleGeometry(4, 48), new T.MeshLambertMaterial({ color: 0xe9dfcd })); sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; S.add(sol);
    let a = 0, cible = 0, az = -.75, el = .32, drag = null;
    const T0 = ['Les trois pièces avant l’assemblage. Le tenon fait le tiers de l’épaisseur de l’entrait.', 'Le tenon entre dans la mortaise, au maillet. Il doit forcer un peu : le bois serré ne bouge plus.', 'La cheville traverse le poteau et le tenon. Le trou du tenon est décalé de 2 mm vers l’épaulement : en entrant, la cheville tire les pièces l’une contre l’autre.', 'Assemblé. Sans colle, sans métal : en cas de besoin, on chasse la cheville et on démonte.'];
    const place = () => {
      const e1 = Math.min(1, a / .55), e2 = Math.max(0, (a - .55) / .45);
      ent.position.set(-.1 + (1 - e1) * .9, 1.7, 0); // assemblé : le tenon est dans le poteau
      che.position.set(0, 1.7, (1 - e2) * .8); // assemblée : la cheville traverse le poteau et le tenon
      cap.textContent = T0[a < .05 ? 0 : a < .55 ? 1 : a < .98 ? 2 : 3];
    };
    range.addEventListener('input', () => { cible = range.value / 100; });
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, az, el]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!drag) return; az = drag[2] - (e.clientX - drag[0]) * .008; el = Math.max(.05, Math.min(1.1, drag[3] + (e.clientY - drag[1]) * .004)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    const v = new T.Vector3();
    const proj = (obj, dx, dy, dz, lab) => {
      obj.getWorldPosition(v); v.x += dx; v.y += dy; v.z += dz; v.project(cam);
      const l = labs[lab]; l.style.left = ((v.x + 1) / 2 * 100) + '%'; l.style.top = ((1 - v.y) / 2 * 100) + '%'; l.classList.toggle('on', v.z < 1 && !(a > .5 && (lab === 'mortaise' || lab === 'tenon')));
    };
    let vu = true; new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    // démonstration : l'assemblage se fait seul une fois, puis le curseur prend la main
    let demo = !reduce, t0 = performance.now();
    range.addEventListener('pointerdown', () => (demo = false)); range.addEventListener('keydown', () => (demo = false));
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!vu) return;
      if (demo) { const t = (now - t0) / 1000; cible = t < 1.2 ? 0 : Math.min(1, (t - 1.2) / 4); range.value = Math.round(cible * 100); if (t > 5.5) demo = false; }
      a += (cible - a) * (reduce ? 1 : .12); place();
      if (!drag && !reduce) az += .0015;
      cam.position.set(Math.sin(az) * 3.4 * Math.cos(el), 1.7 + Math.sin(el) * 3.4, Math.cos(az) * 3.4 * Math.cos(el)); cam.lookAt(.35, 1.6, 0);
      R.render(S, cam);
      proj(pot, 0, .9, 0, 'poteau'); proj(mort, .02, .12, 0, 'mortaise'); proj(tenon, 0, -.12, 0, 'tenon'); proj(che, 0, .05, .1, 'cheville'); proj(corps, .4, .12, 0, 'entrait');
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// Le levage en 3D au défilement : fermes à la grue, pannes, chevrons, écran et liteaux, bouquet.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), jour = sec.querySelector('[data-jour]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 200);
    S.add(new T.HemisphereLight(0xf4f8ff, 0x7a6448, 1.35));
    const sun = new T.DirectionalLight(0xfff2dc, 2.3); sun.position.set(-8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); S.add(sun);
    const L = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const V = (x, y, z) => new T.Vector3(x, y, z);
    // une pièce de bois entre deux points (l'axe z de la boîte suit la pièce)
    const piece = (a, b, w, h, m, p = S) => { const o = new T.Mesh(new T.BoxGeometry(w, h, a.distanceTo(b)), m); o.position.copy(a).add(b).multiplyScalar(.5); o.lookAt(b); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const bois = (base, veine) => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 22; i++) { g.strokeStyle = veine; g.globalAlpha = .12 + Math.random() * .18; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const x = Math.random() * 64; g.moveTo(x, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y / 40 + i) * 4, y); g.stroke(); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; return t; };
    const mB = new T.MeshLambertMaterial({ map: bois('#d8a86f', '#8a5a30') }), mB2 = new T.MeshLambertMaterial({ map: bois('#cf9c62', '#7d522c') });
    // diorama : bloc de prairie
    const rr = (x0, z0, x1, z1, r) => { const p = new T.Shape(); p.moveTo(x0 + r, z0); p.lineTo(x1 - r, z0); p.quadraticCurveTo(x1, z0, x1, z0 + r); p.lineTo(x1, z1 - r); p.quadraticCurveTo(x1, z1, x1 - r, z1); p.lineTo(x0 + r, z1); p.quadraticCurveTo(x0, z1, x0, z1 - r); p.lineTo(x0, z0 + r); p.quadraticCurveTo(x0, z0, x0 + r, z0); return p; };
    const sol = new T.Mesh(new T.ExtrudeGeometry(rr(-10.5, -10.5, 10.5, 7, 1.3), { depth: 1.6, bevelEnabled: false, curveSegments: 10 }), [L(0xa5b583), L(0x9b9286)]);
    sol.rotation.x = -Math.PI / 2; sol.position.y = -1.6; sol.receiveShadow = true; S.add(sol);
    const meleze = (x, z, s) => { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); add(new T.CylinderGeometry(.12, .16, 1, 6), L(0x6b4f36), 0, .5, 0, g); add(new T.ConeGeometry(1, 3.4, 7), L(0x4d6b3d, { flatShading: true }), 0, 2.4, 0, g); };
    meleze(-9.2, -5.4, 1.1); meleze(-7.4, -6.1, .8); meleze(8.8, -5.2, 1); meleze(9.3, -2.8, .75); meleze(8.9, 8.7, .85);
    // maison : murs et pignons en pierre enduite (10 × 7 m, murs de 2,6 m)
    const mur = L(0xe2d8c6), Lm = 10, Wm = 7, Hm = 2.6;
    add(new T.BoxGeometry(Lm, Hm, .3), mur, 0, Hm / 2, Wm / 2 - .15); add(new T.BoxGeometry(Lm, Hm, .3), mur, 0, Hm / 2, -Wm / 2 + .15);
    add(new T.BoxGeometry(.3, Hm, Wm - .6), mur, Lm / 2 - .15, Hm / 2, 0); add(new T.BoxGeometry(.3, Hm, Wm - .6), mur, -Lm / 2 + .15, Hm / 2, 0);
    const pg = new T.Shape(); pg.moveTo(-Wm / 2, 0); pg.lineTo(Wm / 2, 0); pg.lineTo(0, 2.35); pg.closePath();
    [-1, 1].forEach((sx) => { const m = new T.Mesh(new T.ExtrudeGeometry(pg, { depth: .3, bevelEnabled: false }), mur); m.rotation.y = Math.PI / 2; m.position.set(sx * (Lm / 2) - .15 + (sx < 0 ? 0 : 0), Hm, 0); m.position.x = sx > 0 ? Lm / 2 - .3 : -Lm / 2; m.castShadow = m.receiveShadow = true; S.add(m); });
    const sombre = L(0x5b4a3c);
    add(new T.BoxGeometry(1, 2.1, .05), sombre, -1.6, 1.05, Wm / 2 + .01); [[1.4, 1.5], [3.6, 1.5], [-3.8, 1.5]].forEach(([x, y]) => add(new T.BoxGeometry(1.1, 1.2, .05), L(0x46586a), x, y, Wm / 2 + .01));
    // ferme : entrait, arbalétriers, poinçon, contrefiches (repère local, entrait à y = 0)
    const ferme = () => {
      const g = new T.Group(), e = 3.8, h = 2.55;
      piece(V(0, 0, -e), V(0, 0, e), .14, .22, mB, g);
      piece(V(0, .12, -e + .05), V(0, h, 0), .14, .2, mB, g); piece(V(0, .12, e - .05), V(0, h, 0), .14, .2, mB, g);
      piece(V(0, 0, 0), V(0, h + .1, 0), .16, .16, mB2, g);
      const yA = .12 + (h - .12) * (1 - 1.9 / e);
      piece(V(0, .45, -.05), V(0, yA, -1.9), .1, .12, mB2, g); piece(V(0, .45, .05), V(0, yA, 1.9), .1, .12, mB2, g);
      return g;
    };
    const fx = [-4.5, -1.5, 1.5, 4.5], fermes = fx.map(() => { const f = ferme(); S.add(f); return f; });
    const qUp = new T.Quaternion(), qFlat = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, Math.PI / 2, 0));
    const pile = (i) => V(0, .16 + (3 - i) * .2, 4.2);
    const debut = fermes.map((f, i) => pile(i)), finF = fx.map((x) => V(x, Hm + .11, 0));
    // pannes : faîtière et deux par versant
    const pente = 2.55 / 3.8, yP = (z) => Hm + .11 + .12 + .1 + 2.43 * (1 - Math.abs(z) / 3.8);
    const pannes = [0, -1.25, 1.25, -2.6, 2.6].map((z) => { const p = add(new T.BoxGeometry(11, .2, .15), mB, 0, yP(z) + (z === 0 ? .08 : 0), z); p.rotation.x = z === 0 ? 0 : -Math.sign(z) * Math.atan(pente); return p; });
    // chevrons tous les 60 cm, sur les deux versants, avec débord
    const chev = [], gCh = new T.BoxGeometry(.06, .08, 1);
    const yTop = yP(0) + .2;
    for (let x = -5.4; x <= 5.41; x += .6) for (const sz of [-1, 1]) { const a = V(x, yTop, 0), b = V(x, yTop - pente * 4.5, sz * 4.5); const c = new T.Mesh(gCh, mB2); c.position.copy(a).add(b).multiplyScalar(.5); c.lookAt(b); c.scale.z = a.distanceTo(b); c.castShadow = c.receiveShadow = true; c.userData.k = (x + 5.4) / 10.8; S.add(c); chev.push(c); }
    // écran sous toiture (se déroule de bas en haut) et liteaux
    const ang = Math.atan(pente), lg = 4.5 / Math.cos(ang), ecrans = [], lit = [];
    for (const sz of [-1, 1]) {
      const piv = new T.Group(); piv.position.set(0, yTop - pente * 4.5 + .06, sz * 4.5); piv.rotation.x = sz * ang; S.add(piv);
      const e = add(new T.BoxGeometry(11, .012, lg), new T.MeshLambertMaterial({ color: 0x33414e }), 0, 0, -sz * lg / 2, piv); e.userData.sz = sz; ecrans.push(e);
      for (let d = .2; d < lg; d += .36) { const l = add(new T.BoxGeometry(11, .03, .04), mB2, 0, .03, -sz * d, piv); l.userData.k = d / lg; lit.push(l); }
    }
    // bouquet du charpentier
    const bouquet = new T.Group(); bouquet.position.set(-4.6, yTop + .05, 0); S.add(bouquet);
    add(new T.ConeGeometry(.32, 1.1, 7), L(0x6aa04a, { flatShading: true }), 0, .65, 0, bouquet);
    [[0xd8402a, .16], [0x2770b0, -.18], [0xffffff, .02], [0xf0c419, -.06]].forEach(([c, dx], i) => { const r = add(new T.BoxGeometry(.05, .8, .015), L(c), dx, .5, .22 + i * .02, bouquet); r.rotation.z = dx * 2.2; });
    // camion-grue
    const grue = new T.Group(); grue.position.set(-7.6, 0, 1); S.add(grue);
    const rouge = L(0xd9541e);
    add(new T.BoxGeometry(2.1, .7, 5.2), L(0x2d2d2d), 0, .55, 0, grue); add(new T.BoxGeometry(2.1, 1.1, 3.4), rouge, 0, 1.4, -.6, grue); add(new T.BoxGeometry(2.1, 1.3, 1.4), L(0x34495a), 0, 1.5, 1.9, grue);
    const piv = V(-7.6, 2.3, -.8); const fleche = add(new T.BoxGeometry(.38, .38, 1), rouge, 0, 0, 0); const cable = add(new T.CylinderGeometry(.015, .015, 1, 5), L(0x222222), 0, 0, 0); const crochet = add(new T.BoxGeometry(.18, .22, .18), L(0x222222), 0, 0, 0);
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const tip = V(-3, 7, 2), crochetP = V(), apex = V(0, 2.65, 0), tmp = V();
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pF = ph(.04, .34), pP = ph(.34, .48), pC = ph(.5, .68), pE = ph(.7, .8), pL = ph(.8, .88), pB = ph(.9, 1), pG = ph(.48, .56);
      // fermes : chacune monte, pivote et se pose ; la grue suit celle qui est en l'air
      let enAir = -1;
      fermes.forEach((f, i) => {
        const t = cl(pF * 4 - i), e = ease(t);
        f.position.lerpVectors(debut[i], finF[i], e); f.position.y += Math.sin(Math.PI * t) * 4.2;
        f.quaternion.slerpQuaternions(qFlat, qUp, ease(cl(t * 1.6)));
        if (t > 0 && t < 1) enAir = i;
      });
      const cibleF = enAir >= 0 ? fermes[enAir] : pP > 0 && pP < 1 ? null : fermes[Math.min(3, Math.floor(pF * 4))];
      if (cibleF) { cibleF.updateMatrixWorld(); crochetP.copy(apex).applyMatrix4(cibleF.matrixWorld).add(V(0, .15, 0)); }
      else { crochetP.set(-5.4 + 10.8 * pP, yTop + .9, 0); }
      tip.lerp(tmp.copy(crochetP).add(V(0, 2.4, 0)), cibleF && enAir >= 0 ? 1 : .2);
      // pannes posées l'une après l'autre (la faîtière d'abord), la grue retirée ensuite
      pannes.forEach((p, i) => { const t = cl(pP * 5 - i); p.visible = t > 0; p.scale.x = Math.max(.01, ease(t)); p.position.x = -5.5 * (1 - ease(t)); });
      const parti = ease(pG); grue.position.z = 1 + parti * 7; grue.visible = pG < 1;
      const pv = tmp.copy(piv); pv.z += parti * 7;
      const tp = tip.clone(); tp.z += parti * 7;
      [fleche, cable, crochet].forEach((o) => (o.visible = grue.visible));
      fleche.position.copy(pv).add(tp).multiplyScalar(.5); fleche.lookAt(tp); fleche.scale.z = pv.distanceTo(tp);
      const cb = tp.clone(); const hk = crochetP.clone(); hk.z += parti * 7; if (pG > 0) hk.y = tp.y - 1.5;
      cable.position.copy(cb).add(hk).multiplyScalar(.5); cable.scale.y = Math.max(.01, cb.distanceTo(hk)); crochet.position.copy(hk);
      // chevrons d'un pignon à l'autre, écran de bas en haut, liteaux
      chev.forEach((c) => { const t = cl((pC - c.userData.k * .85) / .15); c.visible = t > 0; c.position.y += 0; c.userData.o = c.userData.o ?? c.position.y; c.position.y = c.userData.o + (1 - ease(t)) * 1.2; });
      ecrans.forEach((e) => { const t = ease(pE); e.visible = t > 0; e.scale.z = Math.max(.01, t); e.position.z = -e.userData.sz * lg * t / 2; });
      lit.forEach((l) => { const t = cl((pL - l.userData.k * .8) / .2); l.visible = t > 0; l.scale.x = Math.max(.01, ease(t)); });
      bouquet.visible = pB > 0; bouquet.scale.setScalar(Math.max(.01, 1.5 * ease(cl(pB * 2)))); bouquet.rotation.y = reduce ? 0 : Math.sin(now / 700) * .08;
      jour.textContent = prog < .34 ? 1 : prog < .5 ? 2 : prog < .7 ? 3 : 4; bar.style.width = Math.round(prog * 100) + '%';
      const a = 1.05 - prog * 1.5, rad = (25 - prog * 3) * k, y = (13 - prog * 2) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(0, 2.4 + prog * .8, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
