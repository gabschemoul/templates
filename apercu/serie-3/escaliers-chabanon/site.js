// Escaliers Chabanon : configurateur d’escalier en 3D (hauteur, forme, bois, contremarches), puis fabrication et pose au défilement.
const BOIS = { chene: { huile: 0xc08a52, brut: 0xe2c79c }, frene: { huile: 0xe0c69a, brut: 0xf0e2c6 }, noyer: { huile: 0x6b4630, brut: 0x9a7559 } };
// Blondel : 2 hauteurs + 1 giron = 63 cm. On arrondit la hauteur au millimètre pour l’affichage.
const CALC = (Hcm) => { const n = Math.ceil(Hcm / 18.5), h = Hcm / n; return { n, h, g: 63 - 2 * h, nb: n - 1 }; };
const GRAIN = (T, rot) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 46; i++) { const y = (i * 37) % 64 + Math.sin(i) * 2, a = .05 + ((i * 7) % 10) / 80; g.strokeStyle = `rgba(80,45,20,${a})`; g.lineWidth = .6 + (i % 4) * .4; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 40 + i) * 2.2); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; if (rot) { t.center.set(.5, .5); t.rotation = Math.PI / 2; } return t;
};
const DALLES = (T) => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#b9b6ae'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const l = 196 + ((x + y * 3) % 4) * 6; g.fillStyle = `rgb(${l},${l - 3},${l - 9})`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
};

// Construit un escalier droit ou quart tournant. o = { Hcm, forme, mat(type, i) }.
const ESCALIER = (T, o) => {
  const { n, h: hc, g: gc, nb } = CALC(o.Hcm); const h = hc / 100, g = gc / 100, H = o.Hcm / 100, L = .9, nez = .03, ep = .04;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const G = new T.Group(); const P = { G, n, h, g, H, nb, L, treads: [], risers: [], limons: [], balus: [], rail: [], newels: [] };
  const fin = (e) => { e.castShadow = e.receiveShadow = true; G.add(e); e.userData.p = e.position.clone(); e.userData.q = e.quaternion.clone(); return e; };
  const box = (w, hh, d, m, x, y, z) => { const e = new T.Mesh(new T.BoxGeometry(w, hh, d), m); e.position.set(x, y, z); return fin(e); };
  const plank = (a, b, w, t, m) => { const e = new T.Mesh(new T.BoxGeometry(t, w, a.distanceTo(b)), m); e.position.copy(a).add(b).multiplyScalar(.5); e.lookAt(b); return fin(e); };
  const vboard = (ax, az, bx, bz, y0, y1, m) => { const len = Math.hypot(bx - ax, bz - az); const e = new T.Mesh(new T.BoxGeometry(len, y1 - y0, .02), m); e.position.set((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2); e.rotation.y = Math.atan2(-(bz - az), bx - ax); return fin(e); };
  const yn = (x) => (x / g + 1) * h; // ligne des nez, volée du bas
  const balustre = (x, z, yb, yr, i) => { const l = yr - yb - .035; P.balus.push(box(.035, l, .035, o.mat('balustre', i), x, yb + l / 2, z)); };
  P.newels.push(box(.09, 1.02, .09, o.mat('rampe', 0), -.12, .51, -.02));
  if (o.forme !== 'quart') {
    for (let i = 0; i < nb; i++) {
      P.treads.push(box(g + nez, ep, L, o.mat('marche', i), i * g + g / 2 - nez / 2, (i + 1) * h - ep / 2, L / 2));
      P.risers.push(vboard(i * g + .012, .01, i * g + .012, L - .01, i * h, (i + 1) * h - ep, o.mat('contre', i)));
      balustre(i * g + g / 2, -.02, (i + 1) * h, yn(i * g + g / 2) + .9, i);
    }
    const xe = nb * g;
    P.limons.push(plank(V(-.2, yn(-.2) - .07, -.02), V(xe, yn(xe) - .07, -.02), .3, .045, o.mat('limon', 0)));
    P.limons.push(plank(V(-.2, yn(-.2) - .07, L + .02), V(xe, yn(xe) - .07, L + .02), .3, .045, o.mat('limon', 1)));
    P.rail.push(plank(V(-.12, yn(-.12) + .9, -.02), V(xe, H + .9, -.02), .07, .06, o.mat('rampe', 1)));
    P.boite = { x0: -.4, x1: xe + 1.6, z0: -1.1, z1: L + .1 };
    P.dalle = { x0: xe, x1: xe + 1.2, z0: -.7, z1: L + .08 };
    P.murs = [[-.3, L + .08, xe + 1.2, L + .08]];
    P.cote = V(xe + .55, 0, -.85);
  } else {
    const nB = 3, nA = nb - 6, xa = nA * g;
    for (let i = 0; i < nA; i++) {
      P.treads.push(box(g + nez, ep, L, o.mat('marche', i), i * g + g / 2 - nez / 2, (i + 1) * h - ep / 2, L / 2));
      P.risers.push(vboard(i * g + .012, .01, i * g + .012, L - .01, i * h, (i + 1) * h - ep, o.mat('contre', i)));
      balustre(i * g + g / 2, -.02, (i + 1) * h, yn(i * g + g / 2) + .9, i);
    }
    // trois marches balancées autour du poteau d’angle (xa, 0)
    const Pt = (th) => (th <= Math.PI / 4 ? [xa + L * Math.tan(th), L] : [xa + L, L / Math.tan(th)]);
    for (let j = 0; j < 3; j++) {
      const t0 = j * Math.PI / 6, t1 = (j + 1) * Math.PI / 6, pts = [[xa, 0], Pt(t0)];
      if (t0 < Math.PI / 4 && t1 > Math.PI / 4) pts.push([xa + L, L]);
      pts.push(Pt(t1));
      const sh = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
      const e = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: ep, bevelEnabled: false }), o.mat('marche', nA + j));
      e.rotation.x = -Math.PI / 2; e.position.y = (nA + 1 + j) * h - ep; P.treads.push(fin(e));
      const [px, pz] = Pt(t0); P.risers.push(vboard(xa + .005, .005, px, pz, (nA + j) * h, (nA + 1 + j) * h - ep, o.mat('contre', nA + j)));
    }
    const ynB = (z) => (nA + 4) * h + (-z / g) * h;
    for (let k = 0; k < nB; k++) {
      const idx = nA + 3 + k;
      P.treads.push(box(L, ep, g + nez, o.mat('marche', idx), xa + L / 2, (idx + 1) * h - ep / 2, -(k + .5) * g + nez / 2));
      P.risers.push(vboard(xa + .01, -k * g - .012, xa + L - .01, -k * g - .012, idx * h, (idx + 1) * h - ep, o.mat('contre', idx)));
      balustre(xa - .02, -(k + .5) * g, (idx + 1) * h, ynB(-(k + .5) * g) + .9, idx);
    }
    const ze = -nB * g;
    P.limons.push(plank(V(-.2, yn(-.2) - .07, -.02), V(xa - .02, yn(xa) - .07, -.02), .3, .045, o.mat('limon', 0)));
    P.limons.push(plank(V(-.2, yn(-.2) - .07, L + .02), V(xa + L + .02, (nA + 2) * h - .02, L + .02), .3, .045, o.mat('limon', 1)));
    P.limons.push(plank(V(xa + L + .02, (nA + 2) * h - .02, L + .02), V(xa + L + .02, H - .07, ze), .3, .045, o.mat('limon', 2)));
    P.limons.push(plank(V(xa - .02, ynB(0) - .07, -.02), V(xa - .02, H - .07, ze), .3, .045, o.mat('limon', 3)));
    const hN = ynB(0) + .95; P.newels.push(box(.1, hN, .1, o.mat('rampe', 2), xa - .02, hN / 2, -.02));
    P.rail.push(plank(V(-.12, yn(-.12) + .9, -.02), V(xa - .07, yn(xa) + .9, -.02), .07, .06, o.mat('rampe', 1)));
    P.rail.push(plank(V(xa - .02, ynB(0) + .9, -.07), V(xa - .02, H + .9, ze), .07, .06, o.mat('rampe', 3)));
    P.boite = { x0: -.4, x1: xa + L + .1, z0: ze - 1.4, z1: L + .1 };
    P.dalle = { x0: xa - .9, x1: xa + L + .08, z0: ze - 1, z1: ze };
    P.murs = [[-.3, L + .08, xa + L + .08, L + .08], [xa + L + .08, L + .08, xa + L + .08, ze - 1]];
    P.cote = V(xa - 1.05, 0, ze - .5);
  }
  return P;
};

// Le décor : sol en dalles, murs, plancher du haut.
const PIECE = (T, S, P, o = {}) => {
  const R = new T.Group(); S.add(R);
  const add = (geo, m, x, y, z) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); e.receiveShadow = true; e.castShadow = !!o.ombres; R.add(e); return e; };
  const b = P.boite, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, W = b.x1 - b.x0 + (o.marge || 3.2), D = b.z1 - b.z0 + 2.6;
  const tx = DALLES(T); tx.repeat.set(W / 1.2, D / 1.2);
  R.userData.sol = add(new T.BoxGeometry(W, .2, D), new T.MeshStandardMaterial({ color: 0xffffff, map: tx, roughness: .85 }), cx, -.1, cz - .6);
  const mur = new T.MeshStandardMaterial({ color: 0xf1eee7, roughness: .95 });
  const mh = o.murH || P.H + 1.1; P.murs.forEach(([x0, z0, x1, z1]) => { const len = Math.hypot(x1 - x0, z1 - z0) + .12; const e = add(new T.BoxGeometry(len, mh, .12), mur, (x0 + x1) / 2 + (x1 === x0 ? .06 : 0), mh / 2, (z0 + z1) / 2 + (z1 === z0 ? .06 : 0)); e.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); });
  const d = P.dalle; const sl = add(new T.BoxGeometry(d.x1 - d.x0, .24, d.z1 - d.z0), new T.MeshStandardMaterial({ color: 0xd9cdb9, roughness: .8 }), (d.x0 + d.x1) / 2, P.H - .12, (d.z0 + d.z1) / 2); sl.castShadow = true;
  R.userData.dalle = sl;
  return R;
};

(() => {
  const box = document.querySelector('[data-conf]'); if (!box) return;
  const cv = box.querySelector('.cf-cv'), ih = box.querySelector('[data-h]'), hv = box.querySelector('[data-hv]'), cote = box.querySelector('[data-cote]');
  const calc = box.querySelector('[data-calc]'), prix = box.querySelector('[data-prix]'), icm = box.querySelector('[data-cm]');
  const st = { forme: 'droit', bois: 'chene' };
  const f1 = (v) => (Math.round(v * 10) / 10).toLocaleString('fr-FR'), m2 = (v) => v.toFixed(2).replace('.', ',');
  const texte = () => {
    const Hcm = +ih.value, { n, h, nb } = CALC(Hcm), hr = Math.round(h * 10) / 10, gr = 63 - 2 * hr, g = (63 - 2 * h) / 100;
    hv.textContent = Hcm + ' cm'; cote.textContent = Hcm + ' cm';
    calc.innerHTML = `<strong>${n} hauteurs de ${f1(hr)} cm</strong>, marches de ${f1(gr)} cm. 2 × ${f1(hr)} + ${f1(gr)} = 63 cm : c’est la règle de Blondel, la longueur d’un pas.`;
    const q = st.forme === 'quart', L = q ? (nb - 6) * g + .9 : nb * g, l = q ? .9 + 3 * g : .9;
    let e = 1500 + 190 * nb + (icm.checked ? 30 * nb : 0) + (q ? 1400 : 0); if (st.bois === 'noyer') e *= 1.35;
    prix.innerHTML = `Emprise au sol ${m2(L)} × ${m2(l)} m. Autour de <strong>${(Math.round(e / 100) * 100).toLocaleString('fr-FR')} €</strong> TTC posé.`;
  };
  let rebuild = () => {};
  box.querySelectorAll('[role="radiogroup"]').forEach((grp) => grp.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    grp.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    if (b.dataset.forme) st.forme = b.dataset.forme; if (b.dataset.bois) st.bois = b.dataset.bois; texte(); rebuild();
  }));
  ih.addEventListener('input', () => { texte(); rebuild(); }); icm.addEventListener('change', () => { texte(); rebuild(); });
  texte();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .05, 80);
    S.add(new T.HemisphereLight(0xfffaf2, 0xb5a898, 1.35));
    const sun = new T.DirectionalLight(0xfff0dc, 2.4); sun.position.set(-3, 8, -5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 30 }); sun.shadow.bias = -.0004; S.add(sun); S.add(sun.target);
    const gx = GRAIN(T, false), gz = GRAIN(T, true);
    const mats = { a: new T.MeshStandardMaterial({ color: 0xffffff, map: gz, roughness: .55 }), b: new T.MeshStandardMaterial({ color: 0xffffff, map: gx, roughness: .6 }), blanc: new T.MeshStandardMaterial({ color: 0xf6f3ec, roughness: .7 }) };
    let P = null, piece = null, mire = null, ctr = new T.Vector3(), rayon = 8, az = -1.05, derniere = '', drag = null, vu = false;
    const vide = (g) => g.traverse((e) => e.geometry && e.geometry.dispose());
    rebuild = () => {
      const c = BOIS[st.bois].huile; mats.a.color.setHex(c); mats.b.color.setHex(c);
      if (P) { S.remove(P.G); vide(P.G); } if (piece) { S.remove(piece); vide(piece); } if (mire) { S.remove(mire); vide(mire); }
      P = ESCALIER(T, { Hcm: +ih.value, forme: st.forme, mat: (k) => (k === 'contre' ? mats.blanc : k === 'marche' ? mats.a : mats.b) });
      P.risers.forEach((r) => (r.visible = icm.checked));
      S.add(P.G); piece = PIECE(T, S, P, { ombres: true });
      // cote de hauteur, en rouge, à côté du départ
      mire = new T.Group(); const rouge = new T.MeshBasicMaterial({ color: 0xb0502a });
      [[.012, P.H, .012, 0, P.H / 2], [.18, .012, .012, 0, 0], [.18, .012, .012, 0, P.H]].forEach(([w, hh, d, x, y]) => { const e = new T.Mesh(new T.BoxGeometry(w, hh, d), rouge); e.position.set(P.cote.x + x, y + .005, P.cote.z); mire.add(e); });
      S.add(mire);
      const bb = new T.Box3().setFromObject(P.G); bb.getCenter(ctr); ctr.y = P.H * .5; const sz = bb.getSize(new T.Vector3());
      rayon = Math.max(sz.x, sz.z * 1.3, P.H) * 1.4 + 2.8; sun.target.position.copy(ctr); if (st.forme !== derniere) { az = st.forme === 'quart' ? -1.3 : -1.05; derniere = st.forme; }
    };
    rebuild();
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    const tmp = new T.Vector3();
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = Math.max(-2.2, Math.min(.6, drag[1] - (e.clientX - drag[0]) * .006)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = (now) => {
      requestAnimationFrame(frame); if (!vu) return;
      const a = drag || reduce ? az : az + Math.sin(now / 5000) * .07;
      cam.position.set(ctr.x + Math.sin(a) * rayon, ctr.y + rayon * .5, ctr.z - Math.cos(a) * rayon); cam.lookAt(ctr);
      R.render(S, cam);
      tmp.set(P.cote.x, P.H / 2, P.cote.z).project(cam);
      cote.style.left = ((tmp.x + 1) / 2 * cv.clientWidth) + 'px'; cote.style.top = ((1 - tmp.y) / 2 * cv.clientHeight) + 'px';
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// Fabrication et pose au défilement.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), unite = sec.querySelector('[data-unite]'), num = sec.querySelector('[data-num]'), etape = sec.querySelector('[data-etape]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .05, 80);
    const hemi = new T.HemisphereLight(0xfffaf2, 0xb5a898, 1.3); S.add(hemi);
    const sun = new T.DirectionalLight(0xfff0dc, 2.3); sun.position.set(-3, 9, -6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); S.add(sun);
    const gx = GRAIN(T, false), gz = GRAIN(T, true);
    const bois = (k) => new T.MeshStandardMaterial({ color: BOIS.chene.brut, map: k === 'marche' ? gz : gx, roughness: .75 });
    const P = ESCALIER(T, { Hcm: 270, forme: 'droit', mat: (k) => (k === 'contre' ? new T.MeshStandardMaterial({ color: 0xf6f3ec, roughness: .7 }) : bois(k)) });
    S.add(P.G); const piece = PIECE(T, S, P, { ombres: true, murH: 2.95, marge: 1.6 }); sun.target.position.set(1.9, 1, 0); S.add(sun.target);
    const { h, g, H, nb, L } = P, xe = nb * g;
    const rouge = new T.MeshBasicMaterial({ color: 0xe0442a });
    const trait = (w, hh, d, x, y, z, p) => { const e = new T.Mesh(new T.BoxGeometry(w, hh, d), rouge); e.position.set(x, y, z); p.add(e); return e; };
    // relevé : laser vertical sous la trémie, bord de trémie surligné
    const releve = new T.Group(); S.add(releve);
    const laser = trait(.014, H, .014, xe - .25, H / 2, .45, releve);
    const boitier = new T.Mesh(new T.BoxGeometry(.16, .1, .12), new T.MeshStandardMaterial({ color: 0xe8b21e })); boitier.position.set(xe - .25, .05, .45); releve.add(boitier);
    const bord = trait(.02, .02, P.dalle.z1 - P.dalle.z0, xe, H + .01, (P.dalle.z0 + P.dalle.z1) / 2, releve);
    // épure : panneau au sol, profil des marches tracé à l’échelle
    const epure = new T.Group(); S.add(epure);
    const panneau = new T.Mesh(new T.BoxGeometry(xe + .7, .025, 2.2), new T.MeshStandardMaterial({ color: 0xead9b8, roughness: .9 })); panneau.position.set(xe / 2 + .05, .0125, -1.85); panneau.receiveShadow = true; epure.add(panneau);
    const profil = [];
    const z0 = -.85, kz = .72; // la hauteur se lit vers le fond du panneau
    for (let i = 0; i < nb; i++) { profil.push(trait(.012, .006, h * kz, i * g, .028, z0 - (i + .5) * h * kz, epure)); profil.push(trait(g, .006, .012, i * g + g / 2, .028, z0 - (i + 1) * h * kz, epure)); }
    const lim = trait(Math.hypot(xe, H * kz), .006, .012, xe / 2, .028, z0 - H * kz / 2 + .12, epure); lim.rotation.y = Math.atan2(H * kz, xe);
    // pile de marches avant le montage
    const pile = (i) => new T.Vector3(xe + 1, .02 + i * .045, -1.9 + (i % 2) * .02);
    P.treads.forEach((t) => (t.visible = false)); P.risers.forEach((r) => (r.visible = false)); P.limons.forEach((l) => (l.visible = false)); P.balus.forEach((b) => (b.visible = false)); P.rail.forEach((b) => (b.visible = false)); P.newels.forEach((b) => (b.visible = false));
    const tout = [...P.treads, ...P.limons, ...P.balus, ...P.rail, ...P.newels];
    const brut = new T.Color(BOIS.chene.brut), huile = new T.Color(BOIS.chene.huile);
    const qPile = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2);
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); large = w > 900; if (cam.aspect < .8) k *= 1.3; if (large) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1, large = true; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const ease = (t) => 1 - Math.pow(1 - t, 3), cl = (x) => Math.max(0, Math.min(1, x));
    let t0 = performance.now(), vu = false;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const HUD = [['Semaine', 1, 'Relevé'], ['Semaine', 2, 'Épure, limons'], ['Semaine', 4, 'Marches'], ['Jour', 1, 'Montage'], ['Jour', 2, 'Rampe'], ['Jour', 2, 'Huile']];
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const ph = (a, b) => cl((prog - a) / (b - a));
      const pRe = ph(0, .1), pEp = ph(.1, .24), pMa = ph(.28, .42), pMo = ph(.46, .64), pRa = ph(.68, .84), pHu = ph(.86, 1);
      // relevé
      releve.visible = pEp < .5; laser.scale.y = Math.max(.01, ease(pRe)); laser.position.y = H * laser.scale.y / 2; bord.scale.z = Math.max(.01, ease(cl(pRe * 2 - 1)));
      // épure puis limons
      epure.visible = pEp > 0 && pMa < .35; panneau.scale.x = Math.max(.01, ease(cl(pEp * 3)));
      profil.forEach((p, i) => (p.visible = pEp * 1.6 > .3 + i / profil.length)); lim.visible = pEp > .62;
      P.limons.forEach((l, i) => { const t = ease(cl(pEp * 3 - 1.8 - i * .4)); l.visible = t > 0; l.position.copy(l.userData.p); l.position.y -= (1 - t) * 1.4; });
      // marches : la pile monte, puis chaque marche part à sa place
      P.treads.forEach((t, i) => {
        const empile = pMa * nb > i, pose = ease(cl(pMo * nb * .7 - i * .55));
        t.visible = empile || pMo > 0;
        const a = pile(i), b = t.userData.p; t.position.lerpVectors(a, b, pose); t.position.y += Math.sin(pose * Math.PI) * .5; t.quaternion.slerpQuaternions(qPile, t.userData.q, pose);
      });
      P.risers.forEach((r, i) => { const t = cl(pMo * nb * .7 - i * .55 - 1.2); r.visible = t > 0; r.scale.y = Math.max(.01, ease(t)); });
      // rampe
      P.newels.forEach((b) => { b.visible = pRa > 0; b.scale.y = Math.max(.01, ease(cl(pRa * 4))); b.position.y = b.userData.p.y * b.scale.y; });
      P.balus.forEach((b, i) => { const t = ease(cl(pRa * nb * .9 - i * .7 - 1)); b.visible = t > 0; b.scale.y = Math.max(.01, t); b.position.y = b.userData.p.y - (1 - t) * b.geometry.parameters.height / 2; });
      P.rail.forEach((b) => { const t = ease(cl(pRa * 4 - 3)); b.visible = t > 0; b.position.copy(b.userData.p); b.position.y += (1 - t) * .5; });
      // huile, du haut vers le bas
      P.treads.forEach((t, i) => { const u = ease(cl(pHu * (nb + 3) - (nb - 1 - i))); t.material.color.lerpColors(brut, huile, u); t.material.roughness = .75 - u * .32; });
      [...P.limons, ...P.balus, ...P.rail, ...P.newels].forEach((b) => { const u = ease(cl(pHu * 1.6 - .4)); b.material.color.lerpColors(brut, huile, u); b.material.roughness = .75 - u * .3; });
      sun.color.setRGB(1, .94 - pHu * .1, .86 - pHu * .2); hemi.intensity = 1.3 - pHu * .2;
      const [u, n, e] = HUD[Math.min(5, Math.round(prog * 5))]; unite.textContent = u; num.textContent = n; etape.textContent = e; bar.style.width = Math.round(prog * 100) + '%';
      const a = -.8 + prog * .5, rad = (13.5 - prog * 1.5) * k, y = (7.6 - prog * 2.2) * k;
      cam.position.set(1.9 + Math.sin(a) * rad, y, -.6 - Math.cos(a) * rad); cam.lookAt(large ? 2.7 : 1.9, (cam.aspect < .8 ? 1 : 2.1) - prog * .3, -.6);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
