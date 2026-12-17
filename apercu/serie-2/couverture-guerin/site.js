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
