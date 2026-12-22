// Pergolas Iribarne : pergola bioclimatique en 3D (heure, orientation des lames, pluie), puis la pose en deux jours au défilement.
const PERGO = (T, S, o = {}) => {
  const M = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: .5, ...x });
  const add = (g, m, x, y, z, p = S) => { const e = new T.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; p.add(e); return e; };
  const alu = M(0x3a4044, { metalness: .25, roughness: .5 });
  // terrasse en dalles, façade basque, table
  const dal = document.createElement('canvas'); dal.width = dal.height = 128; const g = dal.getContext('2d'); g.fillStyle = '#d8cfc0'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const l = 210 + Math.random() * 18; g.fillStyle = `rgb(${l},${l - 8},${l - 22})`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
  const tx = new T.CanvasTexture(dal); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(6, 5); tx.colorSpace = T.SRGBColorSpace;
  add(new T.BoxGeometry(8, .2, 7), M(0xffffff, { map: tx }), 0, -.1, .4);
  add(new T.BoxGeometry(8, 3.6, .3), M(0xf4f1ea), 0, 1.8, -3.2);
  [[-2.6, 1.4], [2.6, 1.4]].forEach(([x, y]) => { add(new T.BoxGeometry(1.1, 1.4, .05), M(0x2c3a46), x, y, -3.03); [-1, 1].forEach((s) => add(new T.BoxGeometry(.55, 1.45, .06), M(0xa3242c), x + s * .84, y, -3.02)); });
  add(new T.BoxGeometry(1, 2.1, .05), M(0xa3242c), 0, 1.05, -3.03);
  [[0, 3.05, 8, .16], [0, 3.56, 8, .1]].forEach(([x, y, w, h]) => add(new T.BoxGeometry(w, h, .06), M(0x8e1f26), x, y, -3.02)); [-3.2, -1.6, 0, 1.6, 3.2].forEach((x) => add(new T.BoxGeometry(.12, .38, .06), M(0x8e1f26), x, 3.31, -3.02));
  const table = new T.Group(); S.add(table); add(new T.CylinderGeometry(.55, .55, .04, 24), M(0xe9e4da), 0, .74, .2, table); add(new T.CylinderGeometry(.05, .05, .72, 10), M(0x2f3437), 0, .36, .2, table);
  const vert = M(0x5f7262);
  [[-.85, .2, Math.PI / 2], [.85, .2, -Math.PI / 2], [0, -.65, 0], [0, 1.05, Math.PI]].forEach(([x, z, r]) => { const ch = new T.Group(); ch.position.set(x, 0, z); ch.rotation.y = r; table.add(ch); add(new T.BoxGeometry(.42, .05, .42), vert, 0, .45, 0, ch); add(new T.BoxGeometry(.42, .42, .04), vert, 0, .68, -.2, ch); [[-.18, -.18], [.18, -.18], [-.18, .18], [.18, .18]].forEach(([a, b]) => add(new T.BoxGeometry(.03, .45, .03), M(0x2f3437), a, .22, b, ch)); });
  // pergola 4,5 × 3,5 m
  const W = 4.5, D = 3.5, H = 2.6;
  const poteaux = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]].map(([x, z]) => add(new T.BoxGeometry(.15, H, .15), alu, x, H / 2, z));
  const poutres = [add(new T.BoxGeometry(W + .15, .22, .15), alu, 0, H - .11, -D / 2), add(new T.BoxGeometry(W + .15, .22, .15), alu, 0, H - .11, D / 2), add(new T.BoxGeometry(.15, .22, D), alu, -W / 2, H - .11, 0), add(new T.BoxGeometry(.15, .22, D), alu, W / 2, H - .11, 0)];
  const lames = []; const n = 18;
  for (let i = 0; i < n; i++) { const piv = new T.Group(); piv.position.set(-W / 2 + .2 + i * (W - .4) / (n - 1), H - .12, 0); S.add(piv); const l = add(new T.BoxGeometry(.24, .03, D - .1), M(0xe8e6e1, { metalness: .2, roughness: .4 }), 0, 0, 0, piv); const led = add(new T.BoxGeometry(.03, .012, D - .2), new T.MeshBasicMaterial({ color: 0x3a3a3a }), 0, -.02, 0, piv); piv.userData.led = led; lames.push(piv); }
  const store = add(new T.BoxGeometry(.02, 1, D - .2), M(0xd8cdb8, { transparent: true, opacity: .82 }), -W / 2 - .02, H - .6, 0); store.visible = false;
  return { M, add, alu, W, D, H, poteaux, poutres, lames, table, store };
};
const SOLEIL = (T, h) => { const t = (h - 6.5) / 15, az = (t - .5) * Math.PI * 1.25, alt = Math.max(.04, Math.pow(Math.max(0, Math.sin(Math.PI * t)), 1.35)) * 66 * Math.PI / 180; return new T.Vector3(-Math.sin(az) * Math.cos(alt), Math.sin(alt), Math.cos(az) * Math.cos(alt) * .9 + .25).normalize(); };

(() => {
  const box = document.querySelector('[data-perg]'); if (!box) return;
  const cv = box.querySelector('.pe-cv'), ih = box.querySelector('[data-h]'), il = box.querySelector('[data-l]'), hv = box.querySelector('[data-hv]'), lv = box.querySelector('[data-lv]');
  const ombreEl = box.querySelector('[data-ombre]'), info = box.querySelector('[data-info]'), bp = box.querySelector('[data-pluie]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pluie = false;
  const texte = () => {
    const h = +ih.value, a = +il.value; hv.textContent = `${Math.floor(h)} h${h % 1 ? ' ' + String(Math.round(h % 1 * 60)).padStart(2, '0') : ''}`; lv.textContent = pluie ? 'fermées' : a + '°';
    info.textContent = pluie ? 'Pluie : les lames se ferment seules, l’eau file dans les gouttières puis dans les poteaux.' : a < 10 ? 'Lames fermées : un vrai toit, à l’abri du soleil et de la pluie.' : a < 70 ? 'Lames entrouvertes : l’air passe, la chaleur monte et s’échappe.' : a <= 100 ? 'Lames ouvertes : la lumière entre, l’ombre se fait en bandes.' : 'Lames inclinées vers l’ouest : elles coupent le soleil de fin d’après-midi. Quand il passe sous la poutre, c’est le store latéral qui prend le relais.';
  };
  bp.addEventListener('click', () => { pluie = !pluie; bp.setAttribute('aria-pressed', String(pluie)); bp.textContent = pluie ? 'Arrêter la pluie' : 'Faire pleuvoir'; box.classList.toggle('pleut', pluie); il.disabled = pluie; texte(); });
  [ih, il].forEach((i) => i.addEventListener('input', texte)); texte();
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .05, 80);
    const hemi = new T.HemisphereLight(0xeef5fb, 0x9a8f80, 1.1); S.add(hemi);
    const sun = new T.DirectionalLight(0xfff2dc, 3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 40 }); sun.shadow.bias = -.0005; S.add(sun); S.add(sun.target);
    const p = PERGO(T, S);
    const ray = new T.Raycaster(), PTS = [[0, 0], [.38, 0], [-.38, 0], [0, .38], [0, -.38]].map(([x, z]) => new T.Vector3(x, .78, .2 + z));
    const gouttes = new T.InstancedMesh(new T.BoxGeometry(.01, .2, .01), new T.MeshBasicMaterial({ color: 0xbfd6e6, transparent: true, opacity: .6 }), 400); S.add(gouttes);
    const G = Array.from({ length: 400 }, () => [(Math.random() - .5) * 7, Math.random() * 6, (Math.random() - .5) * 6 + .4]); const dm = new T.Object3D();
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let az = .55, drag = null, vu = false, ang = 45, t0 = performance.now();
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = Math.max(-.9, Math.min(1.3, drag[1] - (e.clientX - drag[0]) * .006)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = (now) => {
      requestAnimationFrame(frame); if (!vu) return;
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      const voulu = pluie ? 0 : +il.value; ang += (voulu - ang) * (reduce ? 1 : Math.min(1, dt * 4));
      p.lames.forEach((l) => (l.rotation.z = -ang * Math.PI / 180));
      const dir = SOLEIL(T, +ih.value); sun.position.copy(dir).multiplyScalar(18); sun.intensity = pluie ? .6 : 3 * Math.min(1, dir.y * 2.5);
      hemi.intensity = pluie ? .8 : 1.1;
      const obst = p.lames.map((l) => l.children[0]).concat(p.poutres); let lum = 0; PTS.forEach((q) => { ray.set(q, dir); if (!ray.intersectObjects(obst, false).length) lum++; });
      const etat = pluie ? 'Table à l’abri' : lum === 0 ? 'Table à l’ombre' : lum >= PTS.length - 1 ? 'Table au soleil' : 'Table à moitié au soleil'; if (ombreEl.textContent !== etat) ombreEl.textContent = etat; ombreEl.classList.toggle('soleil', !pluie && lum >= PTS.length - 1); ombreEl.classList.toggle('mi', !pluie && lum > 0 && lum < PTS.length - 1);
      gouttes.visible = pluie;
      if (pluie) { G.forEach((g, i) => { g[1] -= dt * 7; const sous = Math.abs(g[0]) < p.W / 2 && Math.abs(g[2]) < p.D / 2; if (g[1] < (sous ? p.H : 0)) { g[1] = 6; g[0] = (Math.random() - .5) * 7; } dm.position.set(g[0], g[1], g[2]); dm.updateMatrix(); gouttes.setMatrixAt(i, dm.matrix); }); gouttes.instanceMatrix.needsUpdate = true; }
      const a = drag || reduce ? az : az + Math.sin(now / 4000) * .08;
      cam.position.set(Math.sin(a) * 10.5, 5.2, Math.cos(a) * 10.5); cam.lookAt(0, 1.1, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// La pose au défilement : traçage, poteaux, poutres, lames, moteur, premier soir.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), jour = sec.querySelector('[data-jour]'), etape = sec.querySelector('[data-etape]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 80);
    const hemi = new T.HemisphereLight(0xeef5fb, 0x9a8f80, 1.3); S.add(hemi);
    const sun = new T.DirectionalLight(0xfff2dc, 2.6); sun.position.set(-6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); S.add(sun);
    const p = PERGO(T, S);
    const { add, M, W, D, H } = p;
    // traçage : cordeaux et croix au sol
    const trace = new T.Group(); S.add(trace); const rouge = new T.MeshBasicMaterial({ color: 0xd0342c });
    [[0, -D / 2, W, .015], [0, D / 2, W, .015]].forEach(([x, z, w, d]) => add(new T.BoxGeometry(w, .005, d), rouge, x, .005, z, trace));
    [[-W / 2, 0, .015, D], [W / 2, 0, .015, D]].forEach(([x, z, w, d]) => (add(new T.BoxGeometry(w, .005, d), rouge, x, .005, z, trace).userData.z = 1));
    const led = new T.PointLight(0xffc27a, 0, 9, 1.6); led.position.set(0, H - .35, 0); S.add(led);
    const platines = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2]].map(([x, z]) => add(new T.BoxGeometry(.3, .02, .3), M(0xc9ced2, { metalness: .8, roughness: .3 }), x, .01, z));
    const moteur = add(new T.BoxGeometry(.5, .14, .12), M(0x1e2225), -W / 2 + .6, H - .16, D / 2 - .1); const capteur = add(new T.BoxGeometry(.12, .08, .12), M(0xf2f2f2), W / 2 - .2, H + .06, -D / 2); moteur.visible = capteur.visible = false;
    [...p.poteaux, ...p.poutres].forEach((o) => { o.userData.y = o.position.y; o.visible = false; }); p.lames.forEach((l) => { l.userData.y = l.position.y; l.visible = false; });
    p.table.visible = false;
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); large = w > 900; if (large) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1, large = true; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const NOMS = ['Traçage', 'Poteaux', 'Poutres', 'Lames', 'Moteur, capteurs', 'Premier soir'];
    const nuit = new T.Color(0x1c2733), jourC = new T.Color(0xeef5fb);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pTr = ph(0, .1), pPo = ph(.08, .22), pPu = ph(.26, .42), pLa = ph(.46, .64), pMo = ph(.68, .82), pSo = ph(.86, 1);
      trace.visible = pPu < .9; trace.children.forEach((c, i) => { const t = Math.max(.01, ease(cl(pTr * 4 - i))); if (c.userData.z) c.scale.z = t; else c.scale.x = t; });
      platines.forEach((pl, i) => (pl.visible = pTr > .6 || pPo > 0));
      p.poteaux.forEach((o, i) => { const t = cl(pPo * 4 - i); o.visible = t > 0; o.position.y = o.userData.y + (1 - ease(t)) * 2.5; });
      p.poutres.forEach((o, i) => { const t = cl(pPu * 4 - i); o.visible = t > 0; o.position.y = o.userData.y + (1 - ease(t)) * 1.6; });
      p.lames.forEach((l, i) => { const t = cl(pLa * p.lames.length * .6 - i * .5); l.visible = t > 0; l.position.y = l.userData.y + (1 - ease(t)) * 1.2; l.rotation.z = -ease(cl(pMo * 1.6 - .3)) * .8; });
      moteur.visible = capteur.visible = pMo > 0; capteur.position.y = H + .06 + (1 - ease(pMo)) * .6;
      p.table.visible = pSo > 0;
      p.lames.forEach((l) => l.userData.led.material.color.setRGB(...(pSo > .3 ? [1, .86, .6] : [.23, .23, .23])));
      const hs = 2.2 * ease(cl((pSo - .35) * 2)); p.store.visible = hs > .02; p.store.scale.y = Math.max(.02, hs); p.store.position.y = H - .22 - hs / 2;
      led.intensity = 7 * ease(cl((pSo - .2) * 2.5));
      const soir = ease(cl((pSo - .1) * 1.4)); hemi.color.copy(jourC).lerp(nuit, soir * .6); hemi.intensity = 1.3 - soir * .65; sun.intensity = 2.6 * (1 - soir * .75); sun.color.setRGB(1, .95 - soir * .25, .86 - soir * .4);
      jour.textContent = prog < .5 ? 1 : 2; etape.textContent = NOMS[Math.min(5, Math.round(prog * 5))]; bar.style.width = Math.round(prog * 100) + '%';
      const a = .7 - prog * 1.15, rad = (15.8 - prog * 2.6) * k, y = (7.4 - prog * 3.3) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(large ? .5 : 0, 2.1 - prog * .5, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
