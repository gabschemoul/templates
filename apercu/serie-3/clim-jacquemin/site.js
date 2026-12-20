// Clim Jacquemin : pompe à chaleur air-air en 3D (hiver ou été, rendement selon la température), puis le cycle du fluide au défilement.
const TEMPCOL = (T, t) => { const f = new T.Color(0x2f7fd0), m = new T.Color(0xece6dc), c = new T.Color(0xe0452a); return t < 20 ? f.lerp(m, Math.max(0, (t + 10) / 30)) : m.lerp(c, Math.min(1, (t - 20) / 50)); };
(() => {
  const box = document.querySelector('[data-pac]'); if (!box) return;
  const cv = box.querySelector('.pc-cv'), it = box.querySelector('[data-t]'), tv = box.querySelector('[data-tv]'), cop = box.querySelector('[data-cop]');
  const text = box.querySelector('[data-text]'), tint = box.querySelector('[data-tint]'), res = box.querySelector('.pc-res');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ete = false;
  const maj = () => {
    const t = +it.value; tv.textContent = t + ' °C'; text.textContent = t + ' °C dehors'; tint.textContent = (ete ? 26 : 20) + ' °C dedans';
    const r = ete ? 5.2 - (t - 22) * .12 : 2 + (t + 15) * .08;
    res.innerHTML = ete ? `Pour <strong>1 kWh</strong> d’électricité, elle sort <strong data-cop>${r.toFixed(1).replace('.', ',')} kWh</strong> de chaleur de la maison.` : `Pour <strong>1 kWh</strong> d’électricité, elle rend <strong data-cop>${r.toFixed(1).replace('.', ',')} kWh</strong> de chaleur. Un convecteur en rend 1.`;
  };
  const bs = [...box.querySelectorAll('[data-s]')];
  const choisir = (b) => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); ete = b.dataset.s === 'ete'; it.min = ete ? 22 : -15; it.max = ete ? 40 : 15; it.value = ete ? 33 : 2; maj(); };
  bs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + 1) % 2]; n.focus(); choisir(n); e.preventDefault(); }); });
  it.addEventListener('input', maj); maj();
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .05, 60);
    S.add(new T.HemisphereLight(0xffffff, 0x8a8a8a, 1.5)); const d = new T.DirectionalLight(0xffffff, 2); d.position.set(-3, 6, 4); d.castShadow = true; S.add(d);
    const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .55, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    add(new T.BoxGeometry(3.4, .05, 3), M(0x9bb07a), -1.75, -.025, 0); add(new T.BoxGeometry(3.4, .05, 3), M(0xc9a57a), 1.75, -.025, 0);
    add(new T.BoxGeometry(.3, 2.8, 3), M(0xe9e2d6), 0, 1.4, 0);
    // groupe extérieur
    const ge = new T.Group(); ge.position.set(-1.6, .55, .2); S.add(ge);
    add(new T.BoxGeometry(1.4, 1, .5), M(0xf2f2f0), 0, 0, 0, ge); add(new T.CylinderGeometry(.34, .34, .02, 32), M(0x2a2d30), -.18, 0, .26, ge).rotation.x = Math.PI / 2;
    const helice = new T.Group(); helice.position.set(-.18, 0, .28); ge.add(helice); [0, 1, 2].forEach((i) => { const p = add(new T.BoxGeometry(.08, .3, .01), M(0x9aa0a6), 0, .15, 0, helice); p.parent.remove(p); const g = new T.Group(); g.rotation.z = i * 2.09; g.add(p); helice.add(g); });
    add(new T.CylinderGeometry(.04, .04, .5, 8), M(0x4a4f54), .5, -.6, 0, ge);
    // unité intérieure
    const ui = new T.Group(); ui.position.set(.55, 2.1, .2); S.add(ui);
    add(new T.BoxGeometry(.25, .3, 1.1), M(0xfafafa, { roughness: .3 }), 0, 0, 0, ui); add(new T.BoxGeometry(.02, .04, 1), M(0x4a4f54), .13, -.12, 0, ui);
    // liaisons frigorifiques
    const liaison = (r, z) => { const c = new T.CatmullRomCurve3([new T.Vector3(-1.1, .7, z), new T.Vector3(-.6, 1.4, z), new T.Vector3(0, 1.9, z), new T.Vector3(.45, 2.05, z)]); add(new T.TubeGeometry(c, 30, r, 8), M(0xc58b4a, { metalness: .6, roughness: .3 })); return c; };
    const cG = liaison(.035, .35), cL = liaison(.022, .5);
    // particules : fluide dans les liaisons, air soufflé
    const N = 40, pf = new T.InstancedMesh(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff }), N * 2); S.add(pf);
    const air = new T.InstancedMesh(new T.SphereGeometry(.025, 6, 4), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 }), 90); S.add(air);
    const dm = new T.Object3D(), col = new T.Color();
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); addEventListener('resize', size);
    let az = .5, drag = null, vu = false, t0 = performance.now();
    cv.addEventListener('pointerdown', (e) => { drag = [e.clientX, az]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (drag) az = Math.max(-.6, Math.min(1.2, drag[1] - (e.clientX - drag[0]) * .006)); });
    ['pointerup', 'pointercancel'].forEach((ev) => cv.addEventListener(ev, () => (drag = null)));
    new IntersectionObserver((e) => (vu = e[0].isIntersecting)).observe(cv);
    const frame = (now) => {
      requestAnimationFrame(frame); if (!vu) return;
      const t = (now - t0) / 1000, sens = ete ? -1 : 1, v = reduce ? 0 : 1;
      helice.rotation.z -= .25 * v;
      for (let i = 0; i < N; i++) {
        const u = ((i / N + sens * t * .12 * v) % 1 + 1) % 1;
        dm.position.copy(cG.getPointAt(u)); dm.updateMatrix(); pf.setMatrixAt(i, dm.matrix); pf.setColorAt(i, TEMPCOL(T, ete ? 10 : 60 - u * 30));
        dm.position.copy(cL.getPointAt(1 - u)); dm.updateMatrix(); pf.setMatrixAt(N + i, dm.matrix); pf.setColorAt(N + i, TEMPCOL(T, ete ? 40 : -5));
      }
      pf.instanceMatrix.needsUpdate = true; pf.instanceColor.needsUpdate = true;
      for (let i = 0; i < 90; i++) {
        const dedans = i < 45, k = ((i % 45) / 45 + t * .35 * v) % 1;
        if (dedans) { dm.position.set(.7 + k * 1.6, 1.95 - k * 1.1 + Math.sin(i * 3.1 + t) * .05, -.4 + (i % 9) * .14); col.copy(ete ? TEMPCOL(T, 5) : TEMPCOL(T, 55)); }
        else { dm.position.set(-1.6 - k * 1.5, .55 + Math.sin(i * 2.3) * .3, .5 + k * .2 + (i % 5) * .05); col.copy(ete ? TEMPCOL(T, 60) : TEMPCOL(T, -8)); }
        dm.scale.setScalar(1 - k * .6); dm.updateMatrix(); air.setMatrixAt(i, dm.matrix); air.setColorAt(i, col);
      }
      dm.scale.setScalar(1); air.instanceMatrix.needsUpdate = true; air.instanceColor.needsUpdate = true;
      const a = drag || reduce ? az : az + Math.sin(t * .3) * .1;
      cam.position.set(Math.sin(a) * 7.2, 3.4, Math.cos(a) * 7.2); cam.lookAt(0, 1.1, 0);
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => box.classList.add('sans-3d'));
})();

// Le cycle du fluide au défilement : évaporateur, compresseur, condenseur, détendeur, puis l'inversion d'été.
(() => {
  const sec = document.querySelector('[data-h3d]'); if (!sec) return;
  const cv = sec.querySelector('.h3d-cv'), tEl = sec.querySelector('[data-temp]'), eEl = sec.querySelector('[data-etat]'), bar = sec.querySelector('[data-bar]');
  const last = sec.querySelector('.h3d-e:last-child');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then((T) => {
    const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    R.setPixelRatio(Math.min(2, devicePixelRatio)); R.shadowMap.enabled = true;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .05, 80);
    S.add(new T.HemisphereLight(0xffffff, 0x6a6a6a, 1.4)); const d = new T.DirectionalLight(0xffffff, 2.1); d.position.set(-4, 8, 6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); S.add(d);
    const M = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .55, ...o });
    const add = (g, m, x, y, z, p = S) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    add(new T.BoxGeometry(5.2, .3, 6), M(0x9bb07a), -2.6, -.15, 0); add(new T.BoxGeometry(5.2, .3, 6), M(0xc9a57a), 2.6, -.15, 0);
    add(new T.BoxGeometry(.3, 3, 6), M(0xe9e2d6, { transparent: true, opacity: .55 }), 0, 1.5, 0);
    const P = [[-3, .5, 1.6], [-3, .5, -1.6], [-3, 1.9, -1.6], [2.6, 1.9, -1.6], [2.6, 1.9, 1.6], [2.6, .5, 1.6], [1.1, .5, 1.6]].map(([x, y, z]) => new T.Vector3(x, y, z));
    const chemin = new T.CurvePath(); for (let i = 0; i < P.length; i++) chemin.add(new T.LineCurve3(P[i], P[(i + 1) % P.length]));
    const lens = chemin.getCurveLengths(), Ltot = lens[lens.length - 1];
    const seg = (u) => { const l = u * Ltot; let i = 0; while (i < lens.length - 1 && l > lens[i]) i++; const l0 = i ? lens[i - 1] : 0; return [i, (l - l0) / (lens[i] - l0)]; };
    const tempHiver = (u) => { const [i, f] = seg(u); return [-10 + 10 * f, 0, 70, 70 - 40 * f, 30, 30, -10][i]; };
    const etatHiver = (u) => ['liquide froid qui s’évapore', 'gaz froid', 'gaz chaud, haute pression', 'gaz qui se condense', 'liquide tiède', 'liquide tiède', 'liquide froid, basse pression'][seg(u)[0]];
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], m = add(new T.CylinderGeometry(.05, .05, a.distanceTo(b), 10), M(0xc58b4a, { metalness: .6, roughness: .3 }), (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
    // organes
    const ailettes = (x, y, z, l) => { const g = new T.Group(); g.position.set(x, y, z); S.add(g); add(new T.BoxGeometry(.5, .7, l), M(0xb9c0c6, { metalness: .5 }), 0, 0, 0, g); for (let k = -l / 2 + .05; k < l / 2; k += .08) add(new T.BoxGeometry(.56, .74, .008), M(0xd5dade, { metalness: .6 }), 0, 0, k, g); return g; };
    const evap = ailettes(-3, .5, 0, 3); const cond = ailettes(2.6, 1.9, 0, 3);
    const comp = add(new T.CylinderGeometry(.38, .38, 1, 24), M(0x2f3a44, { metalness: .4 }), -3, 1.2, -1.6);
    const det = add(new T.CylinderGeometry(.12, .12, .35, 16), M(0xc9a24a, { metalness: .7, roughness: .25 }), 1.1, .5, 1.6); det.rotation.z = Math.PI / 2;
    const vanne = add(new T.BoxGeometry(.35, .25, .25), M(0x4a4f54), -1.2, 1.9, -1.6); vanne.visible = false;
    // particules du fluide
    const N = 70, pf = new T.InstancedMesh(new T.SphereGeometry(.07, 10, 8), new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x222222 }), N); S.add(pf);
    const dm = new T.Object3D();
    const size = () => { const w = cv.clientWidth, hh = cv.clientHeight; R.setSize(w, hh, false); cam.aspect = w / hh; k = Math.max(1, .95 / cam.aspect); if (w > 900) cam.setViewOffset(w, hh, -w * .07, 0, w, hh); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
    let k = 1; size(); addEventListener('resize', size);
    let cible = 0, prog = 0;
    const onScroll = () => { const r = sec.getBoundingClientRect(); const fin = last.offsetTop + last.offsetParent.offsetTop - innerHeight * .5; cible = Math.max(0, Math.min(1, -r.top / Math.max(1, fin))); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const cl = (x) => Math.max(0, Math.min(1, x)), lisse = (t) => t * t * (3 - 2 * t);
    // vues : [position caméra, cible] pour chaque carte
    const V = [[[7, 7.5, 9], [0, .8, 0]], [[-6.5, 3.2, 4.5], [-3, .6, 0]], [[-6.2, 3.6, -4.8], [-3, 1.3, -1.6]], [[6.4, 3.8, 4.2], [2.6, 1.8, 0]], [[3.6, 2.4, 5.2], [1.1, .5, 1.6]], [[7, 7.5, 9], [0, .8, 0]]];
    const ETAT = [[-10, 'liquide froid'], [0, 'gaz froid, il a pris la chaleur du jardin'], [70, 'gaz chaud, haute pression'], [30, 'liquide tiède, la pièce a pris sa chaleur'], [-10, 'liquide froid, basse pression'], [null, 'cycle inversé : la pièce refroidit']];
    const A = new T.Vector3(), B = new T.Vector3(), pos = new T.Vector3(), vise = new T.Vector3();
    let t0 = performance.now(), vu = false, phase = 0;
    new IntersectionObserver((e) => (vu = e[0].isIntersecting), { rootMargin: '200px' }).observe(sec);
    const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - t0) / 1000); t0 = now;
      if (!vu) return;
      prog += (cible - prog) * (reduce ? 1 : 1 - Math.pow(.9, dt * 60)); if (cible === 1 && 1 - prog < .002) prog = 1;
      const f = prog * 5, i = Math.min(4, Math.floor(f)), t = lisse(cl((f - i) * 1.4 - .2));
      pos.copy(A.fromArray(V[i][0])).lerp(B.fromArray(V[i + 1][0]), t).multiplyScalar(k > 1 ? 1 : 1); vise.copy(A.fromArray(V[i][1])).lerp(B.fromArray(V[i + 1][1]), t);
      if (k > 1) pos.sub(vise).multiplyScalar(k * 1.05).add(vise);
      cam.position.copy(pos); cam.lookAt(vise);
      const ete = prog > .9; vanne.visible = prog > .84;
      phase += (ete ? -1 : 1) * dt * .07 * (reduce ? 0 : 1);
      for (let n = 0; n < N; n++) { const u = ((n / N + phase) % 1 + 1) % 1; dm.position.copy(chemin.getPointAt(u)); const tp = tempHiver(u); const gaz = tp >= 0 && seg(u)[0] < 4; dm.scale.setScalar(gaz ? 1.25 : .85); dm.updateMatrix(); pf.setMatrixAt(n, dm.matrix); pf.setColorAt(n, TEMPCOL(T, ete ? 60 - tp : tp)); }
      pf.instanceMatrix.needsUpdate = true; pf.instanceColor.needsUpdate = true;
      const j = Math.min(5, Math.round(prog * 5)), [tc, st] = ETAT[j];
      tEl.textContent = tc === null ? 'été' : (tc < 0 ? '−' + Math.abs(tc) : tc) + ' °C'; eEl.textContent = st; bar.style.width = Math.round(prog * 100) + '%';
      R.render(S, cam);
    };
    requestAnimationFrame(frame);
  }).catch(() => sec.classList.add('sans-3d'));
})();
