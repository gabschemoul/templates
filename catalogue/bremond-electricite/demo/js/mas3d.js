// La maison des Mercier à Montfavet : mas en enduit ocre, toit de tuiles canal, 16 panneaux au sud, garage, borne, batterie.
// Le soleil suit sa course réelle d'un jour de juin à Avignon, et l'énergie circule dans des câbles qui s'allument.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function speckle(x, w, h, n, colors, r0, r1, a, rand) { for (let i = 0; i < n; i++) { const px = rand() * w, py = rand() * h, r = r0 + rand() * (r1 - r0); x.globalAlpha = a * (.35 + rand() * .65); x.fillStyle = colors[(rand() * colors.length) | 0]; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { x.beginPath(); x.arc(px + dx, py + dy, r, 0, 6.2832); x.fill(); } } x.globalAlpha = 1; }
function surface(S, base, tones, seed, o = {}) { const [c, x] = mk(S, o.h || S), r = rng(seed), h = c.height; x.fillStyle = base; x.fillRect(0, 0, S, h); speckle(x, S, h, o.big ?? 40, tones, S * .06, S * .2, o.bigA ?? .16, r); speckle(x, S, h, o.mid ?? 400, tones, S * .008, S * .03, o.midA ?? .2, r); speckle(x, S, h, o.fine ?? 5000, tones, .5, 1.5, o.fineA ?? .3, r); return [c, x, r]; }
function tex(c, sx = 1, sy = sx, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / sx, 1 / sy); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function box(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); } return g; }
const std = (o) => new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, ...o });
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const COUL = { soleil: new THREE.Color('#F4B400'), batterie: new THREE.Color('#2FB36E'), reseau: new THREE.Color('#9AA8BD') };

export function buildMas(scene, low) {
  const S = low ? 256 : 512, all = new THREE.Group(); scene.add(all); const r = rng(5), out = { anchors: {}, flux: {} };
  const mesh = (g, m, cast = true, rec = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = rec; return o; };
  const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const A = (...o) => { all.add(...o); return o[0]; };

  // ---------- textures ----------
  const [enduit] = surface(S, '#dcb27c', ['#d2a670', '#e5bd89', '#c99c66', '#ecc796'], 3, { big: 40, bigA: .14, mid: 700, midA: .12, fine: 9000, fineA: .28 });
  const [tuile, tx] = surface(S, '#b8683f', ['#a85c36', '#c77649', '#9c5232', '#d0855a', '#8e4a2d'], 4, { big: 20, mid: 500, midA: .25 });
  for (let i = 0; i < 16; i++) { const x0 = (i * S) / 16; const g = tx.createLinearGradient(x0, 0, x0 + S / 16, 0); g.addColorStop(0, 'rgba(60,25,10,.45)'); g.addColorStop(.25, 'rgba(255,220,180,.12)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,25,10,.5)'); tx.fillStyle = g; tx.fillRect(x0, 0, S / 16, S); }
  for (let j = 0; j < 8; j++) { tx.fillStyle = 'rgba(50,20,8,.35)'; tx.fillRect(0, (j * S) / 8, S, 3); }
  const [pv, px] = surface(256, '#1b2638', ['#18222f', '#223049', '#142033'], 5, { big: 0, mid: 0, fine: 900, fineA: .2 });
  px.strokeStyle = 'rgba(190,205,225,.5)'; px.lineWidth = 1; for (let i = 1; i < 6; i++) { px.beginPath(); px.moveTo((i * 256) / 6, 0); px.lineTo((i * 256) / 6, 256); px.stroke(); } for (let i = 1; i < 10; i++) { px.beginPath(); px.moveTo(0, (i * 256) / 10); px.lineTo(256, (i * 256) / 10); px.stroke(); }
  px.strokeStyle = '#c9ced6'; px.lineWidth = 8; px.strokeRect(0, 0, 256, 256);
  const [grav] = surface(S, '#d8ccb3', ['#cbbd9f', '#e4dac6', '#bfb194', '#efe7d7', '#b3a588'], 6, { big: 10, mid: 2600, midA: .5, fine: 9000 });
  const [herbe] = surface(S, '#a7a26a', ['#9a955e', '#b4ae76', '#8f8a52', '#c2b985', '#7f8a4f'], 7, { big: 30, mid: 1200, midA: .22, fine: 12000, fineA: .45 });
  const [pierre] = surface(256, '#cbbfa6', ['#bcae93', '#d8cdb6', '#ae9f84', '#e1d7c4'], 8, { big: 8, mid: 260, midA: .3, fine: 3000 });
  const [feuille] = surface(128, '#7d8a62', ['#6f7c55', '#8b9870', '#64704b', '#9aa67f'], 9, { big: 6, mid: 200, midA: .5, fine: 1500 });
  const M = {
    enduit: std({ map: tex(enduit, 2.5), bumpMap: tex(enduit, 1.2, 1.2, false), bumpScale: .5, roughness: 1 }),
    tuile: std({ map: tex(tuile, 3.2, 3.2), bumpMap: tex(tuile, 3.2, 3.2, false), bumpScale: 1.2, roughness: .85 }),
    pv: std({ map: tex(pv, 1, 1), roughness: .18, metalness: .55, envMapIntensity: 1.6 }),
    alu: std({ color: 0xc9ced6, roughness: .35, metalness: .8 }),
    gravier: std({ map: tex(grav, 2.5), roughness: 1 }), herbe: std({ map: tex(herbe, 4), roughness: 1 }),
    pierre: std({ map: tex(pierre, .9), roughness: 1 }), feuille: std({ map: tex(feuille, 1), roughness: 1 }),
    volet: std({ color: 0x8fa9a8, roughness: .7 }), menuis: std({ color: 0xf2eee6, roughness: .5 }),
    verre: std({ color: 0x1d2a33, roughness: .1, metalness: .5, emissive: 0xffb45a, emissiveIntensity: 0 }),
    blanc: std({ color: 0xf1f0ec, roughness: .45 }), noir: std({ color: 0x1b1d21, roughness: .6 }), gris: std({ color: 0x5a6068, roughness: .7 }),
    route: std({ color: 0x55585e, roughness: .95 }), tronc: std({ color: 0x7a6e60, roughness: 1 }), platane: std({ color: 0xb7ab92, roughness: 1 }),
    lavande: std({ color: 0x8a76c4, roughness: 1 }), cypres: std({ map: tex(feuille, 1), color: 0x5f7058, roughness: 1 }),
    voiture: std({ color: 0xe9e8e4, roughness: .3, metalness: .5, envMapIntensity: 1.4 }),
  };
  out.vitres = M.verre;

  // ---------- sol ----------
  A(at(mesh(new THREE.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), M.herbe, false), 0, -.01, 0));
  A(at(mesh(new THREE.PlaneGeometry(22, 11).rotateX(-Math.PI / 2), M.gravier, false), 2.5, .005, 9));
  A(at(mesh(new THREE.PlaneGeometry(160, 8).rotateX(-Math.PI / 2), M.route, false), 0, .01, 18));
  for (const z of [14, 22]) A(at(mesh(box(160, .14, .25), M.pierre, false), 0, .07, z));
  // murets de pierre et portail
  for (const [x, w] of [[-8, 18], [12.5, 3]]) A(at(mesh(box(w, .9, .4), M.pierre), x, .45, 13.6));
  A(at(mesh(box(.5, 1.4, .5), M.pierre), 1.25, .7, 13.6), at(mesh(box(.5, 1.4, .5), M.pierre), 10.8, .7, 13.6));

  // ---------- la maison ----------
  const W = 12, D = 8, H = 5.8, RH = 2.2;
  A(at(mesh(box(W, H, D), M.enduit), 0, H / 2, 0));
  const pignon = new THREE.Shape([[-D / 2, 0], [D / 2, 0], [0, RH]].map(([a, b]) => new THREE.Vector2(a, b)));
  for (const s of [-1, 1]) { const g = new THREE.ShapeGeometry(pignon).rotateY(Math.PI / 2 * s); const o = A(mesh(g, M.enduit)); o.position.set(s * W / 2, H, 0); }
  const slope = Math.atan2(RH, D / 2), len = Math.hypot(RH, D / 2) + .5;
  for (const s of [1, -1]) { const t = mesh(box(W + .7, .14, len), M.tuile); t.rotation.x = s * slope; t.position.set(0, H + RH / 2 + .02, s * (D / 4 + .12)); A(t); }
  A(at(mesh(new THREE.CylinderGeometry(.13, .13, W + .7, 10).rotateZ(Math.PI / 2), M.tuile), 0, H + RH + .05, 0));
  // génoise sous le toit
  for (let k = 0; k < 2; k++) A(at(mesh(box(W + .3, .12, .2 + k * .14), M.menuis), 0, H - .08 - k * .14, D / 2 + .05 + k * .07));
  // fenêtres et volets
  const fen = (x, y, w, h) => { A(at(mesh(box(w + .18, h + .18, .1), M.menuis), x, y, D / 2 + .02), at(mesh(box(w, h, .06), M.verre, false), x, y, D / 2 + .05)); for (const s of [-1, 1]) { const v = mesh(box(w / 2 + .02, h + .1, .05), M.volet); v.position.set(x + s * (w * .75 + .12), y, D / 2 + .08); A(v); } };
  for (const x of [-4.3, -1.4, 1.5, 4.3]) fen(x, 4.2, .9, 1.35);
  fen(-4.3, 1.4, .9, 1.4); fen(4.3, 1.4, .9, 1.4);
  A(at(mesh(box(2.6, 2.35, .1), M.menuis), -.4, 1.18, D / 2 + .02), at(mesh(box(2.4, 2.25, .06), M.verre, false), -.4, 1.14, D / 2 + .05));
  // treille et terrasse
  A(at(mesh(box(5, .06, 3), M.pierre, false), -.4, .03, 5.6));
  for (const x of [-2.7, 1.9]) A(at(mesh(new THREE.CylinderGeometry(.06, .06, 2.7, 8), M.noir), x, 1.35, 6.9));
  A(at(mesh(box(5.2, .08, .08), M.noir), -.4, 2.7, 6.9)); for (let k = 0; k < 7; k++) A(at(mesh(box(.05, .05, 2.9), M.noir), -2.8 + k * .8, 2.72, 5.5));
  { const parts = []; const rr = rng(12); for (let k = 0; k < 18; k++) { const g = new THREE.IcosahedronGeometry(.35 + rr() * .3, 1); g.translate(-2.8 + rr() * 4.8, 2.85, 4.3 + rr() * 2.6); g.scale(1, .45, 1); parts.push(g); } const vt = mergeGeometries(parts); vt.computeVertexNormals(); A(mesh(vt, M.feuille)); }
  // climatisation, sur le pignon est
  const clim = new THREE.Group(); clim.position.set(W / 2 + .3, .6, 1.5); clim.add(at(mesh(box(.5, .7, .9), M.blanc), 0, 0, 0)); const helice = mesh(new THREE.CylinderGeometry(.27, .27, .02, 18).rotateZ(Math.PI / 2), M.gris); helice.position.x = .26; clim.add(helice); A(clim); out.helice = helice;
  out.anchors.clim = V(W / 2 + .4, 1.2, 1.5);

  // ---------- le garage ----------
  const GX = 8.6; A(at(mesh(box(5.2, 3.2, 7), M.enduit), GX, 1.6, .2));
  { const t = mesh(box(5.6, .14, 7.6), M.tuile); t.rotation.x = -.18; t.position.set(GX, 3.35, .3); A(t); }
  A(at(mesh(box(3, 2.3, .08), M.volet), GX - .4, 1.15, 3.73));
  // onduleur, batterie, borne
  const ond = A(at(mesh(box(.5, .62, .18), M.blanc), GX + 1.7, 1.7, 3.8)); const ledO = std({ color: 0x113322, emissive: 0x2fb36e, emissiveIntensity: 0 }); A(at(mesh(box(.06, .06, .02), ledO), GX + 1.7, 1.86, 3.9));
  const bat = A(at(mesh(box(.62, 1.15, .22), M.blanc), GX + 1.7, .62, 3.82)); const jauge = []; for (let k = 0; k < 5; k++) { const m = std({ color: 0x2a2f2c, emissive: 0x2fb36e, emissiveIntensity: 0 }); jauge.push(m); A(at(mesh(box(.32, .07, .02), m), GX + 1.7, .3 + k * .13, 3.94)); }
  const borne = A(at(mesh(box(.28, .42, .14), M.noir), GX - 2.1, 1.3, 3.8)); const ledB = std({ color: 0x113322, emissive: 0x2fb36e, emissiveIntensity: 0 }); A(at(mesh(new THREE.TorusGeometry(.07, .015, 8, 20), ledB), GX - 2.1, 1.36, 3.88));
  out.anchors.onduleur = V(GX + 1.7, 2.1, 3.9); out.anchors.batterie = V(GX + 1.7, 1.25, 3.95); out.anchors.borne = V(GX - 2.1, 1.65, 3.9);
  // la voiture
  { const car = new THREE.Group(); car.position.set(GX - 1, 0, 7.4); car.rotation.y = -.12;
    const prof = new THREE.Shape(); const pts = [[-2.15, .42], [2.15, .42], [2.2, .78], [1.95, .9], [1.2, 1.0], [.6, 1.42], [-.8, 1.45], [-1.7, 1.1], [-2.2, .95]]; prof.moveTo(...pts[0]); pts.slice(1).forEach((p) => prof.lineTo(...p)); prof.closePath();
    const body = new THREE.ExtrudeGeometry(prof, { depth: 1.66, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3 }).translate(0, 0, -.83).rotateY(Math.PI / 2);
    car.add(mesh(body, M.voiture)); const gl = std({ color: 0x141b22, roughness: .1, metalness: .6 }); const vit = new THREE.Shape([[.55, 1.38], [-.75, 1.41], [-1.55, 1.08], [1.1, 1.02]].map(([a, b]) => new THREE.Vector2(a, b))); for (const s of [-1, 1]) { const vg = mesh(new THREE.ShapeGeometry(vit).rotateY(Math.PI / 2), gl, false); vg.position.x = s * .9; car.add(vg); }
    for (const x of [-.78, .78]) for (const z of [-1.35, 1.35]) car.add(at(mesh(new THREE.CylinderGeometry(.34, .34, .24, 20).rotateZ(Math.PI / 2), M.noir), x, .34, z));
    A(car); }
  const cable = new THREE.CatmullRomCurve3([V(GX - 2.1, 1.12, 3.86), V(GX - 2.1, .3, 4.4), V(GX - 1.9, .06, 5.6), V(GX - 1.7, .2, 6.2), V(GX - 1.85, .78, 6.45)]);
  A(mesh(new THREE.TubeGeometry(cable, 30, .025, 6), M.noir));

  // ---------- le réseau : coffret en limite ----------
  A(at(mesh(box(.5, 1.2, .35), std({ color: 0xcfc8b6, roughness: .8 })), 11.7, .6, 13.3)); out.anchors.reseau = V(11.7, 1.4, 13.3);
  for (const x of [-20, 15]) { A(at(mesh(new THREE.CylinderGeometry(.12, .16, 9, 8), M.tronc), x, 4.5, 23)); }
  A(at(mesh(new THREE.CylinderGeometry(.012, .012, 35, 4).rotateZ(Math.PI / 2), M.noir), -2.5, 8.6, 23));

  // ---------- jardin provençal ----------
  const blob = (rad, x, y, z, k = .18) => { const g = new THREE.IcosahedronGeometry(rad, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), f = 1 + k * Math.sin((a * 9) / rad + 1.3) * Math.sin((b * 8) / rad + .6) + k * .6 * Math.sin((c * 11) / rad + a * 4); p.setXYZ(i, a * f, b * f, c * f); } return g.translate(x, y, z); };
  const touffe = (parts) => { const g = mergeVertices(mergeGeometries(parts), 1e-4); g.computeVertexNormals(); const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * .9 + p.getZ(i) * .5; uv[i * 2 + 1] = p.getY(i) * .9; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; };
  // olivier
  { const o = new THREE.Group(); o.position.set(-9, 0, 7); o.add(at(mesh(new THREE.CylinderGeometry(.22, .35, 1.6, 8), M.tronc), 0, .8, 0)); o.add(mesh(touffe([blob(1.5, 0, 2.6, 0), blob(1.1, 1.1, 2.3, .4), blob(1.1, -1, 2.4, -.3), blob(.9, .2, 3.3, -.2)]), std({ map: tex(feuille, 1), color: 0xb5bfa5, roughness: 1 }))); A(o); }
  // cyprès
  const cypG = new THREE.ConeGeometry(.7, 6, 10, 6); { const p = cypG.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .12 * Math.sin(b * 5 + a * 7) * Math.sin(c * 9 + b * 3); p.setXYZ(i, a * k * (1 - Math.max(0, -b) * .05), b, c * k); } cypG.computeVertexNormals(); }
  for (const [x, z, s] of [[-12, -3, 1.1], [-13.4, 2, .9], [14, -4, 1.05], [-11, 10.5, .85]]) { const c = A(mesh(cypG, M.cypres)); c.position.set(x, 3 * s, z); c.scale.setScalar(s); }
  // lavandes en rangs
  { const lg = new THREE.SphereGeometry(.34, 10, 7); lg.scale(1, .7, 1); const n = 66, im = new THREE.InstancedMesh(lg, M.lavande, n); const d = new THREE.Object3D(); let i = 0; for (let row = 0; row < 3; row++) for (let k = 0; k < 22; k++) { d.position.set(-12 + k * .62, .22, 9.6 + row * 1.1); d.scale.setScalar(.85 + r() * .3); d.updateMatrix(); im.setMatrixAt(i++, d.matrix); } im.castShadow = true; im.receiveShadow = true; A(im); }
  // platanes de la route
  for (const x of [-22, -10, 2, 14, 26]) { const g = new THREE.Group(); g.position.set(x, 0, 23.5); g.add(at(mesh(new THREE.CylinderGeometry(.35, .45, 5, 9), M.platane), 0, 2.5, 0), mesh(touffe([blob(3.2, 0, 7, 0), blob(2.4, 2.2, 6.2, .5), blob(2.4, -2.1, 6.4, -.4)]), std({ map: tex(feuille, 1.4), color: 0xa9b48c, roughness: 1 }))); A(g); }
  // le Ventoux, au loin
  { const m = mesh(new THREE.ConeGeometry(60, 14, 40, 1, true), std({ color: 0x9aa7b8, roughness: 1, fog: true }), false, false); m.position.set(-40, 6.5, -140); m.scale.set(2.2, 1, 1); A(m); const top = mesh(new THREE.ConeGeometry(8, 2, 20), std({ color: 0xe8e8e4, roughness: 1 }), false, false); top.position.set(-40, 12.6, -140); top.scale.set(2.2, 1, 1); A(top); }

  // ---------- les panneaux ----------
  const nP = 16, pan = new THREE.InstancedMesh(box(1.13, .04, 1.72), M.pv, nP); pan.castShadow = true; pan.receiveShadow = true; A(pan);
  { const d = new THREE.Object3D(); let i = 0; for (let row = 0; row < 2; row++) for (let k = 0; k < 8; k++) { const sd = 1.15 + row * 1.82, x = -4.55 + k * 1.18; d.position.set(x, H + RH - sd * Math.sin(slope) + .14 * Math.cos(slope), sd * Math.cos(slope) + .14 * Math.sin(slope)); d.rotation.set(slope, 0, 0); d.updateMatrix(); pan.setMatrixAt(i++, d.matrix); } }
  out.anchors.panneaux = V(-.3, 7.6, 1.6);

  // ---------- les câbles d'énergie ----------
  const fluxMat = (col) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCol: { value: col.clone() }, uT: { value: 0 }, uK: { value: 0 }, uDir: { value: 1 }, uLen: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 uCol; uniform float uT, uK, uDir, uLen; varying vec2 vUv; void main(){ float s = fract(vUv.x * uLen * 1.6 - uT * uDir * 1.4); float d = smoothstep(.0, .2, s) * (1. - smoothstep(.45, .65, s)); float a = uK * (.28 + .72 * d); if (a < .01) discard; gl_FragColor = vec4(mix(uCol, vec3(1.), d * .35), a); }' });
  const flux = (name, pts, col, rad = .06) => { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(V(...pts[i]), V(...pts[i + 1]))); const m = fluxMat(col); m.uniforms.uLen.value = path.getLength(); const o = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, Math.round(path.getLength() * 8)), rad, 8), m); o.renderOrder = 5; A(o); out.flux[name] = m; };
  flux('pv', [[-.3, 6.7, 2.4], [5.4, 6.0, 4.35], [6.1, 3.55, 4.35], [GX + 1.2, 3.25, 4.0], [GX + 1.7, 2.05, 3.95]], COUL.soleil, .08);
  flux('maison', [[GX + 1.45, 1.45, 3.95], [GX + 1.2, .25, 4.1], [6.2, .25, 4.25], [5.5, .25, 4.25], [5.5, 1.1, 4.15]], COUL.soleil, .07);
  flux('batterie', [[GX + 1.95, 1.55, 3.95], [GX + 2.15, 1.3, 3.98], [GX + 2.15, 1.05, 3.98], [GX + 2.02, 1.02, 3.96]], COUL.batterie, .06);
  flux('borne', [[5.7, .25, 4.3], [GX - 2.1, .25, 4.25], [GX - 2.1, 1.08, 3.92]], COUL.soleil, .05);
  flux('voiture', cable.getPoints(20).map((p) => [p.x, p.y + .04, p.z]), COUL.soleil, .045);
  flux('reseau', [[5.3, .2, 4.3], [5.3, .08, 8.5], [11.2, .08, 12.2], [11.7, .45, 13.1]], COUL.reseau, .07);

  // ---------- mise à jour ----------
  out.update = (e, t) => {
    const K = (x, max) => Math.min(1, Math.abs(x) / max) * (Math.abs(x) > .03 ? 1 : 0);
    const F = out.flux, sol = Math.max(0, e.p);
    F.pv.uniforms.uK.value = K(sol, 3) * .9 + (sol > .03 ? .1 : 0);
    const versMaison = Math.min(sol, e.c) + Math.max(0, -e.ba); F.maison.uniforms.uK.value = K(versMaison, 3); F.maison.uniforms.uCol.value.copy(e.ba < -.03 && sol < e.c ? COUL.batterie : COUL.soleil);
    F.batterie.uniforms.uK.value = K(e.ba, 1.5); F.batterie.uniforms.uDir.value = e.ba >= 0 ? 1 : -1;
    F.borne.uniforms.uK.value = K(e.b, 3); F.voiture.uniforms.uK.value = K(e.b, 3);
    F.reseau.uniforms.uK.value = K(e.r, 2); F.reseau.uniforms.uDir.value = e.r > 0 ? 1 : -1; F.reseau.uniforms.uCol.value.copy(e.r > 0 ? COUL.soleil : COUL.reseau);
    for (const k in F) F[k].uniforms.uT.value = t;
    ledO.emissiveIntensity = sol > .03 ? 1.4 : 0; ledB.emissiveIntensity = e.b > .03 ? 1 + .6 * Math.sin(t * 4) : .15;
    jauge.forEach((m, k) => { m.emissiveIntensity = e.soc > (k + .5) / 5 ? 1.2 : 0; });
    helice.rotation.x += e.clim ? .25 : 0;
  };
  return out;
}
