// Électricité Ciais : appartement isométrique en 3D (Three.js) dont lumières, volets et chauffage suivent le scénario choisi.
(() => {
  const box = document.querySelector('[data-appart]'); if (!box) return;
  const cv = box.querySelector('.ap-cv'), vue = box.querySelector('.ap-vue');
  const E = Object.fromEntries([...box.querySelectorAll('[data-e]')].map((d) => [d.dataset.e, d]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // pièces : [nom, x, z, largeur, profondeur]
  const P = [['sejour', -2.5, -1, 5, 6], ['cuisine', 2.25, -2.5, 4.5, 3], ['bain', 2.25, .5, 4.5, 3], ['chambre', 2.25, 3.5, 4.5, 3], ['couloir', -2.5, 3.5, 5, 3]];
  // 6 lampes : séjour ×2, cuisine, bain, chambre, couloir (veilleuse)
  const LAMPES = [['sejour', -3.6, -2.4], ['sejour', -1.4, .8], ['cuisine', 2.25, -2.5], ['bain', 2.25, .5], ['chambre', 2.25, 3.5], ['couloir', -2.5, 3.5]];
  const SC = {
    jour: { sky: '#dfeef2', amb: 1.5, sun: 2.4, l: [0, 0, 0, 0, 0, 0], v: 0, c: 19, a: false, tv: 0 },
    reveil: { sky: '#f3d6b8', amb: .8, sun: .9, l: [0, 0, .5, 1, .35, 0], v: .5, c: 20, a: false, tv: 0 },
    absent: { sky: '#dfeef2', amb: 1.2, sun: 1.8, l: [0, 0, 0, 0, 0, 0], v: 1, c: 16, a: true, tv: 0 },
    soiree: { sky: '#3b3f5c', amb: .35, sun: 0, l: [.8, .9, .7, 0, 0, 0], v: 1, c: 20, a: false, tv: 1 },
    nuit: { sky: '#1d2133', amb: .18, sun: 0, l: [0, 0, 0, 0, 0, .25], v: 1, c: 17, a: false, tv: 0 },
  };
  let cible = SC.jour;
  const etat = (k) => {
    const s = SC[k], n = s.l.filter((x) => x > 0).length;
    E.l.textContent = `${n} / 6${n && s.l[5] && n === 1 ? ' (veilleuse)' : ''}`;
    E.v.textContent = s.v === 0 ? 'ouverts' : s.v < 1 ? 'à moitié' : 'fermés';
    E.c.textContent = `${s.c} °C`; E.a.textContent = s.a ? 'armée' : 'non';
    vue.style.setProperty('--sky', s.sky);
  };
  const btns = [...box.querySelectorAll('[data-s]')];
  const pick = (b) => { btns.forEach((x) => x.setAttribute('aria-checked', String(x === b))); cible = SC[b.dataset.s]; etat(b.dataset.s); };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length]; n.focus(); pick(n); e.preventDefault(); });
  });
  etat('jour');
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100);
    const amb = new T.HemisphereLight(0xfff8ee, 0x8a7a66, 1.5); S.add(amb);
    const sun = new T.DirectionalLight(0xfff1d6, 2.4); sun.position.set(-6, 10, -4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); S.add(sun);
    const M = (c) => new T.MeshLambertMaterial({ color: c });
    const add = (g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; S.add(o); return o; };
    // sols par pièce
    const SOLS = { sejour: 0xd9b98f, cuisine: 0xe8e2d6, bain: 0xcfe3e6, chambre: 0xd9b98f, couloir: 0xe8e2d6 };
    P.forEach(([n, x, z, w, d]) => add(new T.BoxGeometry(w, .12, d), M(SOLS[n]), x, -.06, z));
    // murs (coupés à 1,1 m pour voir dedans)
    const mur = M(0xf3ede2), H = 1.1;
    const W = (x, z, w, d) => add(new T.BoxGeometry(w, H, d), mur, x, H / 2, z);
    W(-.25, -4.05, 9.7, .12); W(-.25, 5.05, 9.7, .12); W(-5.05, .5, .12, 9.2); W(4.55, .5, .12, 9.2);
    W(0, -1, .12, 6); W(2.25, -1, 4.5, .12); W(-.25, 2, 9.6, .12); W(0, 3.5, .12, 3);
    // fenêtres avec volets roulants : deux au séjour (mur ouest), une à la chambre (mur nord)
    const volets = [];
    for (const [x, z, rot] of [[-5.05, -2.6, 0], [-5.05, .4, 0], [2.25, 5.05, 1]]) {
      const [sx, sz] = rot ? [1.3, .14] : [.14, 1.3];
      add(new T.BoxGeometry(sx, .7, sz), M(0xbfe0ee), x, .65, z);
      const v = add(new T.BoxGeometry(sx + .04, .72, sz + .04), M(0x8b8f8c), x + (rot ? 0 : -.05), .65, z + (rot ? .05 : 0)); volets.push(v);
    }
    // mobilier
    add(new T.BoxGeometry(.9, .45, 2.4), M(0x5e7f8a), -3.7, .23, -.8);          // canapé
    add(new T.BoxGeometry(.8, .4, 1.2), M(0x9a7a56), -2.5, .2, -.8);            // table basse
    const tv = add(new T.BoxGeometry(.08, .55, 1.3), M(0x111111), -.15, .6, -.8); // télévision
    const tvMat = tv.material; tvMat.emissive = new T.Color(0x6fb6ff); tvMat.emissiveIntensity = 0;
    add(new T.BoxGeometry(3.6, .9, .6), M(0xffffff), 2.25, .45, -3.65);         // plan de cuisine
    add(new T.BoxGeometry(1.6, .8, .9), M(0x9a7a56), 2.25, .4, -2.1);           // îlot
    add(new T.BoxGeometry(.8, .55, 1.7), M(0xffffff), 3.7, .28, .5);            // baignoire
    add(new T.BoxGeometry(1.8, .55, 2.1), M(0xe8d6c2), 2.6, .28, 3.7);          // lit
    add(new T.BoxGeometry(1.2, .8, .4), M(0x9a7a56), -4.3, .4, 4.7);            // meuble d'entrée
    // lampes : ampoule + lumière ponctuelle
    const lum = LAMPES.map(([, x, z], i) => {
      const b = add(new T.SphereGeometry(.12, 16, 12), new T.MeshLambertMaterial({ color: 0xfff1c8, emissive: 0xffc46b, emissiveIntensity: 0 }), x, 1.5, z);
      const pl = new T.PointLight(i === 5 ? 0xffb35c : 0xffd08a, 0, 6, 1.6); pl.position.set(x, 1.3, z); S.add(pl);
      return { b, pl };
    });
    const radiateur = add(new T.BoxGeometry(.9, .45, .08), new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0xff5a2a, emissiveIntensity: 0 }), -2.6, .3, -3.95);
    const alarme = add(new T.BoxGeometry(.18, .18, .06), new T.MeshLambertMaterial({ color: 0x333333, emissive: 0xff2a2a, emissiveIntensity: 0 }), -4.9, .9, 3.6);
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight, r = w / h, z = 5.6; cam.left = -z * r; cam.right = z * r; cam.top = z; cam.bottom = -z; cam.updateProjectionMatrix(); R.setSize(w, h, false); };
    size(); addEventListener('resize', size);
    let az = .78, drag = null;
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = drag[1] - (e.clientX - drag[0]) * .006; });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    let cur = { amb: 1.5, sun: 2.4, l: [0, 0, 0, 0, 0, 0], v: 0, c: 19, tv: 0, a: 0 };
    const lerp = (a, b, k) => a + (b - a) * k;
    let vu = true; new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = (now) => {
      requestAnimationFrame(frame);
      if (!vu) return;
      const k = reduce ? 1 : .06;
      cur.amb = lerp(cur.amb, cible.amb, k); cur.sun = lerp(cur.sun, cible.sun, k); cur.v = lerp(cur.v, cible.v, k); cur.c = lerp(cur.c, cible.c, k); cur.tv = lerp(cur.tv, cible.tv, k); cur.a = lerp(cur.a, cible.a ? 1 : 0, k);
      cur.l = cur.l.map((x, i) => lerp(x, cible.l[i], k));
      amb.intensity = cur.amb; sun.intensity = cur.sun;
      lum.forEach(({ b, pl }, i) => { b.material.emissiveIntensity = cur.l[i] * 2.2; pl.intensity = cur.l[i] * 9; });
      volets.forEach((v) => { v.scale.y = Math.max(.02, cur.v); v.position.y = 1.0 - .35 * cur.v; });
      tvMat.emissiveIntensity = cur.tv * (0.9 + Math.sin(now / 180) * .15);
      radiateur.material.emissiveIntensity = Math.max(0, (cur.c - 16) / 4) * .35;
      alarme.material.emissiveIntensity = cur.a * (Math.sin(now / 300) > 0 ? 1.5 : .2);
      if (!drag && !reduce) az += .0008;
      cam.position.set(Math.sin(az) * 14, 11, Math.cos(az) * 14); cam.lookAt(-.25, 0, .5);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();
