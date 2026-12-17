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
