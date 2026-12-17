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
