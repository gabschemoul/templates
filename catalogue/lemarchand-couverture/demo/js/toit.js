// Lemarchand Couverture : un pan de toit en coupe, ses dix couches, la pente, l'orage.
import * as THREE from 'three';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COUCHES = [
  ['ardoise', 'Ardoises naturelles', 'la peau du toit', '32 × 22 cm, 5 mm d\'épaisseur, chacune recouvre la moitié de celle d\'en dessous. Elles durent 75 à 100 ans.'],
  ['crochet', 'Crochets inox', 'tiennent chaque ardoise', 'Un crochet par ardoise, planté dans le liteau. Ce sont eux qui rouillent et lâchent les premiers sur les vieux toits.'],
  ['liteau', 'Liteaux', 'portent les ardoises', 'Sapin traité, espacés au pureau, la partie visible de l\'ardoise : 12 cm ici. Pourris aux pieds de versant sur les toits non ventilés.'],
  ['contre', 'Contre-liteaux', 'laissent l\'air circuler', 'Ils surélèvent les liteaux de 27 mm : l\'air passe sous l\'ardoise, l\'eau qui passe l\'écran descend librement.'],
  ['ecran', 'Écran sous-toiture', 'la deuxième barrière', 'Une membrane qui laisse sortir la vapeur et arrête l\'eau. Si une ardoise casse, l\'eau coule dessus jusqu\'à la gouttière.'],
  ['chevron', 'Chevrons', 'portent tout le reste', 'Tous les 60 cm, de la panne sablière au faîtage. Notre charpentier vérifie insectes et champignons quand le toit est ouvert.'],
  ['isolant', 'Isolant', 'garde la chaleur', 'Laine de bois de 200 mm entre les chevrons. Plus de 30 % des pertes d\'une maison mal isolée passent par le toit.'],
  ['vapeur', 'Pare-vapeur', 'protège l\'isolant de l\'intérieur', 'La vapeur de la maison ne doit pas condenser dans l\'isolant. Raccordé avec soin autour de chaque gaine.'],
  ['platre', 'Plaque de plâtre', 'le plafond de la chambre', 'Vissée sur des fourrures. C\'est là qu\'apparaît la tache brune, des mois après une fuite.'],
  ['panne', 'Pannes', 'la charpente', 'Les grosses poutres qui portent les chevrons, d\'un mur à l\'autre. Chêne dans les vieilles maisons, sapin ailleurs.'],
];
const MATS = [['ardoise', 'Ardoise naturelle', 25, [140, 190], 12, '75 à 100 ans'], ['plate', 'Tuile plate', 40, [120, 165], 14, '60 à 80 ans'], ['meca', 'Tuile mécanique', 22, [85, 115], 25, '40 à 60 ans'], ['zinc', 'Zinc à joint debout', 5, [150, 210], 15, '50 à 80 ans']];

// ---------- la liste des couches ----------
const liste = $('#couches'), msg = $('#message');
COUCHES.forEach(([id, nom, role, det], i) => { const li = document.createElement('li'); li.dataset.i = i; li.innerHTML = `<button type="button" aria-pressed="false"><b>${nom}</b><span>${role}</span><span class="det">${det}</span></button>`; liste.appendChild(li); });
let niveau = 0; // couches 0..niveau-1 retirées
const dire = (t, alerte) => { msg.textContent = t; msg.classList.toggle('alerte', !!alerte); };
function choisirCouche(i) { niveau = i; $$('#couches li').forEach((li, k) => { li.classList.toggle('retiree', k < i); li.classList.toggle('sel', k === i); $('button', li).setAttribute('aria-pressed', String(k === i)); }); dire(i ? `${i} couche${i > 1 ? 's' : ''} retirée${i > 1 ? 's' : ''} : vous voyez ${COUCHES[i][1].toLowerCase()}. ${COUCHES[i][3]}` : `${COUCHES[0][3]}`); }
$$('#couches button').forEach((b, i) => b.addEventListener('click', () => { if (orage) basculerOrage(false); choisirCouche(niveau === i && i ? 0 : i); }));

// ---------- la pente ----------
const pente = $('#pente'), oP = $('#o-pente'), matBox = $('#materiaux');
function majPente() { const p = +pente.value; oP.textContent = p + '°'; document.documentElement.style.setProperty('--pente', p + 'deg');
  matBox.innerHTML = MATS.map(([, n, min]) => `<div><b>${n}</b><span class="${p >= min ? 'oui' : 'non'}">${p >= min ? 'possible' : 'pente trop faible'}</span><span>, dès ${min}° environ</span></div>`).join(''); }
pente.addEventListener('input', () => { majPente(); const c = $('#calc'); c.pe.value = pente.value; calcul(); });

// ---------- la scène ----------
const canvas = $('#scene'), vue = $('.c-vue');
let renderer, ok = true; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { ok = false; }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, .05, 80), pan = new THREE.Group(), C = {};
const rnd = (() => { let s = 9; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const W = 4.4, L = 3.6, PAS = .24, XM = (i) => W / 2 - (8 - Math.min(i, 8)) * PAS; // chaque couche s'arrête un peu avant la précédente : on les voit toutes en escalier
function tex(draw, w = 256, h = 256, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const bruit = (base, tons, n = 1600) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.globalAlpha = .1 + rnd() * .2; x.fillStyle = tons[(rnd() * tons.length) | 0]; x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3); } x.globalAlpha = 1; };
const veines = (base, l) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.globalAlpha = .15 + rnd() * .2; x.strokeStyle = l; x.lineWidth = 1 + rnd() * 2; const y0 = rnd() * h; x.beginPath(); for (let k = 0; k <= w; k += 8) x.lineTo(k, y0 + Math.sin(k * .03 + i) * 4); x.stroke(); } x.globalAlpha = 1; };
const mat = (o) => new THREE.MeshStandardMaterial({ roughness: .85, transparent: true, ...o });
const M = {
  ardoise: mat({ map: tex(bruit('#3E4652', ['#353C47', '#4A5360', '#2E343E', '#566070'])), roughness: .55, metalness: .1 }),
  crochet: mat({ color: 0xC9CED4, roughness: .3, metalness: .9 }),
  liteau: mat({ map: tex(veines('#C9A46E', '#9C7646')) }), contre: mat({ map: tex(veines('#BF9A64', '#93703F')) }),
  ecran: mat({ color: 0x5D7590, roughness: .6, side: THREE.DoubleSide }),
  chevron: mat({ map: tex(veines('#D3B07C', '#A27B48'), 256, 256, 1, 3) }), panne: mat({ map: tex(veines('#9A7244', '#6B4A26'), 256, 256, 1, 4) }),
  isolant: mat({ map: tex(bruit('#C89A5E', ['#B88A50', '#D8AC70', '#A87C46', '#E2BC86'], 5000), 256, 256, 2, 2), roughness: 1 }),
  vapeur: mat({ color: 0x8FB7D8, roughness: .4, opacity: .55, side: THREE.DoubleSide }), platre: mat({ color: 0xF2F1EC, roughness: .95, side: THREE.DoubleSide }),
  zinc: new THREE.MeshStandardMaterial({ color: 0xA9B0B6, roughness: .35, metalness: .8, side: THREE.DoubleSide }), mur: new THREE.MeshStandardMaterial({ map: tex(bruit('#D9D0C0', ['#CFC5B3', '#E4DCCF', '#BFB4A0'], 3000), 256, 256, 2, 2), roughness: 1 }),
};
const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };
// coordonnées du pan : x en travers, y le long de la pente (u), z vers l'extérieur (w)
function couche(id) { const g = new THREE.Group(); g.userData = { k: 0, mats: new Set() }; pan.add(g); C[id] = g; return g; }
const add = (g, o, x, u, w) => { o.position.set(x, u, w); g.add(o); g.userData.mats.add(o.material); return o; };
{
  const xs = []; for (let x = -W / 2 + .1; x <= W / 2 - .05; x += .6) xs.push(x);
  const bande = (i) => { const a = -W / 2, b2 = XM(i); return [b2 - a, (a + b2) / 2]; };
  const gP = couche('panne'); for (const u of [.7, 2.7]) add(gP, box(W + .3, .16, .22, M.panne), 0, u, -.32);
  const gPl = couche('platre'); { const [w, cx] = bande(8); add(gPl, box(w, L, .0125, M.platre), cx, L / 2, -.235); }
  const gV = couche('vapeur'); { const [w, cx] = bande(7); add(gV, box(w, L, .002, M.vapeur), cx, L / 2, -.214); }
  const gI = couche('isolant'); { const xm = XM(6), bords = [-W / 2, ...xs.filter((x) => x < xm), xm]; for (let k = 0; k < bords.length - 1; k++) { const a = bords[k] + (k ? .035 : 0), b2 = bords[k + 1] - (k + 1 < bords.length - 1 ? .035 : 0); if (b2 - a > .02) add(gI, box(b2 - a, L, .2, M.isolant), (a + b2) / 2, L / 2, -.105); } }
  const gC = couche('chevron'); for (const x of xs) if (x < XM(5)) add(gC, box(.07, L + .25, .2, M.chevron), x, L / 2 - .12, -.1);
  const gE = couche('ecran'); { const [w, cx] = bande(4); add(gE, box(w, L + .1, .003, M.ecran), cx, L / 2 - .05, .002); }
  const gCL = couche('contre'); for (const x of xs) if (x < XM(3)) add(gCL, box(.04, L, .027, M.contre), x, L / 2, .018);
  const gL = couche('liteau'); { const [w, cx] = bande(2); for (let u = .1; u < L; u += .12) add(gL, box(w, .038, .027, M.liteau), cx, u, .045); }
  const gCr = couche('crochet'); const gA = couche('ardoise');
  const sl = new THREE.BoxGeometry(.22, .32, .005), hk = new THREE.BoxGeometry(.012, .05, .01); const pos = [], posC = [];
  for (let r = 0, u = .02; u < L - .2; r++, u += .12) for (let x = -W / 2 + .11 - (r % 2) * .11; x < W / 2; x += .224) { if (x < XM(0) - .11) pos.push([x, u, r]); if (x < XM(1)) posC.push([x, u, r]); }
  const ard = new THREE.InstancedMesh(sl, M.ardoise, pos.length), cro = new THREE.InstancedMesh(hk, M.crochet, posC.length); ard.castShadow = ard.receiveShadow = true; const d = new THREE.Object3D(), col = new THREE.Color();
  C.trou = pos.findIndex(([x, u]) => Math.abs(x + .9) < .12 && u > 1.6 && u < 1.8); C.slates = pos; C.trouX = pos[C.trou][0];
  pos.forEach(([x, u, r], i) => { d.position.set(Math.max(-W / 2 + .11, x), u + .16, .066 + (r % 2) * .0002); d.rotation.set(-.03, 0, (rnd() - .5) * .01); d.scale.set(1, 1, 1); d.updateMatrix(); ard.setMatrixAt(i, d.matrix); ard.setColorAt(i, col.setScalar(.85 + rnd() * .3)); });
  posC.forEach(([x, u], i) => { d.position.set(x, u + .02, .062); d.rotation.set(0, 0, 0); d.updateMatrix(); cro.setMatrixAt(i, d.matrix); });
  add(gA, ard, 0, 0, 0); add(gCr, cro, 0, 0, 0); C.ard = ard; C.ardD = d;
  const gout = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, W + .2, 20, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), M.zinc); gout.position.set(0, -.18, .1); gout.rotation.x = Math.PI; pan.add(gout); C.gout = gout;
}
scene.add(pan);
const mur = box(W + .4, 2.2, .45, M.mur); scene.add(mur);
const ciel = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { gris: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform float gris; varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 a = mix(vec3(.86,.89,.92), vec3(.58,.72,.86), clamp(h,0.,1.)); vec3 b = mix(vec3(.55,.58,.62), vec3(.38,.42,.48), clamp(h,0.,1.)); gl_FragColor = vec4(mix(a, b, gris), 1.); }' }));
scene.add(ciel);
scene.add(new THREE.HemisphereLight(0xffffff, 0x99928a, 1.3)); const sun = new THREE.DirectionalLight(0xfff2e0, 2.2); sun.position.set(4, 7, 5); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); const sc = sun.shadow.camera; sc.left = -4; sc.right = 4; sc.top = 4; sc.bottom = -4; sun.shadow.bias = -.0005; scene.add(sun);
if (ok) { renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; }
function poser() { const p = (+pente.value * Math.PI) / 180; pan.rotation.x = -(Math.PI / 2 - p); pan.position.set(0, 2.2, 0); mur.position.set(0, 1.1, -.05); }
// tache au plafond, gouttes
const tache = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0x8A6A3E, transparent: true, opacity: .55, depthWrite: false })); tache.position.set(-.9, 1.76, -.245); tache.rotation.y = Math.PI; tache.scale.setScalar(.001); tache.renderOrder = 20; tache.material.depthTest = true; tache.material.polygonOffset = true; tache.material.polygonOffsetFactor = -4; pan.add(tache);
const NP = 900, pluie = new THREE.InstancedMesh(new THREE.BoxGeometry(.006, .09, .006), new THREE.MeshBasicMaterial({ color: 0x9FC3E6, transparent: true, opacity: .7 }), NP); pluie.frustumCulled = false; scene.add(pluie);
const NG = 160, ruiss = new THREE.InstancedMesh(new THREE.SphereGeometry(.016, 8, 6), new THREE.MeshStandardMaterial({ color: 0x3E8FD6, roughness: .1, transparent: true, opacity: .9 }), NG); ruiss.frustumCulled = false; scene.add(ruiss);
const gouttes = Array.from({ length: NP }, () => ({ p: new THREE.Vector3(), vy: 0, live: false })), filets = Array.from({ length: NG }, () => ({ x: 0, u: 0, w: 0, et: '', live: false, p: new THREE.Vector3() }));
let orage = false, mouille = 0, ciblGris = 0, gris = 0;
const sansE = $('#sans-ecran');
function basculerOrage(v) { orage = v; $('#orage').setAttribute('aria-pressed', String(v)); $('#orage').textContent = v ? 'Arrêter l\'orage' : 'Lancer l\'orage'; ciblGris = v ? 1 : 0;
  if (v) { choisirCouche(0); casser(true); mouille = 0; dire(sansE.checked ? 'Une ardoise a cassé. Sans écran dessous, regardez où va l\'eau.' : 'Une ardoise a cassé. L\'eau passe par le trou… et tombe sur l\'écran sous-toiture.'); } else { casser(false); } }
function casser(v) { const d = C.ardD, [x, u] = C.slates[C.trou]; d.position.set(x, u + .16, v ? .2 : .066); d.rotation.set(v ? .6 : -.03, v ? .4 : 0, 0); d.scale.setScalar(v ? .0001 : 1); d.updateMatrix(); C.ard.setMatrixAt(C.trou, d.matrix); C.ard.instanceMatrix.needsUpdate = true; }
$('#orage').addEventListener('click', () => basculerOrage(!orage));
sansE.addEventListener('change', () => { if (sansE.checked && orage) { az = 2.75; el = -.05; } else if (orage) { az = .5; el = .42; } if (orage) { mouille = 0; dire(sansE.checked ? 'Sans écran : l\'eau traverse liteaux et isolant, et finit au plafond.' : 'Avec l\'écran, l\'eau ruisselle jusqu\'à la gouttière.'); } });
const inv = new THREE.Matrix4(), tmp = new THREE.Vector3(), dd = new THREE.Object3D();
function eau(dt) {
  pan.updateMatrixWorld(); inv.copy(pan.matrixWorld).invert(); const ecranOK = !sansE.checked;
  if (orage && Math.random() < dt * 9) { const f = filets.find((q) => !q.live); if (f) { f.live = true; f.x = C.trouX + (Math.random() - .5) * .16; f.u = 1.7 + Math.random() * .2; f.w = .075; f.et = ecranOK ? 'ecran' : 'traverse'; } }
  if (orage) for (let k = 0; k < 14; k++) { const g = gouttes.find((q) => !q.live); if (!g) break; g.live = true; g.p.set((Math.random() - .5) * 4, 6 + Math.random() * 2, (Math.random() - .5) * 4 - .6); g.vy = -7; }
  for (const g of gouttes) { if (!g.live) continue; g.p.y += g.vy * dt; tmp.copy(g.p).applyMatrix4(inv);
    if (Math.abs(tmp.x) < W / 2 && tmp.y > 0 && tmp.y < L && tmp.z < .075) { g.live = false; const trou = Math.abs(tmp.x - C.trouX) < .11 && tmp.y > 1.66 && tmp.y < 1.98; if (Math.random() < (trou ? 1 : .12)) { const f = filets.find((q) => !q.live); if (f) { f.live = true; f.x = tmp.x; f.u = tmp.y; f.w = .075; f.et = trou ? (ecranOK ? 'ecran' : 'traverse') : 'dessus'; } } }
    if (g.p.y < -1) g.live = false; }
  for (const f of filets) { if (!f.live) continue;
    if (f.et === 'dessus') { f.u -= dt * .9; if (f.u < -.12) f.et = 'gout'; }
    else if (f.et === 'ecran') { f.w = .008; f.u -= dt * .7; if (f.u < -.12) f.et = 'gout'; }
    else if (f.et === 'traverse') { f.w -= dt * .25; if (f.w < -.23) { mouille = Math.min(1, mouille + .015); f.et = 'chute'; } }
    else if (f.et === 'chute') { f.w -= dt * 2.5; if (f.w < -2.2) f.live = false; }
    else if (f.et === 'gout') { f.x += dt * (f.x > 0 ? 1 : -1) * .6; f.u = -.16; f.w = .1; if (Math.abs(f.x) > W / 2) f.live = false; }
    f.p.set(f.x, f.u, f.w).applyMatrix4(pan.matrixWorld); }
  gouttes.forEach((g, i) => { dd.position.copy(g.p); dd.scale.setScalar(g.live ? 1 : .0001); dd.updateMatrix(); pluie.setMatrixAt(i, dd.matrix); }); pluie.instanceMatrix.needsUpdate = true;
  filets.forEach((f, i) => { dd.position.copy(f.p); dd.scale.setScalar(f.live ? 1 : .0001); dd.updateMatrix(); ruiss.setMatrixAt(i, dd.matrix); }); ruiss.instanceMatrix.needsUpdate = true;
  tache.scale.setScalar(.001 + mouille * .45);
  if (orage && mouille > .3 && !msg.classList.contains('alerte')) dire('L\'isolant est trempé et la tache s\'étend au plafond. C\'est ce qu\'on voit trois mois après, quand la laine a déjà tassé. Un écran sous-toiture l\'aurait évité.', true);
}
// ---------- caméra ----------
let az = .5, el = .42, azC = az, elC = el, drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!drag) return; az = Math.max(-1.3, Math.min(3.3, drag.az - (e.clientX - drag.x) * .006)); el = Math.max(-.25, Math.min(1, drag.el + (e.clientY - drag.y) * .004)); });
canvas.addEventListener('pointerup', () => { drag = null; }); canvas.addEventListener('pointercancel', () => { drag = null; });
function taille() { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
const etiq = $('#etiq'), lab = document.createElement('span'); etiq.appendChild(lab); const pv = new THREE.Vector3();
let last = 0;
function boucle(now) {
  requestAnimationFrame(boucle); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now, poser();
  COUCHES.forEach(([id], i) => { const g = C[id], target = i < niveau ? 1 : 0; g.userData.k += (target - g.userData.k) * (reduce ? 1 : 1 - Math.exp(-dt * 6)); const k = g.userData.k; g.position.z = k * 1.4; g.position.y = k * .4; g.visible = k < .98; for (const m of g.userData.mats) { m.opacity = (id === 'vapeur' ? .55 : 1) * (1 - k); m.depthWrite = k < .05; } });
  gris += (ciblGris - gris) * (1 - Math.exp(-dt * 2)); ciel.material.uniforms.gris.value = gris; sun.intensity = 2.2 - gris * 1.4;
  eau(dt);
  const k = reduce ? 1 : 1 - Math.exp(-dt * 6); azC += (az - azC) * k; elC += (el - elC) * k; const D = 8.6 * Math.max(1, 1.1 / camera.aspect), T = new THREE.Vector3(.2, 3.3, -1.2);
  camera.position.set(T.x + Math.sin(azC) * Math.cos(elC) * D, T.y + Math.sin(elC) * D, T.z + Math.cos(azC) * Math.cos(elC) * D); camera.lookAt(T);
  renderer.render(scene, camera);
  // l'étiquette de la couche choisie
  const id = COUCHES[niveau][0], W0 = { ardoise: .07, crochet: .07, liteau: .06, contre: .035, ecran: .006, chevron: 0, isolant: -.005, vapeur: -.21, platre: -.228, panne: -.2 }[id], x0 = niveau < 9 ? XM(niveau) - .12 : W / 2 - .1, u0 = niveau === 9 ? 2.7 : 2.9 - niveau * .07, w0 = W0;
  pv.set(x0, u0, w0).applyMatrix4(pan.matrixWorld).project(camera); const r = canvas.getBoundingClientRect(); lab.textContent = COUCHES[niveau][1]; lab.style.left = ((pv.x * .5 + .5) * r.width).toFixed(0) + 'px'; lab.style.top = ((-pv.y * .5 + .5) * r.height).toFixed(0) + 'px';
}
if (ok) { taille(); addEventListener('resize', taille); poser(); requestAnimationFrame(boucle); } else vue.querySelector('canvas').remove();

// ---------- le calcul ----------
const fc = $('#calc');
function calcul() {
  const lo = +fc.lo.value || 0, la = +fc.la.value || 0, p = Math.max(5, Math.min(70, +fc.pe.value || 45)), m = MATS.find((x) => x[0] === fc.mat.value);
  const surf = (lo + .6) * (la / 2 + .4) / Math.cos((p * Math.PI) / 180) * 2, iso = fc.iso.checked, zing = fc.zing.checked;
  let min = surf * m[3][0], max = surf * m[3][1]; if (iso) { min += surf * 90; max += surf * 130; } if (zing) { const z = 2 * lo * 65 + 900; min += z; max += z * 1.2; }
  const jours = Math.ceil((surf / m[4]) * (iso ? 1.3 : 1) + (zing ? 1 : 0));
  $('#r-surf').textContent = Math.round(surf); $('#r-jours').textContent = `${jours} jours ouvrés`; $('#r-vie').textContent = m[5]; $('#r-min').textContent = `${m[2]}° environ`;
  $('#r-total').textContent = `${(Math.round(min / 100) * 100).toLocaleString('fr-FR')} à ${(Math.round(max / 100) * 100).toLocaleString('fr-FR')} €`;
  $('#r-avert').textContent = p < m[2] ? `À ${p}°, la pente est trop faible pour ce matériau : il faut vérifier selon le DTU, la zone et la longueur du versant.` : '';
}
fc.addEventListener('input', calcul); fc.addEventListener('change', calcul);
fc.pe.addEventListener('input', () => { pente.value = fc.pe.value; majPente(); });
majPente(); calcul(); choisirCouche(0);

// ---------- menu ----------
{ const mb = document.getElementById('menu-b'), mn = document.getElementById('menu');
  const ouvrir = (o) => { mb.setAttribute('aria-expanded', String(o)); mn.hidden = !o; };
  mb.addEventListener('click', () => ouvrir(mn.hidden));
  mn.addEventListener('click', (e) => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mn.hidden) { ouvrir(false); mb.focus(); } });
  document.addEventListener('click', (e) => { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) ouvrir(false); }); }

// ---------- formulaire ----------
{ const f = $('#form'), m = $('#fmsg'); f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Laëtitia vous rappelle pour fixer le diagnostic. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
window.__toit = { couche: (i) => $$('#couches button')[i].click(), orage: () => $('#orage').click(), sans: (v) => { sansE.checked = v; sansE.dispatchEvent(new Event('change')); }, vue: (a, e) => { az = a; el = e; } };
