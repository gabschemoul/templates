// La villa, toit enlevé : murs, sols, mobilier, appareils, lampes, câbles, jardin.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, rbox, rng, textCanvas, FONT, G, glowMat, std } from './mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const H = 2.5, LOW = 1.2, FL = 0.06;
export const ROOMS = { sejour: [-1, -0.8, 5, 4.2], cuisine: [-0.2, -4.2, 5, -0.8], cellier: [-3.4, -4.2, -0.2, -0.8], sdb: [-7, -4.2, -3.4, -0.8], couloir: [-7, -0.8, -1, 0.4], ch1: [-7, 0.4, -3.4, 4.2], ch2: [-3.4, 0.4, -1, 4.2], garage: [5, -4.2, 8.8, 2], jardin: [-11, 4.2, 14.5, 14.5], cour: [5, 2, 11, 4.2], rue: [8.8, -7.5, 14.5, 14.5] };
const WARM = new THREE.Color(1, 0.72, 0.42), COOL = new THREE.Color(0.72, 0.84, 1), TURQ = new THREE.Color(0.15, 0.95, 0.88);

export function buildVilla(M, scene) {
  const house = new THREE.Group(); house.position.y = FL; scene.add(house);
  const out = { sw: {}, fx: {}, hits: [], pins: {}, cables: [], group: house };
  function mesh(g, m, cast = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }
  const bx = (sx, sy, sz, x, y, z, m, cast) => { const o = mesh(box(sx, sy, sz), m, cast); o.position.set(x, y, z); return o; };
  const rb = (sx, sy, sz, r, x, y, z, m, cast) => { const o = mesh(rbox(sx, sy, sz, r), m, cast); o.position.set(x, y, z); return o; };
  const cy = (r, h, x, y, z, m, seg = 20, r2 = r) => { const o = mesh(new THREE.CylinderGeometry(r2, r, h, seg), m); o.position.set(x, y, z); return o; };
  const A = (...o) => house.add(...o);
  const basic = (c) => new THREE.MeshBasicMaterial({ color: c });
  const hit = (key, kind, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz)); m.position.set(x, y + FL, z); m.visible = false; m.userData = { key, kind }; scene.add(m); out.hits.push(m); };

  // ---------- socle ----------
  const X0 = -11, X1 = 14.5, Z0 = -7.5, Z1 = 14.5, POOL = [-1.5, 4.5, 8.6, 12.2];
  const v2 = (p) => p.map(([x, z]) => new THREE.Vector2(x, -z)), rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const sh = new THREE.Shape(v2(rect(X0, X1, Z0, Z1))); sh.holes.push(new THREE.Path(v2(rect(POOL[0], POOL[1], POOL[2], POOL[3]))));
  const base = mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }).rotateX(-Math.PI / 2), [M.grass, M.soil], false); base.position.y = -2.2; scene.add(base);
  const S = (...o) => scene.add(...o);
  S(bx(12, 0.04, 3.4, -1, 0.02, 5.9, M.pave, false), bx(7.8, 0.04, 1, 1.5, 0.02, 8.1, M.pave, false), bx(7.8, 0.04, 0.9, 1.5, 0.02, 12.65, M.pave, false), bx(0.9, 0.04, 3.6, -1.95, 0.02, 10.4, M.pave, false), bx(0.9, 0.04, 3.6, 4.95, 0.02, 10.4, M.pave, false));
  S(bx(7.16, 0.03, 5.6, 8.58, 0.015, 4.8, M.gravel, false), bx(2.2, 0.03, 22, 13.4, 0.015, 3.5, M.asphalt, false), bx(0.14, 0.1, 22, 12.23, 0.05, 3.5, M.curb), bx(1.2, 0.03, 3.6, 7, 0.016, -5.9, M.gravel, false));
  const pw = POOL[1] - POOL[0], pd = POOL[3] - POOL[2], pcx = (POOL[0] + POOL[1]) / 2, pcz = (POOL[2] + POOL[3]) / 2;
  S(bx(pw, 0.1, pd, pcx, -1.55, pcz, M.pool, false), bx(pw, 1.6, 0.06, pcx, -0.8, POOL[2] + 0.03, M.pool, false), bx(pw, 1.6, 0.06, pcx, -0.8, POOL[3] - 0.03, M.pool, false), bx(0.06, 1.6, pd, POOL[0] + 0.03, -0.8, pcz, M.pool, false), bx(0.06, 1.6, pd, POOL[1] - 0.03, -0.8, pcz, M.pool, false));
  const water = mesh(new THREE.PlaneGeometry(pw - 0.12, pd - 0.12).rotateX(-Math.PI / 2), M.water, false); water.position.set(pcx, -0.13, pcz); S(water);
  for (const [sx, sz, x, z] of [[pw + 0.7, 0.36, pcx, POOL[2] - 0.17], [pw + 0.7, 0.36, pcx, POOL[3] + 0.17], [0.36, pd, POOL[0] - 0.17, pcz], [0.36, pd, POOL[1] + 0.17, pcz]]) S(bx(sx, 0.07, sz, x, 0.045, z, M.stone));
  // murets de clôture
  for (const [sx, sz, x, z] of [[X1 - X0 - 2.6, 0.25, (X0 + X1 - 2.6) / 2, Z0 + 0.14], [X1 - X0 - 2.6, 0.25, (X0 + X1 - 2.6) / 2, Z1 - 0.14], [0.25, Z1 - Z0, X0 + 0.14, (Z0 + Z1) / 2], [0.25, 9.3, 11.9, -2.85], [0.25, 6.6, 11.9, 11.2]]) S(bx(sx, 0.7, sz, x, 0.35, z, M.stone));
  for (const z of [1.95, 7.75]) S(bx(0.4, 1.1, 0.4, 11.9, 0.55, z, M.stone), bx(0.5, 0.06, 0.5, 11.9, 1.13, z, M.curb));

  // ---------- sols ----------
  const floor = (r, m) => A(bx(r[2] - r[0], 0.06, r[3] - r[1], (r[0] + r[2]) / 2, -0.03, (r[1] + r[3]) / 2, m, false));
  floor(ROOMS.sejour, M.tile); floor(ROOMS.cuisine, M.tile); floor(ROOMS.couloir, M.tile); floor(ROOMS.cellier, M.tile); floor(ROOMS.sdb, M.bath); floor(ROOMS.ch1, M.parquet); floor(ROOMS.ch2, M.parquet); floor(ROOMS.garage, M.concrete);
  A(bx(0.8, 0.06, 0.4, -0.6, -0.03, -1, M.tile, false));

  // ---------- murs ----------
  function windowAt(axis, c, a, b, y0, y1) {
    const len = b - a, cu = (a + b) / 2, cyy = (y0 + y1) / 2, P = (sx, sy, sz, u, y, m) => A(axis === 'x' ? bx(sx, sy, sz, u, y, c, m, false) : bx(sz, sy, sx, c, y, u, m, false));
    P(len, y1 - y0, 0.02, cu, cyy, M.glass); P(len, 0.05, 0.09, cu, y0 + 0.025, M.frame); P(len, 0.05, 0.09, cu, y1 - 0.025, M.frame); P(0.05, y1 - y0, 0.09, a + 0.025, cyy, M.frame); P(0.05, y1 - y0, 0.09, b - 0.025, cyy, M.frame); if (len > 1) P(0.04, y1 - y0, 0.07, cu, cyy, M.frame);
  }
  function line(axis, c, a, b, o = {}) {
    const h = o.h ?? LOW, ext = o.out != null, th = ext ? 0.24 : 0.14;
    const cuts = [...(o.gaps || []).map(([g0, g1]) => [g0, g1, 0, h]), ...(o.wins || [])].sort((p, q) => p[0] - q[0]);
    const put = (u0, u1, y0, y1, cap) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return; const len = u1 - u0, cu = (u0 + u1) / 2, cyy = (y0 + y1) / 2;
      const slab = (off, t, m) => A(axis === 'x' ? bx(len, y1 - y0, t, cu, cyy, c + off, m) : bx(t, y1 - y0, len, c + off, cyy, cu, m));
      if (ext) { slab(-o.out * 0.07, 0.1, M.wall); slab(o.out * 0.05, 0.14, M.wallExt); } else slab(0, th, M.wall);
      if (cap) A(axis === 'x' ? bx(len, 0.03, th + 0.008, cu, y1 + 0.015, c, M.cut, false) : bx(th + 0.008, 0.03, len, c, y1 + 0.015, cu, M.cut, false));
    };
    let u = a;
    for (const [g0, g1, y0, y1] of cuts) { put(u, g0, 0, h, true); if (y0 > 0) { put(g0, g1, 0, y0, false); windowAt(axis, c, g0, g1, y0, y1); } if (y1 < h) put(g0, g1, y1, h, true); u = g1; }
    put(u, b, 0, h, true);
  }
  line('x', -4.2, -7.12, 8.92, { h: H, out: -1, wins: [[1.6, 3, 1.15, 2.05]] });
  line('z', -7, -4.08, 4.08, { h: H, out: -1, wins: [[-0.5, 0.1, 0.9, 2.1], [1.5, 2.9, 0.9, 2.1]] });
  line('x', 4.2, -7.12, 5.12, { out: 1, gaps: [[-6.1, -4.5], [-3, -1.5], [0.3, 4.2]] });
  line('z', 5, 2.12, 4.08, { out: 1, gaps: [[2.55, 3.55]] });
  line('z', 8.8, -4.08, 1.88, { out: 1 });
  line('x', 2, 5.12, 8.92, { out: 1, gaps: [[5.7, 8.3]] });
  line('z', -3.4, 0.47, 4.08); line('z', -1, 0.47, 4.08);
  line('x', 0.4, -6.88, -0.93, { gaps: [[-4.7, -3.85], [-2.45, -1.6]] });
  line('x', -0.8, -6.88, -0.13, { gaps: [[-4.65, -3.8], [-1.6, -0.75]] });
  line('z', -3.4, -4.08, -0.87); line('z', -0.2, -4.08, -0.87);
  line('z', 5, -4.08, 1.93, { gaps: [[0.2, 1.1]] });
  // porte d'entrée et sonnette
  A(bx(0.08, 2.1, 0.07, 5, 1.05, 2.55, M.frame), bx(0.08, 2.1, 0.07, 5, 1.05, 3.55, M.frame), bx(0.08, 0.07, 1.07, 5, 2.13, 3.05, M.frame));
  const leaf = new THREE.Group(); leaf.position.set(5, 0, 2.6); leaf.rotation.y = -0.5; leaf.add(bx(0.05, 2.04, 0.92, 0, 1.03, 0.46, M.door), bx(0.03, 0.3, 0.03, 0.05, 1.05, 0.82, M.steel)); A(leaf);
  const bell = basic(0x2ad9c0); A(bx(0.02, 0.14, 0.09, 5.13, 1.05, 2.35, M.dark, false), mesh(new THREE.SphereGeometry(0.018, 10, 8), bell, false)); house.children[house.children.length - 1].position.set(5.145, 1.05, 2.35);

  // ---------- lampes ----------
  let nl = 0;
  const glowTex = textCanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const SW = (sw, circ = 'eclairage') => (out.sw[sw] ||= { on: true, level: 0, fixtures: [], lamps: [], circ, tube: false });
  function addLamp(sw, pos, pow, rects, col = WARM, circ) { const s = SW(sw, circ); for (const r of rects) { const i = nl++; G.uLampPos.value[i].set(pos[0], pos[1] + FL, pos[2]); G.uLampRect.value[i].set(r[0], r[1], r[2], r[3]); s.lamps.push({ i, col, pow }); } return s; }
  function fixture(sw, mat, max, gp, gs = 1.4, col = 0xffc98a, circ) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); sp.position.set(gp[0], gp[1], gp[2]); sp.scale.setScalar(gs); A(sp);
    SW(sw, circ).fixtures.push({ mat, max, sp, gs });
  }
  function pendant(sw, x, y, z, kind, pow, rects) {
    A(cy(0.006, H - y, x, (H + y) / 2, z, M.black, 6), cy(0.05, 0.02, x, H - 0.01, z, M.black, 12));
    const m = glowMat(0xf4e9d4, 0xffbe73); let s;
    if (kind === 'globe') s = mesh(new THREE.SphereGeometry(0.15, 20, 14), m, false); else { m.side = THREE.DoubleSide; s = mesh(new THREE.CylinderGeometry(kind === 'wide' ? 0.07 : 0.05, kind === 'wide' ? 0.3 : 0.17, kind === 'wide' ? 0.17 : 0.22, 24, 1, true), m, false); }
    s.position.set(x, y, z); A(s); fixture(sw, m, 2.4, [x, y - 0.1, z], kind === 'wide' ? 2 : 1.5); addLamp(sw, [x, y - 0.12, z], pow, rects);
    hit(sw, 'lamp', 0.5, 0.5, 0.5, x, y, z);
  }
  pendant('sejour', 2.2, 1.72, 0.45, 'wide', 3.4, [ROOMS.sejour, ROOMS.cuisine]);
  pendant('cuisine', 2.1, 1.7, -1.9, 'cone', 1.5, [ROOMS.cuisine, ROOMS.sejour]); pendant('cuisine', 3.1, 1.7, -1.9, 'cone', 1.5, []);
  pendant('cellier', -1.8, 2, -2.4, 'globe', 2.2, [ROOMS.cellier]);
  pendant('couloir', -4, 2, -0.2, 'globe', 1.7, [ROOMS.couloir]);
  pendant('ch1', -5.2, 1.85, 2.5, 'wide', 2.4, [ROOMS.ch1]);
  pendant('ch2', -2.2, 1.85, 2.4, 'cone', 2.2, [ROOMS.ch2]);
  { // lampadaire du salon
    const m = glowMat(0xf4e9d4, 0xffbe73); A(cy(0.014, 1.5, 4.5, 0.75, 3.75, M.black, 8), cy(0.16, 0.03, 4.5, 0.015, 3.75, M.black, 20)); const s = mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.3, 24, 1, true), m, false); m.side = THREE.DoubleSide; s.position.set(4.5, 1.55, 3.75); A(s);
    fixture('salon', m, 2.2, [4.5, 1.55, 3.75], 1.7); addLamp('salon', [4.5, 1.5, 3.75], 1.5, [ROOMS.sejour]); hit('salon', 'lamp', 0.5, 1.7, 0.5, 4.5, 0.85, 3.75);
  }
  { // réglette de la salle de bains, tube du garage, appliques de la chambre, lampe de bureau
    const m1 = glowMat(0xffffff, 0xfff1dc); A(bx(0.9, 0.05, 0.05, -4.8, 2.02, -4.03, m1, false)); fixture('sdb', m1, 2.6, [-4.8, 2, -3.95], 1.5, 0xfff1dc); addLamp('sdb', [-4.8, 1.95, -3.4], 2.4, [ROOMS.sdb], new THREE.Color(1, 0.9, 0.76)); hit('sdb', 'lamp', 1, 0.3, 0.3, -4.8, 2, -3.95);
    const m2 = glowMat(0xffffff, 0xeaf2ff); A(bx(0.06, 0.05, 1.5, 6.9, 2.2, -1, m2, false), cy(0.004, 0.3, 6.9, 2.35, -1.6, M.black, 5), cy(0.004, 0.3, 6.9, 2.35, -0.4, M.black, 5)); fixture('garage', m2, 2.8, [6.9, 2.15, -1], 2.2, 0xdfeaff); addLamp('garage', [6.9, 2.1, -1], 3, [ROOMS.garage], COOL).tube = true; hit('garage', 'lamp', 0.4, 0.3, 1.6, 6.9, 2.2, -1);
    const m3 = glowMat(0xf4e9d4, 0xffbe73); for (const x of [-6.2, -4.2]) { A(cy(0.07, 0.13, x, 0.98, 0.62, m3, 14, 0.05), bx(0.05, 0.05, 0.12, x, 0.9, 0.53, M.black)); fixture('chevet', m3, 2, [x, 0.98, 0.68], 0.9); } addLamp('chevet', [-5.2, 1.05, 0.9], 0.9, [ROOMS.ch1]); hit('chevet', 'lamp', 2.4, 0.4, 0.4, -5.2, 1, 0.65);
    const m4 = glowMat(0xf4e9d4, 0xffbe73); A(cy(0.07, 0.02, -3.1, 0.77, 3.3, M.black, 14), cy(0.008, 0.36, -3.1, 0.95, 3.3, M.black, 6), cy(0.1, 0.1, -3.02, 1.14, 3.24, m4, 16, 0.04)); fixture('bureau', m4, 2, [-3.02, 1.1, 3.24], 0.9); addLamp('bureau', [-3, 1.05, 3.1], 0.7, [ROOMS.ch2]); hit('bureau', 'lamp', 0.4, 0.5, 0.4, -3.05, 1, 3.28);
  }
  { // extérieur : applique du porche, bornes du jardin, projecteur de l'olivier, bassin, réverbère
    const m = glowMat(0xf4e9d4, 0xffbe73); A(bx(0.07, 0.2, 0.1, 5.16, 1.95, 2.42, M.black), bx(0.05, 0.12, 0.07, 5.2, 1.93, 2.42, m, false)); fixture('porche', m, 2.5, [5.3, 1.9, 2.42], 1.5); addLamp('porche', [5.5, 1.9, 2.6], 2, [ROOMS.cour, [5, 4.2, 11, 8]]);
    for (const [x, z] of [[-6.4, 7.95], [5.9, 7.95]]) { const mb = glowMat(0xf4e9d4, 0xffbe73); S(cy(0.05, 0.5, x, 0.25, z, M.black, 10), cy(0.06, 0.1, x, 0.55, z, mb, 12)); const sp = out.sw; fixture('jardin', mb, 2.2, [x, 0.5, z], 1.3, 0xffc98a, 'piscine'); addLamp('jardin', [x, 0.6, z], 1.1, [ROOMS.jardin], WARM, 'piscine'); }
    const mo = glowMat(0x222222, 0xffc27a); S(cy(0.07, 0.08, -6.2, 0.06, 9.6, mo, 12)); fixture('jardin', mo, 3, [-6.2, 0.15, 9.6], 1.1, 0xffc98a, 'piscine'); addLamp('jardin', [-6.25, 0.5, 9.9], 1.5, [[-11, 7.6, -2.4, 14.5]], WARM, 'piscine');
    const mp = glowMat(0xffffff, 0x7ffff2); S(cy(0.12, 0.03, POOL[0] + 0.08, -0.7, pcz, mp, 16).rotateZ(Math.PI / 2)); fixture('bassin', mp, 3, [pcx, -0.1, pcz], 5, 0x48f0e2, 'piscine'); addLamp('bassin', [pcx, 0.5, pcz], 1.6, [ROOMS.jardin], TURQ, 'piscine');
    const ms = glowMat(0xffffff, 0xdfeaff); S(cy(0.05, 4.4, 12.6, 2.2, 9.2, M.dark, 10), bx(0.9, 0.06, 0.1, 12.2, 4.38, 9.2, M.dark), bx(0.4, 0.05, 0.16, 11.9, 4.34, 9.2, ms, false)); fixture('rue', ms, 2.6, [11.9, 4.25, 9.2], 2.4, 0xdfeaff, 'rue'); addLamp('rue', [11.9, 4.2, 9.2], 6.5, [ROOMS.rue, [5, 2, 8.8, 8]], COOL, 'rue');
  }

  // ---------- séjour ----------
  const rug = bx(3.1, 0.014, 2.1, 1.35, 0.007, 2.6, M.rug, false); rug.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / (i % 2 ? 2.1 : 3.1); }); rug.geometry.attributes.uv.needsUpdate = true; A(rug);
  A(rb(0.95, 0.4, 2.4, 0.09, 3.05, 0.22, 2.55, M.sofa), rb(0.28, 0.72, 2.4, 0.1, 3.5, 0.38, 2.55, M.sofa), rb(1.5, 0.4, 0.92, 0.09, 2.2, 0.22, 3.55, M.sofa), rb(0.9, 0.16, 0.72, 0.07, 3, 0.48, 1.85, M.linen), rb(0.9, 0.16, 0.72, 0.07, 3, 0.48, 2.62, M.linen));
  for (const [x, z, m, r] of [[3.3, 1.6, M.terra, 0.3], [3.32, 2.2, M.petrol, -0.2], [3.3, 3.1, M.ocre, 0.15]]) { const c = rb(0.16, 0.42, 0.42, 0.07, x, 0.68, z, m); c.rotation.set(0, r, -0.25); A(c); }
  A(cy(0.48, 0.035, 1.35, 0.34, 2.55, M.walnut, 32), cy(0.03, 0.33, 1.1, 0.165, 2.4, M.black, 8), cy(0.03, 0.33, 1.6, 0.165, 2.4, M.black, 8), cy(0.03, 0.33, 1.35, 0.165, 2.85, M.black, 8), bx(0.3, 0.02, 0.22, 1.2, 0.37, 2.6, M.paper), cy(0.05, 0.09, 1.55, 0.4, 2.42, M.terracotta, 14));
  A(rb(0.42, 0.42, 2, 0.03, -0.68, 0.23, 2.5, M.walnut), bx(0.3, 0.02, 0.5, -0.66, 0.46, 2.5, M.black), bx(0.06, 0.05, 0.16, -0.66, 0.49, 2.5, M.black));
  const tvT = textCanvas(256, 144, (x) => { const g = x.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, '#ffb86b'); g.addColorStop(0.55, '#ff8f6b'); g.addColorStop(0.56, '#1f7c8c'); g.addColorStop(1, '#0e3b52'); x.fillStyle = g; x.fillRect(0, 0, 256, 144); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(170, 70, 22, Math.PI, 0); x.fill(); x.fillStyle = 'rgba(255,240,210,.5)'; for (let i = 0; i < 6; i++) x.fillRect(140 + i * 3, 86 + i * 8, 60 - i * 6, 2); });
  const tvM = new THREE.MeshBasicMaterial({ map: tvT, color: 0x000000 }), tv = bx(0.035, 0.72, 1.26, -0.66, 0.9, 2.5, M.glassBlack); const tvS = mesh(new THREE.PlaneGeometry(1.2, 0.66).rotateY(Math.PI / 2), tvM, false); tvS.position.set(-0.64, 0.9, 2.5); A(tv, tvS);
  const boxLed = basic(0x113322); A(rb(0.2, 0.05, 0.3, 0.015, -0.68, 0.47, 3.2, M.white), mesh(new THREE.SphereGeometry(0.012, 8, 6), boxLed, false)); house.children[house.children.length - 1].position.set(-0.58, 0.47, 3.3);
  // table et chaises
  A(rb(1.9, 0.05, 0.95, 0.02, 2.2, 0.745, 0.45, M.oak)); for (const [x, z] of [[1.4, 0.1], [3, 0.1], [1.4, 0.8], [3, 0.8]]) A(bx(0.06, 0.72, 0.06, x, 0.36, z, M.oak));
  for (const [x, z, r] of [[1.75, -0.28, 0], [2.65, -0.28, 0], [1.75, 1.18, Math.PI], [2.65, 1.18, Math.PI]]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = r; c.add(rb(0.44, 0.05, 0.44, 0.02, 0, 0.46, 0, M.terra), rb(0.44, 0.42, 0.05, 0.02, 0, 0.7, -0.2, M.black)); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) c.add(cy(0.015, 0.45, a, 0.225, b, M.black, 6)); A(c); }
  A(cy(0.11, 0.05, 2.2, 0.795, 0.45, M.terracotta, 18), rb(0.9, 0.78, 0.34, 0.02, 4.72, 0.39, 1.7, M.oak), bx(0.22, 0.3, 0.02, 4.7, 0.94, 1.56, M.petrol), cy(0.07, 0.16, 4.72, 0.86, 1.86, M.white, 14));
  const phoneM = basic(0x0a0c10); A(rb(0.09, 0.012, 0.17, 0.005, 4.7, 0.79, 1.72, phoneM));
  // plantes
  const blob = (r, x, y, z) => { const g = new THREE.IcosahedronGeometry(r, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.16 * Math.sin(a * 9 / r + 1.3) * Math.sin(b * 8 / r + 0.6) + 0.1 * Math.sin(c * 11 / r + a * 4); p.setXYZ(i, a * k, b * k, c * k); } return g.translate(x, y, z); };
  const crown = (parts) => { const g = mergeVertices(mergeGeometries(parts), 1e-4); g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.9 + p.getZ(i) * 0.5; uv[i * 2 + 1] = p.getY(i) * 0.9; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
  const potG = crown([blob(0.3, 0, 0.85, 0), blob(0.22, 0.18, 0.62, 0.1), blob(0.2, -0.16, 0.66, -0.08), blob(0.18, 0.02, 1.12, -0.05)]);
  const plant = (x, z, s = 1, par = house) => { const g = new THREE.Group(); g.add(cy(0.16, 0.34, 0, 0.17, 0, M.terracotta, 16, 0.2), mesh(potG, M.plant)); g.position.set(x, 0, z); g.scale.setScalar(s); par.add(g); };
  plant(-0.55, 3.75, 1.1); plant(4.6, -0.3, 0.8); plant(-1.35, 3.8, 0.8); plant(-6.6, -0.2, 0.7);

  // ---------- cuisine ----------
  A(rb(3.9, 0.86, 0.6, 0.02, 2.95, 0.43, -3.78, M.sage), rb(3.94, 0.04, 0.64, 0.01, 2.95, 0.88, -3.78, M.top), rb(0.56, 0.02, 0.42, 0.01, 2.3, 0.905, -3.78, M.steel), cy(0.012, 0.26, 2.3, 1.03, -4, M.steel, 8), rb(0.9, 0.7, 0.34, 0.02, 0.98, 1.8, -3.9, M.sage));
  A(rb(0.62, 2.05, 0.66, 0.03, 0.14, 1.025, -3.74, M.steel), bx(0.02, 1.1, 0.02, 0.46, 1.3, -3.5, M.dark), rb(0.62, 2.05, 0.62, 0.03, 0.14, 1.025, -3.08, M.sage));
  const ovenM = glowMat(0x0b0c0f, 0xff8a2c, { roughness: 0.2 }); A(rb(0.02, 0.44, 0.5, 0.01, 0.455, 1.2, -3.08, ovenM), bx(0.02, 0.03, 0.46, 0.47, 1.47, -3.08, M.steel));
  A(bx(0.012, 0.21, 0.15, 0.455, 1.5, -3.86, M.paper, false), bx(0.012, 0.1, 0.14, 0.455, 1.22, -3.72, M.ocre, false), bx(0.012, 0.11, 0.11, 0.455, 1.3, -3.9, M.petrol, false));
  A(rb(2.1, 0.86, 0.92, 0.02, 2.6, 0.43, -1.9, M.sage), rb(2.2, 0.04, 1, 0.01, 2.6, 0.88, -1.9, M.top), rb(0.62, 0.012, 0.5, 0.005, 2.85, 0.906, -1.95, M.glassBlack));
  const rings = [[2.7, -2.08, 0.085], [3, -2.08, 0.065], [2.85, -1.82, 0.1]].map(([x, z, r]) => { const m = basic(0x000000), o = mesh(new THREE.RingGeometry(r * 0.55, r, 28).rotateX(-Math.PI / 2), m, false); o.position.set(x, 0.914, z); A(o); return m; });
  A(cy(0.11, 0.12, 2.85, 0.975, -1.82, M.steel, 20), cy(0.012, 0.02, 2.99, 1.0, -1.82, M.black, 6).rotateZ(Math.PI / 2));
  for (const x of [2.05, 2.75]) A(cy(0.17, 0.04, x, 0.66, -1.18, M.oak, 20), cy(0.02, 0.64, x, 0.32, -1.18, M.black, 8), cy(0.15, 0.015, x, 0.01, -1.18, M.black, 20));
  const tabM = basic(0x0a0c10); const tab = rb(0.26, 0.012, 0.19, 0.008, 1.85, 0.908, -1.9, tabM); tab.rotation.y = 0.3; A(tab, cy(0.09, 0.07, 3.35, 0.94, -1.7, M.terracotta, 16));
  // climatisation : unité intérieure et groupe extérieur
  A(rb(0.86, 0.27, 0.2, 0.05, 4.1, 2.2, -3.97, M.white)); const flap = bx(0.8, 0.012, 0.09, 4.1, 2.075, -3.87, M.white, false); A(flap);
  const airM = new THREE.MeshBasicMaterial({ color: 0xbff4ee, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), airs = [];
  for (let i = 0; i < 7; i++) { const a = mesh(new THREE.PlaneGeometry(0.6, 0.012), airM, false); A(a); airs.push(a); }
  const fan = new THREE.Group(); fan.position.set(4.35, 0.42, 4.62); for (let i = 0; i < 3; i++) { const b = bx(0.34, 0.07, 0.01, 0.1, 0, 0, M.dark, false); const p = new THREE.Group(); p.rotation.z = (i * Math.PI * 2) / 3; p.add(b); fan.add(p); } S(rb(0.82, 0.6, 0.32, 0.03, 4.35, 0.42 + FL, 4.44, M.white), mesh(new THREE.RingGeometry(0.2, 0.23, 28), M.dark, false)); scene.children[scene.children.length - 1].position.set(4.35, 0.42 + FL, 4.605); fan.position.y += FL; S(fan);

  // ---------- cellier ----------
  const tabT = textCanvas(256, 384, (x) => { x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, 256, 384); for (let r = 0; r < 3; r++) { x.fillStyle = '#d9d6ce'; x.fillRect(16, 26 + r * 118, 224, 92); for (let i = 0; i < 9; i++) { x.fillStyle = i === 0 ? '#c9c5bc' : '#fbfaf6'; x.fillRect(22 + i * 24, 34 + r * 118, 20, 76); x.fillStyle = r === 0 && i < 2 ? '#2f6b78' : '#22262e'; x.fillRect(27 + i * 24, 58 + r * 118, 10, 22); } } });
  A(rb(0.52, 0.78, 0.13, 0.015, -1.4, 1.5, -4.01, M.white), mesh(new THREE.PlaneGeometry(0.46, 0.7), new THREE.MeshBasicMaterial({ map: tabT, color: 0xcfcfcf }), false)); house.children[house.children.length - 1].position.set(-1.4, 1.5, -3.94);
  const tabLed = basic(0x2ad9c0), tl = mesh(new THREE.SphereGeometry(0.02, 10, 8), tabLed, false); tl.position.set(-1.2, 1.94, -3.94); A(tl);
  const tdoor = new THREE.Group(); tdoor.position.set(-1.66, 1.5, -3.94); tdoor.rotation.y = -1.9; tdoor.add(bx(0.52, 0.78, 0.015, 0.26, 0, 0, M.glass, false)); A(tdoor);
  A(cy(0.29, 1.45, -0.62, 1.0, -3.78, M.white, 28), cy(0.29, 0.06, -0.62, 0.24, -3.78, M.dark, 28), cy(0.02, 0.6, -0.5, 2.0, -3.78, M.copper, 8), cy(0.02, 0.6, -0.74, 2.0, -3.78, M.copper, 8));
  const balLed = basic(0x113322), bl = mesh(new THREE.SphereGeometry(0.018, 8, 6), balLed, false); bl.position.set(-0.62, 0.55, -3.49); A(bl);
  const drum = new THREE.Group();
  for (const [z, d] of [[-3.55, 1], [-2.9, 0]]) { A(rb(0.6, 0.86, 0.6, 0.03, -3.03, 0.43, z, M.white), mesh(new THREE.RingGeometry(0.15, 0.2, 28).rotateY(Math.PI / 2), M.steel, false)); house.children[house.children.length - 1].position.set(-2.725, 0.42, z); if (d) { drum.position.set(-2.73, 0.42, z); drum.add(mesh(new THREE.CircleGeometry(0.15, 24).rotateY(Math.PI / 2), M.glassBlack, false), bx(0.01, 0.1, 0.07, 0.004, 0.06, 0, M.petrol, false), bx(0.01, 0.06, 0.1, 0.004, -0.05, 0.05, M.linen, false)); A(drum); } else { const c = mesh(new THREE.CircleGeometry(0.15, 24).rotateY(Math.PI / 2), M.glassBlack, false); c.position.set(-2.728, 0.42, z); A(c); } }
  const lingeLed = basic(0x113322), ll = mesh(new THREE.SphereGeometry(0.014, 8, 6), lingeLed, false); ll.position.set(-2.72, 0.78, -3.38); A(ll);
  A(rb(0.5, 0.32, 0.36, 0.05, -2.95, 0.16, -1.5, M.linen), bx(0.3, 0.02, 1.4, -0.38, 1.0, -2, M.oak), bx(0.3, 0.02, 1.4, -0.38, 0.55, -2, M.oak), rb(0.24, 0.2, 0.3, 0.02, -0.38, 1.11, -2.3, M.petrol), rb(0.24, 0.24, 0.3, 0.02, -0.38, 0.68, -1.8, M.ocre), rb(0.22, 0.16, 0.26, 0.02, -0.38, 1.09, -1.6, M.paper));

  // ---------- salle de bains ----------
  A(rb(0.95, 0.05, 1.5, 0.02, -6.4, 0.025, -3.35, M.white), bx(0.02, 2, 1.5, -5.92, 1, -3.35, M.glass, false), cy(0.012, 1.3, -6.82, 1.45, -3.6, M.steel, 8), cy(0.1, 0.02, -6.7, 2.1, -3.6, M.steel, 16));
  A(rb(1.3, 0.42, 0.48, 0.02, -4.8, 0.62, -3.86, M.walnut), rb(1.34, 0.05, 0.5, 0.01, -4.8, 0.855, -3.86, M.white), rb(0.5, 0.1, 0.34, 0.04, -4.8, 0.92, -3.86, M.white), cy(0.012, 0.18, -4.8, 1.0, -4.02, M.steel, 8), bx(1.1, 0.8, 0.02, -4.8, 1.5, -4.065, M.glass, false), bx(1.14, 0.84, 0.014, -4.8, 1.5, -4.07, M.frame, false));
  const towM = glowMat(0xf0efec, 0xff7a3c); A(bx(0.03, 1.2, 0.03, -6.86, 1.1, -1.85, towM), bx(0.03, 1.2, 0.03, -6.86, 1.1, -1.35, towM)); for (let i = 0; i < 9; i++) A(bx(0.025, 0.025, 0.5, -6.86, 0.56 + i * 0.135, -1.6, towM));
  const towLed = basic(0x113322), tw = mesh(new THREE.SphereGeometry(0.014, 8, 6), towLed, false); tw.position.set(-6.84, 0.44, -1.38); A(tw, rb(0.05, 0.5, 0.42, 0.02, -6.8, 1.25, -1.6, M.petrol));
  A(rb(0.38, 0.4, 0.56, 0.08, -3.75, 0.2, -1.5, M.white), rb(0.36, 0.5, 0.16, 0.04, -3.58, 0.6, -1.5, M.white), rb(0.7, 0.015, 0.5, 0.005, -5.3, 0.008, -2.6, M.linen, false));

  // ---------- couloir ----------
  const run = bx(4.4, 0.012, 0.7, -3.8, 0.006, -0.2, M.terra, false); A(run, rb(0.3, 0.72, 0.9, 0.02, -6.75, 0.36, -0.2, M.oak), cy(0.07, 0.2, -6.75, 0.82, -0.05, M.white, 14), bx(0.02, 0.4, 0.3, -1.08, 0.75, -0.2, M.paper, false));

  // ---------- chambre ----------
  A(rb(1.7, 0.3, 2.05, 0.06, -5.2, 0.27, 1.6, M.linen), rb(1.72, 0.12, 2.08, 0.03, -5.2, 0.08, 1.6, M.oak), rb(1.76, 0.95, 0.1, 0.04, -5.2, 0.55, 0.53, M.grey), rb(1.72, 0.1, 1.1, 0.04, -5.2, 0.44, 2.05, M.ocre), rb(0.62, 0.14, 0.4, 0.06, -5.6, 0.48, 0.85, M.white), rb(0.62, 0.14, 0.4, 0.06, -4.8, 0.48, 0.85, M.white));
  for (const x of [-6.35, -4.05]) A(rb(0.42, 0.42, 0.38, 0.02, x, 0.21, 0.72, M.oak));
  A(rb(0.5, 0.8, 1.5, 0.02, -3.72, 0.4, 3.2, M.oak), bx(2.2, 0.012, 1.5, -5.2, 0.006, 2.9, M.linen, false), bx(0.02, 1.9, 0.5, -6.86, 1.1, 1.25, M.terra, false), bx(0.02, 1.9, 0.5, -6.86, 1.1, 3.15, M.terra, false));
  // ---------- bureau ----------
  A(rb(0.62, 0.04, 1.5, 0.015, -3.03, 0.74, 2.7, M.oak), bx(0.04, 0.72, 0.04, -3.28, 0.36, 2), bx(0.04, 0.72, 0.04, -2.78, 0.36, 2), bx(0.04, 0.72, 0.04, -3.28, 0.36, 3.4), bx(0.04, 0.72, 0.04, -2.78, 0.36, 3.4));
  house.children.slice(-4).forEach((m) => (m.material = M.black));
  const monM = new THREE.MeshBasicMaterial({ map: textCanvas(160, 100, (x) => { x.fillStyle = '#10202c'; x.fillRect(0, 0, 160, 100); x.fillStyle = '#2ad9c0'; x.fillRect(10, 10, 46, 80); x.fillStyle = '#e9e4d8'; for (let i = 0; i < 6; i++) x.fillRect(66, 12 + i * 13, 50 + ((i * 37) % 34), 6); }), color: 0x000000 });
  A(rb(0.03, 0.36, 0.6, 0.01, -3.22, 1.07, 2.6, M.glassBlack), bx(0.02, 0.12, 0.05, -3.24, 0.84, 2.6, M.black), bx(0.14, 0.012, 0.2, -3.2, 0.766, 2.6, M.black)); const mon = mesh(new THREE.PlaneGeometry(0.56, 0.32).rotateY(Math.PI / 2), monM, false); mon.position.set(-3.2, 1.07, 2.6); A(mon);
  A(rb(0.42, 0.012, 0.14, 0.005, -2.95, 0.767, 2.6, M.dark), rb(0.46, 0.08, 0.46, 0.03, -2.42, 0.46, 2.6, M.petrol), rb(0.06, 0.46, 0.44, 0.02, -2.2, 0.72, 2.6, M.petrol), cy(0.025, 0.4, -2.42, 0.22, 2.6, M.black, 8), cy(0.22, 0.02, -2.42, 0.02, 2.6, M.black, 16));
  A(rb(1.9, 0.3, 0.82, 0.07, -2.2, 0.2, 0.95, M.navy), rb(1.9, 0.44, 0.14, 0.05, -2.2, 0.48, 0.58, M.navy), rb(0.4, 0.14, 0.4, 0.06, -2.9, 0.42, 0.95, M.terra), rb(0.3, 1.3, 0.8, 0.02, -1.22, 0.65, 3.55, M.oak));
  plant(-1.5, 2.2, 0.75);

  // ---------- garage : voiture, borne, compteur ----------
  const car = new THREE.Group(); car.position.set(6.95, 0, -1.25);
  car.add(rb(1.8, 0.56, 4.25, 0.2, 0, 0.6, 0, M.car), rb(1.56, 0.5, 2.3, 0.22, 0, 1.06, 0.2, M.glassBlack), rb(1.46, 0.05, 1.7, 0.02, 0, 1.32, 0.25, M.car), bx(1.3, 0.04, 0.03, 0, 0.72, -2.13, basic(0xf4f6ff), false), bx(1.4, 0.05, 0.03, 0, 0.74, 2.13, basic(0x5a0d10), false));
  for (const x of [-0.84, 0.84]) for (const z of [-1.35, 1.38]) { const w = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 24).rotateZ(Math.PI / 2), M.tire); w.position.set(x, 0.33, z); const hb = mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.25, 16).rotateZ(Math.PI / 2), M.steel); hb.position.copy(w.position); car.add(w, hb); }
  const portM = basic(0x113322), port = mesh(new THREE.CircleGeometry(0.05, 16).rotateY(Math.PI / 2), portM, false); port.position.set(0.905, 0.78, -1.5); car.add(port); A(car);
  const ringM = basic(0x113322); A(rb(0.3, 0.42, 0.13, 0.04, 8, 1.3, -4.02, M.dark), mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 28), ringM, false)); house.children[house.children.length - 1].position.set(8, 1.33, -3.945);
  const cabM = glowMat(0x15171c, 0x2ad9c0, { roughness: 0.6 });
  A(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(8, 1.12, -3.96), V(8.05, 0.5, -3.75), V(8.1, 0.05, -3.2), V(8.05, 0.05, -2.9), V(7.95, 0.5, -2.78), V(7.87, 0.78, -2.75)]), 40, 0.022, 8), cabM));
  const linkyM = basic(0x9fdc6a); A(rb(0.2, 0.3, 0.1, 0.02, 5.7, 1.5, -4.03, std({ color: 0xb8d23a, roughness: 0.6 })), bx(0.09, 0.05, 0.01, 5.7, 1.56, -3.975, linkyM, false), rb(0.24, 0.3, 0.1, 0.02, 5.7, 1.1, -4.03, M.white));
  A(bx(0.4, 0.03, 1.8, 8.5, 0.9, 0.6, M.oak), bx(0.4, 0.03, 1.8, 8.5, 0.45, 0.6, M.oak), rb(0.3, 0.3, 0.4, 0.02, 8.5, 1.07, 0.2, M.petrol), rb(0.3, 0.26, 0.5, 0.02, 8.5, 0.6, 0.9, M.terra), rb(0.3, 0.22, 0.34, 0.02, 8.5, 1.03, 1.1, M.dark));

  // ---------- personnages ----------
  const leg = box(0.14, 0.82, 0.16), torso = new THREE.CapsuleGeometry(0.17, 0.34, 4, 10), arm = new THREE.CapsuleGeometry(0.055, 0.46, 3, 8), head = new THREE.SphereGeometry(0.105, 14, 10), cap = new THREE.SphereGeometry(0.115, 14, 8, 0, 6.2832, 0, Math.PI / 2);
  const fig = (x, z, ry, o) => { const g = new THREE.Group(); for (const s of [-0.09, 0.09]) { const l = mesh(leg, M.work); l.position.set(s, 0.41, 0); g.add(l); } const t = mesh(torso, o.top); t.position.y = 1.17; g.add(t);
    for (const s of [-1, 1]) { const a = mesh(arm, o.top); a.position.set(s * 0.25, s === 1 && o.raise ? 1.32 : 1.14, s === 1 && o.raise ? 0.2 : 0); a.rotation.set(s === 1 && o.raise ? -1.9 : 0, 0, s * 0.13); g.add(a); }
    const h = mesh(head, M.skin[o.skin]); h.position.y = 1.6; const c = mesh(cap, o.hair); c.position.y = 1.615; g.add(h, c); if (o.pony) { const p = mesh(new THREE.SphereGeometry(0.06, 10, 8), o.hair); p.position.set(0, 1.62, -0.14); g.add(p); }
    g.position.set(x, 0, z); g.rotation.y = ry; A(g); };
  fig(-1.35, -3.3, Math.PI, { top: M.work, skin: 0, hair: M.hairG, raise: true }); fig(5.75, -3.2, 2.2, { top: M.teal, skin: 2, hair: M.hairB, pony: true });

  // ---------- jardin, terrasse, rue ----------
  S(rb(1.7, 0.04, 0.95, 0.015, -4.6, 0.76, 5.9, M.deck)); for (const [x, z] of [[-5.3, 5.55], [-3.9, 5.55], [-5.3, 6.25], [-3.9, 6.25]]) S(bx(0.05, 0.72, 0.05, x, 0.38, z, M.black));
  for (const [x, z, r] of [[-5.1, 5.2, 0], [-4.1, 5.2, 0], [-5.1, 6.6, Math.PI], [-4.1, 6.6, Math.PI]]) { const c = new THREE.Group(); c.position.set(x, 0.04, z); c.rotation.y = r; c.add(rb(0.46, 0.05, 0.46, 0.02, 0, 0.44, 0, M.white), rb(0.46, 0.4, 0.05, 0.02, 0, 0.66, -0.2, M.white), bx(0.04, 0.44, 0.04, -0.18, 0.22, -0.18, M.white), bx(0.04, 0.44, 0.04, 0.18, 0.22, -0.18, M.white), bx(0.04, 0.44, 0.04, -0.18, 0.22, 0.18, M.white), bx(0.04, 0.44, 0.04, 0.18, 0.22, 0.18, M.white)); S(c); }
  for (const z of [9.5, 11]) { const l = new THREE.Group(); l.position.set(6.3, 0.04, z); l.rotation.y = -0.12; l.add(rb(0.7, 0.08, 1.5, 0.03, 0, 0.26, 0.15, M.linen), rb(0.7, 0.08, 0.6, 0.03, 0, 0.44, -0.78, M.linen), bx(0.6, 0.22, 0.05, 0, 0.11, 0.7, M.oak), bx(0.6, 0.22, 0.05, 0, 0.11, -0.4, M.oak)); l.children[1].rotation.x = 0.6; S(l); }
  { const p = new THREE.Group(); p.position.set(7.4, 0, 10.3); const top = mesh(new THREE.ConeGeometry(1.25, 0.42, 8, 1, true), std({ color: 0xede4d3, roughness: 1, side: THREE.DoubleSide })); top.position.y = 2.3; p.add(cy(0.03, 2.4, 0, 1.2, 0, M.oak, 8), top); S(p); }
  const pump = basic(0x113322); S(rb(1, 0.8, 0.7, 0.04, 5.2, 0.42, 13.3, M.wallExt), bx(0.5, 0.3, 0.02, 5.2, 0.5, 12.94, M.dark, false), mesh(new THREE.SphereGeometry(0.02, 8, 6), pump, false)); scene.children[scene.children.length - 1].position.set(5.55, 0.7, 12.94);
  // olivier, cyprès, lavandes
  const olG = crown([blob(1.25, 0, 3, 0), blob(1, 0.9, 2.6, 0.3), blob(0.95, -0.85, 2.7, -0.4), blob(0.85, 0.2, 3.7, -0.3), blob(0.8, -0.3, 2.5, 0.8)]);
  const ol = new THREE.Group(); ol.position.set(-6.3, 0, 10.8); ol.add(cy(0.2, 1.3, 0, 0.65, 0, M.trunk, 9, 0.14), cy(0.11, 1, 0.25, 1.7, 0.1, M.trunk, 7, 0.08), cy(0.1, 1, -0.28, 1.7, -0.1, M.trunk, 7, 0.07), mesh(olG, M.olive), cy(1.3, 0.03, 0, 0.015, 0, M.gravel, 28)); ol.children[1].rotation.z = -0.45; ol.children[2].rotation.z = 0.5; S(ol);
  const cyG = new THREE.ConeGeometry(0.55, 4.6, 10, 6); { const p = cyG.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.12 * Math.sin(b * 5 + a * 7) * Math.sin(c * 9 + b * 3); p.setXYZ(i, a * k, b, c * k); } cyG.computeVertexNormals(); }
  for (const [x, z, s] of [[-9.8, -5.6, 1], [-9.9, -2.6, 0.85], [-9.6, 0.6, 1.08], [10.6, -6.2, 0.9], [-9.7, 13.2, 0.8]]) { const c = mesh(cyG, M.cypress); c.position.set(x, 2.3 * s, z); c.scale.setScalar(s); S(c, cy(0.08, 0.4, x, 0.1, z, M.trunk, 6)); }
  const lav = new THREE.SphereGeometry(0.34, 12, 8), r = rng(4);
  for (let x = -10.2; x < -2.6; x += 0.62) { const m = mesh(lav, M.lavender); m.position.set(x, 0.2, 13.75 + r() * 0.12); m.scale.set(1, 0.72 + r() * 0.3, 1); S(m); } for (let z = 2.6; z < 7.2; z += 0.62) { const m = mesh(lav, M.lavender); m.position.set(-10.2, 0.2, z); m.scale.set(1, 0.72 + r() * 0.3, 1); S(m); }
  for (const [x, z] of [[8.6, 12.9], [10, 13.3], [9.4, 11.8]]) { const m = mesh(lav, M.plant); m.position.set(x, 0.25, z); m.scale.set(1.5, 1.1, 1.5); S(m); }
  // camionnette de l'entreprise
  const van = new THREE.Group(); van.position.set(13.35, 0.03, 2.6); van.rotation.y = Math.PI / 2;
  const prof = new THREE.Shape([[-2.5, 0.35], [2.45, 0.35], [2.45, 1.05], [2.1, 1.2], [1.55, 2.1], [-2.5, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  van.add(mesh(new THREE.ExtrudeGeometry(prof, { depth: 1.8, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.9), M.van), bx(0.8, 0.55, 1.92, 1.05, 1.62, 0, M.glassBlack));
  for (const x of [-1.6, 1.55]) for (const z of [-0.88, 0.88]) { const w = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16).rotateX(Math.PI / 2), M.tire); w.position.set(x, 0.36, z); van.add(w); }
  const logo = textCanvas(700, 240, (x) => { x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, 700, 240); x.fillStyle = '#12b39b'; x.beginPath(); x.arc(86, 118, 46, 0, 6.3); x.fill(); x.fillStyle = '#f3f1ec'; x.fillRect(80, 84, 12, 40); x.fillStyle = '#0c1322'; x.font = FONT(74, 700); x.fillText('Fabre', 160, 112); x.font = FONT(44, 500); x.fillText('Électricité', 162, 164); x.fillStyle = '#12b39b'; x.font = FONT(34, 600); x.fillText('04 65 71 23 40', 162, 212); });
  for (const s of [1, -1]) { const l = mesh(new THREE.PlaneGeometry(2.5, 0.86), new THREE.MeshBasicMaterial({ map: logo, color: 0xd8d8d8 }), false); l.position.set(-0.9, 1.3, s * 0.962); l.rotation.y = s > 0 ? 0 : Math.PI; van.add(l); } S(van);
  S(bx(0.3, 0.26, 0.2, 11.9, 1.3, 1.6, M.dark));

  // ---------- câbles ----------
  const Y = 2.62, T = [-1.4, 1.9, -3.95];
  const cabMat = (len, thick) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uOn: { value: 0 }, uShow: { value: 0 }, uLen: { value: len }, uCol: { value: new THREE.Color(0x2ad9c0) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT; uniform float uOn; uniform float uShow; uniform float uLen; uniform vec3 uCol; varying vec2 vUv;
void main(){ float f = fract(vUv.x * uLen * 0.8 - uT); float dash = smoothstep(0.0, 0.1, f) * smoothstep(0.6, 0.45, f);
float a = uShow * (0.22 + 0.78 * dash * uOn); vec3 c = mix(vec3(0.5, 0.56, 0.66), uCol, uOn) * (0.75 + 0.9 * uOn * dash); gl_FragColor = vec4(c, a);
#include <colorspace_fragment>
}` });
  function cable(key, pts, thick = 0.028) {
    const p = [], path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(V(pts[i][0], pts[i][1] + FL, pts[i][2]), V(pts[i + 1][0], pts[i + 1][1] + FL, pts[i + 1][2])));
    const len = path.getLength(), m = cabMat(len, thick), o = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, Math.round(len * 5)), thick, 6), m); o.renderOrder = 5; o.visible = false; scene.add(o); out.cables.push({ key, m, o, flash: 0 });
  }
  const up = (x, z) => [x, Y, z];
  cable('general', [[5.7, 1.65, -3.98], [5.7, Y + 0.14, -3.98], [-1.4, Y + 0.14, -3.98], [-1.4, 1.92, -3.98]], 0.05);
  cable('eclairage', [T, up(-1.4, -3.95), up(-1.4, -0.2), up(-4, -0.2), up(-5.2, -0.2), up(-5.2, 2.5), [-5.2, 1.9, 2.5]]); cable('eclairage', [up(-1.8, -2.4), [-1.8, 2.1, -2.4]]); cable('eclairage', [up(-4.8, -0.2), up(-4.8, -3.6), [-4.8, 2.05, -3.6]]);
  cable('eclairage', [up(-2.2, -0.2), up(-2.2, 2.4), [-2.2, 1.9, 2.4]]); cable('eclairage', [up(-1.4, -0.2), up(2.2, -0.2), up(2.2, 0.45), [2.2, 1.8, 0.45]]); cable('eclairage', [up(2.6, -0.2), up(2.6, -1.9), [2.6, 1.8, -1.9]]); cable('eclairage', [up(2.2, -0.2), up(6.9, -0.2), up(6.9, -1), [6.9, 2.25, -1]]);
  cable('prises', [T, up(-1.4, -3.8), up(-0.75, -3.8), up(-0.75, 2.5), [-0.75, 0.5, 2.5]]); cable('prises', [up(-0.75, 1.2), up(-3.25, 1.2), up(-3.25, 2.6), [-3.25, 0.8, 2.6]]);
  cable('plaques', [T, up(-1.4, -3.65), up(-1.4, -1.95), up(2.85, -1.95), [2.85, 0.92, -1.95]], 0.04);
  cable('four', [T, up(-1.1, -3.95), up(0.14, -3.95), up(0.14, -3.08), [0.14, 2.06, -3.08]]);
  cable('linge', [T, up(-1.7, -3.95), up(-3.03, -3.95), up(-3.03, -3.55), [-3.03, 0.88, -3.55]]);
  cable('ballon', [T, up(-1.25, -4), up(-0.62, -4), up(-0.62, -3.78), [-0.62, 1.74, -3.78]]);
  cable('clim', [T, up(-1.4, -4.05), up(4.1, -4.05), [4.1, 2.34, -4.05]]); cable('clim', [up(4.1, -4.05), up(4.72, -4.05), up(4.72, 4.44), [4.72, 0.75, 4.44]]);
  cable('sdb', [T, up(-1.55, -4.1), up(-6.9, -4.1), up(-6.9, -1.6), [-6.9, 1.72, -1.6]]);
  cable('borne', [T, up(-1.4, -4.15), up(8, -4.15), [8, 1.52, -4.1]], 0.045);
  cable('piscine', [T, up(-1.4, -3.5), up(-0.9, -3.5), up(-0.9, 4.35), [-0.9, 0.06, 4.35], [-0.9, 0.06, 7.9], [5.2, 0.06, 7.9], [5.2, 0.06, 12.95], [5.2, 0.8, 12.95]]); cable('piscine', [[-0.9, 0.06, 7.9], [-6.4, 0.06, 7.95], [-6.2, 0.06, 9.6]]);

  // ---------- effets des appareils ----------
  const C = new THREE.Color(), led = (m, k, c = 0x2ad9c0) => m.color.set(c).multiplyScalar(0.12 + 0.88 * k);
  out.fx.prises = (k) => { tvM.color.setScalar(k * 0.95); monM.color.setScalar(k * 0.9); led(boxLed, k, 0x6dff9a); };
  out.fx.plaques = (k, t) => { rings.forEach((m, i) => m.color.setRGB(k * (1.2 + 0.06 * Math.sin(t * 7 + i)), k * 0.22, k * 0.05)); };
  out.fx.four = (k) => { ovenM.emissiveIntensity = k * 1.6; };
  out.fx.linge = (k, t, dt) => { drum.rotation.x += dt * k * 7; led(lingeLed, k); };
  out.fx.ballon = (k) => led(balLed, k, 0xff8a3c);
  out.fx.clim = (k, t, dt) => { flap.rotation.x = -0.75 * k; flap.position.z = -3.87 + 0.03 * k; fan.rotation.z -= dt * k * 16; airM.opacity = 0.34 * k; airs.forEach((a, i) => { const p = (t * 0.5 + i / airs.length) % 1; a.position.set(4.1 + Math.sin(i * 2.4) * 0.12, 2.05 - p * 1.1, -3.82 + p * 1.9); a.rotation.x = -0.5 - p * 0.5; a.scale.set(1 + p * 0.7, 1, 1); a.visible = k > 0.02; }); };
  out.fx.sdb = (k) => { towM.emissiveIntensity = k * 0.42; led(towLed, k, 0xff8a3c); };
  out.fx.borne = (k, t) => { const p = k * (0.6 + 0.4 * Math.sin(t * 3.2)); led(ringM, p); led(portM, p); cabM.emissiveIntensity = k * (0.25 + 0.2 * Math.sin(t * 3.2)); };
  out.fx.piscine = (k) => { M.water.emissiveIntensity = k * 0.85; led(pump, k); };
  out.fx.eclairage = () => {};
  out.misc = { tabLed, bell, linkyM, phoneM, tabM, water };

  // ---------- zones cliquables et repères ----------
  hit('plaques', 'item', 2.3, 1.1, 1.1, 2.6, 0.55, -1.9); hit('four', 'item', 0.7, 2.1, 0.7, 0.14, 1.05, -3.08); hit('linge', 'item', 0.7, 0.9, 1.4, -3.03, 0.45, -3.2); hit('ballon', 'item', 0.65, 1.6, 0.65, -0.62, 1, -3.78);
  hit('clim', 'item', 0.95, 0.4, 0.4, 4.1, 2.2, -3.95); hit('clim', 'item', 0.9, 0.7, 0.5, 4.35, 0.4, 4.45); hit('sdb', 'item', 0.3, 1.3, 0.7, -6.85, 1.1, -1.6); hit('borne', 'item', 0.5, 0.6, 0.3, 8, 1.3, -4); hit('borne', 'item', 1.9, 1.5, 4.3, 6.95, 0.75, -1.25);
  hit('piscine', 'item', pw, 0.3, pd, pcx, -0.2, pcz); hit('prises', 'item', 0.3, 0.8, 1.4, -0.66, 0.9, 2.5); hit('prises', 'item', 0.2, 0.5, 0.7, -3.2, 1.05, 2.6);
  hit('tableau', 'tableau', 0.7, 0.95, 0.4, -1.4, 1.5, -3.95);
  hit('tarifs', 'page', 0.5, 0.2, 0.4, 1.2, 0.4, 2.6); hit('avis', 'page', 0.3, 2.1, 0.7, 0.4, 1.05, -3.74); hit('equipe', 'page', 0.6, 1.8, 0.6, 5.75, 0.9, -3.2); hit('equipe', 'page', 0.6, 1.8, 0.6, -1.35, 0.9, -3.3);
  hit('zone', 'page', 2, 2.2, 5, 13.35, 1.1, 2.6); hit('questions', 'page', 0.45, 0.2, 0.4, 1.85, 0.95, -1.9); hit('devis', 'page', 0.4, 2.2, 1.2, 5, 1.1, 3.05);
  const P = (x, y, z) => V(x, y + FL, z);
  out.pins = { eclairage: P(2.2, 2.05, 0.45), prises: P(-0.66, 1.5, 2.5), plaques: P(2.85, 1.25, -1.95), four: P(0.5, 1.75, -3.08), linge: P(-2.9, 1.15, -3.3), ballon: P(-0.62, 1.95, -3.7), clim: P(4.1, 2.5, -3.9), sdb: P(-6.8, 1.95, -1.6), borne: P(8, 1.78, -3.95), piscine: P(pcx, 0.3, pcz),
    tableau: P(-1.4, 2.1, -3.9), tarifs: P(1.2, 0.6, 2.6), avis: P(0.5, 1.6, -3.6), equipe: P(5.75, 1.95, -3.2), zone: P(13.35, 2.5, 2.6), questions: P(1.85, 1.15, -1.9), devis: P(5.15, 1.45, 3.4) };

  // ---------- mise à jour ----------
  out.update = (dt, t, st) => {
    for (const k of Object.keys(out.sw)) {
      const s = out.sw[k], target = s.on && st.circ(s.circ) ? 1 : 0;
      s.level += (target - s.level) * (1 - Math.exp(-dt * (target ? 7 : 12))); if (Math.abs(target - s.level) < 0.002) s.level = target;
      const lv = s.tube && target && s.level < 0.85 ? s.level * (Math.sin(t * 46) > 0 ? 1 : 0.15) : s.level;
      for (const l of s.lamps) G.uLampCol.value[l.i].copy(l.col).multiplyScalar(l.pow * lv);
      for (const f of s.fixtures) { f.mat.emissiveIntensity = f.max * lv; f.sp.material.opacity = lv * (0.22 + 0.5 * st.night); f.sp.visible = lv > 0.01; }
    }
    for (const k of Object.keys(out.fx)) out.fx[k](st.lvl[k] || 0, t, dt);
    for (const c of out.cables) {
      c.flash = Math.max(0, c.flash - dt * 0.7); const show = Math.max(st.wires, Math.min(1, c.flash)); c.o.visible = show > 0.01; if (!c.o.visible) continue;
      const on = c.key === 'general' ? Math.min(1, st.load / 9) : c.key === 'eclairage' ? (st.lvl.eclairage || 0) : st.lvl[c.key] || 0;
      c.m.uniforms.uShow.value = show; c.m.uniforms.uOn.value = on; c.m.uniforms.uT.value += dt * (0.5 + 1.6 * on) * (c.key === 'general' ? 1 + st.load / 5 : 1);
      c.m.uniforms.uCol.value.set(st.tripped ? 0xff5a3c : 0x2ad9c0);
    }
    out.misc.tabLed.color.set(st.tripped ? (Math.sin(t * 9) > 0 ? 0xff3b1f : 0x3a0a05) : 0x2ad9c0);
    out.misc.bell.color.set(0x2ad9c0).multiplyScalar(0.5 + 0.5 * Math.sin(t * 2.2) ** 2);
    out.misc.water.position.y = -0.13 + Math.sin(t * 0.9) * 0.008;
  };
  out.flash = (key) => { for (const c of out.cables) if (c.key === key || c.key === 'general') c.flash = 1.6; };
  return out;
}
