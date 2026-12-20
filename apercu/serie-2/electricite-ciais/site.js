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

// Une journée dans l'appartement, au défilement : l'heure avance, le soleil tourne, lumières, volets, chauffage et alarme suivent.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), hEl = sec.querySelector('[data-heure]'), bar = sec.querySelector('[data-bar]'), etEl = sec.querySelector('[data-etat]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lin = (a, b, t) => a + (b - a) * t;
  // l'heure en fonction de l'avancement (une carte = un moment de la journée)
  const ANC = [[0, 7], [.2, 8.5], [.4, 12.5], [.6, 18], [.8, 21.5], [1, 23.5]];
  const heure = (p) => { for (let i = 1; i < ANC.length; i++) if (p <= ANC[i][0]) return lin(ANC[i - 1][1], ANC[i][1], (p - ANC[i - 1][0]) / (ANC[i][0] - ANC[i - 1][0])); return 23.5; };
  // une valeur qui vaut 1 entre a et b, avec des fondus de d heures
  const on = (h, a, b, d = .12) => cl(Math.min((h - a) / d + 1, (b - h) / d + 1));
  const CIEL = [[6, [233, 168, 92]], [8, [216, 158, 44]], [18.5, [216, 158, 44]], [20.6, [214, 120, 52]], [21.4, [92, 78, 108]], [22.2, [31, 34, 54]], [24, [31, 34, 54]]];
  const ciel = (h) => { for (let i = 1; i < CIEL.length; i++) if (h <= CIEL[i][0]) { const t = (h - CIEL[i - 1][0]) / (CIEL[i][0] - CIEL[i - 1][0]); return CIEL[i - 1][1].map((v, j) => Math.round(lin(v, CIEL[i][1][j], t))); } return CIEL[CIEL.length - 1][1]; };
  // trajet de l'habitant : [heure, x, z]
  const PAS = [[7, 2.9, 3.4], [7.15, .7, 2.7], [7.25, .7, 1.4], [7.3, 1.9, .3], [7.65, 1.9, .3], [7.72, .7, 1.4], [7.78, .7, 2.7], [7.84, .5, 4.2], [7.9, -.6, 4.2], [7.95, -2.15, 3], [8, -2.15, 1.2], [8.05, -.6, -2.4], [8.1, 1.6, -2.5], [8.35, 1.6, -2.5], [8.4, -1.2, -1], [8.45, -2.15, 1.2], [8.48, -2.15, 3], [8.52, -4.4, 3.6], [8.56, -5.9, 3.6],
    [17.95, -5.9, 3.6], [18, -4.2, 3.6], [18.05, -2.15, 3], [18.1, -2.15, 1.2], [18.15, -.6, -2.4], [18.2, 1.6, -2.5], [20.8, 1.6, -2.5], [20.9, -1, -1], [21, -3.1, -.6], [22.9, -3.1, -.6], [22.95, -2.15, 1.2], [23, -2.15, 3], [23.05, -.6, 4.2], [23.1, .5, 4.2], [23.2, 2.9, 3.4], [24, 2.9, 3.4]];
  const ou = (h) => { for (let i = 1; i < PAS.length; i++) if (h <= PAS[i][0]) { const a = PAS[i - 1], b = PAS[i], t = (h - a[0]) / (b[0] - a[0]); return [lin(a[1], b[1], t), lin(a[2], b[2], t), a[1] !== b[1] || a[2] !== b[2]]; } return [2.9, 3.4, false]; };
  const fmt = (h) => { const m = Math.floor(h * 60 / 5) * 5; return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 200);
    const hemi = new T.HemisphereLight(0xfff8ee, 0x8a7a66, 1.4); S.add(hemi);
    const sun = new T.DirectionalLight(0xfff1d6, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 60 }); S.add(sun); S.add(sun.target);
    const M = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    // dalle de l'étage et balcon au sud
    add(new T.BoxGeometry(10.3, .5, 9.8), M(0xd8d2c6), -.25, -.31, .5);
    add(new T.BoxGeometry(5.4, .2, 1.6), M(0xd8d2c6), -2.5, -.16, -4.85);
    const rambarde = M(0x2f3a3d); add(new T.BoxGeometry(5.4, .06, .06), rambarde, -2.5, .9, -5.62); for (let x = -5.1; x <= .1; x += .4) add(new T.BoxGeometry(.03, .9, .03), rambarde, x, .45, -5.62);
    // sols par pièce : séjour, cuisine, bain, chambre, couloir
    [[-2.5, -1, 5, 6, 0xd4b48a], [2.25, -2.5, 4.5, 3, 0xece6da], [2.25, .5, 4.5, 3, 0xcfe1e4], [2.25, 3.5, 4.5, 3, 0xd4b48a], [-2.5, 3.5, 5, 3, 0xece6da]].forEach(([x, z, w, d, c]) => add(new T.BoxGeometry(w, .1, d), M(c), x, -.05, z));
    // murs coupés à 1,2 m, avec portes
    const mur = M(0xf5efe4), H = 1.2;
    const W = (x0, z0, x1, z1) => { const w = Math.abs(x1 - x0) || .12, d = Math.abs(z1 - z0) || .12; add(new T.BoxGeometry(w, H, d), mur, (x0 + x1) / 2, H / 2, (z0 + z1) / 2); };
    // façade sud avec trois baies (séjour ×2, cuisine), le reste plein
    W(-5.06, -4.06, -4.2, -4.06); W(-2.7, -4.06, -2.1, -4.06); W(-.6, -4.06, 1.4, -4.06); W(3.1, -4.06, 4.56, -4.06);
    W(-5.06, 5.06, 4.56, 5.06); W(-5.06, -4.06, -5.06, 3.1); W(-5.06, 4.1, -5.06, 5.06); W(4.56, -4.06, 4.56, 2.9); W(4.56, 4.3, 4.56, 5.06);
    W(0, -4, 0, -3.5); W(0, -1.4, 0, 2); W(0, 2, 0, 3.75); W(0, 4.65, 0, 5); W(0, -1, 4.5, -1);
    W(-5, 2, -2.6, 2); W(-1.7, 2, .3, 2); W(1.1, 2, 4.5, 2);
    // baies et volets roulants : [x, z, largeur, orientation]
    const baies = [[-3.45, -4.06, 1.5, 'z'], [-1.35, -4.06, 1.5, 'z'], [2.25, -4.06, 1.7, 'z'], [4.56, 3.6, 1.4, 'x']];
    const volets = baies.map(([x, z, l, o]) => {
      const [sx, sz] = o === 'z' ? [l, .06] : [.06, l];
      add(new T.BoxGeometry(sx, H - .1, sz), M(0xbfe0ee, { transparent: true, opacity: .55 }), x, H / 2 + .05, z);
      add(new T.BoxGeometry(sx + .1, .14, sz + .14), M(0x8b8f8c), x, H + .02, z);
      return add(new T.BoxGeometry(sx + .02, 1, sz + .08), M(0x9ea3a0), x, H, z);
    });
    // mobilier
    add(new T.BoxGeometry(.95, .42, 2.5), M(0x4f7c86), -4.1, .21, -.6); add(new T.BoxGeometry(.25, .75, 2.5), M(0x4f7c86), -4.5, .38, -.6);
    add(new T.BoxGeometry(.8, .35, 1.2), M(0x9a7a56), -2.9, .18, -.6);
    const tvM = M(0x111111, { emissive: 0x6fb6ff, emissiveIntensity: 0 }); add(new T.BoxGeometry(.08, .6, 1.4), tvM, -.25, .75, -.6); add(new T.BoxGeometry(.4, .45, 1.8), M(0xe9e2d4), -.3, .22, -.6);
    add(new T.BoxGeometry(1.4, .74, .9), M(0x9a7a56), -2.6, .37, -3); 
    add(new T.BoxGeometry(4.4, .9, .6), M(0xffffff), 2.25, .45, -3.65); add(new T.BoxGeometry(1.8, .9, .9), M(0x17707c), 2, .45, -2.1);
    add(new T.BoxGeometry(.8, .55, 1.8), M(0xffffff), 3.95, .28, .4); add(new T.BoxGeometry(.6, .8, .45), M(0xffffff), 1.1, .4, -.7);
    add(new T.BoxGeometry(1.9, .45, 2.1), M(0xe8d6c2), 3.3, .23, 3.6); add(new T.BoxGeometry(1.9, .6, .15), M(0x9a7a56), 3.3, .5, 4.6);
    add(new T.BoxGeometry(1.2, .8, .4), M(0x9a7a56), -4.4, .4, 4.75);
    [[-4.7, -3.6], [-.4, -4.9], [-4.6, 2.4]].forEach(([x, z]) => { add(new T.CylinderGeometry(.18, .14, .35, 8), M(0xb4643c), x, .18, z); add(new T.IcosahedronGeometry(.35, 0), M(0x5f8f4a, { flatShading: true }), x, .6, z); });
    // radiateurs (rougissent quand le chauffage tourne) et clavier d'alarme
    const rads = [[-2.8, -3.93, 'z'], [2.25, 1.88, 'z'], [3.4, 4.93, 'z']].map(([x, z]) => add(new T.BoxGeometry(.9, .45, .08), M(0xffffff, { emissive: 0xff5a2a, emissiveIntensity: 0 }), x, .3, z));
    const alarme = add(new T.BoxGeometry(.06, .2, .16), M(0x333333, { emissive: 0xff2a2a, emissiveIntensity: 0 }), -4.98, .95, 2.6);
    // suspensions : séjour ×2, cuisine, bain, chambre, couloir
    const LP = [[-3.4, -1.6], [-1.6, -.2], [2.2, -2.5], [2.6, .5], [2.2, 3.5], [-2.6, 3.5]];
    const lum = LP.map(([x, z], i) => { const b = add(new T.SphereGeometry(.14, 16, 12), M(0xfff1c8, { emissive: 0xffc46b, emissiveIntensity: 0 }), x, 1.75, z); const pl = new T.PointLight(i === 5 ? 0xffb35c : 0xffd08a, 0, 6.5, 1.5); pl.position.set(x, 1.45, z); S.add(pl); return { b, pl }; });
    // l'habitant
    const perso = new T.Group(); S.add(perso);
    add(new T.CapsuleGeometry(.17, .55, 4, 10), M(0x17707c), 0, .45, 0, perso); add(new T.SphereGeometry(.15, 14, 10), M(0xe4b48c), 0, .98, 0, perso);
    // soleil et lune qui tournent autour de l'étage
    const astre = new T.Mesh(new T.SphereGeometry(.7, 24, 16), new T.MeshBasicMaterial({ color: 0xffe9b0 })); S.add(astre);
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    let t0 = performance.now(), vu = false, dernier = '';
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const h = heure(prog);
      // ciel : la bande prend la couleur de l'heure, l'encre suit
      const c = ciel(h), lin2 = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, Lc = .2126 * lin2(c[0]) + .7152 * lin2(c[1]) + .0722 * lin2(c[2]), clair = (1.05 / (Lc + .05)) > ((Lc + .05) / .05);
      const cle = `${c}`; if (cle !== dernier) { dernier = cle; sec.style.setProperty('--ciel', `rgb(${c})`); sec.style.setProperty('--ciel-ink', clair ? '#fff' : '#000'); sec.style.setProperty('--ciel-muted', clair ? '#fff' : '#000'); }
      // soleil de 6 h à 21 h, de l'est vers l'ouest par le sud ; lune ensuite
      const ts = (h - 6) / 15, haut = Math.sin(Math.PI * cl(ts)), jour = ts > 0 && ts < 1;
      const az = Math.PI * cl(ts);
      if (jour) { sun.position.set(Math.cos(az) * 14, 2 + haut * 12, -6 - Math.sin(az) * 8); sun.intensity = 2.6 * Math.pow(haut, .6); sun.color.setRGB(1, .78 + .2 * haut, .6 + .35 * haut); }
      else { const tn = cl((h - 21) / 3); sun.position.set(-Math.cos(Math.PI * tn) * 14, 6 + Math.sin(Math.PI * tn) * 6, -8); sun.intensity = .35; sun.color.setRGB(.6, .7, 1); }
      astre.position.copy(sun.position).multiplyScalar(1.15); astre.material.color.set(jour ? 0xffe2a0 : 0xe8eefc); astre.scale.setScalar(jour ? 1 : .6);
      const nuit = cl((h - 20.6) / 1.2);
      hemi.intensity = lin(1.45, .22, nuit) * (h < 7.3 ? .75 + (h - 7) : 1); hemi.color.setRGB(lin(1, .55, nuit), lin(.97, .6, nuit), lin(.93, .9, nuit));
      // lumières : [séjour, séjour, cuisine, bain, chambre, couloir]
      const L = [Math.max(on(h, 18.8, 23.1) * (h > 21.4 ? .5 : .85)), on(h, 18.8, 23.1) * (h > 21.4 ? .35 : .8), Math.max(on(h, 7.3, 8.4) * .6, on(h, 18.1, 21.2) * .9), on(h, 7.05, 7.75), Math.max(on(h, 6.9, 7.25) * .5, on(h, 23.1, 23.4) * .6), Math.max(on(h, 8.3, 8.55, .05), on(h, 17.9, 18.2, .05), on(h, 22.9, 23.15, .05), h > 23.2 ? .3 : 0)];
      lum.forEach(({ b, pl }, i) => { b.material.emissiveIntensity = L[i] * 2.2; pl.intensity = L[i] * 10; });
      tvM.emissiveIntensity = on(h, 21.1, 23) * (.9 + Math.sin(now / 170) * .15);
      // volets : séjour à moitié de 12 h à 16 h, tout fermé le soir ; chambre fermée la nuit, à moitié au réveil
      const vSej = Math.max(on(h, 12.2, 16, .25) * .5, cl((h - 21.1) / .3)), vCh = Math.max(1 - cl((h - 7) / .2) * .5 - cl((h - 8.45) / .2) * .5, cl((h - 21.1) / .3));
      [vSej, vSej, cl((h - 21.1) / .3), vCh].forEach((v, i) => { const o = volets[i]; o.scale.y = Math.max(.04, v * (H - .1)); o.position.y = H - o.scale.y / 2; });
      // chauffage et alarme
      const temp = h < 8.5 ? 20 : h < 16.8 ? 16 : h < 23 ? 20 : 17, chauffe = h > 16.8 && h < 18.2 ? 1 : h < 8 ? .6 : 0;
      rads.forEach((r) => (r.material.emissiveIntensity = chauffe * .5));
      const arme = h > 8.55 && h < 17.98;
      alarme.material.emissiveIntensity = arme ? (Math.sin(now / 300) > 0 ? 1.6 : .2) : 0;
      // l'habitant
      const [px, pz, marche] = ou(h); perso.visible = !(h > 8.55 && h < 17.97);
      const couche = h < 7.03 || h > 23.25;
      perso.position.set(couche ? 3.3 : px, couche ? .58 : (marche && !reduce ? Math.abs(Math.sin(now / 120)) * .05 : 0), couche ? 3.75 : pz);
      perso.rotation.set(0, 0, couche ? Math.PI / 2 : 0);
      // affichage
      hEl.textContent = fmt(h); bar.style.width = Math.round(prog * 100) + '%';
      const txt = `Chauffage ${temp} °C · alarme ${arme ? 'armée' : 'désarmée'}`; if (etEl.textContent !== txt) etEl.textContent = txt;
      const a = .55 + prog * .9, rad = (19 - prog * 2) * k, y = (13.5 - prog * 1.5) * k;
      cam.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad); cam.lookAt(-.3, 0, .6);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
