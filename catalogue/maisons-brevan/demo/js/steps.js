// La frise du chantier : tout ce qui apparaît, bouge ou disparaît dépend d'un seul nombre, la semaine.
import * as THREE from 'three';

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (w, a, b) => clamp01((w - a) / (b - a));
export const ease = {
  out: (p) => 1 - (1 - p) ** 3,
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2),
  back: (p) => { const c = 1.4; return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2; },
};

const list = [];
export function always(fn) { list.push(fn); }
export function runSteps(week) { for (let i = 0; i < list.length; i++) list[i](week); }

// Fait vivre un objet entre deux moments. tin = [début, fin] de l'arrivée, tout = [début, fin] du départ.
// modes : pop (grossit), grow (pousse sur un axe), drop (descend), slide (glisse sur un vecteur), show (apparaît d'un coup).
export function life(obj, tin, tout, o = {}) {
  const base = obj.scale.clone(), pos = obj.position.clone();
  const mode = o.mode || 'pop', axis = o.axis || 'y', h = o.h ?? 2, v = o.v;
  always((w) => {
    const a = tin ? prog(w, tin[0], tin[1]) : 1, b = tout ? prog(w, tout[0], tout[1]) : 0;
    const vis = a > 0 && b < 1; obj.visible = vis; if (!vis) return;
    const k = Math.max(1e-4, (mode === 'pop' ? ease.back(a) : ease.out(a)) * (1 - ease.inOut(b)));
    obj.scale.copy(base); obj.position.copy(pos);
    if (mode === 'pop') obj.scale.multiplyScalar(k);
    else if (mode === 'grow') obj.scale[axis] = base[axis] * k;
    else if (mode === 'drop') obj.position.y = pos.y + (1 - ease.out(a) + ease.inOut(b)) * h;
    else if (mode === 'slide') obj.position.addScaledVector(v, 1 - ease.out(a) + ease.inOut(b));
  });
  return obj;
}

const ub = (arr, v) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= v) lo = m + 1; else hi = m; } return lo; };

// Une série d'objets identiques posés un par un (blocs, tuiles, liteaux).
// items : [{ m: Matrix4, t: semaine de pose, c: couleur }]
export class Seq {
  constructor(geo, mat, items, o = {}) {
    items.sort((a, b) => a.t - b.t);
    const n = items.length;
    this.mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, n));
    this.times = new Float32Array(n);
    items.forEach((it, i) => { this.times[i] = it.t; this.mesh.setMatrixAt(i, it.m); if (it.c) this.mesh.setColorAt(i, it.c); });
    this.final = new Float32Array(this.mesh.instanceMatrix.array);
    this.h = o.h ?? 0.8; this.d = o.d ?? 0.1; this.lo = 0; this.hi = 0; this.n = -1; this.onAdd = o.onAdd; this.out = o.out;
    this.mesh.castShadow = o.cast ?? true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0;
    always((w) => this.update(w));
  }
  update(w) {
    const t = this.times, arr = this.mesh.instanceMatrix.array, f = this.final;
    let n = ub(t, w);
    if (this.out) { const b = prog(w, this.out[0], this.out[1]); n = Math.round(n * (1 - b)); }
    const lo = Math.min(n, ub(t, w - this.d));
    let dirty = false;
    for (let i = this.lo; i < this.hi; i++) { arr[i * 16 + 13] = f[i * 16 + 13]; dirty = true; }
    for (let i = lo; i < n; i++) { const p = 1 - (w - t[i]) / this.d; arr[i * 16 + 13] = f[i * 16 + 13] + p * p * this.h; dirty = true; }
    this.lo = lo; this.hi = n;
    if (dirty) this.mesh.instanceMatrix.needsUpdate = true;
    if (this.onAdd && this.n >= 0 && n !== this.n) this.onAdd(n - this.n);
    this.n = n; this.mesh.count = n; this.mesh.visible = n > 0;
  }
}

// Tube qui se dessine d'un bout à l'autre (gaines, tuyaux).
export function tube(points, radius, mat, t0, t1, tension = 0.03) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', tension);
  const seg = Math.max(8, Math.round(curve.getLength() * 7));
  const g = new THREE.TubeGeometry(curve, seg, radius, 6, false);
  const m = new THREE.Mesh(g, mat); m.castShadow = false; m.receiveShadow = true;
  const total = g.index.count;
  always((w) => { const p = prog(w, t0, t1); m.visible = p > 0; g.setDrawRange(0, Math.floor((total * p) / 36) * 36); });
  return m;
}

// Place un objet allongé entre deux points (tube d'échafaudage, treillis de grue).
const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export function strutMatrix(a, b, th, out = new THREE.Matrix4(), thZ = th) {
  _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _d.length(); _d.divideScalar(len || 1);
  _q.setFromUnitVectors(_y, _d); _s.set(th, len, thZ); _p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return out.compose(_p, _q, _s);
}
export function instanced(geo, mat, matrices, cast = true) {
  const m = new THREE.InstancedMesh(geo, mat, matrices.length);
  matrices.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m;
}
