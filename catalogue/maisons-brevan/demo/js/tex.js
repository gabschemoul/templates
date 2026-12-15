// Textures dessinées au canvas (aucune image à télécharger) et matériaux de la maquette.
import * as THREE from 'three';

export function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// Taches rondes qui se répètent sur les bords : la texture se raccorde sans couture.
function blobs(x, w, h, n, colors, r0, r1, a, rand) {
  for (let i = 0; i < n; i++) {
    const px = rand() * w, py = rand() * h, r = r0 + rand() * (r1 - r0);
    x.globalAlpha = a * (0.35 + rand() * 0.65); x.fillStyle = colors[(rand() * colors.length) | 0];
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      if (px + dx + r < 0 || px + dx - r > w || py + dy + r < 0 || py + dy - r > h) continue;
      x.beginPath(); x.arc(px + dx, py + dy, r, 0, 6.2832); x.fill();
    }
  }
  x.globalAlpha = 1;
}
function surface(size, base, tones, seed, o = {}) {
  const [c, x] = mk(size, o.h || size); const r = rng(seed), h = c.height;
  x.fillStyle = base; x.fillRect(0, 0, size, h);
  blobs(x, size, h, o.big ?? 60, tones, size * 0.06, size * 0.2, o.bigA ?? 0.2, r);
  blobs(x, size, h, o.mid ?? 500, tones, size * 0.008, size * 0.03, o.midA ?? 0.22, r);
  blobs(x, size, h, o.fine ?? 6000, tones, 0.5, 1.5, o.fineA ?? 0.35, r);
  return [c, x, r];
}
// sizeM : côté de la texture en mètres. Les géométries portent des UV en mètres.
export function toTex(c, sizeM = 1, sizeMy = sizeM, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / sizeM, 1 / sizeMy);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Boîte dont les UV sont en mètres.
export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); }
  return g;
}
export function textCanvas(w, h, draw) { const [c, x] = mk(w, h); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

const SANS = '"Instrument Sans", system-ui, sans-serif', MONO = '"IBM Plex Mono", ui-monospace, monospace';
export const FONT = { sans: (px, wt = 600) => `${wt} ${px}px ${SANS}`, mono: (px, wt = 500) => `${wt} ${px}px ${MONO}` };
export function cross(x, cx, cy, s, col = '#FF5A1F', bg = '#1C1B18') {
  x.fillStyle = bg; const r = s * 0.22; x.beginPath(); x.roundRect(cx - s / 2, cy - s / 2, s, s, r); x.fill();
  x.strokeStyle = col; x.lineWidth = s * 0.1; x.beginPath(); x.moveTo(cx, cy - s * 0.3); x.lineTo(cx, cy + s * 0.3); x.moveTo(cx - s * 0.3, cy); x.lineTo(cx + s * 0.3, cy); x.stroke();
}
export function wrapText(x, text, px, py, maxW, lh) {
  const words = text.split(' '); let line = '', y = py;
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { x.fillText(line, px, y); line = w; y += lh; } else line = t; }
  if (line) x.fillText(line, px, y); return y + lh;
}

export function makeMaterials(lowRes) {
  const S = lowRes ? 256 : 512, M = {};
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
  const pair = (c, sx, sy = sx) => ({ map: toTex(c, sx, sy), bumpMap: toTex(c, sx, sy, false) });

  // sols
  const [grass] = surface(S, '#7d9a55', ['#6f8c4a', '#8aa560', '#94ad68', '#65823f', '#a0b673'], 11, { fine: 9000, fineA: 0.45 });
  M.grass = std({ ...pair(grass, 7), bumpScale: 0.6, roughness: 1 });
  M.turf = std({ map: toTex(grass, 7), roughness: 1 });
  M.hill = std({ color: 0x7f9a5c, roughness: 1 });
  const [dirt] = surface(S, '#8d7254', ['#7b6146', '#9a8062', '#a68b6c', '#6c553d', '#b09677'], 12, { mid: 800 });
  M.dirt = std({ ...pair(dirt, 4), bumpScale: 1.2, roughness: 1 });
  M.dirtDark = std({ map: toTex(dirt, 4), color: 0x9a8f86, roughness: 1 });
  const [lawn, lx] = surface(S, '#82a85a', ['#779d52', '#8db163', '#6f954a'], 13, { big: 20, fine: 9000 });
  lx.globalAlpha = 0.035; lx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) lx.fillRect(i * S / 4, 0, S / 8, S); lx.globalAlpha = 1;
  M.lawn = std({ map: toTex(lawn, 6), roughness: 1, transparent: true, opacity: 0 });
  const [asph] = surface(S, '#4a4b4e', ['#424345', '#55565a', '#3b3c3e', '#5d5e61'], 14, { big: 30, bigA: 0.12 });
  M.asphalt = std({ ...pair(asph, 5), bumpScale: 0.3, roughness: 0.95 });
  const [grav] = surface(S, '#c8bfae', ['#b6ac99', '#d8d0c1', '#a79e8c', '#e2dbce', '#9a917f'], 15, { big: 10, mid: 2600, midA: 0.5, fine: 9000 });
  M.gravel = std({ ...pair(grav, 2.2), bumpScale: 1.2, roughness: 1 });
  M.sand = std({ map: toTex(grav, 2.2), color: 0xf0d9a8, roughness: 1 });
  const [pave, px] = surface(S, '#b9b3a8', ['#aea89d', '#c3beb4', '#a39d92'], 16, { big: 20 });
  px.strokeStyle = 'rgba(70,66,60,.5)'; px.lineWidth = 2; for (let i = 0; i <= 4; i++) { px.beginPath(); px.moveTo(i * S / 4, 0); px.lineTo(i * S / 4, S); px.moveTo(0, i * S / 4); px.lineTo(S, i * S / 4); px.stroke(); }
  M.paving = std({ ...pair(pave, 1.6), bumpScale: 0.4 });

  // béton, blocs
  const [conc] = surface(S, '#bdbab2', ['#b0ada5', '#c7c4bd', '#a8a59d', '#cfccc6'], 21, { big: 40, bigA: 0.16 });
  M.concrete = std({ ...pair(conc, 2.5), bumpScale: 0.35, roughness: 0.85 });
  M.slab = M.concrete.clone();
  M.curb = std({ map: toTex(conc, 2.5), color: 0xdedbd4, roughness: 0.9 });
  const [blk, bx] = surface(256, '#a8a9a5', ['#9b9c98', '#b3b4b0', '#8e8f8b', '#bcbdb9'], 22, { big: 14, mid: 500, midA: 0.3, fine: 3500, fineA: 0.5 });
  const g = bx.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.12, 'rgba(0,0,0,0)'); g.addColorStop(0.86, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,38,34,.28)');
  bx.fillStyle = g; bx.fillRect(0, 0, 256, 256);
  bx.fillStyle = 'rgba(40,38,34,.2)'; bx.fillRect(0, 0, 3, 256); bx.fillRect(253, 0, 3, 256);
  const tb = new THREE.CanvasTexture(blk); tb.colorSpace = THREE.SRGBColorSpace; tb.anisotropy = 4;
  M.block = std({ map: tb, roughness: 0.95 });
  // mur de blocs en appareil, pour les palettes et les éléments non instanciés (1 m x 0,8 m)
  const [bw, bwx] = surface(500, '#a8a9a5', ['#9b9c98', '#b3b4b0', '#8e8f8b'], 23, { h: 400, big: 20 });
  bwx.strokeStyle = 'rgba(52,50,46,.55)'; bwx.lineWidth = 3;
  for (let r = 0; r < 4; r++) { bwx.beginPath(); bwx.moveTo(0, r * 100); bwx.lineTo(500, r * 100); bwx.stroke(); for (let k = 0; k < 3; k++) { const ux = k * 250 + (r % 2 ? 125 : 0); bwx.beginPath(); bwx.moveTo(ux, r * 100); bwx.lineTo(ux, r * 100 + 100); bwx.stroke(); } }
  M.blockWall = std({ map: toTex(bw, 1, 0.8), roughness: 0.95 });

  // enduits
  const [plaster] = surface(S, '#e9dfcb', ['#e1d6c0', '#efe7d6', '#dccfb6'], 31, { big: 30, bigA: 0.12, mid: 300, midA: 0.12, fine: 12000, fineA: 0.3 });
  M.enduit = std({ ...pair(plaster, 2), bumpScale: 0.5, roughness: 0.95 });
  M.enduitGrey = std({ map: toTex(plaster, 2), color: 0x9d9c98, roughness: 0.95 });
  M.white = std({ color: 0xf1efe9, roughness: 0.9 });
  M.lining = std({ color: 0xe2c257, roughness: 1 });
  M.wool = std({ map: toTex(plaster, 1.2), bumpMap: toTex(grav, 1.5, 1.5, false), bumpScale: 3, color: 0xf2e9cf, roughness: 1 });

  // bois
  const wood = (base, tones, seed, lines) => {
    const [c, x, r] = surface(S, base, tones, seed, { big: 0, mid: 0, fine: 2000, fineA: 0.2 });
    for (let i = 0; i < 260; i++) { x.globalAlpha = 0.1 + r() * 0.16; x.strokeStyle = tones[(r() * tones.length) | 0]; x.lineWidth = 1 + r() * 2.5; const y = r() * S; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(S * 0.3, y + (r() - 0.5) * 9, S * 0.7, y + (r() - 0.5) * 9, S, y); x.stroke(); }
    x.globalAlpha = 1;
    if (lines) { x.strokeStyle = 'rgba(40,26,14,.55)'; x.lineWidth = 3; for (let i = 0; i <= lines; i++) { x.beginPath(); x.moveTo(0, i * S / lines); x.lineTo(S, i * S / lines); x.stroke(); } }
    return c;
  };
  const spruce = wood('#dcbf93', ['#cfae7f', '#e6cda6', '#c39f6d'], 41);
  M.wood = std({ map: toTex(spruce, 1.4, 0.5), roughness: 0.8 });
  const oak = wood('#b98d58', ['#a67a47', '#c79c68', '#946a3b'], 42, 6);
  M.oak = std({ map: toTex(oak, 1.4, 0.9), roughness: 0.6 });
  const deck = wood('#a78663', ['#94734f', '#b89775', '#84633f'], 43, 7);
  M.deck = std({ map: toTex(deck, 1.6, 1), roughness: 0.8 });
  M.pallet = std({ map: toTex(spruce, 1.4, 0.5), color: 0xc9b190, roughness: 0.95 });
  const larch = wood('#b7814e', ['#a26c3a', '#c8935f', '#8f5d2f'], 44, 12);
  M.larch = std({ map: toTex(larch, 2.4, 2.4), roughness: 0.75 });

  // toit
  const [tile, tx] = surface(128, '#ebe5df', ['#d9d1c8', '#f6f1ec', '#cdc4ba'], 51, { big: 6, mid: 60, fine: 700 });
  const tg = tx.createLinearGradient(0, 0, 0, 128); tg.addColorStop(0, 'rgba(0,0,0,0)'); tg.addColorStop(0.8, 'rgba(0,0,0,0)'); tg.addColorStop(1, 'rgba(30,14,8,.35)'); tx.fillStyle = tg; tx.fillRect(0, 0, 128, 128);
  const tt = new THREE.CanvasTexture(tile); tt.colorSpace = THREE.SRGBColorSpace;
  M.tile = std({ map: tt, roughness: 0.85 });
  M.tileRidge = std({ color: 0x8e4f36, roughness: 0.85 });
  M.underlay = std({ color: 0x3b4148, roughness: 0.7, side: THREE.DoubleSide });
  const [roofc, rx] = surface(S, '#96614c', ['#855442', '#a56f59', '#7a4c3c', '#b07c66'], 52, { big: 30, mid: 900, midA: 0.3 });
  rx.strokeStyle = 'rgba(40,18,10,.4)'; rx.lineWidth = 2; for (let i = 0; i < 16; i++) { rx.beginPath(); rx.moveTo(0, i * S / 16); rx.lineTo(S, i * S / 16); rx.stroke(); }
  M.roofFar = std({ map: toTex(roofc, 4), roughness: 0.9 });
  M.roofSlate = std({ map: toTex(roofc, 4), color: 0x7f8792, roughness: 0.85 });
  M.bitumen = std({ map: toTex(asph, 3), color: 0xb9b6b0, roughness: 1 });

  // métal, verre, divers
  M.steel = std({ color: 0xb9bdc0, roughness: 0.42, metalness: 0.85 });
  M.zinc = std({ color: 0x9aa1a6, roughness: 0.38, metalness: 0.9 });
  M.alu = std({ color: 0x32373b, roughness: 0.45, metalness: 0.6 });
  M.glass = std({ color: 0x6d8292, roughness: 0.04, metalness: 0.7, transparent: true, opacity: 0.62, envMapIntensity: 1.25, emissive: 0xffc47a, emissiveIntensity: 0 });
  M.glassFar = std({ color: 0x7e93a3, roughness: 0.06, metalness: 0.8, envMapIntensity: 1.2, emissive: 0xffc47a, emissiveIntensity: 0 });
  M.lamp = std({ color: 0x2c3034, roughness: 0.5, emissive: 0xffd9a0, emissiveIntensity: 0 });
  M.yellow = std({ color: 0xf0b21c, roughness: 0.5, metalness: 0.15 });
  M.machine = std({ color: 0xe9a214, roughness: 0.5, metalness: 0.1 });
  M.dark = std({ color: 0x24262a, roughness: 0.7 });
  M.rubber = std({ color: 0x1a1b1d, roughness: 0.9 });
  M.cabin = std({ color: 0xecebe6, roughness: 0.6, metalness: 0.1 });
  M.blue = std({ color: 0x2f6fb3, roughness: 0.55 });
  M.green = std({ color: 0x2f5d49, roughness: 0.6, metalness: 0.2 });
  M.orange = std({ color: 0xff5a1f, roughness: 0.7 });
  M.hivis = std({ color: 0xff7a1a, roughness: 0.8 });
  M.hivisY = std({ color: 0xd8e31f, roughness: 0.8 });
  M.pants = std({ color: 0x2b3440, roughness: 0.9 });
  M.helmet = std({ color: 0xf4f3ee, roughness: 0.4 });
  M.elec = std({ color: 0xf08a1e, roughness: 0.6 });
  M.cold = std({ color: 0x2f7fd0, roughness: 0.5 });
  M.hot = std({ color: 0xd8432b, roughness: 0.5 });
  M.pvc = std({ color: 0x8d9296, roughness: 0.6 });
  M.board = std({ color: 0xfbfaf6, roughness: 0.7 });
  M.sofa = std({ color: 0x8e9a86, roughness: 1 });
  M.bed = std({ color: 0xe9e4da, roughness: 1 });
  M.trunk = std({ color: 0x5c4a3a, roughness: 1 });
  const [leaf] = surface(128, '#6a8f4c', ['#5c8142', '#789d58', '#527639', '#86a964'], 61, { big: 8, mid: 220, midA: 0.5, fine: 1500 });
  M.leaf = std({ map: toTex(leaf, 1), roughness: 1, flatShading: false });
  M.hedge = std({ map: toTex(leaf, 1.2), color: 0xb9d6a4, roughness: 1 });
  const [floorT, fx] = surface(S, '#d6cfc2', ['#cbc3b5', '#dfd9cd', '#c2baab'], 62, { big: 30 });
  fx.strokeStyle = 'rgba(90,84,74,.45)'; fx.lineWidth = 2; for (let i = 0; i <= 4; i++) { fx.beginPath(); fx.moveTo(i * S / 4, 0); fx.lineTo(i * S / 4, S); fx.moveTo(0, i * S / 4); fx.lineTo(S, i * S / 4); fx.stroke(); }
  M.floorTile = std({ map: toTex(floorT, 2.4), roughness: 0.5 });
  M.parquet = std({ map: toTex(oak, 1.8, 0.9), roughness: 0.55 });

  // grillage des barrières de chantier, avec transparence
  const [fc, fcx] = mk(256); fcx.clearRect(0, 0, 256, 256); fcx.strokeStyle = 'rgba(205,210,214,.95)'; fcx.lineWidth = 3;
  for (let i = 0; i <= 16; i++) { fcx.beginPath(); fcx.moveTo(i * 16, 0); fcx.lineTo(i * 16, 256); fcx.stroke(); }
  fcx.lineWidth = 3; for (let i = 0; i <= 4; i++) { fcx.beginPath(); fcx.moveTo(0, i * 64); fcx.lineTo(256, i * 64); fcx.stroke(); }
  const ft = new THREE.CanvasTexture(fc); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = 8;
  M.fence = new THREE.MeshStandardMaterial({ map: ft, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.6 });

  // façade des maisons lointaines : mur clair, fenêtres sombres
  const [fa, fax] = mk(256, 128); fax.fillStyle = '#fff'; fax.fillRect(0, 0, 256, 128); fax.fillStyle = '#5d6a73';
  for (const [u, v, w, h] of [[26, 22, 44, 34], [106, 22, 44, 34], [186, 22, 44, 34], [26, 78, 44, 34], [186, 78, 44, 34]]) fax.fillRect(u, v, w, h);
  fax.fillStyle = '#7a7f84'; fax.fillRect(112, 74, 32, 54);
  const fat = new THREE.CanvasTexture(fa); fat.colorSpace = THREE.SRGBColorSpace; fat.anisotropy = 4;
  M.farWall = std({ map: fat, roughness: 0.95 });
  return M;
}
