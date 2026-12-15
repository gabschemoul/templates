// La maison : chaque bloc, chaque fermette et chaque tuile a sa semaine de pose.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { always, life, Seq, tube, prog, ease, lerp, strutMatrix, instanced } from './steps.js';
import { box, rng } from './tex.js';

export const FL0 = 0.4, FL1 = 3.24, EAVE = 5.64;
const PITCH = (35 * Math.PI) / 180, TAN = Math.tan(PITCH), COS = Math.cos(PITCH), SIN = Math.sin(PITCH);
export const RIDGE = EAVE + 3.75 * TAN;
const SL = 4.2 / COS, BH = 0.2, BL = 0.5;

// Façades : a = angle de départ (x, z) sur la face extérieure, dir = sens de u, n = normale vers l'extérieur.
export const F = {
  front: { a: [-4.5, 3.75], dir: [1, 0], n: [0, 1], L: 9, front: true },
  back: { a: [4.5, -3.75], dir: [-1, 0], n: [0, -1], L: 9 },
  right: { a: [4.5, 3.75], dir: [0, -1], n: [1, 0], L: 7.5 },
  left: { a: [-4.5, -3.75], dir: [0, 1], n: [-1, 0], L: 7.5 },
  gfront: { a: [-8, 3.15], dir: [1, 0], n: [0, 1], L: 3.5, front: true },
  gleft: { a: [-8, -2.25], dir: [0, 1], n: [-1, 0], L: 5.4 },
  gback: { a: [-4.5, -2.25], dir: [-1, 0], n: [0, -1], L: 3.5 },
};
const TRIM = { right: [0.2, 7.3], left: [0.2, 7.3], gfront: [0.2, 3.5], gback: [0, 3.3] };
const W0 = FL0 + 1, W1 = FL0 + 2.2, E0 = FL1 + 1, E1 = FL1 + 2.2;
const OPEN = {
  front: [{ u0: 3.9, u1: 4.9, y0: FL0, y1: W1, k: 'door' }, { u0: 1, u1: 2.6, y0: W0, y1: W1 }, { u0: 6.2, u1: 8, y0: W0, y1: W1 },
    { u0: 1, u1: 2.4, y0: E0, y1: E1 }, { u0: 3.8, u1: 5.2, y0: E0, y1: E1 }, { u0: 6.6, u1: 8, y0: E0, y1: E1 }],
  back: [{ u0: 4.4, u1: 8, y0: FL0, y1: W1, k: 'bay' }, { u0: 1.4, u1: 3, y0: W0, y1: W1 },
    { u0: 1.2, u1: 2.8, y0: E0, y1: E1 }, { u0: 4.1, u1: 4.9, y0: FL1 + 1.4, y1: E1 }, { u0: 6.2, u1: 7.8, y0: E0, y1: E1 }],
  right: [{ u0: 2.9, u1: 4.5, y0: W0, y1: W1 }, { u0: 3, u1: 4.4, y0: E0, y1: E1 }],
  left: [{ u0: 5.2, u1: 6.1, y0: FL0, y1: FL0 + 2, k: 'inner' }, { u0: 3, u1: 4.4, y0: E0, y1: E1 }],
  gfront: [{ u0: 0.5, u1: 3, y0: FL0, y1: W1, k: 'garage' }],
  gback: [{ u0: 1.2, u1: 2.1, y0: FL0, y1: FL0 + 2, k: 'service' }],
};

const V = (x, y, z) => new THREE.Vector3(x, y, z);
function fmat(f, off = 0) {
  const m = new THREE.Matrix4().makeBasis(V(f.dir[0], 0, f.dir[1]), V(0, 1, 0), V(f.n[0], 0, f.n[1]));
  return m.setPosition(f.a[0] + f.n[0] * off, 0, f.a[1] + f.n[1] * off);
}
const fpos = (f, u, y, w = 0) => V(f.a[0] + f.dir[0] * u + f.n[0] * w, y, f.a[1] + f.dir[1] * u + f.n[1] * w);
const yaw = (f) => Math.atan2(-f.dir[1], f.dir[0]);
const cut = (pieces, a, b) => pieces.flatMap(([s, e]) => (b <= s || a >= e ? [[s, e]] : [[s, Math.min(e, a)], [Math.max(s, b), e]].filter(([p, q]) => q - p > 0.04)));

function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
const bx = (M, sx, sy, sz, x, y, z, mat) => { const m = mesh(box(sx, sy, sz), mat); m.position.set(x, y, z); return m; };
// boîte qui pousse depuis une extrémité, sur l'axe donné
function growBox(sx, sy, sz, x, y, z, mat, axis, t0, t1, sign = 1) {
  const g = box(sx, sy, sz), half = { x: sx, y: sy, z: sz }[axis] / 2; const tr = [0, 0, 0]; tr['xyz'.indexOf(axis)] = half * sign; g.translate(...tr);
  const m = mesh(g, mat); m.position.set(x, y, z); m.position[axis] -= half * sign; life(m, [t0, t1], null, { mode: 'grow', axis }); return m;
}

// ---------- maçonnerie ----------
function buildMasonry(M, house, front, hooks) {
  const rand = rng(7), walls = [];
  const W = (fk, base, rows, grp, o = {}) => walls.push({ fk, base, rows, grp, ...o });
  for (const fk of Object.keys(F)) W(fk, -0.4, 3, 'vs', { solid: true });
  for (const fk of ['front', 'back', 'right', 'left']) { W(fk, FL0, 13, 'rdc'); W(fk, FL1, 12, 'etage'); W(fk, 3, 1, 'band', { bh: 0.24, solid: true }); }
  for (const fk of ['gfront', 'gleft', 'gback']) W(fk, FL0, 14, 'rdc');
  for (const fk of ['right', 'left']) W(fk, EAVE, 13, 'gable', { gable: true, solid: true });
  const raw = [];
  for (const wl of walls) {
    const f = F[wl.fk], [t0, t1] = wl.gable ? [0, f.L] : TRIM[wl.fk] || [0, f.L], bh = wl.bh || BH, rot = yaw(f);
    const opens = wl.solid ? [] : OPEN[wl.fk] || [];
    for (let r = 0; r < wl.rows; r++) {
      const y = wl.base + r * bh + bh / 2;
      let lo = t0, hi = t1, anchor = t0;
      if (wl.gable) { const hw = 3.75 - ((r + 1) * BH) / TAN; if (hw < 0.06) break; lo = 3.75 - hw; hi = 3.75 + hw; anchor = 3.75; }
      let pieces = [];
      const off = r % 2 ? BL / 2 : 0;
      for (let s = anchor + off + Math.floor((lo - anchor - off) / BL) * BL; s < hi - 0.001; s += BL) { const a = Math.max(s, lo), b = Math.min(s + BL, hi); if (b - a > 0.04) pieces.push([a, b]); }
      for (const o of opens) {
        if (o.y0 < y && y < o.y1) pieces = cut(pieces, o.u0, o.u1);
        else if (Math.abs(y - (o.y1 + BH / 2)) < 0.02) { // linteau
          const a = Math.max(t0, o.u0 - 0.2), b = Math.min(t1, o.u1 + 0.2); pieces = cut(pieces, a, b);
          raw.push({ p: fpos(f, (a + b) / 2, y, -0.1), rot, len: b - a, bh, grp: wl.grp, front: f.front, lintel: true });
        }
      }
      for (const [a, b] of pieces) raw.push({ p: fpos(f, (a + b) / 2, y, -0.1), rot, len: b - a, bh, grp: wl.grp, front: f.front });
      if (wl.gable) { raw.push({ p: fpos(f, hi, y - BH / 2, -0.1), rot, grp: 'gable', wedge: true }); raw.push({ p: fpos(f, lo, y - BH / 2, -0.1), rot: rot + Math.PI, grp: 'gable', wedge: true }); }
    }
  }
  const WIN = { vs: [2.8, 3.5], rdc: [4, 7.5], band: [8.3, 8.5], etage: [8.5, 11.5], gable: [11.5, 12.4] };
  for (const grp of Object.keys(WIN)) {
    const l = raw.filter((b) => b.grp === grp).sort((a, b) => a.p.y - b.p.y || Math.atan2(a.p.z, a.p.x) - Math.atan2(b.p.z, b.p.x));
    l.forEach((b, i) => { b.t = lerp(WIN[grp][0], WIN[grp][1], i / Math.max(1, l.length - 1)); });
  }
  const q = new THREE.Quaternion(), up = V(0, 1, 0);
  const item = (b) => {
    const m = new THREE.Matrix4().compose(b.p, q.setFromAxisAngle(up, b.rot), b.wedge ? V(1, 1, 1) : V(b.len / BL, b.bh / BH, 1));
    const v = 0.88 + rand() * 0.16; return { m, t: b.t, c: b.lintel ? new THREE.Color(1.1, 1.08, 1.04) : new THREE.Color(v, v, v * 0.99) };
  };
  const geo = new THREE.BoxGeometry(BL, BH, 0.2);
  const onAdd = (n) => hooks.tick && hooks.tick('block', n);
  const rest = new Seq(geo, M.block, raw.filter((b) => !b.wedge && !b.front).map(item), { onAdd });
  const fr = new Seq(geo, M.block, raw.filter((b) => !b.wedge && b.front).map(item), {});
  const tri = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(BH / TAN, 0), new THREE.Vector2(0, BH)]);
  const wg = new THREE.ExtrudeGeometry(tri, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1);
  const wed = new Seq(wg, M.block, raw.filter((b) => b.wedge).map(item), {});
  house.add(rest.mesh, wed.mesh); front.add(fr.mesh);
  return { count: raw.length };
}

// ---------- peau d'une façade (enduit, doublage) ----------
function facadeShape(pts, holes) {
  const s = new THREE.Shape(pts.map(([u, y]) => new THREE.Vector2(u, y)));
  for (const h of holes) { const p = new THREE.Path(); p.moveTo(h.u0, h.y0); p.lineTo(h.u0, h.y1); p.lineTo(h.u1, h.y1); p.lineTo(h.u1, h.y0); p.closePath(); s.holes.push(p); }
  return s;
}
const within = (fk, yA, yB) => (OPEN[fk] || []).filter((o) => o.y0 >= yA - 0.01 && o.y1 <= yB + 0.01);

function buildSkins(M, house, front) {
  const plane = new THREE.Plane(V(0, 1, 0), -20);
  const mat = M.enduit; mat.clippingPlanes = [plane];
  const pent = [[0, 0.2], [7.5, 0.2], [7.5, EAVE], [3.75, RIDGE - 0.02], [0, EAVE]];
  const polys = { front: [[0, 0.2], [9, 0.2], [9, EAVE], [0, EAVE]], back: [[0, 0.2], [9, 0.2], [9, EAVE], [0, EAVE]], right: pent, left: pent,
    gfront: [[0, 0.2], [3.5, 0.2], [3.5, 3.6], [0, 3.6]], gleft: [[0, 0.2], [5.4, 0.2], [5.4, 3.6], [0, 3.6]], gback: [[0, 0.2], [3.5, 0.2], [3.5, 3.6], [0, 3.6]] };
  const skins = [];
  for (const fk of Object.keys(F)) {
    const f = F[fk], opens = OPEN[fk] || [];
    const geos = [new THREE.ShapeGeometry(facadeShape(polys[fk], opens)).translate(0, 0, 0.012)];
    for (const o of opens) {
      if (o.k === 'inner') continue;
      const w = o.u1 - o.u0, h = o.y1 - o.y0, cy = (o.y0 + o.y1) / 2, cu = (o.u0 + o.u1) / 2;
      geos.push(box(0.012, h, 0.2).translate(o.u0 + 0.006, cy, -0.09), box(0.012, h, 0.2).translate(o.u1 - 0.006, cy, -0.09), box(w, 0.012, 0.2).translate(cu, o.y1 - 0.006, -0.09));
      if (!o.k) geos.push(box(w, 0.012, 0.2).translate(cu, o.y0 + 0.006, -0.09));
    }
    const m = mesh(mergeGeometries(geos).applyMatrix4(fmat(f)), mat, false); (f.front ? front : house).add(m); skins.push(m);
    const sb = mesh(new THREE.ShapeGeometry(facadeShape([[0, -0.3], [f.L, -0.3], [f.L, 0.2], [0, 0.2]], [])).applyMatrix4(fmat(f, 0.014)), M.enduitGrey, false);
    life(sb, [26.3, 26.32], null, { mode: 'show' }); (f.front ? front : house).add(sb);
  }
  always((w) => { const p = prog(w, 24, 26.4); plane.constant = -lerp(RIDGE + 0.2, 0.1, p); for (const s of skins) s.visible = p > 0; });

  // doublage intérieur : laine jaune, puis plaque de plâtre
  const lplane = new THREE.Plane(V(0, -1, 0), 0); M.lining.clippingPlanes = [lplane];
  const yellow = new THREE.Color(0xe2c257), white = new THREE.Color(0xf1efe9), linings = [];
  for (const fk of ['front', 'back', 'right', 'left']) for (const [yA, yB] of [[FL0, 3], [FL1, EAVE]]) {
    const f = F[fk], sh = facadeShape([[0.2, yA], [f.L - 0.2, yA], [f.L - 0.2, yB], [0.2, yB]], within(fk, yA, yB));
    const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }).applyMatrix4(fmat(f, -0.3)), M.lining, false);
    (f.front ? front : house).add(m); linings.push(m);
  }
  always((w) => {
    const p = prog(w, 21.5, 22.6); lplane.constant = lerp(0.3, EAVE + 0.1, p); for (const l of linings) l.visible = p > 0;
    const c = prog(w, 23, 23.6); for (const m of M.lining.twins || [M.lining]) m.color.lerpColors(yellow, white, c);
  });
}

// ---------- menuiseries ----------
function buildWindows(M, house, front) {
  const list = [];
  for (const fk of ['front', 'gfront', 'right', 'back', 'gback', 'left']) for (const o of OPEN[fk] || []) if (o.k !== 'inner') list.push([fk, o]);
  list.forEach(([fk, o], i) => {
    const f = F[fk], w = o.u1 - o.u0, h = o.y1 - o.y0, D = -0.13, fr = 0.055, P = { alu: [], glass: [], board: [], steel: [] };
    const B = (k, sx, sy, sz, x, y, z) => P[k].push(box(sx, sy, sz).translate(x, y, z));
    if (o.k === 'garage') { const ph = h / 4; for (let j = 0; j < 4; j++) B('alu', w - 0.02, ph - 0.014, 0.04, 0, -h / 2 + ph * (j + 0.5), D); }
    else if (o.k === 'service') { B('board', w - 0.02, h - 0.01, 0.045, 0, 0, D); B('steel', 0.03, 0.14, 0.05, -w / 2 + 0.12, -h / 2 + 1.05, D + 0.03); }
    else {
      B('alu', w, fr, 0.07, 0, h / 2 - fr / 2, D); B('alu', w, fr, 0.07, 0, -h / 2 + fr / 2, D); B('alu', fr, h, 0.07, -w / 2 + fr / 2, 0, D); B('alu', fr, h, 0.07, w / 2 - fr / 2, 0, D);
      if (o.k === 'door') { B('alu', w - 2 * fr, h - 2 * fr, 0.05, 0, 0, D); B('glass', 0.16, h - 0.8, 0.058, 0.2, 0.05, D); B('steel', 0.03, 0.5, 0.03, -0.3, -h / 2 + 1.1, D + 0.045); }
      else {
        B('glass', w - 2 * fr, h - 2 * fr, 0.02, 0, 0, D);
        const nm = o.k === 'bay' ? 2 : w > 1.3 ? 1 : 0; for (let j = 1; j <= nm; j++) B('alu', fr, h, 0.07, -w / 2 + (w * j) / (nm + 1), 0, D);
        if (!o.k) B('alu', w + 0.06, 0.025, 0.12, 0, -h / 2 - 0.012, -0.04);
      }
    }
    const g = new THREE.Group(); g.position.copy(fpos(f, (o.u0 + o.u1) / 2, (o.y0 + o.y1) / 2)); g.quaternion.setFromRotationMatrix(fmat(f));
    for (const k of Object.keys(P)) if (P[k].length) g.add(mesh(mergeGeometries(P[k]), M[k], k !== 'glass'));
    const t = 16.05 + (i / list.length) * 1.8; life(g, [t, t + 0.22]); (f.front ? front : house).add(g);
  });
}

// ---------- charpente et couverture ----------
export function trussGeometry() {
  const parts = [], unit = new THREE.BoxGeometry(1, 1, 1);
  const S = (a, b, th = 0.1) => parts.push(unit.clone().applyMatrix4(strutMatrix([0, a[0], a[1]], [0, b[0], b[1]], 0.045, new THREE.Matrix4(), th)));
  S([EAVE + 0.05, -3.75], [EAVE + 0.05, 3.75]);
  for (const s of [1, -1]) {
    S([RIDGE + 0.05 * COS, 0.05 * SIN * s], [RIDGE - SL * SIN + 0.05 * COS, (SL * COS + 0.05 * SIN) * s]);
    S([EAVE + 0.1, 1.25 * s], [EAVE + 1.25 * TAN - 0.02, 2.5 * s], 0.07); S([EAVE + 0.1, 1.25 * s], [RIDGE - 0.12, 0.08 * s], 0.07);
  }
  return mergeGeometries(parts);
}
function buildSlope(M, rand, isFront, hooks) {
  const g = new THREE.Group();
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, COS, SIN), V(0, -SIN, COS))); g.position.set(0, RIDGE, 0);
  const ul = mesh(new THREE.PlaneGeometry(9.6, SL).rotateX(-Math.PI / 2).translate(0, 0, -SL / 2), M.underlay, false); ul.position.set(0, 0.105, SL);
  life(ul, [14, 14.3], null, { mode: 'grow', axis: 'z' }); g.add(ul);
  for (const [sx, sy, sz, x, y, z] of [[9.6, 0.18, 0.024, 0, 0.03, SL + 0.012], [0.024, 0.18, SL, 4.812, 0.03, SL / 2], [0.024, 0.18, SL, -4.812, 0.03, SL / 2]]) {
    const m = bx(M, sx, sy, sz, x, y, z, M.white); life(m, [13.95, 14], null, { mode: 'show' }); g.add(m);
  }
  const bat = [], tiles = [], pal = [0x9a6249, 0x87523e, 0xa56f55, 0x7b4a3a, 0xad7a60, 0x8f5a44, 0x996a52].map((c) => new THREE.Color(c));
  const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.066), one = V(1, 1, 1), ROWS = 21, N = 48;
  for (let j = 0; j < ROWS; j++) {
    bat.push({ m: new THREE.Matrix4().makeTranslation(0, 0.122, SL - 0.1 - j * 0.25), t: 14.25 + (j / ROWS) * 0.33 });
    const z = Math.max(0.17, SL - 0.13 - j * 0.25);
    for (let i = 0; i < N - (j % 2); i++) tiles.push({ m: new THREE.Matrix4().compose(V(-4.7 + i * 0.2 + (j % 2) * 0.1, 0.16, z), q, one), t: 14.6 + ((j + i / N) / ROWS) * 1.3, c: pal[(rand() * pal.length) | 0] });
  }
  g.add(new Seq(box(9.6, 0.024, 0.04), M.wood, bat, { h: 0.5, d: 0.05, cast: false }).mesh);
  g.add(new Seq(new THREE.BoxGeometry(0.196, 0.016, 0.32), M.tile, tiles, { h: 0.5, d: 0.06, onAdd: isFront ? (n) => hooks.tick && hooks.tick('tile', n) : null }).mesh);
  return g;
}
function buildRoof(M, house, front, hooks) {
  const rand = rng(21), tg = trussGeometry();
  for (let i = 0; i < 17; i++) { const m = mesh(tg, M.wood); m.position.x = -4.4 + i * 0.55; const t = 12.4 + i * (1.42 / 17); life(m, [t, t + 0.2], null, { mode: 'drop', h: 3.2 }); house.add(m); }
  front.add(buildSlope(M, rand, true, hooks));
  const back = new THREE.Group(); back.rotation.y = Math.PI; back.add(buildSlope(M, rand, false, hooks)); house.add(back);
  const ridge = mesh(new THREE.CylinderGeometry(0.11, 0.11, 9.64, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), M.tileRidge); ridge.material.side = THREE.DoubleSide;
  ridge.position.set(0, RIDGE + 0.1, 0); life(ridge, [15.85, 16], null, { mode: 'grow', axis: 'x' }); house.add(ridge);
  const gy = RIDGE - SL * SIN - 0.03, gz = SL * COS + 0.09;
  for (const s of [1, -1]) {
    const gut = mesh(new THREE.CylinderGeometry(0.075, 0.075, 9.7, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI), M.zinc); gut.material.side = THREE.DoubleSide;
    gut.position.set(0, gy, gz * s); const pipe = mesh(new THREE.CylinderGeometry(0.04, 0.04, gy, 8).translate(0, gy / 2, 0), M.zinc); pipe.position.set(4.62, 0, (3.75 + 0.07) * s);
    const el = mesh(new THREE.CylinderGeometry(0.04, 0.04, gz - 3.82 + 0.05, 8).rotateX(Math.PI / 2), M.zinc); el.position.set(4.62, gy - 0.02, ((gz + 3.82) / 2) * s);
    for (const m of [gut, pipe, el]) { life(m, [15.6, 15.62], null, { mode: 'show' }); (s > 0 ? front : house).add(m); }
  }
}

// ---------- dalles, garage ----------
function buildSlabs(M, house, front) {
  const wet = new THREE.Color(0x77756f), dry = new THREE.Color(0xffffff);
  house.add(growBox(9, 0.2, 7.5, 0, 0.3, 0, M.slab, 'x', 3.5, 3.9), growBox(3.5, 0.2, 5.4, -6.25, 0.3, 0.45, M.slab, 'x', 3.7, 4));
  always((w) => M.slab.color.lerpColors(wet, dry, prog(w, 3.8, 5.6)));
  [[2.75, 7.1, -2.925, 0], [4.85, 7.1, 1.875, 0], [1, 1.85, -1.05, 2.625], [1, 2.05, -1.05, -2.525]].forEach(([sx, sz, x, z], i) => {
    const m = bx(M, sx, 0.24, sz, x, 3.12, z, M.concrete); life(m, [7.5 + i * 0.2, 7.85 + i * 0.2], null, { mode: 'drop', h: 3 }); house.add(m);
  });
  const gr = bx(M, 3.5, 0.2, 5.4, -6.25, 3.3, 0.45, M.concrete); life(gr, [11.6, 11.9], null, { mode: 'drop', h: 3 }); house.add(gr);
  for (const [sx, sz, x, z, fr] of [[3.5, 0.2, -6.25, 3.05, 1], [3.5, 0.2, -6.25, -2.15, 0], [0.2, 5, -7.9, 0.45, 0]]) {
    const m = bx(M, sx, 0.2, sz, x, 3.5, z, M.blockWall); life(m, [12, 12.2], null, { mode: 'drop', h: 1.5 }); (fr ? front : house).add(m);
  }
  house.add(growBox(3.1, 0.03, 5, -6.15, 3.415, 0.45, M.bitumen, 'x', 15.2, 15.6));
}

// ---------- intérieur ----------
function buildInterior(M, house, front) {
  const panel = bx(M, 0.1, 0.62, 0.42, -4.56, 1.75, 0.8, M.board); life(panel, [18, 18.12]); house.add(panel);
  const cy = 2.93, ey = 5.615;
  const E = [
    [[-4.56, 2.06, 0.8], [-4.56, cy, 0.8], [-4.25, cy, 0.8], [4.25, cy, 0.8], [4.25, 0.75, 0.8]],
    [[2.5, cy, 0.8], [2.5, cy, -3.5], [2.5, 0.75, -3.5]],
    [[-2.8, cy, 0.8], [-2.8, cy, -3.5], [-2.8, 1.55, -3.5]],
    [[0.2, cy, 0.8], [0.2, cy, -2], [0.2, cy - 0.25, -2]],
    [[-4.25, cy, 0.8], [-4.25, cy, -1.2], [-4.25, ey, -1.2], [4.25, ey, -1.2], [4.25, FL1 + 0.75, -1.2]],
    [[-2.9, ey, -1.2], [-2.9, ey, -3.5], [-2.9, FL1 + 0.75, -3.5]],
    [[2.9, ey, -1.2], [2.9, ey, -3.5], [2.9, FL1 + 0.75, -3.5]],
    [[0, ey, -1.2], [0, ey, 1.2], [0, ey - 0.2, 1.2]],
  ];
  E.forEach((pts, i) => house.add(tube(pts, 0.022, M.elec, 18.1 + i * 0.14, 18.55 + i * 0.14)));
  const P = [
    [[-4.56, 0.95, 2.2], [-4.22, 0.95, 2.2], [-4.22, 0.58, 2.2], [-4.22, 0.58, -3.45], [-2.4, 0.58, -3.45], [-2.4, 1.2, -3.45]],
    [[-2.4, 0.58, -3.45], [0.2, 0.58, -3.45], [0.2, FL1 + 1, -3.45], [1, FL1 + 1, -3.45]],
  ];
  P.forEach((pts, i) => {
    house.add(tube(pts, 0.02, M.cold, 19.5 + i * 0.35, 20 + i * 0.35));
    house.add(tube(pts.map(([x, y, z]) => [x, y + 0.09, z + 0.01]), 0.02, M.hot, 19.6 + i * 0.35, 20.1 + i * 0.35));
  });
  house.add(tube([[0.6, ey - 0.3, -3.36], [0.6, 0.5, -3.36], [0.6, 0.5, -3.7]], 0.055, M.pvc, 20.1, 20.5));
  const loop = (x0, x1, z0, z1) => { const pts = []; let k = 0; for (let x = x0; x <= x1 + 0.001; x += 0.3, k++) pts.push(k % 2 ? [x, 0.415, z1] : [x, 0.415, z0], k % 2 ? [x, 0.415, z0] : [x, 0.415, z1]); return pts; };
  house.add(tube(loop(1.2, 4.2, -3.3, 3.3), 0.013, M.hot, 20.5, 21.2, 0.01), tube(loop(-4.1, -1.7, -3.3, -0.3), 0.013, M.hot, 21, 21.5, 0.01));
  house.add(growBox(8.6, 0.06, 7.1, 0, 0.43, 0, M.concrete, 'x', 21.6, 22));
  house.add(growBox(8.6, 0.014, 7.1, 0, 5.6, 0, M.white, 'x', 22.4, 22.8));
  house.add(growBox(8.6, 0.3, 7.1, 0, 5.79, 0, M.wool, 'y', 22.9, 23.3));
  for (const [sx, sz, x, z] of [[2.75, 7.1, -2.925, 0], [4.85, 7.1, 1.875, 0], [1, 1.85, -1.05, 2.625], [1, 2.05, -1.05, -2.525]]) {
    house.add(growBox(sx, 0.014, sz, x, 2.885, z, M.white, 'x', 23.5, 23.9), growBox(sx, 0.012, sz, x, 3.246, z, M.parquet, 'x', 27.3, 27.7));
  }
  // cloisons : [x, z, largeur x, largeur z, niveau]
  const C = [[-1.6, -1.325, 0.07, 4.45, 0], [-1.6, 2.675, 0.07, 1.75, 0], [-2.95, -0.1, 2.7, 0.07, 0], [0.9, 2.475, 0.07, 2.15, 0],
    [-1.5, -1.675, 0.07, 3.75, 1], [-1.5, 2.325, 0.07, 2.45, 1], [1.5, -1.675, 0.07, 3.75, 1], [1.5, 2.325, 0.07, 2.45, 1], [-2.9, -0.3, 2.8, 0.07, 1], [2.9, -0.3, 2.8, 0.07, 1], [0, -1.2, 3, 0.07, 1]];
  C.forEach(([x, z, sx, sz, lv], i) => { const h = lv ? 2.35 : 2.48, y0 = lv ? FL1 : FL0 + 0.06; house.add(growBox(sx, h, sz, x, y0 + h / 2, z, M.white, 'y', 23 + i * 0.08, 23.3 + i * 0.08)); });
  // escalier droit en chêne
  const rise = (FL1 - FL0 - 0.07) / 16;
  for (let i = 0; i < 16; i++) { const s = bx(M, 0.88, 0.04, 0.27, -1.05, FL0 + 0.07 + (i + 1) * rise - 0.02, 2.4 - (i + 0.5) * 0.24, M.oak); const t = 26.6 + i * 0.045; life(s, [t, t + 0.12]); house.add(s); }
  for (const x of [-1.5, -0.6]) { const st = mesh(new THREE.BoxGeometry(1, 1, 1).applyMatrix4(strutMatrix([x, FL0 + 0.1, 2.45], [x, FL1 - 0.06, -1.42], 0.04, new THREE.Matrix4(), 0.22)), M.oak); life(st, [26.5, 26.6], null, { mode: 'show' }); house.add(st); }
  house.add(growBox(8.6, 0.012, 7.1, 0, 0.466, 0, M.floorTile, 'x', 27, 27.4));
  // cuisine et quelques meubles
  const fy = FL0 + 0.07, kit = new THREE.Group();
  kit.add(bx(M, 2.3, 0.86, 0.6, -3.05, fy + 0.43, -3.2, M.white), bx(M, 2.36, 0.04, 0.64, -3.05, fy + 0.88, -3.2, M.oak), bx(M, 0.6, 2.1, 0.6, -4, fy + 1.05, -2.5, M.white));
  life(kit, [28.2, 28.6], null, { mode: 'grow', axis: 'y' }); house.add(kit);
  const fur = [bx(M, 2.1, 0.42, 0.9, 2.7, fy + 0.21, -2.3, M.sofa), bx(M, 2.1, 0.5, 0.22, 2.7, fy + 0.55, -2.76, M.sofa), bx(M, 1.7, 0.05, 0.9, 2.6, fy + 0.74, 1.3, M.oak), bx(M, 0.06, 0.72, 0.8, 1.95, fy + 0.36, 1.3, M.dark), bx(M, 0.06, 0.72, 0.8, 3.25, fy + 0.36, 1.3, M.dark)];
  for (const [x, z] of [[-3, 1.7], [3, 1.7], [3, -2], [-3, -2]]) fur.push(bx(M, 1.4, 0.34, 1.95, x, FL1 + 0.19, z, M.bed), bx(M, 1.4, 0.7, 0.08, x, FL1 + 0.36, z + (z > 0 ? 1 : -1) * 0.98, M.oak));
  fur.forEach((m, i) => { life(m, [31 + i * 0.03, 31.25 + i * 0.03]); house.add(m); });
}

// ---------- détails de finition ----------
function buildDetails(M, house, front) {
  // appuis de fenêtre
  for (const fk of Object.keys(OPEN)) for (const o of OPEN[fk]) {
    if (o.k) continue; const f = F[fk], m = mesh(box(o.u1 - o.u0 + 0.14, 0.05, 0.27), M.curb); m.position.copy(fpos(f, (o.u0 + o.u1) / 2, o.y0 - 0.025, -0.085)); m.rotation.y = yaw(f);
    life(m, [23.9, 23.95], null, { mode: 'show' }); (f.front ? front : house).add(m);
  }
  // marquise et applique de l'entrée
  const f = F.front, can = new THREE.Group(); can.position.copy(fpos(f, 4.4, W1 + 0.28, 0));
  can.add(bx(M, 1.7, 0.05, 0.95, 0, 0, 0.5, M.alu), bx(M, 0.04, 0.04, 0.9, -0.8, -0.12, 0.45, M.alu), bx(M, 0.04, 0.04, 0.9, 0.8, -0.12, 0.45, M.alu));
  life(can, [27.6, 27.9]); front.add(can);
  const lamp = bx(M, 0.1, 0.24, 0.09, 0, 0, 0, M.lamp); lamp.position.copy(fpos(f, 5.2, FL0 + 1.85, 0.06)); life(lamp, [27.8, 28]); front.add(lamp);
  // conduit du poêle et sortie de ventilation, côté jardin
  const flue = mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5, 12).translate(0, 0.75, 0), M.steel); flue.position.set(2.7, RIDGE - 0.9, -0.9);
  const cap = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 12), M.steel); cap.position.set(0, 1.56, 0); flue.add(cap);
  const vmc = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10).translate(0, 0.25, 0), M.alu); vmc.position.set(-1.8, RIDGE - 1.25, -1.6);
  for (const m of [flue, vmc]) { life(m, [15.9, 16.05], null, { mode: 'grow', axis: 'y' }); house.add(m); }
}

// ---------- échafaudage ----------
function buildScaffold(M, house, front) {
  const tg = new THREE.CylinderGeometry(0.024, 0.024, 1, 6), dg = new THREE.BoxGeometry(1, 0.04, 1), q = new THREE.Quaternion(), up = V(0, 1, 0);
  const L = [{ y0: 0, deck: 2.1, top: 3.25, tin: [5.3, 5.9], tout: [27, 27.5] }, { y0: 3.25, deck: 4.3, top: 5.45, tin: [8.8, 9.4], tout: [26.5, 27] }];
  for (const lv of L) for (const fk of ['front', 'right', 'back']) {
    const f = F[fk], tubes = [], decks = [], nb = Math.round((f.L + 1.6) / 2.3), bay = (f.L + 1.6) / nb;
    const P = (u, y, w) => { const p = fpos(f, u, y - lv.y0, w); return [p.x, p.y, p.z]; };
    for (let i = 0; i <= nb; i++) { const u = -0.8 + i * bay; for (const w of [0.3, 1.1]) tubes.push(strutMatrix(P(u, lv.y0, w), P(u, lv.top, w), 1)); tubes.push(strutMatrix(P(u, lv.deck - 0.05, 0.3), P(u, lv.deck - 0.05, 1.1), 1)); }
    for (const y of [lv.deck - 0.05, lv.deck + 0.5, lv.deck + 1]) tubes.push(strutMatrix(P(-0.8, y, 1.1), P(f.L + 0.8, y, 1.1), 1));
    tubes.push(strutMatrix(P(-0.8, lv.deck - 0.05, 0.3), P(f.L + 0.8, lv.deck - 0.05, 0.3), 1), strutMatrix(P(-0.8, lv.y0 + 0.1, 1.1), P(-0.8 + bay, lv.deck - 0.1, 1.1), 1), strutMatrix(P(f.L + 0.8, lv.y0 + 0.1, 1.1), P(f.L + 0.8 - bay, lv.deck - 0.1, 1.1), 1));
    q.setFromAxisAngle(up, yaw(f));
    for (let i = 0; i < nb; i++) decks.push(new THREE.Matrix4().compose(V(...P(-0.8 + (i + 0.5) * bay, lv.deck, 0.7)), q, V(bay - 0.04, 1, 0.76)));
    const g = new THREE.Group(); g.position.y = lv.y0; g.add(instanced(tg, M.steel, tubes), instanced(dg, M.pallet, decks));
    life(g, lv.tin, lv.tout, { mode: 'grow', axis: 'y' }); (f.front ? front : house).add(g);
  }
}

export function buildHouse(M, hooks = {}) {
  const house = new THREE.Group(), front = new THREE.Group(); house.add(front);
  buildMasonry(M, house, front, hooks);
  buildSlabs(M, house, front);
  buildRoof(M, house, front, hooks);
  buildWindows(M, house, front);
  buildInterior(M, house, front);
  buildSkins(M, house, front);
  buildDetails(M, house, front);
  buildScaffold(M, house, front);

  // La façade avant a ses propres matériaux : la vue en coupe la fait disparaître en fondu.
  const clones = new Map(), frontMats = [];
  front.traverse((o) => {
    if (!o.isMesh) return;
    if (!clones.has(o.material)) { const c = o.material.clone(); c.clippingPlanes = o.material.clippingPlanes; c.userData.op = o.material.opacity; (o.material.twins ||= [o.material]).push(c); clones.set(o.material, c); frontMats.push(c); }
    o.material = clones.get(o.material);
  });
  let cutK = -1;
  function setCut(k) {
    if (k === cutK) return; cutK = k;
    front.visible = k < 0.995; front.position.z = k * 0.6;
    for (const m of frontMats) { m.transparent = k > 0.001 || m.userData.op < 1; m.opacity = m.userData.op * (1 - k); m.depthWrite = k < 0.5; }
    front.traverse((o) => { if (o.isMesh) o.castShadow = k < 0.5 && o.userData.cast !== false; });
  }
  front.traverse((o) => { if (o.isMesh) o.userData.cast = o.castShadow; });
  const pins = {
    fondations: V(4.7, 0.2, 4), murs: V(4.7, 2.1, 0.8), toiture: V(1.6, RIDGE - 1, 2), menuiseries: V(2.6, 2, 3.9), reseaux: V(-0.2, 2.6, 0.9), finitions: V(-2.8, 4.7, 3.95),
  };
  return { group: house, front, setCut, pins };
}
