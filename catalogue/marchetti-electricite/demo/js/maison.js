// La maison vue de l'intérieur : murs pleine hauteur, plafonds, portes, mobilier, appareils, fils dans les murs.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, rbox, rng, textCanvas, FONT, G, glowMat, std } from './mat.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const H = 2.5, DH = 2.1, FL = 0.06;
export const ROOMS = { sejour: [-1, -0.8, 5, 4.2], cuisine: [-0.2, -4.2, 5, -0.8], cellier: [-3.4, -4.2, -0.2, -0.8], sdb: [-7, -4.2, -3.4, -0.8], couloir: [-7, -0.8, -1, 0.4], ch1: [-7, 0.4, -3.4, 4.2], ch2: [-3.4, 0.4, -1, 4.2], garage: [5, -4.2, 8.8, 2], jardin: [-11, 4.2, 12, 14.5], cour: [5, 2, 12.3, 7.8], rue: [8.8, -7.5, 30, 14.5] };
const WARM = new THREE.Color(1, 0.72, 0.42), COOL = new THREE.Color(0.72, 0.84, 1), TURQ = new THREE.Color(0.15, 0.95, 0.88);
export const WIRE = { phase: 0xe0352b, neutre: 0x2a62d9, terre: 0x6fb52c, retour: 0xf08a1e };

export function buildMaison(M, scene) {
  const house = new THREE.Group(); house.position.y = FL; scene.add(house);
  const out = { sw: {}, fx: {}, hits: [], labels: {}, guide: [], xray: {}, roomLamp: {} };
  function mesh(g, m, cast = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }
  const bx = (sx, sy, sz, x, y, z, m, cast) => { const o = mesh(box(sx, sy, sz), m, cast); o.position.set(x, y, z); return o; };
  const rb = (sx, sy, sz, r, x, y, z, m, cast) => { const o = mesh(rbox(sx, sy, sz, r), m, cast); o.position.set(x, y, z); return o; };
  const cy = (r, h, x, y, z, m, seg = 20, r2 = r) => { const o = mesh(new THREE.CylinderGeometry(r2, r, h, seg), m); o.position.set(x, y, z); return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const A = (...o) => house.add(...o), S = (...o) => scene.add(...o);
  const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  const hit = (key, kind, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz)); m.position.set(x, y + FL, z); m.visible = false; m.userData = { key, kind }; scene.add(m); out.hits.push(m); };
  const P = (x, y, z) => V(x, y + FL, z);

  // ---------- terrain, piscine, rue ----------
  const POOL = [-1.5, 4.5, 8.6, 12.2], X0 = -11, X1 = 11.9, Z0 = -7.5, Z1 = 14.5;
  const v2 = (p) => p.map(([x, z]) => new THREE.Vector2(x, -z)), rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const sh = new THREE.Shape(v2(rect(-140, 140, -140, 140))); sh.holes.push(new THREE.Path(v2(rect(POOL[0], POOL[1], POOL[2], POOL[3]))));
  const base = mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }).rotateX(-Math.PI / 2), [M.grass, M.soil], false); base.position.y = -2.2; S(base);
  S(bx(12, 0.04, 3.4, -1, 0.02, 5.9, M.pave, false), bx(7.8, 0.04, 1, 1.5, 0.02, 8.1, M.pave, false), bx(7.8, 0.04, 0.9, 1.5, 0.02, 12.65, M.pave, false), bx(0.9, 0.04, 3.6, -1.95, 0.02, 10.4, M.pave, false), bx(0.9, 0.04, 3.6, 4.95, 0.02, 10.4, M.pave, false));
  S(bx(7.16, 0.03, 5.6, 8.58, 0.015, 4.8, M.gravel, false), bx(8, 0.03, 60, 16.3, 0.015, 3.5, M.asphalt, false), bx(0.14, 0.1, 60, 12.23, 0.05, 3.5, M.curb), bx(1.6, 0.08, 60, 21.1, 0.04, 3.5, M.curb, false));
  const pw = POOL[1] - POOL[0], pd = POOL[3] - POOL[2], pcx = (POOL[0] + POOL[1]) / 2, pcz = (POOL[2] + POOL[3]) / 2;
  S(bx(pw, 0.1, pd, pcx, -1.55, pcz, M.pool, false), bx(pw, 1.6, 0.06, pcx, -0.8, POOL[2] + 0.03, M.pool, false), bx(pw, 1.6, 0.06, pcx, -0.8, POOL[3] - 0.03, M.pool, false), bx(0.06, 1.6, pd, POOL[0] + 0.03, -0.8, pcz, M.pool, false), bx(0.06, 1.6, pd, POOL[1] - 0.03, -0.8, pcz, M.pool, false));
  const water = mesh(new THREE.PlaneGeometry(pw - 0.12, pd - 0.12).rotateX(-Math.PI / 2), M.water, false); water.position.set(pcx, -0.13, pcz); S(water);
  for (const [sx, sz, x, z] of [[pw + 0.7, 0.36, pcx, POOL[2] - 0.17], [pw + 0.7, 0.36, pcx, POOL[3] + 0.17], [0.36, pd, POOL[0] - 0.17, pcz], [0.36, pd, POOL[1] + 0.17, pcz]]) S(bx(sx, 0.07, sz, x, 0.045, z, M.stone));
  for (const [sx, sz, x, z] of [[X1 - X0, 0.25, (X0 + X1) / 2, Z0 + 0.14], [X1 - X0, 0.25, (X0 + X1) / 2, Z1 - 0.14], [0.25, Z1 - Z0, X0 + 0.14, (Z0 + Z1) / 2], [0.25, 9.3, 11.9, -2.85], [0.25, 6.6, 11.9, 11.2]]) S(bx(sx, 1.5, sz, x, 0.75, z, M.stone));
  for (const z of [1.95, 7.75]) S(bx(0.42, 1.9, 0.42, 11.9, 0.95, z, M.stone), bx(0.52, 0.07, 0.52, 11.9, 1.93, z, M.curb));

  // ---------- sols ----------
  const floor = (r, m) => A(bx(r[2] - r[0], 0.06, r[3] - r[1], (r[0] + r[2]) / 2, -0.03, (r[1] + r[3]) / 2, m, false));
  floor(ROOMS.sejour, M.tile); floor(ROOMS.cuisine, M.tile); floor(ROOMS.couloir, M.tile); floor(ROOMS.cellier, M.tile); floor(ROOMS.sdb, M.bath); floor(ROOMS.ch1, M.parquet); floor(ROOMS.ch2, M.parquet); floor(ROOMS.garage, M.concrete);
  A(bx(0.8, 0.06, 0.4, -0.6, -0.03, -1, M.tile, false));

  // ---------- murs, plafonds, portes ----------
  function glassAt(axis, c, a, b, y0, y1, n = 1) {
    const len = b - a, cu = (a + b) / 2, cyy = (y0 + y1) / 2, Q = (sx, sy, sz, u, y, m) => A(axis === 'x' ? bx(sx, sy, sz, u, y, c, m, false) : bx(sz, sy, sx, c, y, u, m, false));
    Q(len, y1 - y0, 0.02, cu, cyy, M.glass); Q(len, 0.05, 0.09, cu, y0 + 0.025, M.frame); Q(len, 0.05, 0.09, cu, y1 - 0.025, M.frame); Q(0.05, y1 - y0, 0.09, a + 0.025, cyy, M.frame); Q(0.05, y1 - y0, 0.09, b - 0.025, cyy, M.frame);
    for (let i = 1; i <= n; i++) Q(0.045, y1 - y0, 0.07, a + (len * i) / (n + 1), cyy, M.frame);
  }
  function line(axis, c, a, b, o = {}) {
    const ext = o.out != null, th = ext ? 0.24 : 0.1;
    const cuts = [...(o.gaps || []).map(([g0, g1, top]) => [g0, g1, 0, top || DH, 0]), ...(o.bays || []).map(([g0, g1, n]) => [g0, g1, 0, 2.2, n || 2]), ...(o.wins || []).map((w) => [...w, w[1] - w[0] > 1 ? 1 : 0])].sort((p, q) => p[0] - q[0]);
    const put = (u0, u1, y0, y1) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return; const len = u1 - u0, cu = (u0 + u1) / 2, cyy = (y0 + y1) / 2;
      const slab = (off, t, m) => A(axis === 'x' ? bx(len, y1 - y0, t, cu, cyy, c + off, m) : bx(t, y1 - y0, len, c + off, cyy, cu, m));
      if (ext) { slab(-o.out * 0.07, 0.1, M.wall); slab(o.out * 0.05, 0.14, M.wallExt); } else slab(0, th, M.wall);
      if (y0 === 0) for (const s of ext ? [-o.out] : [-1, 1]) { const off = ext ? s * 0.125 : s * (th / 2 + 0.006); A(axis === 'x' ? bx(len, 0.08, 0.012, cu, 0.04, c + off, M.plinth, false) : bx(0.012, 0.08, len, c + off, 0.04, cu, M.plinth, false)); }
    };
    let u = a;
    for (const [g0, g1, y0, y1, n] of cuts) { put(u, g0, 0, H); if (y0 > 0) put(g0, g1, 0, y0); if (y1 < H) put(g0, g1, y1, H); if (y0 > 0 || (o.bays || []).some((q) => q[0] === g0)) glassAt(axis, c, g0, g1, y0, y1, n); u = g1; }
    put(u, b, 0, H);
  }
  line('x', -4.2, -7.12, 8.92, { out: -1, wins: [[1.6, 3, 1.15, 2.05]] });
  line('z', -7, -4.08, 4.08, { out: -1, wins: [[-0.5, 0.1, 0.9, 2.1], [1.5, 2.9, 0.9, 2.1]] });
  line('x', 4.2, -7.12, 5.12, { out: 1, bays: [[-6.1, -4.5, 1], [-3, -1.5, 1], [0.3, 3, 2]], gaps: [[3, 4.4, 2.2]] });
  line('z', 5, 2.12, 4.08, { out: 1, gaps: [[2.55, 3.55]] });
  line('z', 8.8, -4.08, 1.88, { out: 1 });
  line('x', 2, 5.12, 8.92, { out: 1, gaps: [[5.7, 8.3, 2.2]] });
  line('z', -3.4, 0.45, 4.08); line('z', -1, 0.45, 4.08);
  line('x', 0.4, -6.88, -0.95, { gaps: [[-4.7, -3.85], [-2.45, -1.6]] });
  line('x', -0.8, -6.88, -0.15, { gaps: [[-4.65, -3.8], [-1.6, -0.75]] });
  line('z', -3.4, -4.08, -0.85); line('z', -0.2, -4.08, -0.85);
  line('z', 5, -4.08, 1.93, { gaps: [[0.2, 1.1]] });
  // toit plat : sa face du dessous sert de plafond à toutes les pièces
  A(bx(12.3, 0.3, 9, -1.15, H + 0.15, 0, M.ceil), bx(4.1, 0.3, 6.8, 7.05, H + 0.15, -1.1, M.ceil), bx(1.5, 0.3, 2.2, 5.75, H + 0.15, 3.4, M.ceil));
  // huisseries et portes ouvertes
  const door = (axis, c, a, b, hinge, ang, m = M.white) => {
    const w = b - a, Q = (sx, sy, sz, u, y) => A(axis === 'x' ? bx(sx, sy, sz, u, y, c, M.plinth, false) : bx(sz, sy, sx, c, y, u, M.plinth, false));
    Q(0.05, DH, 0.13, a + 0.025, DH / 2); Q(0.05, DH, 0.13, b - 0.025, DH / 2); Q(w, 0.05, 0.13, (a + b) / 2, DH - 0.025);
    const g = new THREE.Group(); const hu = hinge > 0 ? b - 0.05 : a + 0.05; if (axis === 'x') g.position.set(hu, 0, c); else g.position.set(c, 0, hu);
    g.rotation.y = ang; g.add(bx(w - 0.1, DH - 0.06, 0.04, (-hinge * (w - 0.1)) / 2, (DH - 0.06) / 2, 0, m), bx(0.1, 0.02, 0.07, -hinge * (w - 0.22), 1.02, 0, M.steel, false)); if (axis !== 'x') g.children.forEach((k) => k.rotation.y = Math.PI / 2), g.children.forEach((k) => k.position.set(0, k.position.y, k.position.x)); A(g);
  };
  door('x', 0.4, -4.7, -3.85, 1, 0); door('x', 0.4, -2.45, -1.6, -1, 0); door('x', -0.8, -4.65, -3.8, -1, 2.9); door('x', -0.8, -1.6, -0.75, -1, 2.9); door('z', 5, 0.2, 1.1, -1, 2.95); door('z', 5, 2.55, 3.55, -1, -1.5, M.door);
  A(bx(2.6, 0.26, 0.3, 7, 2.33, 1.82, M.white)); // porte de garage enroulée
  const bell = basic(0x2ad9c0); A(bx(0.02, 0.14, 0.09, 5.13, 1.15, 2.4, M.dark, false), at(mesh(new THREE.SphereGeometry(0.018, 10, 8), bell, false), 5.145, 1.15, 2.4));

  // ---------- lampes ----------
  let nl = 0;
  const glowTex = textCanvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  const SW = (sw, circ = 'eclairage') => (out.sw[sw] ||= { on: true, level: 0, fixtures: [], lamps: [], circ, tube: false });
  const names = Object.keys(ROOMS), roomOf = (r) => names.find((k) => ROOMS[k] === r) || 'ext';
  function addLamp(sw, pos, pow, rects, col = WARM, circ) { const s = SW(sw, circ); for (const r of rects) { const i = nl++; G.uLampPos.value[i].set(pos[0], pos[1] + FL, pos[2]); G.uLampRect.value[i].set(r[0], r[1], r[2], r[3]); s.lamps.push({ i, col, pow, room: roomOf(r) }); } return s; }
  function fixture(sw, mat, max, gp, gs = 1.2, col = 0xffc98a, circ) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); sp.position.set(gp[0], gp[1], gp[2]); sp.scale.setScalar(gs); A(sp); SW(sw, circ).fixtures.push({ mat, max, sp }); }
  function pendant(sw, x, y, z, kind, pow, rects) {
    A(cy(0.006, H - y, x, (H + y) / 2, z, M.black, 6), cy(0.05, 0.02, x, H - 0.01, z, M.black, 12));
    const m = glowMat(0xf4e9d4, 0xffbe73); let s; if (kind === 'globe') s = mesh(new THREE.SphereGeometry(0.15, 24, 16), m, false); else { m.side = THREE.DoubleSide; s = mesh(new THREE.CylinderGeometry(kind === 'wide' ? 0.07 : 0.05, kind === 'wide' ? 0.3 : 0.17, kind === 'wide' ? 0.17 : 0.22, 28, 1, true), m, false); }
    s.position.set(x, y, z); A(s); fixture(sw, m, 2.2, [x, y - 0.08, z], kind === 'wide' ? 1.3 : 1); addLamp(sw, [x, y - 0.14, z], pow, rects); hit(sw, 'lamp', 0.5, 0.5, 0.5, x, y, z);
  }
  pendant('sejour', 2.4, 1.72, 0.55, 'wide', 3.6, [ROOMS.sejour, ROOMS.cuisine]); out.roomLamp.sejour = P(2.4, 1.5, 0.55);
  pendant('cuisine', 2.1, 1.7, -1.9, 'cone', 1.6, [ROOMS.cuisine, ROOMS.sejour]); pendant('cuisine', 3.1, 1.7, -1.9, 'cone', 1.6, []); out.roomLamp.cuisine = P(2.6, 1.5, -1.9);
  pendant('cellier', -1.8, 2.05, -2.4, 'globe', 2.6, [ROOMS.cellier]); out.roomLamp.cellier = P(-1.8, 1.85, -2.4);
  pendant('couloir', -4, 2.1, -0.2, 'globe', 2.3, [ROOMS.couloir]); out.roomLamp.couloir = P(-4, 1.9, -0.2);
  pendant('ch1', -5.2, 1.9, 2.5, 'wide', 2.4, [ROOMS.ch1]); pendant('ch2', -2.2, 1.9, 2.4, 'cone', 2.2, [ROOMS.ch2]); out.roomLamp.ch1 = P(-5.2, 1.7, 2.5); out.roomLamp.ch2 = P(-2.2, 1.7, 2.4);
  { const m = glowMat(0xf4e9d4, 0xffbe73); m.side = THREE.DoubleSide; A(cy(0.014, 1.5, 3.2, 0.75, 1.72, M.black, 8), cy(0.16, 0.03, 3.2, 0.015, 1.72, M.black, 20), at(mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.3, 28, 1, true), m, false), 3.2, 1.55, 1.72)); fixture('salon', m, 2, [3.2, 1.55, 1.72], 1.2); addLamp('salon', [3.2, 1.5, 1.72], 1.6, [ROOMS.sejour]); hit('salon', 'lamp', 0.5, 1.7, 0.5, 3.2, 0.85, 1.72); }
  { const m1 = glowMat(0xffffff, 0xfff1dc); A(bx(0.9, 0.05, 0.05, -4.8, 2.02, -4.03, m1, false)); fixture('sdb', m1, 2.4, [-4.8, 2, -3.95], 1.1, 0xfff1dc); addLamp('sdb', [-5, 2.1, -2.6], 3, [ROOMS.sdb], new THREE.Color(1, 0.9, 0.76)); out.roomLamp.sdb = P(-5, 2.1, -2.6); A(cy(0.09, 0.02, -5, H - 0.012, -2.6, glowMat(0xffffff, 0xfff1dc), 20));
    const m2 = glowMat(0xffffff, 0xeaf2ff); A(bx(0.06, 0.05, 1.5, 6.9, 2.3, -1, m2, false), cy(0.004, 0.2, 6.9, 2.4, -1.6, M.black, 5), cy(0.004, 0.2, 6.9, 2.4, -0.4, M.black, 5)); fixture('garage', m2, 2.6, [6.9, 2.25, -1], 1.6, 0xdfeaff); addLamp('garage', [6.9, 2.15, -1], 3.4, [ROOMS.garage], COOL).tube = true; out.roomLamp.garage = P(6.9, 2.1, -1);
    const m3 = glowMat(0xf4e9d4, 0xffbe73); for (const x of [-6.2, -4.2]) { A(cy(0.07, 0.13, x, 0.98, 0.62, m3, 14, 0.05), bx(0.05, 0.05, 0.12, x, 0.9, 0.53, M.black)); fixture('chevet', m3, 1.8, [x, 0.98, 0.68], 0.7); } addLamp('chevet', [-5.2, 1.05, 0.9], 0.9, [ROOMS.ch1]);
    const m4 = glowMat(0xf4e9d4, 0xffbe73); A(cy(0.07, 0.02, -3.1, 0.77, 3.3, M.black, 14), cy(0.008, 0.36, -3.1, 0.95, 3.3, M.black, 6), cy(0.1, 0.1, -3.02, 1.14, 3.24, m4, 16, 0.04)); fixture('bureau', m4, 1.8, [-3.02, 1.1, 3.24], 0.7); addLamp('bureau', [-3, 1.05, 3.1], 0.7, [ROOMS.ch2]); }
  { // extérieur
    const m = glowMat(0xf4e9d4, 0xffbe73); A(bx(0.07, 0.2, 0.1, 5.16, 2, 2.42, M.black), bx(0.05, 0.12, 0.07, 5.2, 1.98, 2.42, m, false)); fixture('porche', m, 2.4, [5.3, 1.95, 2.42], 1.2); addLamp('porche', [5.6, 2, 2.9], 2.6, [ROOMS.cour]);
    for (const [x, z] of [[-6.4, 7.95], [5.9, 7.95]]) { const mb = glowMat(0xf4e9d4, 0xffbe73); S(cy(0.05, 0.5, x, 0.25, z, M.black, 10), cy(0.06, 0.1, x, 0.55, z, mb, 12)); fixture('jardin', mb, 2.2, [x, 0.5, z], 1, 0xffc98a, 'piscine'); addLamp('jardin', [x, 0.7, z], 1.5, [ROOMS.jardin], WARM, 'piscine'); }
    const mo = glowMat(0x222222, 0xffc27a); S(cy(0.07, 0.08, -6.2, 0.06, 9.6, mo, 12)); fixture('jardin', mo, 3, [-6.2, 0.15, 9.6], 0.9, 0xffc98a, 'piscine'); addLamp('jardin', [-6.25, 0.5, 9.9], 2, [[-11, 7.6, -2.4, 14.5]], WARM, 'piscine');
    for (const x of [-8.2, -4.6]) { const mg = glowMat(0x222222, 0xffc27a); S(cy(0.06, 0.07, x, 0.05, 13.05, mg, 12)); fixture('jardin', mg, 3, [x, 0.14, 13.05], 0.8, 0xffc98a, 'piscine'); addLamp('jardin', [x, 0.45, 12.9], 1.5, [[-11, 11.4, -2.4, 14.5]], WARM, 'piscine'); }
    const mp = glowMat(0xffffff, 0x7ffff2); S(cy(0.12, 0.03, POOL[0] + 0.08, -0.7, pcz, mp, 16).rotateZ(Math.PI / 2)); fixture('bassin', mp, 3, [pcx, -0.1, pcz], 3.5, 0x48f0e2, 'piscine'); addLamp('bassin', [pcx, 0.6, pcz], 2.2, [ROOMS.jardin], TURQ, 'piscine');
    const ms = glowMat(0xffffff, 0xdfeaff); S(cy(0.05, 4.4, 12.6, 2.2, 9.2, M.dark, 10), bx(0.9, 0.06, 0.1, 13, 4.38, 9.2, M.dark), bx(0.4, 0.05, 0.16, 13.3, 4.34, 9.2, ms, false)); fixture('rue', ms, 2.6, [13.3, 4.25, 9.2], 2, 0xdfeaff, 'rue'); addLamp('rue', [13.3, 4.2, 9.2], 4.5, [ROOMS.rue, ROOMS.cour], COOL, 'rue');
  }

  // ---------- prises et interrupteurs ----------
  const plug = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.add(rb(0.082, 0.082, 0.012, 0.008, 0, 0, 0.006, M.white, false), at(mesh(new THREE.CircleGeometry(0.03, 24), M.plinth, false), 0, 0, 0.0125), at(mesh(new THREE.CircleGeometry(0.0042, 10), M.black, false), -0.0095, -0.004, 0.013), at(mesh(new THREE.CircleGeometry(0.0042, 10), M.black, false), 0.0095, -0.004, 0.013), cy(0.0024, 0.016, 0, 0.012, 0.018, M.steel, 8).rotateX(Math.PI / 2)); A(g); return g; };
  const sw1 = (x, y, z, ry) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; const rk = rb(0.05, 0.05, 0.008, 0.003, 0, 0, 0.015, M.white, false); rk.rotation.x = 0.12; g.add(rb(0.082, 0.082, 0.012, 0.008, 0, 0, 0.006, M.white, false), rk); A(g); return rk; };
  plug(-0.948, 0.3, 1.3, Math.PI / 2); plug(-3.2, 0.3, -0.748, 0); plug(4.3, 0.3, 4.068, Math.PI); plug(-0.948, 0.3, 3.4, Math.PI / 2); plug(-6.878, 0.3, 3.4, Math.PI / 2); plug(-1.052, 0.3, 3.6, -Math.PI / 2); plug(2.0, 1.1, -4.068, 0); plug(1.3, 1.1, -4.068, 0);
  sw1(-2.2, 1.1, -0.748, 0); const rocker = sw1(-0.948, 1.1, 0.7, Math.PI / 2); sw1(4.948, 1.1, 2.3, -Math.PI / 2); sw1(-0.6, 1.1, -0.748, 0); sw1(-5.2, 1.1, -0.748, 0);
  hit('sejour', 'switch', 0.2, 0.25, 0.25, -0.92, 1.1, 0.7);

  // ---------- séjour ----------
  const rug = bx(2.7, 0.014, 2.1, 0.95, 0.007, 2.95, M.rug, false); rug.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = v / (i % 2 ? 2.1 : 2.7); }); A(rug);
  A(rb(0.95, 0.4, 2, 0.09, 2.7, 0.22, 2.95, M.sofa), rb(0.28, 0.74, 2, 0.1, 3.2, 0.39, 2.95, M.sofa), rb(0.9, 0.3, 0.22, 0.08, 2.72, 0.42, 1.9, M.sofa), rb(0.9, 0.3, 0.22, 0.08, 2.72, 0.42, 4, M.sofa), rb(0.86, 0.16, 0.8, 0.07, 2.66, 0.48, 2.5, M.linen), rb(0.86, 0.16, 0.8, 0.07, 2.66, 0.48, 3.4, M.linen));
  for (const [x, z, m, r] of [[3, 2.2, M.terra, 0.3], [3.02, 2.9, M.petrol, -0.2], [3, 3.6, M.ocre, 0.15]]) { const c = rb(0.16, 0.42, 0.42, 0.07, x, 0.68, z, m); c.rotation.set(0, r, -0.25); A(c); }
  A(cy(0.45, 0.035, 0.95, 0.34, 2.95, M.walnut, 36), cy(0.03, 0.33, 0.72, 0.165, 2.8, M.black, 8), cy(0.03, 0.33, 1.18, 0.165, 2.8, M.black, 8), cy(0.03, 0.33, 0.95, 0.165, 3.2, M.black, 8), bx(0.3, 0.02, 0.22, 0.85, 0.37, 3, M.paper), cy(0.05, 0.09, 1.12, 0.4, 2.82, M.terracotta, 14));
  A(rb(0.42, 0.42, 2, 0.03, -0.72, 0.23, 2.95, M.walnut), bx(0.3, 0.02, 0.5, -0.7, 0.46, 2.95, M.black), bx(0.06, 0.05, 0.16, -0.7, 0.49, 2.95, M.black));
  const tvT = textCanvas(256, 144, (x) => { const g = x.createLinearGradient(0, 0, 0, 144); g.addColorStop(0, '#ffb86b'); g.addColorStop(0.55, '#ff8f6b'); g.addColorStop(0.56, '#1f7c8c'); g.addColorStop(1, '#0e3b52'); x.fillStyle = g; x.fillRect(0, 0, 256, 144); x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(170, 70, 22, Math.PI, 0); x.fill(); });
  const tvM = basic(0x000000, { map: tvT }); A(bx(0.035, 0.72, 1.26, -0.7, 0.9, 2.95, M.glassBlack), at(mesh(new THREE.PlaneGeometry(1.2, 0.66).rotateY(Math.PI / 2), tvM, false), -0.68, 0.9, 2.95));
  const boxLed = basic(0x113322); A(rb(0.2, 0.05, 0.3, 0.015, -0.72, 0.47, 3.65, M.white), at(mesh(new THREE.SphereGeometry(0.012, 8, 6), boxLed, false), -0.62, 0.47, 3.75));
  A(rb(1.9, 0.05, 0.95, 0.02, 2.4, 0.745, 0.55, M.oak)); for (const [x, z] of [[1.6, 0.2], [3.2, 0.2], [1.6, 0.9], [3.2, 0.9]]) A(bx(0.06, 0.72, 0.06, x, 0.36, z, M.oak));
  for (const [x, z, r] of [[1.95, -0.18, 0], [2.85, -0.18, 0], [1.95, 1.28, Math.PI], [2.85, 1.28, Math.PI]]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = r; c.add(rb(0.44, 0.05, 0.44, 0.02, 0, 0.46, 0, M.terra), rb(0.44, 0.42, 0.05, 0.02, 0, 0.7, -0.2, M.black)); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) c.add(cy(0.015, 0.45, a, 0.225, b, M.black, 6)); A(c); }
  A(cy(0.11, 0.05, 2.4, 0.795, 0.55, M.terracotta, 18), rb(0.3, 0.78, 0.9, 0.02, 4.78, 0.39, 1.75, M.oak), cy(0.07, 0.16, 4.78, 0.86, 1.95, M.white, 14), bx(0.02, 0.5, 0.4, 4.94, 1.5, 1.75, M.petrol, false));
  const blob = (r, x, y, z) => { const g = new THREE.IcosahedronGeometry(r, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.16 * Math.sin((a * 9) / r + 1.3) * Math.sin((b * 8) / r + 0.6) + 0.1 * Math.sin((c * 11) / r + a * 4); p.setXYZ(i, a * k, b * k, c * k); } return g.translate(x, y, z); };
  const crown = (parts) => { const g = mergeVertices(mergeGeometries(parts), 1e-4); g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.9 + p.getZ(i) * 0.5; uv[i * 2 + 1] = p.getY(i) * 0.9; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
  const potG = crown([blob(0.3, 0, 0.85, 0), blob(0.22, 0.18, 0.62, 0.1), blob(0.2, -0.16, 0.66, -0.08), blob(0.18, 0.02, 1.12, -0.05)]);
  const plant = (x, z, s = 1) => { const g = new THREE.Group(); g.add(cy(0.16, 0.34, 0, 0.17, 0, M.terracotta, 16, 0.2), mesh(potG, M.plant)); g.position.set(x, 0, z); g.scale.setScalar(s); A(g); };
  plant(-0.55, 4.0, 1.1); plant(4.7, -0.35, 0.8); plant(-6.6, 0.05, 0.7); plant(-1.5, 2.2, 0.75); plant(0.1, 4.0, 0.7);

  // ---------- cuisine ----------
  A(rb(3.9, 0.86, 0.6, 0.02, 2.95, 0.43, -3.78, M.sage), rb(3.94, 0.04, 0.64, 0.01, 2.95, 0.88, -3.78, M.top), rb(0.56, 0.02, 0.42, 0.01, 2.3, 0.905, -3.78, M.steel), cy(0.012, 0.26, 2.3, 1.03, -4, M.steel, 8), rb(0.9, 0.7, 0.34, 0.02, 0.98, 1.8, -3.9, M.sage), rb(0.9, 0.7, 0.34, 0.02, 3.75, 1.8, -3.9, M.sage));
  A(rb(0.62, 2.05, 0.66, 0.03, 0.14, 1.025, -3.74, M.steel), bx(0.02, 1.1, 0.02, 0.46, 1.3, -3.5, M.dark), rb(0.62, 2.05, 0.62, 0.03, 0.14, 1.025, -3.08, M.sage));
  const ovenM = glowMat(0x0b0c0f, 0xff8a2c, { roughness: 0.2 }); A(rb(0.02, 0.44, 0.5, 0.01, 0.455, 1.2, -3.08, ovenM), bx(0.02, 0.03, 0.46, 0.47, 1.47, -3.08, M.steel));
  A(bx(0.012, 0.21, 0.15, 0.455, 1.5, -3.86, M.paper, false), bx(0.012, 0.1, 0.14, 0.455, 1.22, -3.72, M.ocre, false), bx(0.012, 0.11, 0.11, 0.455, 1.3, -3.9, M.petrol, false));
  A(rb(2.1, 0.86, 0.92, 0.02, 2.6, 0.43, -1.9, M.sage), rb(2.2, 0.04, 1, 0.01, 2.6, 0.88, -1.9, M.top), rb(0.62, 0.012, 0.5, 0.005, 2.85, 0.906, -1.95, M.glassBlack));
  const rings = [[2.7, -2.08, 0.085], [3, -2.08, 0.065], [2.85, -1.82, 0.1]].map(([x, z, r]) => { const m = basic(0x000000), o = mesh(new THREE.RingGeometry(r * 0.55, r, 32).rotateX(-Math.PI / 2), m, false); o.position.set(x, 0.914, z); A(o); return m; });
  A(cy(0.11, 0.12, 2.85, 0.975, -1.82, M.steel, 24), cy(0.012, 0.02, 2.99, 1.0, -1.82, M.black, 6).rotateZ(Math.PI / 2), cy(0.09, 0.07, 2.0, 0.94, -1.75, M.terracotta, 16));
  for (const z of [-2.2, -1.6]) A(cy(0.17, 0.04, 4.05, 0.66, z, M.oak, 20), cy(0.02, 0.64, 4.05, 0.32, z, M.black, 8), cy(0.15, 0.015, 4.05, 0.01, z, M.black, 20));
  A(rb(0.86, 0.27, 0.2, 0.05, 4.4, 2.22, -3.97, M.white)); const flap = bx(0.8, 0.012, 0.09, 4.4, 2.095, -3.87, M.white, false); A(flap);
  S(rb(0.82, 0.6, 0.32, 0.03, -3.75, 0.36, 4.5, M.white), at(mesh(new THREE.RingGeometry(0.2, 0.23, 28), M.dark, false), -3.75, 0.36, 4.665));

  // ---------- cellier : tableau, ballon, machines ----------
  const TAB = [['DIFF. 30 mA', 'LUMIÈRES', 'LUMIÈRES', 'PRISES', 'PRISES', 'PRISES', 'VOLETS', 'SONNETTE'], ['DIFF. 30 mA', 'PLAQUES', 'FOUR', 'LAVE-LINGE', 'LAVE-V.', 'SÈCHE-L.', 'CHAUFFE-EAU', ''], ['DIFF. 30 mA', 'BORNE', 'CLIM', 'PISCINE', 'JARDIN', 'PORTAIL', 'PARAFOUDRE', '']], AMP = [['40 A', '10', '10', '16', '16', '16', '10', '2'], ['40 A', '32', '20', '20', '20', '20', '20', ''], ['63 A', '32', '20', '16', '16', '10', '', '']];
  const tabT = textCanvas(1024, 1536, (x) => {
    x.scale(2, 2); x.fillStyle = '#f4f2ec'; x.fillRect(0, 0, 512, 768); x.textAlign = 'center';
    for (let r = 0; r < 3; r++) { const y = 46 + r * 240; x.fillStyle = '#d3d0c8'; x.fillRect(26, y, 460, 176); x.fillStyle = '#fffef9'; x.fillRect(26, y - 26, 460, 22); x.strokeStyle = '#d9d5cb'; x.lineWidth = 1; x.strokeRect(26.5, y - 25.5, 459, 21);
      for (let i = 0; i < 8; i++) { const wide = i === 0, u = wide ? 34 : 98 + (i - 1) * 55, w = wide ? 58 : 49; if (!TAB[r][i] && !wide) { x.fillStyle = '#e4e1d9'; x.fillRect(u, y + 8, w, 160); continue; }
        x.fillStyle = '#fbfaf6'; x.fillRect(u, y + 8, w, 160); x.strokeStyle = '#bdb9af'; x.strokeRect(u + 0.5, y + 8.5, w - 1, 159); x.fillStyle = '#ecebe6'; x.fillRect(u + w / 2 - 13, y + 58, 26, 58); x.strokeStyle = '#c9c5bb'; x.strokeRect(u + w / 2 - 12.5, y + 58.5, 25, 57);
        x.fillStyle = '#30343c'; x.font = '700 6.5px sans-serif'; x.fillText(TAB[r][i], u + w / 2, y - 11, w - 3); x.font = '700 9px sans-serif'; x.fillStyle = wide ? '#2a62d9' : '#30343c'; x.fillText(AMP[r][i], u + w / 2, y + 30); x.fillStyle = '#9a9ea6'; x.font = '500 5px sans-serif'; x.fillText(wide ? '30 mA  type A' : 'C  230 V', u + w / 2, y + 150);
        if (wide) { x.fillStyle = '#f2cf1d'; x.fillRect(u + 6, y + 126, 16, 12); x.fillStyle = '#22262e'; x.font = '700 8px sans-serif'; x.fillText('T', u + 14, y + 135.5); } }
    }
    x.fillStyle = '#8a8f98'; x.font = '600 7px sans-serif'; x.textAlign = 'left'; x.fillText('MARCHETTI ÉLECTRICITÉ  04 65 71 80 12  POSÉ EN 2024', 28, 752);
  });
  A(rb(0.56, 0.84, 0.13, 0.015, -1.4, 1.5, -4.01, M.white), at(mesh(new THREE.PlaneGeometry(0.5, 0.75), basic(0xd6d6d6, { map: tabT }), false), -1.4, 1.5, -3.944));
  const tabLed = basic(0x2ad9c0); A(at(mesh(new THREE.SphereGeometry(0.01, 10, 8), tabLed, false), -1.19, 1.86, -3.94));
  const levM = std({ color: 0x23262d, roughness: 0.45 }), levB = std({ color: 0x2a62d9, roughness: 0.45 }), tx = (px) => -1.65 + (px / 512) * 0.5, ty = (py) => 1.875 - (py / 768) * 0.75; let difLever;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { if (!TAB[r][i]) continue; const wide = i === 0, u = wide ? 34 : 98 + (i - 1) * 55, w = wide ? 58 : 49, l = rb(wide ? 0.02 : 0.016, 0.03, 0.016, 0.004, tx(u + w / 2), ty(46 + r * 240 + 76), -3.934, wide ? levB : levM, false); A(l); if (wide && r === 0) difLever = l; }
  const levY = difLever.position.y;
  hit('tableau', 'tableau', 0.7, 1, 0.3, -1.4, 1.5, -3.95);
  A(cy(0.29, 1.45, -0.6, 1.0, -3.74, M.white, 28), cy(0.29, 0.06, -0.6, 0.24, -3.74, M.dark, 28), cy(0.02, 0.5, -0.48, 2.25, -3.74, M.copper, 8), cy(0.02, 0.5, -0.72, 2.25, -3.74, M.copper, 8));
  const balLed = basic(0x113322); A(at(mesh(new THREE.SphereGeometry(0.018, 8, 6), balLed, false), -0.6, 0.55, -3.45));
  const drum = new THREE.Group();
  for (const [z, d] of [[-3.55, 1], [-2.9, 0]]) { A(rb(0.6, 0.86, 0.6, 0.03, -3.05, 0.43, z, M.white), at(mesh(new THREE.RingGeometry(0.15, 0.2, 28).rotateY(Math.PI / 2), M.steel, false), -2.745, 0.42, z)); if (d) { drum.position.set(-2.75, 0.42, z); drum.add(mesh(new THREE.CircleGeometry(0.15, 24).rotateY(Math.PI / 2), M.glassBlack, false), bx(0.01, 0.1, 0.07, 0.004, 0.06, 0, M.petrol, false), bx(0.01, 0.06, 0.1, 0.004, -0.05, 0.05, M.linen, false)); A(drum); } else A(at(mesh(new THREE.CircleGeometry(0.15, 24).rotateY(Math.PI / 2), M.glassBlack, false), -2.748, 0.42, z)); }
  const lingeLed = basic(0x113322); A(at(mesh(new THREE.SphereGeometry(0.014, 8, 6), lingeLed, false), -2.74, 0.78, -3.38));
  A(rb(0.5, 0.32, 0.36, 0.05, -2.95, 0.16, -1.5, M.linen), bx(0.3, 0.02, 1.4, -0.42, 1.0, -2.1, M.oak), bx(0.3, 0.02, 1.4, -0.42, 0.55, -2.1, M.oak), bx(0.3, 0.02, 1.4, -0.42, 1.45, -2.1, M.oak), rb(0.24, 0.2, 0.3, 0.02, -0.42, 1.11, -2.4, M.petrol), rb(0.24, 0.24, 0.3, 0.02, -0.42, 0.68, -1.9, M.ocre), rb(0.22, 0.16, 0.26, 0.02, -0.42, 1.09, -1.7, M.paper), rb(0.24, 0.2, 0.4, 0.02, -0.42, 1.56, -2.2, M.terra));

  // ---------- salle de bains ----------
  A(rb(0.95, 0.05, 1.5, 0.02, -6.4, 0.025, -3.35, M.white), bx(0.02, 2, 1.5, -5.92, 1, -3.35, M.glass, false), cy(0.012, 1.3, -6.82, 1.45, -3.6, M.steel, 8), cy(0.1, 0.02, -6.7, 2.1, -3.6, M.steel, 16));
  A(rb(1.3, 0.42, 0.48, 0.02, -4.8, 0.62, -3.86, M.walnut), rb(1.34, 0.05, 0.5, 0.01, -4.8, 0.855, -3.86, M.white), rb(0.5, 0.1, 0.34, 0.04, -4.8, 0.92, -3.86, M.white), cy(0.012, 0.18, -4.8, 1.0, -4.02, M.steel, 8), bx(1.1, 0.8, 0.02, -4.8, 1.5, -4.065, M.glass, false), bx(1.14, 0.84, 0.014, -4.8, 1.5, -4.07, M.frame, false));
  const towM = glowMat(0xf0efec, 0xff7a3c); A(bx(0.03, 1.2, 0.03, -6.84, 1.1, -1.85, towM), bx(0.03, 1.2, 0.03, -6.84, 1.1, -1.35, towM)); for (let i = 0; i < 9; i++) A(bx(0.025, 0.025, 0.5, -6.84, 0.56 + i * 0.135, -1.6, towM));
  const towLed = basic(0x113322); A(at(mesh(new THREE.SphereGeometry(0.014, 8, 6), towLed, false), -6.82, 0.44, -1.38), rb(0.05, 0.5, 0.42, 0.02, -6.78, 1.25, -1.6, M.petrol));
  A(rb(0.38, 0.4, 0.56, 0.08, -3.75, 0.2, -3.2, M.white), rb(0.36, 0.5, 0.16, 0.04, -3.55, 0.6, -3.2, M.white), rb(0.7, 0.015, 0.5, 0.005, -5.3, 0.008, -2.6, M.linen, false));
  // volumes de sécurité autour de la douche
  const vol = (c, o) => basic(c, { transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), vm0 = vol(0xe0352b), vm1 = vol(0xf08a1e), vm2 = vol(0xf2cf1d);
  const vols = [at(mesh(box(0.93, 0.1, 1.48), vm0, false), -6.4, 0.1, -3.35), at(mesh(box(0.93, 2.1, 1.48), vm1, false), -6.4, 1.2, -3.35), at(mesh(box(1.54, 2.24, 2.08), vm2, false), -6.1, 1.13, -3.05)]; vols.forEach((m, i) => { m.renderOrder = 6 + i; m.receiveShadow = false; A(m); });
  out.labels.v0 = P(-6.4, 0.2, -2.75); out.labels.v1 = P(-6.4, 1.75, -2.9); out.labels.v2 = P(-5.45, 1.25, -2.15);

  // ---------- couloir, chambres, bureau ----------
  A(bx(4.4, 0.012, 0.7, -3.8, 0.006, -0.2, M.terra, false), rb(0.3, 0.72, 0.9, 0.02, -6.75, 0.36, -0.2, M.oak), cy(0.07, 0.2, -6.75, 0.82, -0.05, M.white, 14), bx(0.4, 0.5, 0.02, -5.6, 1.5, 0.342, M.paper, false), bx(0.3, 0.4, 0.02, -3.1, 1.5, 0.342, M.petrol, false));
  A(rb(1.7, 0.3, 2.05, 0.06, -5.2, 0.27, 1.6, M.linen), rb(1.72, 0.12, 2.08, 0.03, -5.2, 0.08, 1.6, M.oak), rb(1.76, 0.95, 0.1, 0.04, -5.2, 0.55, 0.53, M.grey), rb(1.72, 0.1, 1.1, 0.04, -5.2, 0.44, 2.05, M.ocre), rb(0.62, 0.14, 0.4, 0.06, -5.6, 0.48, 0.85, M.white), rb(0.62, 0.14, 0.4, 0.06, -4.8, 0.48, 0.85, M.white));
  for (const x of [-6.35, -4.05]) A(rb(0.42, 0.42, 0.38, 0.02, x, 0.21, 0.72, M.oak));
  A(rb(0.5, 0.8, 1.5, 0.02, -3.72, 0.4, 3.2, M.oak), bx(2.2, 0.012, 1.5, -5.2, 0.006, 2.9, M.linen, false), bx(0.02, 1.9, 0.5, -6.84, 1.1, 1.25, M.terra, false), bx(0.02, 1.9, 0.5, -6.84, 1.1, 3.15, M.terra, false));
  A(rb(0.62, 0.04, 1.5, 0.015, -3.03, 0.74, 2.7, M.oak), bx(0.04, 0.72, 0.04, -3.28, 0.36, 2, M.black), bx(0.04, 0.72, 0.04, -2.78, 0.36, 2, M.black), bx(0.04, 0.72, 0.04, -3.28, 0.36, 3.4, M.black), bx(0.04, 0.72, 0.04, -2.78, 0.36, 3.4, M.black));
  const monM = basic(0x000000, { map: textCanvas(160, 100, (x) => { x.fillStyle = '#10202c'; x.fillRect(0, 0, 160, 100); x.fillStyle = '#2a62d9'; x.fillRect(10, 10, 46, 80); x.fillStyle = '#e9e4d8'; for (let i = 0; i < 6; i++) x.fillRect(66, 12 + i * 13, 50 + ((i * 37) % 34), 6); }) });
  A(rb(0.03, 0.36, 0.6, 0.01, -3.22, 1.07, 2.6, M.glassBlack), bx(0.02, 0.12, 0.05, -3.24, 0.84, 2.6, M.black), bx(0.14, 0.012, 0.2, -3.2, 0.766, 2.6, M.black), at(mesh(new THREE.PlaneGeometry(0.56, 0.32).rotateY(Math.PI / 2), monM, false), -3.2, 1.07, 2.6));
  A(rb(0.46, 0.08, 0.46, 0.03, -2.42, 0.46, 2.6, M.petrol), rb(0.06, 0.46, 0.44, 0.02, -2.2, 0.72, 2.6, M.petrol), cy(0.025, 0.4, -2.42, 0.22, 2.6, M.black, 8), cy(0.22, 0.02, -2.42, 0.02, 2.6, M.black, 16), rb(1.9, 0.3, 0.82, 0.07, -2.2, 0.2, 0.95, M.navy), rb(1.9, 0.44, 0.14, 0.05, -2.2, 0.48, 0.58, M.navy), rb(0.4, 0.14, 0.4, 0.06, -2.9, 0.42, 0.95, M.terra));

  // ---------- garage : compteur, disjoncteur de branchement, établi ----------
  const cptT = textCanvas(400, 640, (x) => { x.fillStyle = '#b9d23c'; x.fillRect(0, 0, 400, 640); x.fillStyle = '#c6dc55'; x.fillRect(0, 0, 400, 150); x.fillStyle = '#a9c230'; x.fillRect(0, 470, 400, 170); x.strokeStyle = '#93aa25'; x.lineWidth = 3; x.strokeRect(1.5, 470, 397, 168);
    x.fillStyle = '#0f1a12'; x.fillRect(80, 180, 240, 110); x.fillStyle = '#b9f27c'; x.font = '700 44px monospace'; x.fillText('02 245', 96, 236); x.font = '700 20px monospace'; x.fillText('kWh   BASE   9 kVA', 96, 272);
    for (const u of [150, 250]) { x.fillStyle = '#8fa524'; x.beginPath(); x.arc(u, 370, 30, 0, 7); x.fill(); x.fillStyle = '#d7e889'; x.beginPath(); x.arc(u, 367, 26, 0, 7); x.fill(); } x.fillStyle = '#5c6c12'; x.font = '700 34px sans-serif'; x.textAlign = 'center'; x.fillText('−', 150, 378); x.fillText('+', 250, 379);
    x.fillStyle = '#ff7a2a'; x.beginPath(); x.arc(340, 110, 9, 0, 7); x.fill(); x.fillStyle = '#5c6c12'; x.font = '600 17px sans-serif'; x.fillText('COMPTEUR COMMUNICANT', 200, 560); x.font = '500 14px sans-serif'; x.fillText('230 V   50 Hz   60 A', 200, 590); });
  const djT = textCanvas(400, 460, (x) => { x.fillStyle = '#eceae4'; x.fillRect(0, 0, 400, 460); x.strokeStyle = '#cfccc3'; x.lineWidth = 3; x.strokeRect(14, 14, 372, 432); x.fillStyle = '#d9d6ce'; x.fillRect(150, 120, 100, 170); x.fillStyle = '#30343c'; x.font = '700 30px sans-serif'; x.textAlign = 'center'; x.fillText('I', 200, 104); x.fillText('O', 200, 326);
    x.fillStyle = '#2a62d9'; x.beginPath(); x.arc(320, 360, 22, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '700 22px sans-serif'; x.fillText('T', 320, 368); x.fillStyle = '#30343c'; x.font = '700 20px sans-serif'; x.fillText('45 A', 90, 360); x.font = '500 14px sans-serif'; x.fillText('500 mA  type S', 90, 386); x.fillText('DISJONCTEUR DE BRANCHEMENT', 200, 56); });
  A(bx(0.03, 1.1, 0.62, 8.665, 1.35, 0.9, M.oak), rb(0.09, 0.34, 0.22, 0.02, 8.61, 1.55, 0.9, std({ color: 0xb8d23a, roughness: 0.6 })), at(mesh(new THREE.PlaneGeometry(0.2, 0.32).rotateY(-Math.PI / 2), basic(0xc4c4c4, { map: cptT }), false), 8.5635, 1.55, 0.9),
    rb(0.09, 0.3, 0.26, 0.02, 8.61, 1.1, 0.9, M.white), at(mesh(new THREE.PlaneGeometry(0.24, 0.28).rotateY(-Math.PI / 2), basic(0xcfcfcf, { map: djT }), false), 8.5635, 1.1, 0.9), rb(0.03, 0.07, 0.05, 0.008, 8.552, 1.13, 0.9, M.black, false));
  A(rb(1.9, 0.05, 0.6, 0.01, 6.3, 0.9, -3.76, M.oak), bx(0.06, 0.88, 0.06, 5.45, 0.44, -3.55, M.black), bx(0.06, 0.88, 0.06, 7.15, 0.44, -3.55, M.black), bx(1.9, 0.6, 0.02, 6.3, 1.5, -4.06, M.walnut), rb(0.3, 0.2, 0.2, 0.02, 5.8, 1.03, -3.8, M.terra), rb(0.4, 0.14, 0.24, 0.02, 6.8, 1.0, -3.8, M.dark), rb(0.7, 0.86, 0.66, 0.03, 8.35, 0.43, -3.7, M.white));
  A(bx(0.4, 0.03, 1.8, 5.28, 0.9, -2.3, M.oak), bx(0.4, 0.03, 1.8, 5.28, 0.45, -2.3, M.oak), bx(0.4, 0.03, 1.8, 5.28, 1.35, -2.3, M.oak), rb(0.3, 0.3, 0.4, 0.02, 5.28, 1.07, -2.7, M.petrol), rb(0.3, 0.26, 0.5, 0.02, 5.28, 0.6, -2, M.terra), rb(0.3, 0.22, 0.34, 0.02, 5.28, 1.48, -1.8, M.dark), rb(0.3, 0.24, 0.4, 0.02, 5.28, 0.16, -2.8, M.paper));
  out.labels.linky = P(8.56, 1.8, 0.9); out.labels.disj = P(8.56, 0.9, 0.9);

  // ---------- cour : coffret, voiture, borne ----------
  { const cm = std({ color: 0xcfcabb, roughness: 0.75 }), cd = std({ color: 0xbfbaaa, roughness: 0.6 });
    const stick = basic(0xdddddd, { map: textCanvas(96, 96, (x) => { x.fillStyle = '#f2cf1d'; x.fillRect(0, 0, 96, 96); x.strokeStyle = '#14161b'; x.lineWidth = 6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(48, 12); x.lineTo(86, 80); x.lineTo(10, 80); x.closePath(); x.stroke(); x.fillStyle = '#14161b'; x.beginPath(); x.moveTo(52, 30); x.lineTo(38, 54); x.lineTo(48, 54); x.lineTo(42, 72); x.lineTo(60, 46); x.lineTo(50, 46); x.closePath(); x.fill(); }) });
    S(rb(0.27, 0.5, 0.46, 0.02, 11.9, 0.25, 2.4, M.stone), rb(0.25, 0.62, 0.42, 0.03, 11.9, 0.81, 2.4, cm), rb(0.29, 0.03, 0.46, 0.012, 11.9, 1.13, 2.4, cm), rb(0.016, 0.52, 0.34, 0.006, 12.028, 0.8, 2.4, cd, false),
      at(mesh(new THREE.PlaneGeometry(0.1, 0.1).rotateY(Math.PI / 2), stick, false), 12.038, 0.93, 2.4), cy(0.013, 0.012, 12.04, 0.7, 2.27, M.steel, 10).rotateZ(Math.PI / 2), bx(0.004, 0.012, 0.3, 12.037, 0.6, 2.4, M.dark, false), bx(0.004, 0.012, 0.3, 12.037, 0.57, 2.4, M.dark, false));
    out.labels.coffret = V(12, 1.22, 2.4); }
  const car = new THREE.Group(); car.position.set(8.4, 0.03, 6.5); car.rotation.y = Math.PI / 2;
  const portM = basic(0x113322);
  { const pr = [], arc = (uc) => { for (let a = Math.PI; a >= -0.001; a -= Math.PI / 14) pr.push([uc + 0.45 * Math.cos(a), 0.3 + 0.45 * Math.sin(a)]); };
    pr.push([-2, 0.28]); arc(-1.32); arc(1.32); pr.push([2, 0.28]);
    new THREE.CatmullRomCurve3([[2.04, 0.46], [2.05, 0.82], [1.95, 0.96], [1.62, 1.28], [1, 1.39], [0.1, 1.4], [-0.5, 1.33], [-1.06, 0.95], [-1.78, 0.83], [-2.03, 0.7], [-2.06, 0.46]].map(([u, y]) => V(u, y, 0)), false, 'catmullrom', 0.5).getPoints(48).forEach((q) => pr.push([q.x, q.y]));
    const body = new THREE.ExtrudeGeometry(new THREE.Shape(pr.map(([u, y]) => new THREE.Vector2(u, y))), { depth: 1.58, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.08, bevelSegments: 4 }).translate(0, 0, -0.79).rotateY(-Math.PI / 2);
    const gl = std({ color: 0x0b0f14, roughness: 0.08, metalness: 0.6, side: THREE.DoubleSide, envMapIntensity: 1.4 });
    const side = new THREE.ShapeGeometry(new THREE.Shape([[-0.98, 0.99], [-0.5, 1.3], [0.98, 1.35], [1.56, 1.25], [1.82, 1], [-0.98, 0.99]].map(([u, y]) => new THREE.Vector2(u, y)))).rotateY(-Math.PI / 2);
    car.add(mesh(body, M.car), at(mesh(side, gl, false), 0.873, 0, 0), at(mesh(side, gl, false), -0.873, 0, 0));
    for (const sx of [0.876, -0.876]) car.add(bx(0.008, 0.33, 0.07, sx, 1.15, 0.26, M.car, false), bx(0.006, 0.006, 1.5, sx, 0.62, 0.2, M.dark, false), bx(0.012, 0.03, 0.13, sx, 0.9, 0.62, M.steel, false), bx(0.012, 0.03, 0.13, sx, 0.9, -0.5, M.steel, false));
    const ws = mesh(new THREE.PlaneGeometry(1.42, 0.62), gl, false); ws.rotation.x = 0.975; ws.position.set(0, 1.202, -0.835); const rw = mesh(new THREE.PlaneGeometry(1.4, 0.4), gl, false); rw.rotation.x = -0.77; rw.position.set(0, 1.185, 1.845); car.add(ws, rw);
    car.add(rb(0.36, 0.07, 0.05, 0.02, 0.5, 0.74, -2.105, basic(0xcdd6e6), false), rb(0.36, 0.07, 0.05, 0.02, -0.5, 0.74, -2.105, basic(0xcdd6e6), false), rb(1.36, 0.05, 0.05, 0.02, 0, 0.86, 2.1, basic(0x7a1014), false), bx(0.5, 0.11, 0.02, 0, 0.56, 2.125, M.paper, false), bx(1.1, 0.12, 0.03, 0, 0.42, -2.12, M.dark, false));
    for (const x of [-0.8, 0.8]) for (const z of [-1.32, 1.32]) { const w = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 32).rotateZ(Math.PI / 2), M.tire); w.position.set(x, 0.33, z); const hb = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.225, 20).rotateZ(Math.PI / 2), M.steel); hb.position.copy(w.position); const cp = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.235, 12).rotateZ(Math.PI / 2), M.dark); cp.position.copy(w.position); car.add(w, hb, cp); }
    car.add(at(mesh(new THREE.CircleGeometry(0.05, 18).rotateY(Math.PI / 2), portM, false), 0.878, 0.66, -1.9)); S(car); }
  const ringM = basic(0x113322); S(rb(0.13, 0.42, 0.3, 0.04, 5.2, 1.36, 3.85, M.dark), at(mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 28).rotateY(Math.PI / 2), ringM, false), 5.272, 1.39, 3.85));
  const cabM = glowMat(0x15171c, 0x2ad9c0, { roughness: 0.6 }); S(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(5.24, 1.16, 3.85), V(5.4, 0.5, 4.1), V(5.75, 0.07, 4.6), V(6.1, 0.07, 5.1), V(6.38, 0.36, 5.46), V(6.5, 0.69, 5.6)]), 48, 0.022, 8), cabM));
  out.labels.borne = V(5.3, 1.75, 3.85);

  // ---------- traces de chantier : escabeau, caisse, couronnes de fil ----------
  { const lad = new THREE.Group(); lad.position.set(-2.35, 0, -3.45); lad.rotation.y = 0.5;
    for (const sx of [-0.2, 0.2]) { const f = bx(0.03, 1.32, 0.05, sx, 0.64, 0.16, M.steel); f.rotation.x = -0.24; const b = bx(0.03, 1.32, 0.03, sx, 0.64, -0.2, M.steel); b.rotation.x = 0.3; lad.add(f, b); }
    for (let i = 0; i < 4; i++) lad.add(bx(0.4, 0.025, 0.11, 0, 0.26 + i * 0.27, 0.25 - i * 0.066, M.steel)); lad.add(rb(0.44, 0.03, 0.26, 0.01, 0, 1.27, 0, M.dark)); A(lad);
    A(rb(0.46, 0.2, 0.22, 0.02, -1.95, 0.1, -2.7, std({ color: 0xc23a2b, roughness: 0.5 })), rb(0.48, 0.03, 0.24, 0.01, -1.95, 0.21, -2.7, M.dark), bx(0.2, 0.05, 0.03, -1.95, 0.25, -2.7, M.dark));
    [[WIRE.phase, 0], [WIRE.neutre, 0.045], [WIRE.terre, 0.09]].forEach(([c, y]) => A(at(mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 28).rotateX(Math.PI / 2), std({ color: c, roughness: 0.45 })), -3.05, 0.885 + y, -2.9)));
  }

  // ---------- jardin ----------
  S(rb(1.7, 0.04, 0.95, 0.015, -4.6, 0.76, 5.9, M.deck)); for (const [x, z] of [[-5.3, 5.55], [-3.9, 5.55], [-5.3, 6.25], [-3.9, 6.25]]) S(bx(0.05, 0.72, 0.05, x, 0.38, z, M.black));
  for (const [x, z, r] of [[-5.1, 5.2, 0], [-4.1, 5.2, 0], [-5.1, 6.6, Math.PI], [-4.1, 6.6, Math.PI]]) { const c = new THREE.Group(); c.position.set(x, 0.04, z); c.rotation.y = r; c.add(rb(0.46, 0.05, 0.46, 0.02, 0, 0.44, 0, M.white), rb(0.46, 0.4, 0.05, 0.02, 0, 0.66, -0.2, M.white), bx(0.04, 0.44, 0.04, -0.18, 0.22, -0.18, M.white), bx(0.04, 0.44, 0.04, 0.18, 0.22, -0.18, M.white), bx(0.04, 0.44, 0.04, -0.18, 0.22, 0.18, M.white), bx(0.04, 0.44, 0.04, 0.18, 0.22, 0.18, M.white)); S(c); }
  for (const z of [9.5, 11]) { const l = new THREE.Group(); l.position.set(6.3, 0.04, z); l.rotation.y = -0.12; l.add(rb(0.7, 0.08, 1.5, 0.03, 0, 0.26, 0.15, M.linen), rb(0.7, 0.08, 0.6, 0.03, 0, 0.44, -0.78, M.linen), bx(0.6, 0.22, 0.05, 0, 0.11, 0.7, M.oak), bx(0.6, 0.22, 0.05, 0, 0.11, -0.4, M.oak)); l.children[1].rotation.x = 0.6; S(l); }
  { const p = new THREE.Group(); p.position.set(7.4, 0, 10.3); p.add(cy(0.03, 2.4, 0, 1.2, 0, M.oak, 8), at(mesh(new THREE.ConeGeometry(1.25, 0.42, 8, 1, true), std({ color: 0xede4d3, roughness: 1, side: THREE.DoubleSide })), 0, 2.3, 0)); S(p); }
  const pump = basic(0x113322); S(rb(1, 0.8, 0.7, 0.04, 5.2, 0.42, 13.3, M.wallExt), bx(0.5, 0.3, 0.02, 5.2, 0.5, 12.94, M.dark, false), at(mesh(new THREE.SphereGeometry(0.02, 8, 6), pump, false), 5.55, 0.7, 12.94));
  const olG = crown([blob(1.25, 0, 3, 0), blob(1, 0.9, 2.6, 0.3), blob(0.95, -0.85, 2.7, -0.4), blob(0.85, 0.2, 3.7, -0.3), blob(0.8, -0.3, 2.5, 0.8)]);
  const ol = new THREE.Group(); ol.position.set(-6.3, 0, 10.8); ol.add(cy(0.2, 1.3, 0, 0.65, 0, M.trunk, 9, 0.14), cy(0.11, 1, 0.25, 1.7, 0.1, M.trunk, 7, 0.08), cy(0.1, 1, -0.28, 1.7, -0.1, M.trunk, 7, 0.07), mesh(olG, M.olive), cy(1.3, 0.03, 0, 0.015, 0, M.gravel, 28)); ol.children[1].rotation.z = -0.45; ol.children[2].rotation.z = 0.5; S(ol);
  const cyG = new THREE.ConeGeometry(0.55, 4.6, 10, 6); { const p = cyG.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.12 * Math.sin(b * 5 + a * 7) * Math.sin(c * 9 + b * 3); p.setXYZ(i, a * k, b, c * k); } cyG.computeVertexNormals(); }
  for (const [x, z, s] of [[-9.8, -5.6, 1], [-9.9, -2.6, 0.85], [-9.6, 0.6, 1.08], [10.6, -6.2, 0.9], [-9.7, 13.2, 0.8], [9.8, 13.2, 0.95], [-10, 6, 0.9]]) S(at(mesh(cyG, M.cypress), x, 2.3 * s, z), cy(0.08, 0.4, x, 0.1, z, M.trunk, 6)), scene.children[scene.children.length - 2].scale.setScalar(s);
  const lav = new THREE.SphereGeometry(0.34, 12, 8), r = rng(4);
  for (let x = -10.2; x < -2.6; x += 0.62) { const m = at(mesh(lav, M.lavender), x, 0.2, 13.75 + r() * 0.12); m.scale.set(1, 0.72 + r() * 0.3, 1); S(m); }
  for (const [x, z] of [[8.6, 12.9], [10, 13.3], [9.4, 11.8]]) { const m = at(mesh(lav, M.plant), x, 0.25, z); m.scale.set(1.5, 1.1, 1.5); S(m); }
  // camionnette dans la rue
  const van = new THREE.Group(); van.position.set(14.2, 0.03, 0.2); van.rotation.y = Math.PI / 2;
  const prof = new THREE.Shape([[-2.5, 0.35], [2.45, 0.35], [2.45, 1.05], [2.1, 1.2], [1.55, 2.1], [-2.5, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  van.add(mesh(new THREE.ExtrudeGeometry(prof, { depth: 1.8, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.9), M.van), bx(0.8, 0.55, 1.92, 1.05, 1.62, 0, M.glassBlack));
  for (const x of [-1.6, 1.55]) for (const z of [-0.88, 0.88]) van.add(at(mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20).rotateX(Math.PI / 2), M.tire), x, 0.36, z));
  const logo = textCanvas(700, 240, (x) => { x.fillStyle = '#f3f1ec'; x.fillRect(0, 0, 700, 240); x.fillStyle = '#e0352b'; x.fillRect(36, 70, 26, 110); x.fillStyle = '#2a62d9'; x.fillRect(70, 70, 26, 110); x.fillStyle = '#6fb52c'; x.fillRect(104, 70, 26, 110); x.fillStyle = '#f2cf1d'; for (let i = 0; i < 4; i++) x.fillRect(104, 76 + i * 28, 26, 12); x.fillStyle = '#14161b'; x.font = FONT(70, 700); x.fillText('Marchetti', 160, 116); x.font = FONT(40, 500); x.fillText('Électricité, Nice', 162, 166); x.fillStyle = '#e0352b'; x.font = FONT(34, 700); x.fillText('04 65 71 80 12', 162, 212); });
  for (const s of [1, -1]) { const l = mesh(new THREE.PlaneGeometry(2.5, 0.86), basic(0xbdbdbd, { map: logo }), false); l.position.set(-0.9, 1.3, s * 0.962); l.rotation.y = s > 0 ? 0 : Math.PI; van.add(l); } S(van);
  // ciel : étoiles, lumières au loin
  { const n = 500, p = new Float32Array(n * 3), rr = rng(31); for (let i = 0; i < n; i++) { const a = rr() * 6.283, e = 0.08 + rr() * 1.4, d = 300; p[i * 3] = Math.cos(a) * Math.cos(e) * d; p[i * 3 + 1] = Math.sin(e) * d; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); S(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
    const q = new Float32Array(160 * 3); for (let i = 0; i < 160; i++) { const a = rr() * 6.283, d = 90 + rr() * 150; q[i * 3] = Math.cos(a) * d; q[i * 3 + 1] = 1 + rr() * rr() * 26; q[i * 3 + 2] = Math.sin(a) * d; } const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(q, 3)); S(new THREE.Points(g2, new THREE.PointsMaterial({ color: 0xffc98a, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75 }))); }

  // ---------- fils dans les murs (vue rayons X) ----------
  const stripe = textCanvas(64, 8, (x) => { x.fillStyle = '#6fb52c'; x.fillRect(0, 0, 64, 8); x.fillStyle = '#f2cf1d'; x.fillRect(0, 0, 24, 8); }); stripe.wrapS = THREE.RepeatWrapping;
  const wmat = (c) => (c === 'terre' ? basic(0xffffff, { map: stripe, transparent: true, opacity: 0 }) : basic(WIRE[c], { transparent: true, opacity: 0 }));
  function wire(grp, pts, c, rad) { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(V(...pts[i]), V(...pts[i + 1]))); const len = path.getLength(), m = wmat(c); if (c === 'terre') { m.map = stripe.clone(); m.map.repeat.set(len * 14, 1); m.map.needsUpdate = true; } const o = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(4, Math.round(len * 12)), rad, 8), m); o.renderOrder = 9; grp.add(o); grp.userData.mats.push(m); }
  const gridT = textCanvas(726, 500, (x) => { x.fillStyle = '#0a1322'; x.fillRect(0, 0, 726, 500); for (let i = 0; i * 25 < 726; i++) { x.fillStyle = i % 4 ? 'rgba(140,170,230,.045)' : 'rgba(140,170,230,.1)'; x.fillRect(i * 25, 0, 1, 500); if (i * 25 < 500) x.fillRect(0, i * 25, 726, 1); } });
  function xray(id, panel, build) { const g = new THREE.Group(); g.userData.mats = []; const pm = basic(0xffffff, { map: gridT, transparent: true, opacity: 0, depthWrite: false }); const p = new THREE.Mesh(panel, pm); p.renderOrder = 8; g.add(p); build(g); g.visible = false; A(g); out.xray[id] = { g, pm }; }
  const retours = [];
  { const x = -0.942, xx = x + 0.012, T1 = 2.4, T2 = 2.24, CY = 2.47;
    xray('mur', new THREE.PlaneGeometry(3.63, 2.5).rotateY(Math.PI / 2).translate(x, 1.25, 2.265), (g) => {
      // lumière, 1,5 mm² : la phase descend à l'interrupteur, le retour remonte et file au plafond jusqu'à la lampe
      wire(g, [[xx, T1, 0.46], [xx, T1, 0.68], [xx, 1.14, 0.68]], 'phase', 0.009);
      wire(g, [[xx, 1.14, 0.73], [xx, CY, 0.73], [2.36, CY, 0.73], [2.36, CY, 0.57]], 'retour', 0.009); retours.push(g.userData.mats[g.userData.mats.length - 1]);
      wire(g, [[xx, T1 + 0.035, 0.46], [xx, T1 + 0.035, 0.79], [xx, CY, 0.79], [2.4, CY, 0.79], [2.4, CY, 0.57]], 'neutre', 0.009);
      wire(g, [[xx, T1 + 0.07, 0.46], [xx, T1 + 0.07, 0.85], [xx, CY, 0.85], [2.44, CY, 0.85], [2.44, CY, 0.57]], 'terre', 0.009);
      // prises, 2,5 mm² : les trois fils longent le haut du mur et descendent à chaque prise
      wire(g, [[xx, T2, 0.46], [xx, T2, 3.36], [xx, 0.34, 3.36]], 'phase', 0.013); wire(g, [[xx, T2, 1.26], [xx, 0.34, 1.26]], 'phase', 0.013);
      wire(g, [[xx, T2 - 0.05, 0.46], [xx, T2 - 0.05, 3.4], [xx, 0.34, 3.4]], 'neutre', 0.013); wire(g, [[xx, T2 - 0.05, 1.3], [xx, 0.34, 1.3]], 'neutre', 0.013);
      wire(g, [[xx, T2 - 0.1, 0.46], [xx, T2 - 0.1, 3.44], [xx, 0.34, 3.44]], 'terre', 0.013); wire(g, [[xx, T2 - 0.1, 1.34], [xx, 0.34, 1.34]], 'terre', 0.013);
      // boîtes d'encastrement
      const bm = basic(0x2b3a55, { transparent: true, opacity: 0 }); g.userData.mats.push(bm);
      for (const [y, z] of [[1.1, 0.7], [0.3, 1.3], [0.3, 3.4]]) { const b = new THREE.Mesh(new THREE.RingGeometry(0.054, 0.06, 32).rotateY(Math.PI / 2), bm); b.position.set(xx - 0.004, y, z); b.renderOrder = 9; g.add(b); }
    });
    out.labels.phase = P(xx, 1.74, 0.68); out.labels.retour = P(xx, 1.42, 0.73); out.labels.s15 = P(xx, 2.06, 0.68); out.labels.s25 = P(xx, 1.62, 1.3);
    out.labels.neutre = P(xx, T2 - 0.05, 2.0); out.labels.terre = P(xx, T2 - 0.1, 2.75);
    out.labels.iPhase = P(xx, 1.26, 0.68); out.labels.iRetour = P(xx, 1.4, 0.73);
    out.labels.pPhase = P(xx, 0.98, 1.26); out.labels.pNeutre = P(xx, 0.78, 1.3); out.labels.pTerre = P(xx, 0.58, 1.34);
  }

  // ---------- le câble à suivre : phase, neutre, terre ----------
  function guide(pts) {
    const tubes = []; ['phase', 'neutre', 'terre'].forEach((c, i) => { const o = (i - 1) * 0.02, path = new THREE.CurvePath(); for (let k = 0; k < pts.length - 1; k++) path.add(new THREE.LineCurve3(V(pts[k][0] + o, pts[k][1] + o, pts[k][2] + o), V(pts[k + 1][0] + o, pts[k + 1][1] + o, pts[k + 1][2] + o)));
      const len = path.getLength(), m = c === 'terre' ? basic(0xffffff, { map: stripe.clone() }) : basic(WIRE[c]); if (m.map) { m.map.repeat.set(len * 10, 1); m.map.needsUpdate = true; } const g = new THREE.TubeGeometry(path, Math.max(6, Math.round(len * 9)), 0.0085, 6), t = new THREE.Mesh(g, m); t.userData.n = g.index.count; g.setDrawRange(0, 0); scene.add(t); tubes.push(t); });
    out.guide.push({ set: (f) => { for (const t of tubes) { const n = Math.floor((t.userData.n * Math.min(1, Math.max(0, f))) / 36) * 36; t.geometry.setDrawRange(0, n); t.visible = n > 0; } }, dim: (k) => { for (const t of tubes) t.material.color.setScalar(k); } });
  }
  const C = 2.42 + FL;
  guide([[11.9, 0.46, 2.66], [11.9, 0.05, 2.66], [9.1, 0.05, 2.6], [9.1, 0.05, 2.25], [8.62, 0.08, 2.1], [8.62, 0.08, 0.9], [8.62, 0.98, 0.9]]);
  guide([[8.62, 1.74, 0.9], [8.62, C, 0.9], [4.2, C, 0.9], [4.2, C, -0.7], [-1.2, C, -0.7], [-1.2, C, -1.05], [-1.4, C, -1.05], [-1.4, C, -3.9], [-1.4, 1.98, -3.9]]);
  guide([[-1.58, 1.98, -3.9], [-1.58, C - 0.07, -3.9], [-1.58, C - 0.07, -0.69], [-4, C - 0.07, -0.69], [-4, C - 0.07, -0.2], [-4, 2.3, -0.2]]);
  guide([[-1.58, C, -0.69], [-0.93, C, -0.69], [-0.93, C, 0.44], [-0.93, 2.3, 0.44]]);
  guide([[-1.25, C, -3.9], [-0.28, C, -3.9], [0.14, C, -3.9], [0.14, C, -3.08], [0.14, 2.14, -3.08]]);
  guide([[-4.22, C, -0.69], [-4.22, C, -1], [-6.82, C, -1], [-6.82, C, -1.6], [-6.82, 1.78, -1.6]]);
  guide([[4.2, C, 0.9], [4.2, C, 3.85], [5.2, C, 3.85], [5.2, 1.62, 3.85]]);
  guide([[-0.9, 0.08, 4.4], [-0.9, 0.06, 7.9], [5.2, 0.06, 7.9], [5.2, 0.06, 12.9], [5.2, 0.82, 12.9]]);

  // ---------- ombres de contact, peintes au sol sous les meubles ----------
  { const shT = textCanvas(128, 128, (x) => { x.shadowColor = '#000'; x.shadowBlur = 20; x.fillStyle = '#000'; x.fillRect(36, 36, 56, 56); x.fillRect(40, 40, 48, 48); });
    const shade = (x, z, w, d, o = 0.4, y = 0.004, ext = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), basic(0x000000, { map: shT, transparent: true, opacity: o, depthWrite: false })); m.position.set(x, y, z); m.renderOrder = 1; (ext ? scene : house).add(m); };
    for (const q of [[2.6, -1.9, 3.1, 1.9, 0.5], [2.95, -3.72, 4.7, 1.5, 0.45], [0.2, -3.4, 1.4, 2.1, 0.45], [2.4, 0.55, 2.9, 1.9, 0.3], [2.85, 2.95, 2.1, 3.1, 0.45], [0.95, 2.95, 1.6, 1.6, 0.3, 0.017], [-0.7, 2.95, 1.1, 2.9, 0.42], [4.78, 1.75, 0.9, 1.5, 0.35],
      [-3, -3.22, 1.3, 2, 0.42], [-0.6, -3.74, 1.2, 1.2, 0.4], [-4.8, -3.82, 2, 1.1, 0.35], [-3.7, -3.2, 1, 1.1, 0.35], [-6.75, -0.2, 0.9, 1.5, 0.35], [-5.2, 1.6, 2.5, 2.9, 0.4], [6.3, -3.72, 2.7, 1.3, 0.35], [8.35, -3.7, 1.3, 1.3, 0.35], [5.3, -2.3, 1, 2.4, 0.3], [-2.35, -3.45, 1, 1, 0.3]]) shade(...q);
    for (const q of [[8.4, 6.5, 5.6, 2.9, 0.55, 0.034], [14.2, 0.2, 3, 6.4, 0.55, 0.034], [-4.6, 5.9, 2.6, 1.8, 0.35, 0.046], [11.9, 2.4, 1, 1.1, 0.4, 0.034], [6.3, 10.3, 1.4, 3.4, 0.3, 0.046]]) shade(q[0], q[1], q[2], q[3], q[4], q[5], true);
  }

  // ---------- effets des appareils ----------
  const led = (m, k, c = 0x2ad9c0) => m.color.set(c).multiplyScalar(0.12 + 0.88 * k);
  out.fx.prises = (k) => { tvM.color.setScalar(k * 0.95); monM.color.setScalar(k * 0.9); led(boxLed, k, 0x6dff9a); };
  out.fx.plaques = (k, t) => { rings.forEach((m, i) => m.color.setRGB(k * (1.3 + 0.06 * Math.sin(t * 7 + i)), k * 0.24, k * 0.05)); };
  out.fx.four = (k) => { ovenM.emissiveIntensity = k * 1.8; };
  out.fx.linge = (k, t, dt) => { drum.rotation.x += dt * k * 7; led(lingeLed, k); };
  out.fx.ballon = (k) => led(balLed, k, 0xff8a3c);
  out.fx.clim = (k) => { flap.rotation.x = -0.75 * k; };
  out.fx.sdb = (k) => { towM.emissiveIntensity = k * 0.5; led(towLed, k, 0xff8a3c); };
  out.fx.borne = (k, t) => { const p = k * (0.6 + 0.4 * Math.sin(t * 3.2)); led(ringM, p); led(portM, p); cabM.emissiveIntensity = k * (0.3 + 0.25 * Math.sin(t * 3.2)); };
  out.fx.piscine = (k) => { M.water.emissiveIntensity = k * 0.9; led(pump, k); };
  hit('prises', 'tv', 0.3, 0.8, 1.4, -0.7, 0.9, 2.95);

  // ---------- mise à jour ----------
  out.update = (dt, t, st) => {
    for (const k of Object.keys(out.sw)) {
      const s = out.sw[k], target = s.on && st.circ(s.circ) ? 1 : 0; s.level += (target - s.level) * (1 - Math.exp(-dt * (target ? 7 : 12))); if (Math.abs(target - s.level) < 0.002) s.level = target;
      const lv = s.tube && target && s.level < 0.85 ? s.level * (Math.sin(t * 46) > 0 ? 1 : 0.15) : s.level;
      for (const l of s.lamps) G.uLampCol.value[l.i].copy(l.col).multiplyScalar(0.8 * l.pow * lv * (l.room === st.keyRoom ? 1 - 0.5 * st.keyK : 1));
      for (const f of s.fixtures) { f.mat.emissiveIntensity = f.max * lv; f.sp.material.opacity = lv * 0.34; f.sp.visible = lv > 0.01; }
    }
    for (const k of Object.keys(out.fx)) out.fx[k](st.lvl[k] || 0, t, dt);
    for (const id of Object.keys(out.xray)) { const x = out.xray[id], k = st.xray[id] || 0; x.g.visible = k > 0.01; if (x.g.visible) { x.pm.opacity = k * 0.86; for (const m of x.g.userData.mats) m.opacity = k; } }
    const vk = st.vols || 0; vols.forEach((m, i) => { m.visible = vk > 0.01; m.material.opacity = vk * [0.5, 0.2, 0.13][i]; });
    tabLed.color.set(st.test ? (Math.sin(t * 9) > 0 ? 0xff3b1f : 0x3a0a05) : 0x2ad9c0); difLever.position.y += (levY - (st.test ? 0.024 : 0) - difLever.position.y) * Math.min(1, dt * 30); rocker.rotation.x = out.sw.sejour.on ? 0.12 : -0.12; { const k = 0.25 + 0.75 * out.sw.sejour.level; for (const m of retours) m.color.set(WIRE.retour).multiplyScalar(k); }
    bell.color.set(0x2ad9c0).multiplyScalar(0.5 + 0.5 * Math.sin(t * 2.2) ** 2); water.position.y = -0.13 + Math.sin(t * 0.9) * 0.008;
  };
  return out;
}
