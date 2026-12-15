// Le jardin des Guérin, à Avrillé : maison en tuffeau et ardoise, terrasse en schiste, muret, massifs, amélanchier, charmille.
// Tout ce qui pousse dépend de T, le nombre de mois écoulés depuis janvier 2023.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function speckle(x, w, h, n, colors, r0, r1, a, rand) { for (let i = 0; i < n; i++) { const px = rand() * w, py = rand() * h, r = r0 + rand() * (r1 - r0); x.globalAlpha = a * (0.35 + rand() * 0.65); x.fillStyle = colors[(rand() * colors.length) | 0]; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.beginPath(); x.arc(px + dx, py + dy, r, 0, 6.2832); x.fill(); } } x.globalAlpha = 1; }
function surface(S, base, tones, seed, o = {}) { const [c, x] = mk(S, o.h || S), r = rng(seed), h = c.height; x.fillStyle = base; x.fillRect(0, 0, S, h); speckle(x, S, h, o.big ?? 40, tones, S * .06, S * .2, o.bigA ?? .16, r); speckle(x, S, h, o.mid ?? 400, tones, S * .008, S * .03, o.midA ?? .2, r); speckle(x, S, h, o.fine ?? 5000, tones, .5, 1.5, o.fineA ?? .3, r); return [c, x, r]; }
function tex(c, sx = 1, sy = sx, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / sx, 1 / sy); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function box(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); } return g; }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
const C = (h) => new THREE.Color(h);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, k) => a + (b - a) * k;
// une cloche entre a et d, plate entre b et c, en mois (avec retour d'année)
const bell = (m, a, b, c, d) => { const f = (x) => ss(a, b, x) * (1 - ss(c, d, x)); return Math.max(f(m), f(m + 12), f(m - 12)); };

// ce que fait le jardin à une date donnée
export function saison(T) {
  const m = ((T % 12) + 12) % 12, an = 2023 + Math.floor(T / 12);
  const build = ss(2.75, 3.95, T), plante = T >= 4.05 ? 1 : 0, gazon = ss(4.1, 5.2, T);
  const g = T < 4.05 ? 0 : 0.24 + 0.76 * (1 - Math.exp(-(T - 4.05) / 13));
  return {
    T, m, an, build, plante, gazon, g,
    feuilles: bell(m, 2.7, 4.1, 10.1, 11.2),            // amélanchier
    rougit: bell(m, 8.7, 9.9, 11, 12.5),
    fleurs: bell(m, 2.8, 3.25, 3.55, 4.0),               // fleurs blanches d'avril
    charme: bell(m, 3.0, 4.3, 9.8, 11.0),               // feuilles vertes de la charmille
    nepeta: bell(m, 4.2, 5.0, 8.6, 9.5), echi: bell(m, 6.0, 6.8, 8.6, 9.6), achil: bell(m, 5.8, 6.6, 8.8, 9.8), aster: bell(m, 8.3, 9.0, 10.2, 10.9),
    vivaces: bell(m, 2.6, 4.6, 10.3, 11.6),             // feuillage des vivaces
    epis: bell(m, 7.0, 8.2, 13.4, 14.0), coupe: bell(m, 13.9, 14.0, 14.6, 15.4) || 0, // graminées
    sec: bell(m, 6.9, 7.6, 8.3, 9.1), gel: Math.max(bell(m, 11.2, 12.2, 12.9, 13.9), 0),
    tombe: bell(m, 9.6, 10.2, 10.9, 11.3), petales: bell(m, 3.25, 3.45, 3.7, 3.95),
    vigne: bell(m, 3.2, 4.6, 10.6, 11.4), vigneRouge: bell(m, 8.9, 9.9, 11, 12),
    soleil: 0.5 - 0.5 * Math.cos(((m - 0.4) / 12) * Math.PI * 2),   // 0 en janvier, 1 en juillet
  };
}

export function buildGarden(scene, low) {
  const S = low ? 256 : 512, all = new THREE.Group(); scene.add(all);
  const r = rng(7), out = { anchors: {} }, dummy = new THREE.Object3D();
  const mesh = (g, m, cast = true, rec = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = rec; return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const A = (...o) => { all.add(...o); return o[0]; };

  // ---------- textures ----------
  const [tuf, tx] = surface(S, '#e9e2d0', ['#e2d9c4', '#efe9da', '#d9cfb8', '#f3eee2'], 3, { big: 30, mid: 600, midA: .18, fine: 7000 });
  tx.strokeStyle = 'rgba(150,135,105,.45)'; tx.lineWidth = 2; for (let i = 0; i <= 4; i++) { const y = (i * S) / 4; tx.beginPath(); tx.moveTo(0, y); tx.lineTo(S, y); tx.stroke(); for (let k = 0; k < 2; k++) { const x0 = ((k + (i % 2) * 0.5) * S) / 2; tx.beginPath(); tx.moveTo(x0, y); tx.lineTo(x0, y + S / 4); tx.stroke(); } }
  const [ard, ax] = surface(S, '#3d4452', ['#353c49', '#465061', '#2f3541', '#4f586a'], 4, { big: 10, mid: 300, fine: 3000 });
  ax.strokeStyle = 'rgba(20,24,30,.7)'; ax.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = (i * S) / 12; ax.beginPath(); ax.moveTo(0, y); ax.lineTo(S, y); ax.stroke(); for (let k = 0; k < 8; k++) { const x0 = ((k + (i % 2) * 0.5) * S) / 8; ax.beginPath(); ax.moveTo(x0, y); ax.lineTo(x0, y + S / 12); ax.stroke(); } }
  const [sol] = surface(S, '#6e5a44', ['#5f4c38', '#7c6750', '#544332', '#8a7560', '#6a6a52'], 5, { mid: 900, midA: .32, fine: 9000, fineA: .4 });
  const [herbe] = surface(S, '#7f9a52', ['#718c47', '#8ba65e', '#93ad68', '#6a8442', '#a0b773'], 6, { big: 30, bigA: .12, mid: 1200, midA: .2, fine: 12000, fineA: .45 });
  const [sch] = surface(256, '#5a6170', ['#4f5664', '#646c7c', '#495060', '#6e7686'], 8, { big: 6, mid: 200, midA: .25, fine: 3000 });
  const [pierre] = surface(256, '#7a7568', ['#6b665a', '#888276', '#5f5a4f', '#948e80'], 9, { big: 8, mid: 260, midA: .3, fine: 3000 });
  const [feuille] = surface(128, '#5f7f45', ['#56763d', '#6a8c4f', '#4b6a35', '#7a9a5a'], 10, { big: 6, mid: 200, midA: .5, fine: 1500 });
  const [bois] = surface(256, '#9a7a56', ['#8a6b49', '#a98a64', '#7d5f40'], 11, { big: 0, mid: 0, fine: 2000 });

  const M = {
    tuffeau: std({ map: tex(tuf, 1.2, .6), bumpMap: tex(tuf, 1.2, .6, false), bumpScale: .4, roughness: .95 }),
    ardoise: std({ map: tex(ard, 1.6, 1.6), roughness: .55, metalness: .1 }),
    sol: std({ map: tex(sol, 3), roughness: 1 }),
    gazon: std({ map: tex(herbe, 3.5), bumpMap: tex(herbe, 3.5, 3.5, false), bumpScale: .8, roughness: 1 }),
    schiste: std({ map: tex(sch, .9), roughness: .7, metalness: .05 }),
    pierre: std({ map: tex(pierre, .6), roughness: 1 }),
    feuille: std({ map: tex(feuille, 1), roughness: 1 }),
    bois: std({ map: tex(bois, 1, .3), roughness: .9 }),
    verre: std({ color: 0x223040, roughness: .08, metalness: .6, envMapIntensity: 1.3 }),
    menuis: std({ color: 0xeeeae2, roughness: .5 }),
    gris: std({ color: 0x55605a, roughness: .8 }),
    tronc: std({ color: 0x6d6258, roughness: 1 }),
    voisin: std({ color: 0x5b6b52, roughness: 1 }),
    grillage: std({ color: 0x46524a, roughness: .7, metalness: .3 }),
  };

  // ---------- sol, pelouse, maison ----------
  const terrain = A(mesh(new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2), std({ map: tex(herbe, 3.5), color: 0x8da070, roughness: 1 }), false));
  terrain.position.set(0, -0.09, 5);
  const parcelle = A(mesh(new THREE.PlaneGeometry(20, 15.6, 40, 30).rotateX(-Math.PI / 2), M.sol, false)); parcelle.position.set(0, 0, 0.2);
  { const p = parcelle.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.01 + 0.03 * Math.sin(x * 1.7) * Math.sin(z * 1.3)); } parcelle.geometry.computeVertexNormals(); }
  const gazonG = new THREE.ShapeGeometry(new THREE.Shape([[-7, -3.5], [9, -3.5], [9, 7.6], [-6.6, 7.6], [-6.8, 2]].map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Math.PI / 2);
  { const p = gazonG.attributes.position, uv = gazonG.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getZ(i)); }
  const gazon = A(mesh(gazonG, M.gazon, false)); gazon.position.y = 0.055;
  // maison
  A(at(mesh(box(15, 6, 0.5), M.tuffeau), -1, 3, -7.75), at(mesh(box(15.4, 0.3, 0.7), M.menuis), -1, 6.1, -7.6));
  { const toit = mesh(box(15.6, 0.25, 5.2), M.ardoise); toit.rotation.x = -0.92; toit.position.set(-1, 7.95, -9.4); A(toit); }
  const fen = (x, y, w, h) => { A(at(mesh(box(w + .16, h + .16, .08), M.menuis), x, y, -7.47), at(mesh(box(w, h, .06), M.verre, false), x, y, -7.43)); };
  fen(-2, 1.25, 4, 2.3); fen(2.6, 1.2, 1.2, 2.2); fen(-5.8, 4.3, 1.1, 1.4); fen(-1.6, 4.3, 1.1, 1.4); fen(2.6, 4.3, 1.1, 1.4);
  A(at(mesh(box(4.1, .08, .9), M.menuis), -2, 0.04, -7.1));
  A(at(mesh(box(1.1, 2.2, .08), std({ color: 0x2f4a3c, roughness: .6 })), 5.2, 1.1, -7.47), at(mesh(box(1.1, 2.6, 1.1), M.tuffeau), 3.5, 9.6, -9.6), at(mesh(box(1.3, .15, 1.3), M.menuis), 3.5, 10.95, -9.6), at(mesh(box(15.8, .2, .3), M.ardoise), -1, 10.08, -11.1));
  { const vo = std({ color: 0x6e8a86, roughness: .6 }); for (const x of [-5.8, -1.6, 2.6]) A(at(mesh(box(.45, 1.5, .05), vo), x - .8, 4.3, -7.42), at(mesh(box(.45, 1.5, .05), vo), x + .8, 4.3, -7.42)); }
  // murs voisins, clôture, portillon
  const mur = A(at(mesh(box(.45, 1.9, 15.6), M.pierre), -10.2, .95, .2));
  A(at(mesh(box(.5, .12, 15.7), M.tuffeau), -10.2, 1.95, .2));
  for (let z = -7; z <= 8; z += 2.5) A(at(mesh(new THREE.CylinderGeometry(.03, .03, 1.5, 6), M.grillage), 9.95, .75, z));
  A(at(mesh(box(.02, 1.4, 15.4), std({ color: 0x46524a, roughness: .7, metalness: .3, transparent: true, opacity: .45 }), false), 9.95, .72, .2));
  for (let x = -9.8; x < 9.8; x += .14) if (x < 5.9 || x > 7.2) A(at(mesh(box(.09, 1.1, .03), M.bois), x, .55, 8.02));
  A(at(mesh(box(19.8, .07, .05), M.bois), 0, .85, 8.05), at(mesh(box(19.8, .07, .05), M.bois), 0, .3, 8.05));
  const portillon = new THREE.Group(); portillon.position.set(5.95, 0, 8.02); for (let k = 0; k < 9; k++) portillon.add(at(mesh(box(.09, 1.1, .03), M.bois), .07 + k * .14, .55, 0)); portillon.add(at(mesh(box(1.25, .07, .05), M.bois), .63, .85, .02), at(mesh(box(1.25, .07, .05), M.bois), .63, .3, .02)); portillon.rotation.y = -.5; A(portillon);
  // le voisinage
  const blob = (rad, x, y, z, k = .16) => { const gg = new THREE.IcosahedronGeometry(rad, 2); gg.deleteAttribute('normal'); gg.deleteAttribute('uv'); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), f = 1 + k * Math.sin((a * 9) / rad + 1.3) * Math.sin((b * 8) / rad + .6) + k * .6 * Math.sin((c * 11) / rad + a * 4); p.setXYZ(i, a * f, b * f, c * f); } return gg.translate(x, y, z); };
  const touffe = (parts) => { const gg = mergeVertices(mergeGeometries(parts), 1e-4); gg.computeVertexNormals(); const p = gg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .9 + p.getZ(i) * .5; uv[i * 2 + 1] = p.getY(i) * .9; } gg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return gg; };
  for (const [x, z, s] of [[-17, -4, 1.4], [-15, 9, 1.1], [16, -3, 1.3], [18, 10, 1], [-4, 22, 1.6], [9, 24, 1.2], [-22, 18, 1.5], [24, 2, 1.4], [2, -20, 1.3], [-12, -18, 1.1]]) {
    const t = touffe([blob(2.4 * s, 0, 4 * s, 0), blob(1.8 * s, 1.4 * s, 3.4 * s, .5), blob(1.7 * s, -1.3 * s, 3.6 * s, -.4)]); const o = A(at(mesh(t, M.voisin), x, 0, z)); o.receiveShadow = false;
    A(at(mesh(new THREE.CylinderGeometry(.22 * s, .3 * s, 3 * s, 7), M.tronc), x, 1.5 * s, z));
  }
  A(at(mesh(box(9, 5, 7), M.tuffeau), 18.5, 2.5, -9), at(mesh(box(8, 5.5, 6), M.tuffeau), -19, 2.7, -8));
  { const t1 = mesh(box(9.4, .25, 4.6), M.ardoise); t1.rotation.x = -.9; t1.position.set(18.5, 6.6, -10.6); const t2 = mesh(box(8.4, .25, 4), M.ardoise); t2.rotation.x = -.9; t2.position.set(-19, 7, -9.4); A(t1, t2); }

  // ---------- chantier : gravats, ornières, puis outils ----------
  const gravats = []; { const gm = std({ color: 0xa79d8c, roughness: 1 }); for (let i = 0; i < 26; i++) { const o = A(mesh(new THREE.DodecahedronGeometry(.12 + r() * .22, 0), r() < .5 ? gm : M.pierre)); o.position.set(-8 + r() * 16, .05, -3 + r() * 10); o.rotation.set(r() * 3, r() * 3, r() * 3); gravats.push(o); }
    for (const [x, z, s] of [[-3, 3, 1.4], [5, -1, 1], [1, 5.5, 1.2], [-6, 0, .9]]) { const o = A(mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.sol, false)); o.scale.set(s, .32 * s, s * .8); o.position.set(x, 0, z); gravats.push(o); }
    for (const z of [-1, 4]) { const o = A(mesh(box(16, .02, .35), std({ color: 0x4a3c2e, roughness: 1 }), false)); o.position.set(0, .012, z); o.rotation.y = .08; gravats.push(o); } }
  const outils = new THREE.Group(); A(outils);
  { const brouette = new THREE.Group(); brouette.add(at(mesh(new THREE.CylinderGeometry(.42, .3, .38, 12, 1, true), std({ color: 0x2f6b4a, roughness: .5, side: THREE.DoubleSide })), 0, .55, 0), at(mesh(new THREE.TorusGeometry(.18, .05, 8, 16), M.gris), 0, .2, .6)); brouette.children[1].rotation.y = Math.PI / 2; brouette.position.set(3.6, 0, 3); brouette.rotation.y = .7; outils.add(brouette);
    const palette = new THREE.Group(); palette.add(at(mesh(box(1.2, .14, 1), M.bois), 0, .07, 0)); for (let i = 0; i < 9; i++) palette.add(at(mesh(box(.8, .05, .55), M.schiste), (r() - .5) * .05, .17 + i * .055, (r() - .5) * .05)); palette.position.set(5.4, 0, -2.4); outils.add(palette);
    const sable = mesh(new THREE.ConeGeometry(1, .7, 18), std({ color: 0xcdb98e, roughness: 1 })); sable.position.set(6.8, .35, -.6); outils.add(sable); }

  // ---------- terrasse, muret, pas japonais ----------
  const dalles = []; { const g0 = box(1, .05, 1); for (let x = -6; x < 1.05; x += .82) for (let z = -7.35; z < -3.6; z += .62) { const w = .76 + r() * .04, d = .56 + r() * .04, o = mesh(g0, M.schiste, false); o.scale.set(w, 1, d); o.position.set(x + .4, .025, z + .3); o.rotation.y = (r() - .5) * .02; o.userData.k = (z + 7.4) / 3.8 + r() * .15; const c = .85 + r() * .25; o.material = M.schiste.clone(); o.material.color.setScalar(c); A(o); dalles.push(o); } }
  const murD = []; let murI; { const path = new THREE.CatmullRomCurve3([[-7.4, -3.4], [-7.05, -.5], [-6.75, 2.5], [-6.85, 5.4], [-7.1, 7.5]].map(([x, z]) => new THREE.Vector3(x, 0, z))); const L = path.getLength();
    for (let c = 0; c < 6; c++) { let s0 = (c % 2) * .14; while (s0 < L) { const len = .16 + r() * .3, u = Math.min(1, (s0 + len / 2) / L), p = path.getPointAt(u), tg = path.getTangentAt(u), h = .055 + r() * .035; murD.push({ x: p.x + (r() - .5) * .04, y: .02 + c * .085 + h / 2, z: p.z, h, len, w: .3 + r() * .08, ry: Math.atan2(tg.x, tg.z) + (r() - .5) * .14, k: c / 6 + u * .2, c: .75 + r() * .45 }); s0 += len + .015; } }
    murI = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 1, .12), M.pierre, murD.length); murI.castShadow = true; murI.receiveShadow = true; A(murI);
    murD.forEach((d, i) => murI.setColorAt(i, new THREE.Color().setScalar(d.c)));
    out.anchors.muret = new THREE.Vector3(-6.9, .7, 1); }
  const pas = []; { const path = new THREE.CatmullRomCurve3([[1.6, -3.2], [2.6, -1.2], [2.4, 1.2], [3.6, 3.6], [5.4, 5.6], [6.5, 7.6]].map(([x, z]) => new THREE.Vector3(x, 0, z))); for (let i = 0; i < 14; i++) { const p = path.getPointAt((i + .5) / 14), g0 = new THREE.CylinderGeometry(.3 + r() * .06, .32, .06, 7); const o = mesh(g0, M.schiste); o.position.set(p.x + (r() - .5) * .15, .03, p.z); o.rotation.y = r() * 3; o.scale.set(1, 1, .8 + r() * .25); o.userData.k = i / 14; A(o); pas.push(o); } }
  out.anchors.terrasse = new THREE.Vector3(-2.5, .3, -5.4); out.anchors.pas = new THREE.Vector3(3.4, .2, 3.3);

  // ---------- végétaux ----------
  const plants = [];
  // massifs : points dans les plates-bandes
  const pts = (n, f, seed) => { const rr = rng(seed), res = []; let k = 0; while (res.length < n && k++ < 5000) { const p = f(rr); if (res.every((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > .2)) res.push(p); } return res; };
  const bedL = pts(46, (rr) => [-9.6 + rr() * 2.5, -3.2 + rr() * 10.6], 21), bedR = pts(22, (rr) => [1.4 + rr() * 2.8, -7.2 + rr() * 2.9], 22);
  const plantsPos = [...bedL, ...bedR].map((p, i) => ({ x: p[0], z: p[1], kind: ['nepeta', 'echi', 'achil', 'gram', 'nepeta', 'echi', 'aster', 'gram'][i % 8], s: .8 + rng(i + 40)() * .5 }));
  out.anchors.nepeta = new THREE.Vector3(-8.4, .6, -1.5); out.anchors.echi = new THREE.Vector3(-8.6, .9, 3.4); out.anchors.gram = new THREE.Vector3(2.8, 1, -6); out.anchors.massif = new THREE.Vector3(-8.5, .6, 2);
  // feuillage des vivaces : coussins
  const coussinG = touffe([blob(.5, 0, .25, 0, .2)]);
  const vivaces = plantsPos.filter((p) => p.kind !== 'gram');
  const coussins = new THREE.InstancedMesh(coussinG, M.feuille, vivaces.length); coussins.castShadow = true; coussins.receiveShadow = true; A(coussins);
  // fleurs
  const nF = vivaces.length * 14, fleursM = new THREE.MeshStandardMaterial({ roughness: .7 });
  const fleurs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07, 0), fleursM, nF); fleurs.castShadow = false; A(fleurs);
  const fleurData = []; { const rr = rng(33); vivaces.forEach((p, i) => { for (let k = 0; k < 14; k++) { const a = rr() * 6.28, d = Math.sqrt(rr()) * .42; fleurData.push({ p, x: Math.cos(a) * d, z: Math.sin(a) * d, y: .35 + rr() * .35 + (p.kind === 'echi' ? .35 : p.kind === 'aster' ? .25 : 0), c: rr() }); } }); }
  const FC = { nepeta: [C('#7b6fd0'), C('#9b8fe6')], echi: [C('#d4507e'), C('#e47aa0')], achil: [C('#e9c23d'), C('#f2d870')], aster: [C('#8a5fd1'), C('#b496e8')] };
  // graminées : brins qui ondulent
  const grams = plantsPos.filter((p) => p.kind === 'gram'), nB = grams.length * 42;
  const brinG = new THREE.ConeGeometry(.018, 1, 3, 4).translate(0, .5, 0);
  const wind = { value: 0 };
  const gramM = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide });
  gramM.onBeforeCompile = (sh) => { sh.uniforms.uT = wind; sh.vertexShader = 'uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec3 ip = instanceMatrix[3].xyz; float b = position.y * position.y; transformed.x += sin(uT * 1.6 + ip.x * .8 + ip.z * .6) * b * .14; transformed.z += cos(uT * 1.3 + ip.z) * b * .08;'); };
  const brins = new THREE.InstancedMesh(brinG, gramM, nB); brins.castShadow = true; A(brins);
  const brinData = []; { const rr = rng(44); grams.forEach((p) => { for (let k = 0; k < 42; k++) { const a = rr() * 6.28, d = rr() * .12; brinData.push({ p, x: Math.cos(a) * d, z: Math.sin(a) * d, ax: Math.cos(a) * (.2 + rr() * .5), az: Math.sin(a) * (.2 + rr() * .5), h: .7 + rr() * .5, c: rr() }); } }); }
  const epis = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 6, 4).scale(.7, 1.8, .7), std({ color: 0xe9dcc0, roughness: 1 }), nB); A(epis);
  // l'amélanchier : plusieurs troncs, un houppier de feuilles
  const arbre = new THREE.Group(); arbre.position.set(4.6, 0, .8); A(arbre);
  const branches = []; { const rr = rng(55); for (let i = 0; i < 4; i++) { const a = i * 1.7 + rr(), lean = .2 + rr() * .14, len = 3.9 + rr() * .7; const tr = mesh(new THREE.CylinderGeometry(.05, .1, len, 7).translate(0, len / 2, 0), M.tronc); tr.rotation.set(Math.sin(a) * lean, 0, Math.cos(a) * lean); arbre.add(tr); branches.push(tr);
      for (let k = 0; k < 3; k++) { const b = mesh(new THREE.CylinderGeometry(.015, .04, 1.4, 5).translate(0, .7, 0), M.tronc); b.position.y = len * (.55 + k * .15); b.rotation.set(rr() - .5, 0, (rr() - .5) * 1.6); tr.add(b); } } }
  const nL = low ? 900 : 1500, feuilleG = new THREE.PlaneGeometry(.16, .11), feuilleM = new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide });
  const ramure = new THREE.InstancedMesh(feuilleG, feuilleM, nL); ramure.castShadow = true; arbre.add(ramure);
  const nBl = low ? 500 : 900, blanc = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.045, 0), std({ color: 0xfbfaf4, roughness: .6, emissive: 0x222018 }), nBl); arbre.add(blanc);
  const leafData = [], blData = []; { const rr = rng(66), C0 = [[0, 4.3, 0, 2.0], [1.2, 3.8, .5, 1.4], [-1.1, 3.9, -.5, 1.4], [.2, 5.1, -.3, 1.3], [-.4, 3.3, .9, 1.2]];
    const pick = () => { const c = C0[(rr() * C0.length) | 0], u = rr() * 6.28, v = Math.acos(2 * rr() - 1), d = Math.cbrt(rr()) * c[3]; return [c[0] + Math.sin(v) * Math.cos(u) * d, c[1] + Math.cos(v) * d * .7, c[2] + Math.sin(v) * Math.sin(u) * d]; };
    for (let i = 0; i < nL; i++) leafData.push({ p: pick(), rx: rr() * 6, ry: rr() * 6, s: .7 + rr() * .7, c: rr() }); for (let i = 0; i < nBl; i++) blData.push({ p: pick(), s: .6 + rr() * .8 }); }
  out.anchors.arbre = new THREE.Vector3(4.6, 4.2, .8);
  // la charmille
  const haie = new THREE.Group(); haie.position.set(9.25, 0, 0); A(haie);
  const haieM = std({ map: tex(feuille, .8), roughness: 1, color: 0xffffff });
  { const parts = []; for (let z = -6.6; z <= 7.4; z += .55) parts.push(blob(.62, 0, .62, z, .22)); const hg = touffe(parts); hg.scale(1, 1, 1); const h = mesh(hg, haieM); haie.add(h); }
  out.anchors.haie = new THREE.Vector3(9.1, 1.6, -1.5);
  // cornouillers près du portillon
  const nC = 3 * 26, corn = new THREE.InstancedMesh(new THREE.CylinderGeometry(.006, .012, 1, 4).translate(0, .5, 0), std({ color: 0xc0262a, roughness: .55 }), nC); corn.castShadow = true; A(corn);
  const cornF = new THREE.InstancedMesh(touffe([blob(.55, 0, .7, 0, .25)]), M.feuille, 3); A(cornF);
  const cornData = []; { const rr = rng(77); [[8.2, 6.4], [8.9, 5.2], [4.3, 7.1]].forEach(([x, z], j) => { for (let k = 0; k < 26; k++) cornData.push({ x, z, j, ax: (rr() - .5) * .6, az: (rr() - .5) * .6, h: 1 + rr() * .6 }); }); }
  out.anchors.cornouiller = new THREE.Vector3(8.5, 1.3, 5.9);
  // vigne vierge sur le mur du voisin
  const lobe = new THREE.Shape(); lobe.moveTo(0, -.05); lobe.bezierCurveTo(-.09, -.02, -.1, .05, -.05, .06); lobe.bezierCurveTo(-.03, .1, 0, .1, 0, .07); lobe.bezierCurveTo(0, .1, .03, .1, .05, .06); lobe.bezierCurveTo(.1, .05, .09, -.02, 0, -.05);
  const nV = low ? 420 : 700, vigne = new THREE.InstancedMesh(new THREE.ShapeGeometry(lobe), new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide }), nV); A(vigne);
  const vData = []; { const rr = rng(88); for (let i = 0; i < nV; i++) { const a = rr() * Math.PI, d = Math.sqrt(rr()) * 2.3; const z = -1.2 + Math.cos(a) * d * 1.3, y = .05 + Math.sin(a) * d * .78; vData.push({ z, y: Math.min(1.88, y), rot: rr() * 6, c: rr(), s: .8 + rr() * .7 }); } }
  out.anchors.vigne = new THREE.Vector3(-9.95, 1.6, -1.2);

  // feuilles et pétales qui tombent
  const nP = 140, chute = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .09), new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide }), nP); A(chute);
  const pData = Array.from({ length: nP }, () => ({ x: 0, y: -1, z: 0, vy: 0, a: 0, live: false }));

  // le plan, tracé au sol
  const planC = document.createElement('canvas'); planC.width = 1600; planC.height = 1248; const planT = new THREE.CanvasTexture(planC); planT.colorSpace = THREE.SRGBColorSpace; planT.anisotropy = 8;
  const planM = new THREE.MeshBasicMaterial({ map: planT, transparent: true, opacity: 0, depthWrite: false });
  const plan = A(mesh(new THREE.PlaneGeometry(20, 15.6).rotateX(-Math.PI / 2), planM, false, false)); plan.position.set(0, .08, .2); plan.renderOrder = 4;
  out.drawPlan = (font) => {
    const x = planC.getContext('2d'), W = 1600, H = 1248, P = (px, pz) => [((px + 10) / 20) * W, ((pz + 7.6) / 15.6) * H];
    x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,255,255,.95)'; x.fillStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 5;
    const poly = (pp, fill) => { x.beginPath(); pp.forEach(([a, b], i) => { const [u, v] = P(a, b); i ? x.lineTo(u, v) : x.moveTo(u, v); }); x.closePath(); if (fill) { x.save(); x.globalAlpha = .18; x.fill(); x.restore(); } x.stroke(); };
    poly([[-6, -7.4], [1, -7.4], [1, -3.6], [-6, -3.6]], true); x.save(); x.globalAlpha = .4; x.lineWidth = 2; for (let k = -6; k < 1; k += .5) { const [a, b] = P(k, -7.4), [c, d] = P(k + 1.5, -3.6); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.restore();
    poly([[-9.7, -3.3], [-7.3, -3.3], [-6.8, 2.5], [-7, 7.6], [-9.7, 7.6]], true); poly([[1.3, -7.3], [4.3, -7.3], [4.3, -4.3], [1.3, -4.3]], true);
    x.setLineDash([22, 14]); poly([[9.25, -6.6], [9.25, 7.4]]); x.setLineDash([]);
    for (let i = 0; i < 14; i++) { const t = (i + .5) / 14; const pts2 = [[1.6, -3.2], [2.6, -1.2], [2.4, 1.2], [3.6, 3.6], [5.4, 5.6], [6.5, 7.6]]; const k = t * 5, j = Math.min(4, Math.floor(k)), f = k - j; const px = pts2[j][0] + (pts2[j + 1][0] - pts2[j][0]) * f, pz = pts2[j][1] + (pts2[j + 1][1] - pts2[j][1]) * f; const [u, v] = P(px, pz); x.beginPath(); x.arc(u, v, 18, 0, 7); x.stroke(); }
    { const [u, v] = P(4.6, .8); x.beginPath(); x.arc(u, v, 150, 0, 7); x.setLineDash([10, 12]); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(u, v, 10, 0, 7); x.fill(); }
    x.font = font(54); x.textAlign = 'center';
    const lab = (t, a, b, s = 54) => { x.font = font(s); const [u, v] = P(a, b); x.fillText(t, u, v); };
    lab('terrasse en schiste, 28 m²', -2.5, -5.2); lab('pelouse', 0.2, 2.6, 64); lab('amélanchier', 4.6, -.6); lab('massif de vivaces', -8.4, -4.1, 42); lab('muret, 11 m', -5.6, 3.6, 42); lab('haie de charmes', 7.6, -5.6, 42); lab('vivaces et graminées', 2.8, -2.95, 36); lab('portillon', 6.6, 7.2, 40);
    planT.needsUpdate = true;
  };

  // ---------- mise à jour ----------
  const g1 = C('#9fae6e'), gSol = C('#7d6c4f'), gSec = C('#c3b67a'), gGel = C('#dfe6e6');
  const lf = { jeune: C('#9cbf62'), ete: C('#4f7a35'), aut1: C('#e08a2a'), aut2: C('#b8312a') };
  const hV = C('#6f9850'), hB = C('#a8774a'), vV = C('#5c8a3e'), vR = C('#b52a2e');
  const tmp = new THREE.Color(), tmp2 = new THREE.Color();
  let last = null;
  out.update = (st, t, dt, planK) => {
    wind.value = t;
    const changed = !last || Math.abs(st.T - last.T) > .004; last = st;
    // chantier
    gravats.forEach((o) => { o.visible = st.build < .35; });
    gravats.forEach((o) => { const k = 1 - ss(0, .35, st.build); o.scale.set((o.userData.sx ??= o.scale.x) * k || .0001, (o.userData.sy ??= o.scale.y) * k || .0001, (o.userData.sz ??= o.scale.z) * k || .0001); });
    outils.visible = st.build > .02 && st.T < 4.4; parcelle.material.color.setScalar(lerp(.85, 1, st.build));
    for (const o of dalles) { const k = ss(o.userData.k * .55 + .25, o.userData.k * .55 + .45, st.build); o.visible = k > .01; o.position.y = .025 - (1 - k) * .3; }
    murD.forEach((d, i) => { const k = ss(d.k * .7, d.k * .7 + .12, st.build); dummy.position.set(d.x, d.y - (1 - k) * .1, d.z); dummy.rotation.set(0, d.ry, 0); dummy.scale.set(d.w * k || .0001, d.h * k || .0001, d.len * k || .0001); dummy.updateMatrix(); murI.setMatrixAt(i, dummy.matrix); }); murI.instanceMatrix.needsUpdate = true;
    for (const o of pas) { const k = ss(.7 + o.userData.k * .25, .75 + o.userData.k * .25, st.build); o.visible = k > .01; }
    // gazon
    gazon.visible = st.gazon > .01;
    tmp.copy(gSol).lerp(g1, st.gazon).lerp(gSec, st.sec * .75).lerp(gGel, st.gel * .85); M.gazon.color.copy(tmp);
    terrain.material.color.copy(C('#8da070')).lerp(gSec, st.sec * .5).lerp(gGel, st.gel * .7);
    if (!changed) return;
    const g = st.g;
    // vivaces
    const vS = st.plante ? g * (.45 + .55 * st.vivaces) : 0;
    vivaces.forEach((p, i) => { dummy.position.set(p.x, 0, p.z); dummy.rotation.set(0, i, 0); const s = vS * p.s; dummy.scale.set(s, s * (.7 + .5 * st.vivaces), s); dummy.updateMatrix(); coussins.setMatrixAt(i, dummy.matrix); }); coussins.instanceMatrix.needsUpdate = true;
    tmp.set('#5f7f45').lerp(C('#8d7a52'), 1 - st.vivaces).lerp(gGel, st.gel * .5); M.feuille.color.copy(tmp).multiplyScalar(1.3);
    fleurData.forEach((f, i) => { const b = st[f.p.kind] * (st.plante ? 1 : 0), s = b * (f.p.kind === 'achil' ? 1.5 : 1) * (.6 + .4 * g); dummy.position.set(f.p.x + f.x * vS * f.p.s, f.y * vS * f.p.s * 1.4 + .02, f.p.z + f.z * vS * f.p.s); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s * f.p.s || .0001); dummy.updateMatrix(); fleurs.setMatrixAt(i, dummy.matrix); const pal = FC[f.p.kind]; tmp.copy(pal[0]).lerp(pal[1], f.c); fleurs.setColorAt(i, tmp); });
    fleurs.instanceMatrix.needsUpdate = true; if (fleurs.instanceColor) fleurs.instanceColor.needsUpdate = true;
    // graminées
    const gh = st.plante ? g * (1 - st.coupe * .92) * (.35 + .65 * Math.max(st.vivaces, st.epis, .55)) : 0;
    brinData.forEach((b, i) => { dummy.position.set(b.p.x + b.x, 0, b.p.z + b.z); dummy.rotation.set(b.az * .8, 0, -b.ax * .8); dummy.scale.set(1, (b.h * gh * b.p.s * 1.1) || .0001, 1); dummy.updateMatrix(); brins.setMatrixAt(i, dummy.matrix);
      tmp.set('#7d9a4c').lerp(C('#d9c38a'), clamp(st.epis * 1.2 + (st.m < 3 ? 1 : 0) - (st.coupe ? 1 : 0))).lerp(gGel, st.gel * .6); tmp.offsetHSL(0, 0, (b.c - .5) * .08); brins.setColorAt(i, tmp);
      const e = st.epis * gh; dummy.position.set(b.p.x + b.x + Math.sin(-b.ax * .8) * b.h * gh * b.p.s * 1.1 * 0, b.h * gh * b.p.s * 1.1, b.p.z + b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(e > .05 && i % 3 === 0 ? 1 : .0001); dummy.updateMatrix(); epis.setMatrixAt(i, dummy.matrix); });
    brins.instanceMatrix.needsUpdate = true; if (brins.instanceColor) brins.instanceColor.needsUpdate = true; epis.instanceMatrix.needsUpdate = true;
    // l'arbre
    const as = st.plante ? .42 + .58 * g : 0; arbre.visible = as > 0; arbre.scale.setScalar(as || .0001);
    leafData.forEach((l, i) => { const s = st.feuilles * l.s * (st.tombe ? (l.c > st.tombe ? 1 : 0) : 1); dummy.position.set(...l.p); dummy.rotation.set(l.rx, l.ry, 0); dummy.scale.setScalar(s || .0001); dummy.updateMatrix(); ramure.setMatrixAt(i, dummy.matrix);
      tmp.copy(lf.jeune).lerp(lf.ete, ss(3.6, 5.5, st.m)); tmp2.copy(lf.aut1).lerp(lf.aut2, l.c); tmp.lerp(tmp2, clamp(st.rougit * (1.3 - l.c * .5))); ramure.setColorAt(i, tmp); });
    ramure.instanceMatrix.needsUpdate = true; if (ramure.instanceColor) ramure.instanceColor.needsUpdate = true;
    blData.forEach((b, i) => { dummy.position.set(...b.p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(st.fleurs * b.s || .0001); dummy.updateMatrix(); blanc.setMatrixAt(i, dummy.matrix); }); blanc.instanceMatrix.needsUpdate = true;
    // la haie
    const hh = st.plante ? .55 + 1.45 * g : 0; haie.visible = hh > 0; haie.scale.set(.5 + .5 * g, hh || .0001, 1);
    haieM.color.copy(hB).lerp(hV, st.charme).lerp(gGel, st.gel * .4).multiplyScalar(1.25);
    // cornouillers
    cornData.forEach((c, i) => { dummy.position.set(c.x, 0, c.z); dummy.rotation.set(c.az, 0, c.ax); dummy.scale.set(1, (st.plante ? (.5 + .9 * g) * c.h : 0) || .0001, 1); dummy.updateMatrix(); corn.setMatrixAt(i, dummy.matrix); }); corn.instanceMatrix.needsUpdate = true;
    for (let j = 0; j < 3; j++) { const k = st.plante ? (.5 + .9 * g) * st.charme : 0; dummy.position.set(...[[8.2, 0, 6.4], [8.9, 0, 5.2], [4.3, 0, 7.1]][j]); dummy.rotation.set(0, j, 0); dummy.scale.setScalar(k || .0001); dummy.updateMatrix(); cornF.setMatrixAt(j, dummy.matrix); } cornF.instanceMatrix.needsUpdate = true;
    // vigne vierge (elle était déjà là, chez le voisin)
    vData.forEach((v, i) => { const s = st.vigne * v.s; dummy.position.set(-9.96, v.y, v.z); dummy.rotation.set(0, Math.PI / 2, v.rot); dummy.scale.setScalar(s || .0001); dummy.updateMatrix(); vigne.setMatrixAt(i, dummy.matrix); tmp.copy(vV).lerp(vR, clamp(st.vigneRouge * (1.2 - v.c * .4))); tmp.offsetHSL(0, 0, (v.c - .5) * .1); vigne.setColorAt(i, tmp); });
    vigne.instanceMatrix.needsUpdate = true; if (vigne.instanceColor) vigne.instanceColor.needsUpdate = true;
  };
  // particules : à appeler à chaque image
  out.particles = (st, dt) => {
    const rate = st.plante ? st.tombe * 30 + st.petales * 40 : 0;
    for (const p of pData) {
      if (!p.live && Math.random() < rate * dt / 10) { const l = leafData[(Math.random() * leafData.length) | 0].p, s = arbre.scale.x; p.x = 4.6 + l[0] * s; p.y = l[1] * s; p.z = .8 + l[2] * s; p.vy = -.4 - Math.random() * .4; p.a = Math.random() * 6; p.live = true; p.pet = st.petales > st.tombe; }
      if (p.live) { p.y += p.vy * dt; p.x += Math.sin(p.a + p.y * 2) * dt * .6; p.z += Math.cos(p.a * 1.3 + p.y) * dt * .3; p.a += dt * 3; if (p.y < .02) p.live = false; }
    }
    pData.forEach((p, i) => { dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.a, p.a * .7, 0); dummy.scale.setScalar(p.live ? 1 : .0001); dummy.updateMatrix(); chute.setMatrixAt(i, dummy.matrix); if (p.live) chute.setColorAt(i, tmp.set(p.pet ? '#fbf5f0' : (i % 2 ? '#d9662a' : '#b8312a'))); });
    chute.instanceMatrix.needsUpdate = true; if (chute.instanceColor) chute.instanceColor.needsUpdate = true;
  };
  out.planMat = planM;
  return out;
}
