// Accueil 3D : une maison en ossature bois se monte au défilement (Three.js chargé depuis jsDelivr).
// Six étapes : dalle, murs (montants), contreventement (OSB), charpente, bardage, couverture.
(() => {
  const scene0 = document.querySelector('.scene'); if (!scene0) return;
  const cv = scene0.querySelector('.sc-canvas'), hudE = scene0.querySelector('[data-etape]'), hudN = scene0.querySelector('[data-nom]'), bar = scene0.querySelector('[data-bar]');
  const NOMS = ['La dalle', 'Les murs', 'Le contreventement', 'La charpente', 'Le bardage', 'Hors d’eau'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene();
    const cam = new T.PerspectiveCamera(36, 1, .1, 200);
    S.add(new T.HemisphereLight(0xf8fbe4, 0x3c4f1f, 1.6));
    const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(12, 18, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); S.add(sun);
    const ground = new T.Mesh(new T.CircleGeometry(30, 48), new T.MeshLambertMaterial({ color: 0xa9b832 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
    const M = {
      beton: new T.MeshLambertMaterial({ color: 0xbdbab0 }), bois: new T.MeshLambertMaterial({ color: 0xe0b97f }), bois2: new T.MeshLambertMaterial({ color: 0xcf9f5e }),
      osb: new T.MeshLambertMaterial({ color: 0xd9b46a, transparent: true, opacity: .92 }), meleze: new T.MeshLambertMaterial({ color: 0xa8743f }), toit: new T.MeshLambertMaterial({ color: 0x2b2f2a }),
    };
    const pieces = []; // { mesh, step, t0 } t0 : ordre d’apparition dans l’étape
    const add = (geo, mat, x, y, z, step, k, rot) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; m.userData.y = y; S.add(m); pieces.push({ m, step, k }); return m; };
    const Lx = 10, Lz = 7, H = 2.6;
    add(new T.BoxGeometry(Lx + .6, .25, Lz + .6), M.beton, 0, .125, 0, 0, 0);
    // murs : montants tous les 60 cm, avec deux ouvertures sur la façade avant
    let k = 0;
    const stud = new T.BoxGeometry(.07, H, .14);
    const trous = (x) => (x > -3.4 && x < -1.6) || (x > 1.2 && x < 3.4);
    for (let x = -Lx / 2; x <= Lx / 2 + .01; x += .6) { add(stud, M.bois, x, .25 + H / 2, Lz / 2, 1, k++ * .4); if (!trous(x)) add(stud, M.bois, x, .25 + H / 2, -Lz / 2, 1, k++ * .4); }
    for (let z = -Lz / 2 + .6; z < Lz / 2; z += .6) { add(stud, M.bois, Lx / 2, .25 + H / 2, z, 1, k++ * .4); add(stud, M.bois, -Lx / 2, .25 + H / 2, z, 1, k++ * .4); }
    [[Lx, .1, .16, 0, Lz / 2], [Lx, .1, .16, 0, -Lz / 2], [.16, .1, Lz, Lx / 2, 0], [.16, .1, Lz, -Lx / 2, 0]].forEach(([a, b, c, x, z], i) => add(new T.BoxGeometry(a, b, c), M.bois2, x, .25 + H, z, 1, 30 + i));
    // OSB (contreventement) : panneaux sur trois façades
    const osb = (w, x, z, ry) => add(new T.BoxGeometry(w, H, .03), M.osb, x, .25 + H / 2, z, 2, Math.random() * 6, [0, ry, 0]);
    for (let x = -Lx / 2 + .6; x < Lx / 2; x += 1.25) if (!trous(x)) osb(1.24, x, -Lz / 2 - .09, 0);
    for (let x = -Lx / 2 + .6; x < Lx / 2; x += 1.25) osb(1.24, x, Lz / 2 + .09, 0);
    for (let z = -Lz / 2 + .6; z < Lz / 2; z += 1.25) { osb(1.24, Lx / 2 + .09, z, Math.PI / 2); osb(1.24, -Lx / 2 - .09, z, Math.PI / 2); }
    // charpente : fermes tous les 1,2 m, pente 40°
    const top = .25 + H + .05, demi = Lz / 2 + .5, hFait = demi * Math.tan(40 * Math.PI / 180), rLen = Math.hypot(demi, hFait);
    let kk = 0;
    for (let x = -Lx / 2; x <= Lx / 2 + .01; x += 1.25) {
      add(new T.BoxGeometry(.08, .2, Lz + 1), M.bois2, x, top, 0, 3, kk);
      add(new T.BoxGeometry(.08, .18, rLen), M.bois, x, top + hFait / 2, -demi / 2, 3, kk + .3, [-40 * Math.PI / 180, 0, 0]);
      add(new T.BoxGeometry(.08, .18, rLen), M.bois, x, top + hFait / 2, demi / 2, 3, kk + .3, [40 * Math.PI / 180, 0, 0]);
      add(new T.BoxGeometry(.08, hFait, .1), M.bois2, x, top + hFait / 2, 0, 3, kk + .6); kk++;
    }
    add(new T.BoxGeometry(Lx + 1.2, .2, .2), M.bois2, 0, top + hFait, 0, 3, kk + 1);
    // bardage mélèze sur la façade avant et le pignon
    let kb = 0;
    for (let x = -Lx / 2; x < Lx / 2; x += .16) if (!trous(x)) add(new T.BoxGeometry(.12, H, .025), M.meleze, x + .06, .25 + H / 2, -Lz / 2 - .13, 4, kb++ * .15);
    for (let z = -Lz / 2; z < Lz / 2; z += .16) add(new T.BoxGeometry(.025, H, .12), M.meleze, -Lx / 2 - .13, .25 + H / 2, z + .06, 4, kb++ * .15);
    // couverture : deux pans
    const pan = (s) => add(new T.BoxGeometry(Lx + 1.2, .08, rLen + .2), M.toit, 0, top + hFait / 2 + .12, s * demi / 2, 5, s > 0 ? 1 : 0, [s * 40 * Math.PI / 180, 0, 0]);
    pan(1); pan(-1);
    // pignons fermés en mélèze sous les deux pans
    const yb = hFait * (1 - (Lz / 2) / demi), sh = new T.Shape();
    sh.moveTo(-Lz / 2, 0); sh.lineTo(Lz / 2, 0); sh.lineTo(Lz / 2, yb); sh.lineTo(0, hFait - .05); sh.lineTo(-Lz / 2, yb); sh.closePath();
    const pg = new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: false });
    [-1, 1].forEach((sx) => add(pg, M.meleze, sx * (Lx / 2 + .05) - .025, top - .05, 0, 5, sx > 0 ? .5 : 1.5, [0, Math.PI / 2, 0]));
    const byStep = [0, 1, 2, 3, 4, 5].map((s) => pieces.filter((p) => p.step === s));
    byStep.forEach((arr) => { const mx = Math.max(...arr.map((p) => p.k)) || 1; arr.forEach((p) => (p.n = p.k / mx)); });
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let target = 0, prog = 0;
    const last = scene0.querySelector('.st:last-child');
    // la maison doit être finie quand la dernière carte arrive au milieu de l’écran, puis rester finie jusqu’à la sortie de la scène
    const onScroll = () => { const r = scene0.getBoundingClientRect(); const fin = last ? last.offsetTop + last.offsetParent.offsetTop - innerHeight * .45 : scene0.offsetHeight - innerHeight; target = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    let t0 = performance.now();
    const frame = (now = performance.now()) => {
      const dt = Math.min(.5, (now - t0) / 1000); t0 = now;
      prog += (target - prog) * (reduce ? 1 : 1 - Math.pow(.92, dt * 60)); if (target === 1 && 1 - prog < .002) prog = 1;
      const p = prog * 6.4; // 0..6,4
      pieces.forEach((it) => {
        const local = it.step === 0 ? 1 : Math.max(0, Math.min(1, (p - it.step - it.n * .7) / .3)); // la dalle est là dès l’ouverture
        it.m.visible = local > 0; it.m.position.y = it.m.userData.y + (1 - ease(local)) * 4; it.m.scale.setScalar(.6 + .4 * ease(local));
      });
      const ang = -.7 + prog * 1.5, rad = innerWidth < 700 ? 25 : 19;
      cam.position.set(Math.sin(ang) * rad, 7 + prog * 3, Math.cos(ang) * rad); cam.lookAt(innerWidth < 700 ? 0 : -2.5, 2.2, 0);
      const st = Math.min(5, Math.floor(Math.max(0, p - .05))); hudE.textContent = '0' + (st + 1); hudN.textContent = NOMS[st]; bar.style.width = Math.round(prog * 100) + '%';
      R.render(S, cam); requestAnimationFrame(frame);
    };
    frame();
  }).catch(() => { scene0.classList.add('sans-3d'); });
})();
