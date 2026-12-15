// Le terrain et tout ce qui entoure la maison : fouilles, engins, grue, bureau, palissade, rue, voisins.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { always, life, prog, ease, lerp, strutMatrix, instanced, clamp01 } from './steps.js';
import { box, rng, textCanvas, FONT, cross, wrapText } from './tex.js';
import { trussGeometry, EAVE, RIDGE, FL0, FL1 } from './house.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
const bx = (sx, sy, sz, x, y, z, mat, cast = true) => { const m = mesh(box(sx, sy, sz), mat, cast); m.position.set(x, y, z); return m; };
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const v2 = (pts) => pts.map(([x, z]) => new THREE.Vector2(x, -z));
const flat = (g) => g.rotateX(-Math.PI / 2);
const meterUV = (g, w, h) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); return g; };
const plane = (w, d) => meterUV(new THREE.PlaneGeometry(w, d), w, d).rotateX(-Math.PI / 2);
const sign = (tex, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 })); m.receiveShadow = true; return m; };

const PIT = [-9.4, 5.9, -5.2, 5.2];
const SEG = [
  { r: [4.05, 4.75, -4, 4], ax: 'z', from: 1, out: [1, 0] }, { r: [-4.75, 4.05, -4, -3.3], ax: 'x', from: 1, out: [0, -1] },
  { r: [-4.75, -4.05, -3.3, 3.3], ax: 'z', from: -1, out: [-1, 0] }, { r: [-8.25, -4.75, -2.5, -1.8], ax: 'x', from: 1, out: [0, -1] },
  { r: [-8.25, -7.55, -1.8, 2.7], ax: 'z', from: -1, out: [-1, 0] }, { r: [-8.25, -4.75, 2.7, 3.4], ax: 'x', from: -1, out: [0, 1] },
  { r: [-4.75, 4.05, 3.3, 4], ax: 'x', from: -1, out: [0, 1] },
];

// ---------- terrain, fouilles, fondations ----------
function buildTerrain(M, scene, st) {
  const ext = { depth: 1, bevelEnabled: false };
  const outer = new THREE.Shape(v2(rect(-330, 330, -330, 330))); outer.holes.push(new THREE.Path(v2(rect(PIT[0], PIT[1], PIT[2], PIT[3]))));
  const ground = mesh(flat(new THREE.ExtrudeGeometry(outer, ext)), [M.grass, M.dirt], false); ground.position.y = -1; scene.add(ground);
  const E = [[4.75, 4], [4.75, -4], [-4.75, -4], [-4.75, -2.5], [-8.25, -2.5], [-8.25, 3.4], [-4.75, 3.4], [-4.75, 4]];
  const pit = new THREE.Group(); scene.add(pit);
  const po = new THREE.Shape(v2(rect(PIT[0], PIT[1], PIT[2], PIT[3]))); po.holes.push(new THREE.Path(v2(E)));
  for (const sh of [po, new THREE.Shape(v2(rect(-4.05, 4.05, -3.3, 3.3))), new THREE.Shape(v2(rect(-7.55, -4.75, -1.8, 2.7)))]) { const m = mesh(flat(new THREE.ExtrudeGeometry(sh, ext)), M.dirt, false); m.position.y = -1.25; pit.add(m); }
  const floor = mesh(flat(new THREE.ShapeGeometry(new THREE.Shape(v2(E)))), M.dirtDark, false); floor.position.y = -0.75; pit.add(floor);
  let s0 = 0;
  for (const s of SEG) {
    const [x0, x1, z0, z1] = s.r, len = s.ax === 'x' ? x1 - x0 : z1 - z0, wid = s.ax === 'x' ? z1 - z0 : x1 - x0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const mk = (w, h, y, mat, anchorStart) => {
      const g = s.ax === 'x' ? box(len, h, w) : box(w, h, len); const end = anchorStart ? s.from : -s.from; // côté qui reste fixe
      const tr = [0, 0, 0]; tr[s.ax === 'x' ? 0 : 2] = (-end * len) / 2; g.translate(...tr);
      const m = mesh(g, mat, false); m.position.set(cx, y, cz); m.position[s.ax] += (end * len) / 2; return m;
    };
    s.lid = mk(wid, 0.03, -0.265, M.dirt, false); s.foot = mk(wid - 0.2, 0.35, -0.575, M.concrete, true); s.len = len; s.s0 = s0; s0 += len;
    s.c = [cx, cz]; pit.add(s.lid); scene.add(s.foot);
  }
  const total = s0;
  // gazon du terrain d'origine, retiré par la pelle
  const tw = PIT[1] - PIT[0], td = PIT[3] - PIT[2];
  const turf = mesh(plane(tw, td).translate(tw / 2, 0, 0), M.turf, false); turf.position.set(PIT[0], 0, (PIT[2] + PIT[3]) / 2); scene.add(turf);
  // terre de chantier autour de la maison, bords fondus
  const am = textCanvas(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#bbb'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
  am.colorSpace = THREE.NoColorSpace;
  const mudMat = new THREE.MeshStandardMaterial({ map: M.dirt.map, alphaMap: am, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
  const ms = new THREE.Shape(v2(rect(-22, 18, -14, 18))); ms.holes.push(new THREE.Path(v2(rect(PIT[0], PIT[1], PIT[2], PIT[3]))));
  const mud = mesh(flat(new THREE.ShapeGeometry(ms)), mudMat, false);
  { const p = mud.geometry.attributes.position, a = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { a[i * 2] = (p.getX(i) + 22) / 40; a[i * 2 + 1] = (p.getZ(i) + 14) / 32; } mud.geometry.setAttribute('uv1', new THREE.BufferAttribute(a, 2)); am.channel = 1; }
  mud.position.y = 0.008; mud.renderOrder = 1; scene.add(mud);
  const lawn = mesh(plane(26, 24.4), M.lawn, false); lawn.position.set(-1, 0.014, -1.8); lawn.renderOrder = 2; scene.add(lawn);

  // implantation du géomètre : piquets, cordeaux, traits à la bombe
  const impl = new THREE.Group(); scene.add(impl);
  const out = [[4.5, 3.75], [4.5, -3.75], [-4.5, -3.75], [-4.5, -2.25], [-8, -2.25], [-8, 3.15], [-4.5, 3.15], [-4.5, 3.75]];
  out.forEach(([x, z], i) => {
    const [nx, nz] = out[(i + 1) % out.length]; impl.add(bx(0.05, 0.7, 0.05, x, 0.33, z, M.wood));
    const len = Math.hypot(nx - x, nz - z), horiz = Math.abs(nx - x) > 0.01;
    impl.add(bx(horiz ? len : 0.012, 0.012, horiz ? 0.012 : len, (x + nx) / 2, 0.6, (z + nz) / 2, M.orange, false), bx(horiz ? len : 0.09, 0.004, horiz ? 0.09 : len, (x + nx) / 2, 0.004, (z + nz) / 2, M.orange, false));
  });
  // tas de terre
  const mg = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, z, s] of [[-11.6, -9.2, 1.9], [-9.2, -10.6, 1.4], [-12.2, -6.3, 1.2]]) { const m = mesh(mg, M.dirt); m.position.set(x, 0, z); m.scale.set(s, s * 0.5, s * 0.9); life(m, [0.5, 2], [29.3, 29.9], { mode: 'grow', axis: 'y' }); scene.add(m); }

  always((w) => {
    const p = prog(w, 0.3, 1.2); turf.visible = p < 1; turf.scale.x = Math.max(1e-3, 1 - p); M.turf.map.repeat.x = Math.max(1e-3, 1 - p) / 7;
    impl.visible = w < 0.32;
    const dig = prog(w, 1.2, 2) * total, pour = prog(w, 2, 2.8) * total, fill = prog(w, 3.5, 3.75);
    for (const s of SEG) {
      const k = fill > 0 ? fill : 1 - clamp01((dig - s.s0) / s.len); s.lid.visible = k > 0.002; s.lid.scale[s.ax] = Math.max(0.002, k);
      const c = clamp01((pour - s.s0) / s.len); s.foot.visible = c > 0.002; s.foot.scale[s.ax] = Math.max(0.002, c);
    }
    pit.position.y = 0.25 * ease.inOut(prog(w, 29.3, 29.9));
    mudMat.opacity = 0.85 * prog(w, 0.3, 3) * (1 - prog(w, 30.2, 31)); mud.visible = mudMat.opacity > 0.01;
    M.lawn.opacity = prog(w, 30.3, 31.2); lawn.visible = M.lawn.opacity > 0.01;
  });
  st.total = total;
}

// ---------- rue, clôtures, abords ----------
function buildSurroundings(M, scene) {
  scene.add(bx(660, 0.06, 6, 0, -0.01, 15.6, M.asphalt, false), bx(660, 0.16, 2, 0, 0.04, 11.6, M.curb, false), bx(660, 0.16, 2, 0, 0.04, 19.6, M.curb, false));
  const dash = []; for (let x = -150; x <= 150; x += 6) dash.push(new THREE.Matrix4().makeTranslation(x, 0.024, 15.6));
  scene.add(instanced(new THREE.BoxGeometry(2.2, 0.004, 0.12), M.board, dash, false));
  // barrières de chantier
  const planes = [], frames = [], feet = [], tube = new THREE.CylinderGeometry(0.02, 0.02, 1, 6), unit = new THREE.BoxGeometry(1, 1, 1);
  const run = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3.5)), l = len / n, ang = Math.atan2(-(z1 - z0), x1 - x0);
    for (let i = 0; i < n; i++) {
      const a = [lerp(x0, x1, i / n), lerp(z0, z1, i / n)], b = [lerp(x0, x1, (i + 1) / n), lerp(z0, z1, (i + 1) / n)], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      planes.push(new THREE.PlaneGeometry(l - 0.1, 1.9).rotateY(ang).translate(c[0], 1.07, c[1]));
      for (const [p, q] of [[[a[0], 0.12, a[1]], [a[0], 2.05, a[1]]], [[b[0], 0.12, b[1]], [b[0], 2.05, b[1]]], [[a[0], 2.02, a[1]], [b[0], 2.02, b[1]]], [[a[0], 0.14, a[1]], [b[0], 0.14, b[1]]]]) frames.push(tube.clone().applyMatrix4(strutMatrix(p, q, 1)));
      feet.push(unit.clone().applyMatrix4(new THREE.Matrix4().compose(V(a[0], 0.06, a[1]), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ang + Math.PI / 2), V(0.7, 0.12, 0.22))));
    }
  };
  run(-14, -14, -14, 10.2); run(-14, -14, 12, -14); run(12, -14, 12, 10.2); run(-14, 10.2, -8.4, 10.2); run(-4.4, 10.2, 12, 10.2);
  const fence = new THREE.Group(); M.fence.map.repeat.set(1.4, 1);
  fence.add(mesh(mergeGeometries(planes), M.fence, false), mesh(mergeGeometries(frames), M.steel), mesh(mergeGeometries(feet), M.concrete));
  life(fence, null, [29.5, 30], { mode: 'grow', axis: 'y' }); scene.add(fence);

  // abords livrés à la fin : allée, marches, terrasse, haie, arbres
  const drive = bx(3.3, 0.6, 7.32, -6.25, -0.1, 6.83, M.paving); drive.rotation.x = Math.atan(0.36 / 7.3); life(drive, [29.9, 30.3], null, { mode: 'grow', axis: 'z' }); scene.add(drive);
  const path = bx(1.2, 0.06, 6.2, -0.1, 0.02, 7.5, M.paving); life(path, [30.2, 30.6], null, { mode: 'grow', axis: 'z' }); scene.add(path);
  for (const [sy, sz, y, z] of [[0.2, 0.75, 0.1, 4.12], [0.2, 0.38, 0.3, 3.94]]) { const s = bx(1.7, sy, sz, -0.1, y, z, M.concrete); life(s, [30.2, 30.5], null, { mode: 'grow', axis: 'y' }); scene.add(s); }
  const deck = bx(4.4, 0.14, 3.4, -1.7, 0.32, -5.45, M.deck); life(deck, [30.3, 30.9], null, { mode: 'grow', axis: 'z' }); scene.add(deck);
  const mb = new THREE.Group(); mb.add(bx(0.07, 1, 0.07, 0, 0.5, 0, M.alu), bx(0.34, 0.3, 0.22, 0, 1.1, 0, M.alu), bx(0.2, 0.03, 0.01, 0, 1.16, 0.115, M.steel)); mb.position.set(1.1, 0, 10); life(mb, [31, 31.2]); scene.add(mb);
  const r = rng(77), hm = [], q = new THREE.Quaternion();
  const hedge = (x0, z0, x1, z1) => { const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.1); for (let i = 0; i < n; i++) hm.push(new THREE.Matrix4().compose(V(lerp(x0, x1, (i + 0.5) / n), 0.6 + r() * 0.08, lerp(z0, z1, (i + 0.5) / n)), q.setFromAxisAngle(V(0, 1, 0), Math.atan2(-(z1 - z0), x1 - x0)), V(1.16, 1.2 + r() * 0.16, 0.7 + r() * 0.1))); };
  hedge(-13.5, -13.6, 11.5, -13.6); hedge(-13.6, -13.6, -13.6, 9.6); hedge(11.6, -13.6, 11.6, 9.6);
  const hg = instanced(new THREE.BoxGeometry(1, 1, 1), M.hedge, hm); life(hg, [30.8, 31.4], null, { mode: 'grow', axis: 'y' }); scene.add(hg);
}

// ---------- arbres ----------
function treeGeos() {
  const blob = (r, x, y, z) => { const g = new THREE.IcosahedronGeometry(r, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.14 * Math.sin(a * 4.1 + 1.3) * Math.sin(b * 3.7 + 0.6) + 0.1 * Math.sin(c * 5.3 + a * 2.1); p.setXYZ(i, a * k, b * k * 0.88, c * k); } return g.translate(x, y, z); };
  const crown = mergeVertices(mergeGeometries([blob(1.5, 0, 3.6, 0), blob(1.1, 0.9, 3, 0.4), blob(1.05, -0.8, 3.1, -0.5), blob(0.95, 0.1, 4.5, -0.2)]), 1e-3); crown.computeVertexNormals();
  { const p = crown.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * 0.5 + p.getZ(i) * 0.3; uv[i * 2 + 1] = p.getY(i) * 0.5; } crown.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
  return { crown, trunk: new THREE.CylinderGeometry(0.13, 0.2, 2.6, 7).translate(0, 1.3, 0) };
}
function buildTrees(M, scene, blocked) {
  const { crown, trunk } = treeGeos(), r = rng(123), ms = [], cs = [], q = new THREE.Quaternion();
  const put = (x, z, s) => { ms.push(new THREE.Matrix4().compose(V(x, 0, z), q.setFromAxisAngle(V(0, 1, 0), r() * 6.28), V(s, s * (0.85 + r() * 0.4), s))); const g = 0.75 + r() * 0.4; cs.push(new THREE.Color(g * (0.8 + r() * 0.25), g, g * (0.7 + r() * 0.2))); };
  for (let x = -140; x <= 140; x += 16) if (Math.abs(x + 5) > 46) put(x + 5, 21.6, 0.75 + r() * 0.2);
  let tries = 0; while (ms.length < 150 && tries++ < 4000) { const x = (r() - 0.5) * 330, z = (r() - 0.5) * 330; if (!blocked(x, z)) put(x, z, 0.8 + r() * 1.1); }
  const tr = instanced(trunk, M.trunk, ms), cr = instanced(crown, M.leaf, ms); cs.forEach((c, i) => cr.setColorAt(i, c)); scene.add(tr, cr);
  // trois jeunes arbres plantés à la fin
  for (const [x, z, s, t] of [[-10.6, -9.2, 0.62, 31], [8.6, -10.4, 0.7, 31.12], [9.4, 6.6, 0.55, 31.24]]) { const g = new THREE.Group(); g.add(mesh(trunk, M.trunk), mesh(crown, M.leaf)); g.position.set(x, 0, z); g.scale.setScalar(s); life(g, [t, t + 0.3]); scene.add(g); }
}

// ---------- maisons ----------
function gable(w, d, rise, over = 0.4) { const s = new THREE.Shape([new THREE.Vector2(-d / 2 - over, 0), new THREE.Vector2(d / 2 + over, 0), new THREE.Vector2(0, rise + (over * rise) / (d / 2))]); return new THREE.ExtrudeGeometry(s, { depth: w + 0.6, bevelEnabled: false }).translate(0, -(over * rise) / (d / 2), -(w + 0.6) / 2).rotateY(Math.PI / 2); }
const tint = (M, color) => { const m = M.enduit.clone(); m.clippingPlanes = null; m.color.set(color); return m; };
function openings(list, d2) { // [x, y, w, h, côté] côté : 0 avant, 1 droite, 2 arrière, 3 gauche ; d2 = [demi-largeur, demi-profondeur]
  const glass = [], frame = [];
  for (const [x, y, w, h, side = 0] of list) {
    const off = side % 2 ? d2[0] : d2[1], rot = (side * Math.PI) / 2;
    frame.push(box(w + 0.1, h + 0.1, 0.06).translate(x, y, off).rotateY(rot)); glass.push(box(w, h, 0.07).translate(x, y, off + 0.004).rotateY(rot));
  }
  return [mergeGeometries(glass), mergeGeometries(frame)];
}
function garden(M, g, w, d, r) {
  const l = mesh(plane(w, d), M.lawnFar, false); l.position.y = 0.012; g.add(l);
}
function buildNeighbours(M, scene) {
  M.lawnFar = M.lawn.clone(); M.lawnFar.transparent = false; M.lawnFar.opacity = 1;
  const out = {};
  { // r3 : le même modèle, enduit gris clair
    const g = new THREE.Group(), wall = tint(M, 0xd9d8d3); garden(M, g, 20, 24);
    g.add(bx(9, 5.3, 7.5, 0, 2.95, 0, wall), bx(9.04, 0.3, 7.54, 0, 0.15, 0, M.enduitGrey), mesh(gable(9, 7.5, 2.63).translate(0, 5.6, 0), M.roofSlate));
    g.add(bx(6, 3.3, 5.4, -7.5, 1.65, 0.45, wall), bx(6.3, 0.14, 5.7, -7.5, 3.37, 0.45, M.alu), bx(5, 2.2, 0.06, -7.5, 1.3, 3.17, M.alu), bx(5.6, 0.04, 7.3, -7.5, 0.03, 6.8, M.paving, false));
    const [gl, fr] = openings([[-2.7, 1.9, 1.6, 1.2], [2.6, 1.9, 1.8, 1.2], [0, 1.4, 1, 2.15], [-2.8, 4.7, 1.4, 1.2], [0, 4.7, 1.4, 1.2], [2.8, 4.7, 1.4, 1.2], [0.4, 1.9, 1.6, 1.2, 1], [0.2, 4.7, 1.4, 1.2, 1], [1.7, 1.45, 3.6, 2.2, 2], [-2.6, 4.7, 1.6, 1.2, 2], [2.4, 4.7, 1.6, 1.2, 2]], [4.5, 3.75]);
    g.add(mesh(gl, M.glassFar, false), mesh(fr, M.alu, false)); g.position.set(-28, 0, -0.5); scene.add(g); out.r3 = g;
  }
  { // r1 : plain-pied, toit à quatre pans
    const g = new THREE.Group(), wall = tint(M, 0xe9dfca); garden(M, g, 24, 22);
    g.add(bx(13, 2.9, 8.5, 0, 1.6, 0, wall), bx(13.04, 0.3, 8.54, 0, 0.15, 0, M.enduitGrey));
    const roof = mesh(new THREE.ConeGeometry(1, 2.5, 4, 1).rotateY(Math.PI / 4), M.roofFar); roof.scale.set(14 / Math.SQRT2, 1, 9.5 / Math.SQRT2); roof.position.y = 4.3; g.add(roof);
    const [gl, fr] = openings([[-4.6, 1.75, 1.6, 1.25], [-1.6, 1.4, 1, 2.15], [1.2, 1.75, 1.8, 1.25], [4.4, 1.3, 2.5, 2.1], [0, 1.75, 1.6, 1.25, 1], [-2.5, 1.4, 4, 2.2, 2], [3.5, 1.75, 1.6, 1.25, 2], [0, 1.75, 1.4, 1.25, 3]], [6.5, 4.25]);
    g.add(mesh(gl, M.glassFar, false), mesh(fr, M.alu, false), bx(3.4, 0.04, 6.3, 4.4, 0.03, 7.4, M.gravel, false), bx(5, 0.12, 3, -2.5, 0.2, -5.8, M.deck));
    g.position.set(-38, 0, 32); g.rotation.y = Math.PI; scene.add(g); out.r1 = g;
  }
  { // r2 : deux volumes à toit plat, bardage en mélèze à l'étage
    const g = new THREE.Group(), wall = tint(M, 0xf0eee8); garden(M, g, 24, 22);
    g.add(bx(9, 3, 6.4, -1.5, 1.65, 0, wall), bx(9.06, 2.9, 6.46, -1.5, 4.55, 0, M.larch), bx(9.3, 0.16, 6.7, -1.5, 6.08, 0, M.alu), bx(6, 3, 7.4, 5.9, 1.65, 0.5, wall), bx(6.3, 0.16, 7.7, 5.9, 3.23, 0.5, M.alu), bx(15, 0.3, 7.5, 1.5, 0.15, 0.3, M.enduitGrey));
    const [gl, fr] = openings([[-3.6, 1.45, 1, 2.15], [-0.3, 1.5, 3.2, 2.3], [-3.2, 4.6, 2.6, 1.3], [0.6, 4.6, 2.2, 1.3]], [4.5, 3.2]);
    const [gl2, fr2] = openings([[-1.5, 1.5, 6, 2.3, 2], [-1.5, 4.6, 3, 1.3, 2]], [4.5, 3.2]);
    const a = new THREE.Group(); a.position.x = -1.5; a.add(mesh(gl, M.glassFar, false), mesh(fr, M.alu, false)); const b = new THREE.Group(); b.add(mesh(gl2, M.glassFar, false), mesh(fr2, M.alu, false));
    g.add(a, b, bx(4.6, 2.2, 0.06, 5.9, 1.4, 4.22, M.alu), bx(5.2, 0.04, 5.6, 5.9, 0.03, 7.2, M.paving, false), bx(7, 0.12, 3.4, -1.5, 0.2, -5, M.deck));
    g.position.set(44, 0, 32.5); g.rotation.y = Math.PI; scene.add(g); out.r2 = g;
  }
  // lotissement au loin
  const r = rng(9), bodies = [], roofs = [], bc = [], rc = [], q = new THREE.Quaternion(), spots = [];
  const walls = [0xefe6d6, 0xe4dccb, 0xf3efe7, 0xdcd6cb, 0xe9e1d2, 0xd9d5cc], tones = [[1, 1, 1], [0.92, 0.86, 0.84], [0.62, 0.66, 0.74], [1.05, 0.9, 0.82], [0.55, 0.56, 0.6]];
  const lots = [[-54, 1], [-80, -1], [-106, 2], [50, 1], [76, -1], [102, 2], [-64, 32], [70, 31], [94, 32], [-88, 31], [-112, 32]];
  for (let x = -110; x <= 110; x += 24) lots.push([x + 4, 60], [x - 6, 88]);
  for (const [x, z] of lots) {
    const w = 8 + r() * 4, d = 7 + r() * 2, h = r() < 0.55 ? 5.4 : 2.9, rise = 1.9 + r() * 1.1, ry = r() < 0.75 ? 0 : Math.PI / 2;
    q.setFromAxisAngle(V(0, 1, 0), ry + (z > 20 || z < -20 ? Math.PI : 0));
    bodies.push(new THREE.Matrix4().compose(V(x, h / 2, z), q, V(w, h, d))); roofs.push(new THREE.Matrix4().compose(V(x, h, z), q, V(w + 0.7, rise, d + 0.9)));
    bc.push(new THREE.Color(walls[(r() * walls.length) | 0])); const t = tones[(r() * tones.length) | 0]; rc.push(new THREE.Color(t[0], t[1], t[2])); spots.push([x, z]);
  }
  const prism = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5).rotateY(Math.PI / 2);
  const bm = instanced(new THREE.BoxGeometry(1, 1, 1), M.farWall, bodies), rm = instanced(prism, M.roofFar, roofs);
  bc.forEach((c, i) => bm.setColorAt(i, c)); rc.forEach((c, i) => rm.setColorAt(i, c)); scene.add(bm, rm);
  const hill = new THREE.SphereGeometry(1, 24, 12);
  for (const [x, z, rr, h] of [[-120, -230, 150, 26], [90, -250, 190, 34], [260, -120, 140, 22], [-270, -60, 150, 24], [20, -330, 240, 44], [-200, 210, 150, 20], [220, 230, 170, 26]]) { const m = new THREE.Mesh(hill, M.hill); m.position.set(x, -4, z); m.scale.set(rr, h, rr * 0.8); scene.add(m); }
  out.spots = spots; return out;
}

// ---------- panneaux imprimés ----------
function buildSigns(M, scene) {
  const g = new THREE.Group(); scene.add(g);
  const INK = '#1C1B18', MARK = '#FF5A1F';
  const board = (x, w, h, tex, y = 1.2) => { g.add(bx(w, h, 0.03, x, y, 10.3, M.board), bx(0.07, y + h / 2, 0.07, x - w / 2 + 0.15, (y + h / 2) / 2, 10.26, M.wood), bx(0.07, y + h / 2, 0.07, x + w / 2 - 0.15, (y + h / 2) / 2, 10.26, M.wood)); const s = sign(tex, w - 0.06, h - 0.06); s.position.set(x, y, 10.317); g.add(s); };
  const quote = (text, who) => textCanvas(760, 600, (x) => {
    x.fillStyle = '#FCFBF8'; x.fillRect(0, 0, 760, 600); cross(x, 80, 84, 64);
    x.fillStyle = MARK; x.font = FONT.mono(26); x.fillText('4,8 / 5', 560, 94);
    x.fillStyle = INK; x.font = FONT.sans(50, 600); const y = wrapText(x, text, 48, 220, 664, 62);
    x.fillStyle = '#66625A'; x.font = FONT.mono(24, 400); x.fillText(who, 48, Math.max(y + 24, 520));
  });
  board(5.3, 1.9, 1.5, textCanvas(760, 600, (x) => {
    x.fillStyle = INK; x.fillRect(0, 0, 760, 600); cross(x, 80, 84, 64, MARK, '#FCFBF8');
    x.fillStyle = '#FCFBF8'; x.font = FONT.sans(190, 600); x.fillText('4,8', 40, 370); x.font = FONT.sans(60, 500); x.fillStyle = MARK; x.fillText('sur 5', 400, 370);
    x.fillStyle = '#FCFBF8'; x.font = FONT.mono(30, 400); x.fillText('63 avis Google', 48, 470); x.fillText('Maisons Brévan, Dijon', 48, 520);
  }));
  board(7.3, 1.9, 1.5, quote('« Karim nous envoyait des photos tous les vendredis. »', 'Julie et Thomas, Fontaine-lès-Dijon'));
  board(9.3, 1.9, 1.5, quote('« Huit mois annoncés, huit mois et une semaine réalisés. »', 'Michel, Plombières-lès-Dijon'));
  board(11.1, 1.5, 1.5, textCanvas(600, 600, (x) => { x.fillStyle = '#FCFBF8'; x.fillRect(0, 0, 600, 600); cross(x, 80, 84, 64); x.fillStyle = INK; x.font = FONT.sans(46, 600); const y = wrapText(x, '« Le prix du contrat est resté le prix final. »', 44, 220, 520, 58); x.fillStyle = '#66625A'; x.font = FONT.mono(22, 400); x.fillText('Pierre et Anne, Longvic', 44, y + 30); }));
  // panneau de permis de construire
  board(2.3, 1.5, 1.05, textCanvas(900, 630, (x) => {
    x.fillStyle = '#FCFBF8'; x.fillRect(0, 0, 900, 630); x.fillStyle = INK; x.fillRect(0, 0, 900, 120); x.fillStyle = '#FCFBF8'; x.font = FONT.sans(54, 600); x.fillText('PERMIS DE CONSTRUIRE', 40, 82);
    x.fillStyle = INK; x.font = FONT.mono(27, 400); let y = 184;
    for (const l of ['N° PC 021 231 26 A0042, délivré le 14 janvier 2026', 'Bénéficiaire : M. et Mme Lefèvre', 'Nature des travaux : maison individuelle', 'Surface de plancher : 128 m²', 'Hauteur : 8,27 m', 'Constructeur : Maisons Brévan, Dijon', 'Dossier consultable en mairie']) { x.fillText(l, 40, y); y += 56; }
    x.fillStyle = MARK; x.fillRect(40, 586, 820, 8);
  }), 1.35);
  return g;
}

// ---------- bureau de chantier, camionnette, bennes ----------
function buildProps(M, scene) {
  const cab = new THREE.Group(); cab.position.set(-11.3, 0, 7.4); scene.add(cab);
  cab.add(bx(6, 2.5, 2.44, 0, 1.45, 0, M.cabin), bx(6.14, 0.08, 2.58, 0, 2.74, 0, M.steel), bx(0.9, 2, 0.05, 1.7, 1.25, 1.23, M.alu), bx(1.3, 0.95, 0.05, 0.35, 1.65, 1.23, M.glassFar), bx(1.2, 0.2, 0.9, 1.7, 0.1, 1.7, M.steel), bx(0.7, 0.5, 0.4, -2.5, 2.2, -1.42, M.steel));
  for (const x of [-2.7, 2.7]) for (const z of [-1, 1]) cab.add(bx(0.3, 0.2, 0.3, x, 0.1, z, M.concrete));
  const logo = sign(textCanvas(900, 260, (x) => { x.fillStyle = '#ECEBE6'; x.fillRect(0, 0, 900, 260); cross(x, 110, 130, 150); x.fillStyle = '#1C1B18'; x.font = FONT.sans(84, 600); x.fillText('Maisons Brévan', 220, 126); x.font = FONT.mono(36, 400); x.fillStyle = '#66625A'; x.fillText('Bureau de chantier', 222, 190); }), 2.6, 0.75);
  logo.position.set(-1.65, 1.62, 1.226); cab.add(logo);
  // camionnette garée dans la rue
  const van = new THREE.Group(); van.position.set(-2.7, 0, 14); scene.add(van);
  const prof = new THREE.Shape([[-2.5, 0.35], [2.45, 0.35], [2.45, 1.05], [2.1, 1.2], [1.55, 2.1], [-2.5, 2.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  van.add(mesh(new THREE.ExtrudeGeometry(prof, { depth: 1.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.95), M.cabin));
  const ws = bx(0.04, 1.02, 1.7, 1.86, 1.64, 0, M.glassFar); ws.rotation.z = -0.55; van.add(ws, bx(0.8, 0.55, 2.02, 1.05, 1.62, 0, M.glassFar));
  for (const x of [-1.6, 1.55]) for (const z of [-0.92, 0.92]) { const wh = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16).rotateX(Math.PI / 2), M.rubber); wh.position.set(x, 0.36, z); van.add(wh); }
  const vl = sign(textCanvas(700, 240, (x) => { x.fillStyle = '#ECEBE6'; x.fillRect(0, 0, 700, 240); cross(x, 90, 120, 120); x.fillStyle = '#1C1B18'; x.font = FONT.sans(70, 600); x.fillText('Maisons Brévan', 180, 118); x.font = FONT.mono(34, 400); x.fillStyle = '#FF5A1F'; x.fillText('03 53 01 52 18', 182, 178); }), 2.5, 0.85); vl.position.set(-0.9, 1.3, 1.012); van.add(vl);
  // toilettes, benne
  const wc = new THREE.Group(); wc.add(bx(1.1, 2.2, 1.1, 0, 1.1, 0, M.blue), bx(1.2, 0.12, 1.2, 0, 2.26, 0, M.cabin)); wc.position.set(-12.7, 0, 3.4); life(wc, null, [29.5, 29.8]); scene.add(wc);
  const skip = new THREE.Group(); skip.add(bx(3.4, 0.1, 1.8, 0, 0.15, 0, M.green), bx(3.4, 1.1, 0.08, 0, 0.7, 0.9, M.green), bx(3.4, 1.1, 0.08, 0, 0.7, -0.9, M.green), bx(0.08, 1.1, 1.8, 1.7, 0.7, 0, M.green), bx(0.08, 1.1, 1.8, -1.7, 0.7, 0, M.green), bx(3.2, 0.5, 1.6, 0, 0.6, 0, M.dirt));
  skip.position.set(-11.7, 0, -1.6); skip.rotation.y = 0.12; life(skip, [3.9, 4.1], [29.5, 29.8]); scene.add(skip);
  // palettes de blocs, sable, bétonnière
  const outs = [4.7, 5.9, 7.1, 8.9, 10, 11];
  [[8.3, 5.5], [9.9, 5.5], [8.3, 7.1], [9.9, 7.1], [8.3, 8.7], [9.9, 8.7]].forEach(([x, z], i) => {
    scene.add(bx(1.2, 0.14, 1, x, 0.07, z, M.pallet));
    const s = bx(1.1, 1, 0.9, x, 0.14, z, M.blockWall); s.geometry.translate(0, 0.5, 0); life(s, [3.85, 4], [outs[i], outs[i] + 0.6], { mode: 'grow', axis: 'y' }); scene.add(s);
  });
  const sand = mesh(new THREE.ConeGeometry(1.3, 0.85, 18).translate(0, 0.42, 0), M.sand); sand.position.set(6.9, 0, 6.3); life(sand, [3.9, 4.1], [26.8, 27.2], { mode: 'grow', axis: 'y' }); scene.add(sand);
  const mix = new THREE.Group(); const drum = mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.8, 14, 1), M.orange); drum.position.set(0, 0.95, 0); drum.rotation.z = 0.7;
  mix.add(drum, bx(0.9, 0.06, 0.6, 0, 0.5, 0, M.dark), bx(0.06, 0.5, 0.06, -0.4, 0.25, 0.25, M.dark), bx(0.06, 0.5, 0.06, -0.4, 0.25, -0.25, M.dark), bx(0.06, 0.5, 0.06, 0.4, 0.25, 0, M.dark));
  mix.position.set(7.2, 0, 8.3); life(mix, [3.9, 4.1], [26.8, 27.2]); scene.add(mix); always((w) => { drum.rotation.y = w * 30; });
  // fermettes livrées, en attente près de la maison
  const tg = trussGeometry().translate(0, -EAVE + 0.2, 0), tm = []; for (let i = 0; i < 17; i++) tm.push(new THREE.Matrix4().makeTranslation(9 + i * 0.075, 0, 0));
  const pile = instanced(tg, M.wood, tm); scene.add(pile, life(bx(1.6, 0.16, 0.2, 9.6, 0.08, 2.6, M.pallet), [12.1, 12.2], [14, 14.1], { mode: 'show' }), life(bx(1.6, 0.16, 0.2, 9.6, 0.08, -2.6, M.pallet), [12.1, 12.2], [14, 14.1], { mode: 'show' }));
  always((w) => { const placed = w < 12.4 ? 0 : Math.min(17, Math.floor((w - 12.4) / (1.42 / 17)) + 1); pile.count = 17 - placed; pile.visible = w >= 12.1 && placed < 17; });
  // palettes de tuiles
  [15, 15.4, 15.75].forEach((t, i) => { const g = new THREE.Group(); const st = bx(1, 0.7, 0.8, 0, 0.14, 0, M.tileRidge); st.geometry.translate(0, 0.35, 0); g.add(bx(1.2, 0.14, 1, 0, 0.07, 0, M.pallet), st); g.position.set(10.9, 0, -1.7 + i * 1.7); life(g, [14.3, 14.5], [t, t + 0.25]); scene.add(g); });
  return { cab };
}

// ---------- grue ----------
function buildCrane(M, scene) {
  const g = new THREE.Group(); g.position.set(8.6, 0, -8.2); scene.add(g);
  const unit = new THREE.BoxGeometry(1, 1, 1), H = 15, hw = 0.55, mast = [], jibM = [];
  const C = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  for (const [x, z] of C) { mast.push(strutMatrix([0, 0.25, 0], [x * 2.1, 0.25, z * 2.1], 0.2), strutMatrix([x * hw, 0.3, z * hw], [x * hw, H, z * hw], 0.09)); g.add(bx(1, 0.5, 1, x * 1.7, 0.75, z * 1.7, M.concrete)); }
  const n = 10, dh = (H - 0.3) / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = C[k], b = C[(k + 1) % 4], y0 = 0.3 + i * dh, y1 = y0 + dh, [p, q] = (i + k) % 2 ? [a, b] : [b, a]; mast.push(strutMatrix([p[0] * hw, y0, p[1] * hw], [q[0] * hw, y1, q[1] * hw], 0.045), strutMatrix([a[0] * hw, y1, a[1] * hw], [b[0] * hw, y1, b[1] * hw], 0.045)); }
  g.add(instanced(unit, M.yellow, mast));
  const jib = new THREE.Group(); jib.position.y = H; g.add(jib);
  const JL = 19, CL = 5.2;
  for (const z of [-0.4, 0.4]) jibM.push(strutMatrix([-CL, 0, z], [JL, 0, z], 0.08)); jibM.push(strutMatrix([0, 0.9, 0], [JL - 1, 0.9, 0], 0.08), strutMatrix([0, 0, 0], [0, 3, 0], 0.12), strutMatrix([0, 3, 0], [11, 0.9, 0], 0.035), strutMatrix([0, 3, 0], [-CL + 0.3, 0.1, 0], 0.035));
  for (let x = 0; x < JL - 1; x += 1.2) { jibM.push(strutMatrix([x, 0, -0.4], [x, 0, 0.4], 0.04)); for (const z of [-0.4, 0.4]) jibM.push(strutMatrix([x, 0, z], [x + 0.6, 0.9, 0], 0.04), strutMatrix([x + 0.6, 0.9, 0], [x + 1.2, 0, z], 0.04)); }
  for (let x = -CL; x < 0; x += 1.3) jibM.push(strutMatrix([x, 0, -0.4], [x + 1.3, 0, 0.4], 0.04));
  jib.add(instanced(unit, M.yellow, jibM), bx(1.7, 1, 1.1, -CL + 1, -0.55, 0, M.concrete));
  const trolley = new THREE.Group(); jib.add(trolley); trolley.add(bx(0.8, 0.18, 1, 0, -0.12, 0, M.dark));
  const cable = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 5).translate(0, -0.5, 0), M.dark, false); cable.position.y = -0.2; trolley.add(cable);
  const hook = new THREE.Group(); hook.add(bx(0.32, 0.36, 0.22, 0, 0, 0, M.yellow), mesh(new THREE.TorusGeometry(0.1, 0.028, 6, 12, Math.PI * 1.4).rotateZ(-2.2).translate(0, -0.28, 0), M.dark)); trolley.add(hook);
  // bâche du constructeur sur le mât
  const tex = textCanvas(256, 1536, (x) => {
    x.fillStyle = '#FCFBF8'; x.fillRect(0, 0, 256, 1536); cross(x, 128, 130, 150);
    x.save(); x.translate(128, 720); x.rotate(Math.PI / 2); x.fillStyle = '#1C1B18'; x.font = FONT.sans(112, 600); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('MAISONS BRÉVAN', 0, 8); x.restore();
    x.fillStyle = '#1C1B18'; x.fillRect(0, 1230, 256, 306); x.fillStyle = '#FCFBF8'; x.textAlign = 'center'; x.font = FONT.mono(34, 400); x.fillText('dès', 128, 1296); x.font = FONT.sans(72, 600); x.fillText('1 590 €', 128, 1384); x.font = FONT.mono(34, 400); x.fillStyle = '#FF5A1F'; x.fillText('le m²', 128, 1450);
  });
  for (const ry of [0, Math.PI / 2]) { const b = sign(tex, 1.16, 6.96); b.material.side = THREE.DoubleSide; b.position.set(ry ? hw + 0.07 : 0, 8.6, ry ? 0 : hw + 0.07); b.rotation.y = ry; b.castShadow = true; g.add(b); }
  life(g, null, [27.6, 28.6], { mode: 'grow', axis: 'y' });

  const cur = { a: 2.3, r: 9, y: 11 }, want = { a: 2.3, r: 9, y: 11 };
  let week = 0; always((w) => { week = w; });
  function update(dt, time) {
    const w = week; let tx = -2, tz = 2, ty = 11;
    if (w >= 4 && w < 12.4) { const a = w * 5.2; tx = Math.cos(a) * 4; tz = Math.sin(a) * 3.3; ty = (w < 7.5 ? lerp(1.5, 3.4, prog(w, 4, 7.5)) : w < 8.5 ? 3.6 : lerp(4, 8, prog(w, 8.5, 12.4))) + 2.2; }
    else if (w >= 12.4 && w < 13.95) { const f = (w - 12.4) / (1.42 / 17), i = Math.min(16, Math.floor(f)), p = Math.min(1, (f - i) / (0.2 / (1.42 / 17))); tx = -4.4 + i * 0.55; tz = 0; ty = RIDGE + 0.7 + (1 - ease.out(p)) * 3.2; }
    else if (w >= 13.95 && w < 16) { tx = Math.sin(w * 6) * 3.5; tz = Math.cos(w * 4.3) * 2; ty = RIDGE + 2.6; }
    else { tx = Math.cos(time * 0.05) * 6 - 2; tz = Math.sin(time * 0.05) * 6; ty = 11.5; }
    const dx = tx - 8.6, dz = tz + 8.2; want.a = Math.atan2(-dz, dx); want.r = Math.min(JL - 0.8, Math.max(3, Math.hypot(dx, dz))); want.y = ty;
    const k = 1 - Math.exp(-dt * 3.2); let da = want.a - cur.a; da = Math.atan2(Math.sin(da), Math.cos(da));
    cur.a += da * k; cur.r += (want.r - cur.r) * k; cur.y += (want.y - cur.y) * k;
    jib.rotation.y = cur.a; trolley.position.x = cur.r; const len = Math.max(0.5, H - 0.2 - cur.y); cable.scale.y = len; hook.position.y = -0.2 - len - 0.18;
  }
  return { group: g, update };
}

// ---------- pelleteuse ----------
function buildExcavator(M, scene, st) {
  const g = new THREE.Group(); scene.add(g);
  for (const x of [-0.72, 0.72]) g.add(bx(0.42, 0.5, 2.5, x, 0.25, 0, M.rubber)); g.add(bx(1.1, 0.25, 1.5, 0, 0.5, 0, M.dark));
  const top = new THREE.Group(); top.position.y = 0.62; g.add(top);
  top.add(bx(1.5, 0.85, 1.9, 0, 0.45, -0.25, M.machine), bx(0.8, 1.05, 1, -0.32, 1.38, 0.05, M.dark), bx(0.86, 0.06, 1.06, -0.32, 1.93, 0.05, M.machine), bx(1.5, 0.5, 0.5, 0, 0.6, -1.3, M.dark));
  const boom = new THREE.Group(); boom.position.set(0.35, 0.8, 0.6); top.add(boom); boom.add(bx(0.22, 0.26, 2.5, 0, 0, 1.25, M.machine));
  const stick = new THREE.Group(); stick.position.set(0, 0, 2.5); boom.add(stick); stick.add(bx(0.18, 0.2, 1.6, 0, 0, 0.8, M.machine));
  const bucket = bx(0.6, 0.45, 0.5, 0, -0.1, 1.7, M.dark); stick.add(bucket);
  const want = V(-6.3, 0, 8.6), pos = want.clone(); let yawW = Math.PI, yawC = Math.PI, week = 0;
  always((w) => {
    week = w; g.visible = w < 3.1;
    if (w < 0.3) { const p = ease.inOut(prog(w, 0.05, 0.3)); want.set(lerp(-6.3, 8.2, p), 0, lerp(8.6, 0.5, p)); yawW = lerp(Math.PI, -Math.PI / 2, p); }
    else if (w < 1.2) { const xe = lerp(PIT[1], PIT[0], prog(w, 0.3, 1.2)) + 2.3; want.set(xe, xe > PIT[1] ? 0 : -0.25, Math.sin(w * 16) * 2.2); yawW = -Math.PI / 2; }
    else if (w < 2) {
      const d = prog(w, 1.2, 2) * st.total; const s = SEG.find((q) => d <= q.s0 + q.len) || SEG[SEG.length - 1], f = clamp01((d - s.s0) / s.len), [x0, x1, z0, z1] = s.r;
      const a = s.from > 0 ? 1 - f : f, hx = s.ax === 'x' ? lerp(x0, x1, a) : (x0 + x1) / 2, hz = s.ax === 'z' ? lerp(z0, z1, a) : (z0 + z1) / 2;
      const x = hx + s.out[0] * 2.7, z = hz + s.out[1] * 2.7, inPit = x > PIT[0] && x < PIT[1] && z > PIT[2] && z < PIT[3];
      want.set(x, inPit ? -0.25 : 0, z); yawW = Math.atan2(-s.out[0], -s.out[1]);
    } else { const p = ease.inOut(prog(w, 2.5, 3.05)); want.set(lerp(-10, -6.3, p), 0, lerp(3.5, 15, p)); yawW = lerp(0.6, 0, p); }
    const dig = w > 0.3 && w < 2.05 ? 1 : 0;
    boom.rotation.x = -0.75 + dig * Math.sin(w * 55) * 0.28; stick.rotation.x = 1.5 + dig * Math.cos(w * 55) * 0.4; bucket.rotation.x = 0.4 + dig * Math.sin(w * 55 + 1) * 0.5;
  });
  function update(dt) { const k = 1 - Math.exp(-dt * 5); pos.lerp(want, k); let d = yawW - yawC; d = Math.atan2(Math.sin(d), Math.cos(d)); yawC += d * k; g.position.copy(pos); g.rotation.y = yawC; }
  return { update };
}

// ---------- personnages ----------
function buildPeople(M, scene) {
  const skins = [0xdcb08c, 0xc58c62, 0x8d5a3b, 0xe8c4a4].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  const leg = box(0.14, 0.82, 0.16), torso = new THREE.CapsuleGeometry(0.17, 0.34, 4, 10), arm = new THREE.CapsuleGeometry(0.055, 0.46, 3, 8), head = new THREE.SphereGeometry(0.105, 14, 10), cap = new THREE.SphereGeometry(0.128, 14, 8, 0, 6.2832, 0, Math.PI / 2);
  const fig = (o) => {
    const g = new THREE.Group(), top = o.top || M.hivis;
    for (const x of [-0.09, 0.09]) { const l = mesh(leg, o.pants || M.pants); l.position.set(x, 0.41, 0); g.add(l); }
    const t = mesh(torso, top); t.position.y = 1.17; g.add(t);
    for (const s of [-1, 1]) { const a = mesh(arm, o.sleeve || top); a.position.set(s * 0.25, 1.14, o.hold ? 0.12 : 0); a.rotation.set(o.hold ? -0.9 : 0, 0, s * 0.13); g.add(a); }
    const h = mesh(head, skins[o.skin || 0]); h.position.y = 1.6; g.add(h);
    const c = mesh(cap, o.hair || M.helmet); c.position.y = 1.625; g.add(c);
    if (!o.hair) { const b = bx(0.22, 0.02, 0.12, 0, 1.63, 0.1, M.helmet); g.add(b); }
    if (o.hold) g.add(bx(0.26, 0.02, 0.19, 0, 1.08, 0.33, M.dark));
    g.position.set(o.p[0], o.p[1], o.p[2]); g.rotation.y = o.ry || 0; g.scale.setScalar(o.s || 1);
    if (o.tin || o.tout) life(g, o.tin, o.tout); scene.add(g); return g;
  };
  const hairD = new THREE.MeshStandardMaterial({ color: 0x2c2420, roughness: 0.9 }), hairB = new THREE.MeshStandardMaterial({ color: 0x8a6238, roughness: 0.9 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x24344d, roughness: 0.9 }), cream = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.9 }), rust = new THREE.MeshStandardMaterial({ color: 0xb5553a, roughness: 0.9 }), jean = new THREE.MeshStandardMaterial({ color: 0x4d6686, roughness: 0.9 });
  const karim = fig({ p: [1, 0, 8.9], ry: 0.5, top: M.hivisY, hold: true, skin: 1 });
  fig({ p: [6.2, 0, 5], ry: -2.2, top: M.hivis, skin: 0, tout: [0.28, 0.34] });
  fig({ p: [5.2, 2.12, 1.2], ry: -1.57, skin: 2, tin: [5.9, 6], tout: [8.4, 8.5] }); fig({ p: [1.5, 2.12, -4.45], ry: 0, skin: 0, top: M.hivisY, tin: [6, 6.1], tout: [8.4, 8.5] });
  fig({ p: [7.3, 0, 7.4], ry: 1.2, skin: 3, tin: [4, 4.1], tout: [12.3, 12.4] });
  fig({ p: [5.2, 4.32, -1.2], ry: -1.57, skin: 1, tin: [9.4, 9.5], tout: [12.3, 12.4] }); fig({ p: [-2, 4.32, -4.45], ry: 0, skin: 0, top: M.hivisY, tin: [9.5, 9.6], tout: [12.3, 12.4] });
  fig({ p: [5.2, 4.32, 1.6], ry: -1.57, skin: 3, top: cream, tin: [24, 24.1], tout: [26.4, 26.5] }); fig({ p: [-3, 4.32, -4.45], ry: 0, skin: 2, top: cream, tin: [24.1, 24.2], tout: [26.4, 26.5] });
  fig({ p: [2.6, FL0 + 0.06, 0.4], ry: 0.4, skin: 0, top: navy, tin: [18, 18.1], tout: [19.5, 19.6] }); fig({ p: [-3, FL0 + 0.06, -2.4], ry: 3, skin: 1, top: navy, tin: [19.5, 19.6], tout: [21.5, 21.6] }); fig({ p: [3, FL1, 1.2], ry: 2.6, skin: 2, top: cream, tin: [22.5, 22.6], tout: [24, 24.1] });
  fig({ p: [-0.75, 0, 6.5], ry: 3.3, skin: 0, top: rust, pants: jean, hair: hairD, tin: [31.5, 31.7] }); fig({ p: [0.15, 0, 6.6], ry: 2.9, skin: 3, top: cream, pants: navy, hair: hairB, tin: [31.56, 31.76] }); fig({ p: [-0.3, 0, 7.1], ry: 3.1, s: 0.62, skin: 3, top: M.hivisY, pants: jean, hair: hairB, tin: [31.62, 31.82] });
  return { karim };
}

// ---------- le terrain d'à côté : votre projet ----------
function buildLot(M, scene) {
  const g = new THREE.Group(); g.position.set(24, 0, -1.5); scene.add(g);
  for (const [sx, sz, x, z] of [[10, 0.1, 0, 4], [10, 0.1, 0, -4], [0.1, 8, 5, 0], [0.1, 8, -5, 0]]) g.add(bx(sx, 0.006, sz, x, 0.006, z, M.orange, false), bx(sx > 1 ? sx + 1.6 : 0.012, 0.012, sz > 1 ? sz + 1.6 : 0.012, x, 0.55, z, M.orange, false));
  for (const x of [-5.8, 5.8]) for (const z of [-4.8, 4.8]) g.add(bx(0.06, 0.75, 0.06, x, 0.36, z, M.wood), bx(0.9, 0.1, 0.03, x + (x > 0 ? -0.4 : 0.4), 0.62, z, M.wood));
  const ghostMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1, depthWrite: false });
  const ghost = new THREE.Group(); ghost.add(new THREE.Mesh(box(10, 5.4, 8).translate(0, 2.7, 0), ghostMat), new THREE.Mesh(gable(10, 8, 2.7, 0.4).translate(0, 5.4, 0), ghostMat)); ghost.visible = false; g.add(ghost);
  const sg = new THREE.Group(); sg.position.set(-7.3, 0, 10.7); sg.rotation.y = 0.2; g.add(sg);
  sg.add(bx(2.6, 1.5, 0.04, 0, 1.75, 0, M.board), bx(0.08, 2.5, 0.08, -1, 1.25, -0.05, M.wood), bx(0.08, 2.5, 0.08, 1, 1.25, -0.05, M.wood));
  const s = sign(textCanvas(1040, 600, (x) => { x.fillStyle = '#FF5A1F'; x.fillRect(0, 0, 1040, 600); x.fillStyle = '#1C1B18'; x.font = FONT.mono(40, 500); x.fillText('Terrain à bâtir', 60, 110); x.fillStyle = '#fff'; x.font = FONT.sans(150, 600); x.fillText('Votre maison', 54, 300); x.fillText('ici ?', 54, 450); x.fillStyle = '#1C1B18'; x.font = FONT.mono(40, 500); x.fillText('Étude gratuite : 03 53 01 52 18', 60, 540); }), 2.54, 1.44); s.position.set(0, 1.75, 0.024); sg.add(s);
  let k = 0, target = 0;
  return { setGhost: (v) => { target = v; }, update: (dt) => { if (k === target) return; k += Math.sign(target - k) * Math.min(Math.abs(target - k), dt * 1.6); ghostMat.opacity = k * 0.5; ghost.visible = k > 0.01; } };
}

export function buildSite(M, scene) {
  const st = {};
  buildTerrain(M, scene, st);
  buildSurroundings(M, scene);
  const nb = buildNeighbours(M, scene);
  buildSigns(M, scene);
  const props = buildProps(M, scene);
  const crane = buildCrane(M, scene), exc = buildExcavator(M, scene, st), people = buildPeople(M, scene), lot = buildLot(M, scene);
  const near = [[0, 0, 22], [-28, 0, 14], [24, -1.5, 14], [-38, 32, 16], [44, 32.5, 16], [0, 34, 16]];
  buildTrees(M, scene, (x, z) => (z > 9 && z < 23) || near.some(([a, b, d]) => Math.hypot(x - a, z - b) < d) || nb.spots.some(([a, b]) => Math.hypot(x - a, z - b) < 10) || Math.hypot(x, z) > 165);
  // zones cliquables
  const hit = (place, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz)); m.position.set(x, y, z); m.visible = false; m.userData.place = place; scene.add(m); return m; };
  const hits = [hit('prix', 1.8, 15, 1.8, 8.6, 7.5, -8.2), hit('bureau', 6.2, 2.9, 2.7, -11.3, 1.45, 7.4), hit('avis', 8, 1.8, 0.4, 8.2, 1.2, 10.3), hit('panneau', 1.6, 1.2, 0.4, 2.3, 1.35, 10.3), hit('questions', 0.8, 1.9, 0.8, 1, 0.95, 8.9),
    hit('devis', 12, 3, 10, 24, 1.5, -1.5), hit('r3', 16, 8.5, 8, -31, 4.2, -0.5), hit('r1', 13.5, 5.5, 9, -38, 2.7, 32), hit('r2', 15.5, 6.4, 8, 42.5, 3.2, 32.3), hit('maison', 12.6, 8.4, 7.7, -1.75, 4.2, 0)];
  const pins = {
    prix: V(8.6, 12.6, -7.6), bureau: V(-11.3, 3.3, 8.4), avis: V(8.2, 2.5, 10.4), panneau: V(2.3, 2.4, 10.4), questions: V(1, 2.2, 8.9), devis: V(24, 2.2, -1.5), r3: V(-28, 9, -0.5), r1: V(-38, 6, 32), r2: V(44, 7.2, 32.5),
  };
  return { hits, pins, update(dt, time) { crane.update(dt, time); exc.update(dt); lot.update(dt); }, setGhost: lot.setGhost };
}
