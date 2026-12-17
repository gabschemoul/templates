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
