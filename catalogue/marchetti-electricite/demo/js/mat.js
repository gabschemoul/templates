// Textures dessinées au canvas, matériaux, et l'éclairage des lampes pièce par pièce.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function blobs(x, w, h, n, colors, r0, r1, a, rand) {
  for (let i = 0; i < n; i++) {
    const px = rand() * w, py = rand() * h, r = r0 + rand() * (r1 - r0);
    x.globalAlpha = a * (0.35 + rand() * 0.65); x.fillStyle = colors[(rand() * colors.length) | 0];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (px + dx + r < 0 || px + dx - r > w || py + dy + r < 0 || py + dy - r > h) continue; x.beginPath(); x.arc(px + dx, py + dy, r, 0, 6.2832); x.fill(); }
  }
  x.globalAlpha = 1;
}
function surface(size, base, tones, seed, o = {}) {
  const [c, x] = mk(size, o.h || size), r = rng(seed), h = c.height;
  x.fillStyle = base; x.fillRect(0, 0, size, h);
  blobs(x, size, h, o.big ?? 50, tones, size * 0.06, size * 0.2, o.bigA ?? 0.18, r);
  blobs(x, size, h, o.mid ?? 400, tones, size * 0.008, size * 0.03, o.midA ?? 0.2, r);
  blobs(x, size, h, o.fine ?? 5000, tones, 0.5, 1.5, o.fineA ?? 0.3, r);
  return [c, x, r];
}
function grid(x, S, n, color, lw = 2, m = n) { x.strokeStyle = color; x.lineWidth = lw; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo((i * S) / n, 0); x.lineTo((i * S) / n, S); x.stroke(); } for (let i = 0; i <= m; i++) { x.beginPath(); x.moveTo(0, (i * S) / m); x.lineTo(S, (i * S) / m); x.stroke(); } }
export function toTex(c, sx = 1, sy = sx, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / sx, 1 / sy); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
// Boîte dont les UV sont en mètres.
export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
  return g;
}
export const rbox = (w, h, d, r = 0.05, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2, h / 2, d / 2));
export function textCanvas(w, h, draw) { const [c, x] = mk(w, h); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const FONT = (px, wt = 600) => `${wt} ${px}px "Hanken Grotesk", system-ui, sans-serif`;

// ---------- lampes ----------
// Chaque lampe n'éclaire que sa pièce : la lumière ne traverse pas les cloisons, sans carte d'ombre.
export const NL = 24;
export const G = {
  uLampPos: { value: Array.from({ length: NL }, () => new THREE.Vector3(0, -99, 0)) },
  uLampCol: { value: Array.from({ length: NL }, () => new THREE.Color(0, 0, 0)) },
  uLampRect: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 0, 0, 0)) },
};
function lit(m) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, G);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNor;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
  #ifdef USE_INSTANCING
    vWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vWNor = mat3(modelMatrix) * (mat3(instanceMatrix) * objectNormal);
  #else
    vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNor = mat3(modelMatrix) * objectNormal;
  #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uLampPos[${NL}];
uniform vec3 uLampCol[${NL}];
uniform vec4 uLampRect[${NL}];
varying vec3 vWPos;
varying vec3 vWNor;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  {
    vec3 nW = normalize(vWNor);
    #ifdef DOUBLE_SIDED
      nW *= gl_FrontFacing ? 1.0 : -1.0;
    #endif
    vec2 q = vWPos.xz + nW.xz * 0.09;
    float ao = abs(nW.y) < 0.6 ? mix(0.55, 1.0, smoothstep(0.02, 0.55, vWPos.y)) * mix(0.72, 1.0, smoothstep(2.6, 2.05, vWPos.y)) : 1.0;
    for (int i = 0; i < ${NL}; i++) {
      vec4 r = uLampRect[i];
      if (q.x > r.x && q.x < r.z && q.y > r.y && q.y < r.w) {
        vec3 L = uLampPos[i] - vWPos; float d2 = dot(L, L);
        float ndl = max(dot(nW, L * inversesqrt(d2)), 0.0) * 0.78 + 0.22;
        reflectedLight.directDiffuse += diffuseColor.rgb * uLampCol[i] * (ao * ndl / (1.0 + 0.5 * d2));
      }
    }
  }`);
  };
  m.customProgramCacheKey = () => 'lampes';
  return m;
}
export const std = (o) => lit(new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o }));

export function makeMaterials(low) {
  const S = low ? 256 : 512, M = {};
  const pair = (c, sx, sy = sx) => ({ map: toTex(c, sx, sy), bumpMap: toTex(c, sx, sy, false) });
  // murs
  const [paint] = surface(S, '#f1ebe0', ['#ebe4d7', '#f6f1e8', '#e6dece'], 3, { big: 24, bigA: 0.1, mid: 200, midA: 0.1, fine: 9000, fineA: 0.22 });
  M.wall = std({ ...pair(paint, 2.2), bumpScale: 0.25, roughness: 0.95 });
  M.wallExt = std({ map: toTex(paint, 2.2), bumpMap: toTex(paint, 1.1, 1.1, false), bumpScale: 0.6, color: 0xe6cfa6, roughness: 1 });
  M.cut = std({ color: 0x252a35, roughness: 0.85 });
  M.stone = std({ ...pair(paint, 1.4), bumpScale: 1.2, color: 0xcdbf9f, roughness: 1 });
  // sols
  const [trav, tx] = surface(S, '#d8cbb4', ['#cfc1a8', '#e1d6c2', '#c6b79c', '#e8dfcd'], 5, { big: 40, bigA: 0.16, mid: 700, midA: 0.14 }); grid(tx, S, 3, 'rgba(96,84,66,.42)', 2);
  M.tile = std({ ...pair(trav, 1.8), bumpScale: 0.2, roughness: 0.55 });
  const [pave, px] = surface(S, '#e2d8c5', ['#d8cdb8', '#eae2d2', '#cfc3ac'], 6, { big: 40, mid: 900, midA: 0.2 }); grid(px, S, 4, 'rgba(110,98,80,.5)', 3, 2);
  M.pave = std({ ...pair(pave, 2.4, 2.4), bumpScale: 0.5, roughness: 0.9 });
  const wood = (base, tones, seed, lines, sz) => {
    const [c, x, r] = surface(S, base, tones, seed, { big: 0, mid: 0, fine: 1800, fineA: 0.16 });
    for (let i = 0; i < 240; i++) { x.globalAlpha = 0.08 + r() * 0.14; x.strokeStyle = tones[(r() * tones.length) | 0]; x.lineWidth = 1 + r() * 2.5; const y = r() * S; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(S * 0.3, y + (r() - 0.5) * 8, S * 0.7, y + (r() - 0.5) * 8, S, y); x.stroke(); }
    x.globalAlpha = 1; if (lines) { x.strokeStyle = 'rgba(52,34,18,.5)'; x.lineWidth = 2.5; for (let i = 0; i <= lines; i++) { x.beginPath(); x.moveTo(0, (i * S) / lines); x.lineTo(S, (i * S) / lines); x.stroke(); const ox = r() * S; x.beginPath(); x.moveTo(ox, (i * S) / lines); x.lineTo(ox, ((i + 1) * S) / lines); x.stroke(); } }
    return c;
  };
  const oakP = wood('#c39b68', ['#b0895a', '#d0aa78', '#a47c4c'], 8, 8);
  M.parquet = std({ map: toTex(oakP, 2.2, 1.1), roughness: 0.55 });
  const oak = wood('#c7a071', ['#b68f60', '#d6b183', '#a88052'], 9, 0);
  M.oak = std({ map: toTex(oak, 1.2, 0.6), roughness: 0.6 });
  M.walnut = std({ map: toTex(oak, 1.2, 0.6), color: 0x9a7a62, roughness: 0.55 });
  M.deck = std({ map: toTex(oakP, 1.6, 0.9), color: 0xc9b39a, roughness: 0.85 });
  const [bath, bxx] = surface(S, '#9fb5b3', ['#93aaa8', '#acc0be', '#88a09e', '#b8cac8'], 10, { big: 30, mid: 500, midA: 0.25 }); grid(bxx, S, 8, 'rgba(238,240,236,.75)', 2.5);
  M.bath = std({ ...pair(bath, 1.6), bumpScale: 0.25, roughness: 0.35 });
  const [conc] = surface(S, '#b8b4ab', ['#aba79e', '#c3bfb7', '#a29e95'], 11, { big: 40, bigA: 0.16 });
  M.concrete = std({ ...pair(conc, 2.5), bumpScale: 0.3, roughness: 0.85 });
  M.asphalt = std({ map: toTex(conc, 3), color: 0x5c5d63, roughness: 0.95 });
  M.curb = std({ map: toTex(conc, 2.5), color: 0xe4e0d8, roughness: 0.9 });
  const [grass] = surface(S, '#8c9a5c', ['#7f8d51', '#99a668', '#a5b072', '#748348', '#b0b77c'], 12, { fine: 9000, fineA: 0.42 });
  M.grass = std({ ...pair(grass, 6), bumpScale: 0.6, roughness: 1 });
  const [soil, sx] = surface(S, '#6a4c36', ['#5c412e', '#785841', '#523a29', '#86654b'], 13, { mid: 900, midA: 0.3 });
  sx.fillStyle = 'rgba(40,26,16,.35)'; sx.fillRect(0, S * 0.55, S, S * 0.45); sx.fillStyle = '#7d8c50'; sx.fillRect(0, 0, S, S * 0.035);
  M.soil = std({ map: toTex(soil, 3, 2), roughness: 1 });
  const [grav] = surface(S, '#d2c8b4', ['#c0b59f', '#e0d8c8', '#b0a58f', '#e9e2d4', '#a39883'], 14, { big: 10, mid: 2600, midA: 0.5, fine: 9000 });
  M.gravel = std({ ...pair(grav, 2.2), bumpScale: 1.1, roughness: 1 });
  const [pool, plx] = surface(S, '#62cfc8', ['#55c2bb', '#70d9d2', '#4bb6b0', '#84e2dc'], 15, { big: 20, mid: 300, midA: 0.3 }); grid(plx, S, 16, 'rgba(235,255,252,.5)', 1.5);
  M.pool = std({ map: toTex(pool, 1.6), roughness: 0.3 });
  M.water = lit(new THREE.MeshStandardMaterial({ color: 0x35c2c9, roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.66, emissive: 0x2fd7d0, emissiveIntensity: 0, envMapIntensity: 1.4 }));
  // mobilier
  const [fab] = surface(256, '#e6decd', ['#dcd3c0', '#eee8da', '#d3c9b4'], 20, { big: 10, mid: 900, midA: 0.25, fine: 8000, fineA: 0.4 });
  const fabric = (color, bump = 1.2) => std({ map: toTex(fab, 0.5), bumpMap: toTex(fab, 0.25, 0.25, false), bumpScale: bump, color, roughness: 1 });
  M.sofa = fabric(0xf2ebdc); M.terra = fabric(0xc96d4c); M.petrol = fabric(0x2f6b78); M.linen = fabric(0xf4efe5, 0.6); M.ocre = fabric(0xd6a34f); M.grey = fabric(0x8d9299); M.navy = fabric(0x27364f);
  const rugT = textCanvas(256, 256, (x) => { x.fillStyle = '#efe8da'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#3b4252'; x.lineWidth = 3; for (let i = 0; i < 5; i++) { x.beginPath(); for (let k = 0; k <= 8; k++) x.lineTo(k * 32, 26 + i * 51 + (k % 2 ? 14 : -14)); x.stroke(); } x.strokeStyle = '#c96d4c'; x.lineWidth = 5; x.strokeRect(10, 10, 236, 236); });
  M.rug = std({ map: rugT, roughness: 1 });
  M.white = std({ color: 0xf5f3ee, roughness: 0.45 });
  M.sage = std({ color: 0xa7b39c, roughness: 0.6 });
  const [terr] = surface(256, '#e7e2d8', ['#d9d3c7', '#f0ece4', '#b9b0a2', '#c9a58c'], 21, { big: 0, mid: 700, midA: 0.5, fine: 2500 });
  M.top = std({ map: toTex(terr, 0.8), roughness: 0.35 });
  M.steel = std({ color: 0xc3c7ca, roughness: 0.35, metalness: 0.85 });
  M.black = std({ color: 0x1d2026, roughness: 0.6 });
  M.dark = std({ color: 0x343a46, roughness: 0.7 });
  M.glassBlack = std({ color: 0x0c0e12, roughness: 0.12, metalness: 0.4 });
  M.glass = std({ color: 0x7f97a8, roughness: 0.05, metalness: 0.7, transparent: true, opacity: 0.4, envMapIntensity: 1.3 });
  M.frame = std({ color: 0x2b3038, roughness: 0.5, metalness: 0.5 });
  M.door = std({ color: 0x2f6b78, roughness: 0.55 });
  M.terracotta = std({ color: 0xc27a54, roughness: 0.95 });
  const [leaf] = surface(128, '#5e8050', ['#517344', '#6c8f5c', '#466739', '#7b9d69'], 22, { big: 8, mid: 220, midA: 0.5, fine: 1500 });
  M.plant = std({ map: toTex(leaf, 1), roughness: 1 });
  M.olive = std({ map: toTex(leaf, 1), color: 0xc9d3bd, roughness: 1 });
  M.cypress = std({ map: toTex(leaf, 1), color: 0x7d9478, roughness: 1 });
  M.lavender = std({ map: toTex(leaf, 1), color: 0xc7a8f0, roughness: 1 });
  M.trunk = std({ color: 0x6b5a4a, roughness: 1 });
  M.car = std({ color: 0x27343d, roughness: 0.3, metalness: 0.6, envMapIntensity: 1.6 });
  M.tire = std({ color: 0x17181b, roughness: 0.9 });
  M.van = std({ color: 0xf3f1ec, roughness: 0.5, metalness: 0.1 });
  M.copper = std({ color: 0xc8744a, roughness: 0.4, metalness: 0.7 });
  M.paper = std({ color: 0xfbf9f3, roughness: 0.9 });
  M.skin = [0xdcb08c, 0xc58c62, 0xe8c4a4].map((c) => std({ color: c, roughness: 0.8 }));
  M.ceil = std({ color: 0xf3f0e9, roughness: 1 });
  M.night = std({ color: 0x2a3327, roughness: 1 });
  M.plinth = std({ color: 0xe9e4d8, roughness: 0.7 });
  M.work = std({ color: 0x27364f, roughness: 0.9 }); M.teal = std({ color: 0x2aa894, roughness: 0.8 }); M.hairG = std({ color: 0x8f8d8a, roughness: 0.9 }); M.hairB = std({ color: 0x4a3526, roughness: 0.9 });
  return M;
}
// matériau lumineux propre à un appareil : on fait varier son intensité
export const glowMat = (color, emissive, o = {}) => std({ color, emissive, emissiveIntensity: 0, roughness: 0.5, ...o });
