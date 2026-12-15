// Atelier Semnoz : la bibliothèque dessinée en 3D, ses cotes, sa vue éclatée, son prix, et le nuancier des essences.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr = (n, d = 0) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const ESS = [
  { id: 'chene', nom: 'Chêne', latin: 'Quercus petraea', base: '#B98A57', l: '#8A5C33', o: 'Bourgogne', m2: 165, dens: 700, d: .8, s: .8, p: .55, t: 'Le plus posé. Dur, stable, il fonce doucement en vieillissant. Les rayons argentés de la maille se voient sur les quartiers.' },
  { id: 'noyer', nom: 'Noyer', latin: 'Juglans regia', base: '#6F4B33', l: '#3E271A', o: 'Dauphiné', m2: 255, dens: 650, d: .65, s: .85, p: .95, t: 'Le bois des noyers à noix de l\'Isère. Brun chocolat, veiné, il s\'éclaircit un peu à la lumière. Le plus cher, le plus doux à travailler.' },
  { id: 'frene', nom: 'Frêne', latin: 'Fraxinus excelsior', base: '#DCC49C', l: '#AE8E60', o: 'Jura', m2: 150, dens: 690, d: .75, s: .6, p: .45, t: 'Presque blanc, au fil très marqué. Souple et résistant : c\'est le bois des manches d\'outils et des cuisines claires.' },
  { id: 'arolle', nom: 'Arolle', latin: 'Pinus cembra', base: '#E3CAA2', l: '#C29468', o: 'Savoie, au-dessus de 1 500 m', m2: 205, dens: 440, d: .3, s: .9, p: .7, t: 'Le pin cembro des alpages. Tendre, très stable, parsemé de petits nœuds rouges, et parfumé pendant des années.' },
  { id: 'meleze', nom: 'Mélèze', latin: 'Larix decidua', base: '#C47F4F', l: '#86452A', o: 'Haute-Savoie', m2: 130, dens: 600, d: .6, s: .55, p: .35, t: 'Le résineux le plus dur, roux, aux veines contrastées. Le bois des chalets, des escaliers et des terrasses.' },
];
// ---------- le bois, dessiné ----------
function rng(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
function bois(e, W = 512, H = 512, seed = 3) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(seed + e.id.length * 17);
  x.fillStyle = e.base; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { x.globalAlpha = .05 + r() * .06; x.fillStyle = r() < .5 ? e.l : '#fff'; x.fillRect(r() * W, 0, 10 + r() * 60, H); }
  const n = e.id === 'frene' || e.id === 'meleze' ? 30 : 46;
  for (let i = 0; i < n; i++) { const x0 = (i / n) * W + r() * 10, amp = 4 + r() * (e.id === 'noyer' ? 18 : 9), f = .004 + r() * .01, ph = r() * 6; x.globalAlpha = .12 + r() * (e.id === 'meleze' || e.id === 'frene' ? .4 : .22); x.strokeStyle = e.l; x.lineWidth = .8 + r() * (e.id === 'meleze' ? 3.5 : 2); x.beginPath(); for (let y = 0; y <= H; y += 6) x.lineTo(x0 + Math.sin(y * f + ph) * amp + Math.sin(y * f * 3.1) * amp * .3, y); x.stroke(); }
  if (e.id === 'chene') for (let i = 0; i < 140; i++) { x.globalAlpha = .1 + r() * .14; x.fillStyle = '#E9D3B0'; x.fillRect(r() * W, r() * H, 1 + r() * 2, 4 + r() * 14); }
  if (e.id === 'arolle' || e.id === 'meleze') for (let i = 0; i < (e.id === 'arolle' ? 7 : 3); i++) { const kx = r() * W, ky = r() * H, kr = 4 + r() * 7; x.globalAlpha = .9; x.fillStyle = e.id === 'arolle' ? '#8E3B22' : '#5B2C17'; x.beginPath(); x.ellipse(kx, ky, kr * .8, kr, 0, 0, 7); x.fill(); x.globalAlpha = .35; x.strokeStyle = '#7A3A20'; x.lineWidth = 1.5; for (let k = 1; k < 4; k++) { x.beginPath(); x.ellipse(kx, ky, kr * .8 + k * 4, kr + k * 9, 0, 0, 7); x.stroke(); } }
  x.globalAlpha = 1; return c;
}
// ---------- la scène ----------
const canvas = $('#scene'), vue = $('.vue');
let renderer, scene, camera, meuble, lignes, mats = {}, ok = true;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
} catch (e) { ok = false; vue.classList.add('sans3d'); }
if (ok) {
  scene = new THREE.Scene(); scene.background = new THREE.Color('#F7F8F8');
  camera = new THREE.PerspectiveCamera(32, 1, .05, 60);
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 8), new THREE.MeshBasicMaterial({ color: 0xd9dee2, side: THREE.BackSide }))); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .5; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b0a4, 1.3));
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.2); sun.position.set(2.5, 4, 4); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); const sc = sun.shadow.camera; sc.left = -3; sc.right = 3; sc.top = 3.5; sc.bottom = -.5; sc.near = 1; sc.far = 12; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 4; scene.add(sun);
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshStandardMaterial({ color: 0xF2F1EE, roughness: .95 })); mur.position.set(0, 3, -.001); mur.receiveShadow = true; scene.add(mur);
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(12, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xE3DDD3, roughness: .8 })); sol.position.z = 4; sol.receiveShadow = true; scene.add(sol);
  meuble = new THREE.Group(); scene.add(meuble);
  lignes = new THREE.Group(); scene.add(lignes);
}
function materiaux(e) {
  for (const k in mats) mats[k].dispose?.();
  const mk = (rot) => { const t = new THREE.CanvasTexture(bois(e)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / .5, 1 / .5); if (rot) { t.center.set(.5, .5); t.rotation = Math.PI / 2; } return t; };
  const fin = form.fin.value, rough = fin === 'vernis' ? .38 : fin === 'cire' ? .5 : .6;
  mats = { v: new THREE.MeshStandardMaterial({ map: mk(false), roughness: rough }), h: new THREE.MeshStandardMaterial({ map: mk(true), roughness: rough }), fond: new THREE.MeshStandardMaterial({ map: mk(false), roughness: .7, color: 0xe6e0d8 }), laiton: new THREE.MeshStandardMaterial({ color: 0xC8A04A, roughness: .3, metalness: .9 }) };
}
function boite(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0], uv.getY(k) * dims[f][1]); } return g; }

// ---------- le meuble ----------
const form = $('#reglages'), E = .022, PIECES = [];
const val = () => ({ L: +form.l.value / 100, H: +form.h.value / 100, P: +form.p.value / 100, c: +form.c.value, t: +form.t.value, portes: form.portes.checked, socle: form.socle.checked, ess: ESS[essI], fin: form.fin.value });
let essI = 0, eclate = 0, cibleE = 0;
function construire() {
  const v = val(); if (!ok) return v;
  meuble.clear(); PIECES.length = 0;
  const part = (w, h, d, x, y, z, m, dir, nom) => { const o = new THREE.Mesh(nom === 'porte' ? new RoundedBoxGeometry(w, h, d, 2, .003) : boite(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.userData = { p0: o.position.clone(), dir: new THREE.Vector3(...dir), nom }; meuble.add(o); PIECES.push(o); return o; };
  const { L, H, P, c, t } = v, S = v.socle ? .08 : 0, zc = P / 2, iw = L - 2 * E, colW = (iw - (c - 1) * E) / c, yb = S + E / 2, yt = H - E / 2;
  part(E, H, P, -L / 2 + E / 2, H / 2, zc, mats.v, [-.28, 0, 0], 'montant'); part(E, H, P, L / 2 - E / 2, H / 2, zc, mats.v, [.28, 0, 0], 'montant');
  part(iw, E, P, 0, yt, zc, mats.h, [0, .3, 0], 'dessus'); part(iw, E, P - (v.socle ? .04 : 0), 0, yb, zc - (v.socle ? .02 : 0), mats.h, [0, -.12, .1], 'dessous');
  part(L - .01, H - .01, .008, 0, H / 2, .006, mats.fond, [0, 0, -.38], 'fond');
  if (v.socle) part(iw, S, E, 0, S / 2, P - .04 - E / 2, mats.h, [0, -.1, .3], 'socle');
  const yP = v.portes ? Math.min(H - .3, S + .6) : yb, y0 = v.portes ? yP : yb;
  for (let k = 1; k < c; k++) { const x = -iw / 2 + k * colW + (k - .5) * E; part(E, yt - yb - E, P - .01, x, (yt + yb) / 2, zc + .005, mats.v, [0, 0, .16 + (k % 2) * .06], 'separation'); }
  for (let k = 0; k < c; k++) {
    const x = -iw / 2 + colW / 2 + k * (colW + E);
    if (v.portes) { part(colW - .004, E, P - .02, x, yP, zc + .01, mats.h, [0, .03, .26], 'tablette-fixe'); part(colW - .004, yP - yb - E - .004, .02, x, (yP + yb) / 2, P + .012, mats.v, [0, 0, .55], 'porte'); const b = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .025, 14).rotateX(Math.PI / 2), mats.laiton); b.position.set(x + (k % 2 ? -1 : 1) * (colW / 2 - .05), yP - .1, P + .03); b.userData = { p0: b.position.clone(), dir: new THREE.Vector3(0, 0, .55) }; meuble.add(b); PIECES.push(b); }
    const zone = yt - E / 2 - (y0 + E / 2);
    for (let s = 1; s <= t; s++) { const y = y0 + E / 2 + (zone * s) / (t + 1); part(colW - .004, E, P - .03, x, y, zc + .01, mats.h, [0, .02 * s, .3 + (s % 2) * .08], 'tablette');
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tq = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .012, 8).rotateZ(Math.PI / 2), mats.laiton); tq.position.set(x + sx * (colW / 2 - .002), y - E / 2 - .004, zc + sz * (P / 2 - .05)); tq.userData = { p0: tq.position.clone(), dir: new THREE.Vector3(sx * .06, .02 * s, .3 + (s % 2) * .08) }; meuble.add(tq); PIECES.push(tq); } }
  }
  cotes(v); appliquerEclate(); cadrer(v);
  return v;
}
// ---------- cotes ----------
const cotesBox = $('#cotes'); let ancres = [];
function cotes(v) {
  lignes.clear(); cotesBox.innerHTML = ''; ancres = [];
  const m = new THREE.LineBasicMaterial({ color: 0x2E3136 }), seg = [], o = .14;
  const ligne = (a, b, tick) => { seg.push(...a, ...b); for (const p of [a, b]) { seg.push(p[0] - tick[0], p[1] - tick[1], p[2] - tick[2], p[0] + tick[0], p[1] + tick[1], p[2] + tick[2]); } };
  const { L, H, P } = v;
  ligne([-L / 2, H + o, P], [L / 2, H + o, P], [0, .03, 0]); seg.push(-L / 2, H, P, -L / 2, H + o + .03, P, L / 2, H, P, L / 2, H + o + .03, P);
  ligne([-L / 2 - o, 0, P], [-L / 2 - o, H, P], [.03, 0, 0]); seg.push(-L / 2, 0, P, -L / 2 - o - .03, 0, P, -L / 2, H, P, -L / 2 - o - .03, H, P);
  ligne([L / 2 + o, H, 0], [L / 2 + o, H, P], [0, .03, 0]); seg.push(L / 2, H, 0, L / 2 + o + .03, H, 0, L / 2, H, P, L / 2 + o + .03, H, P);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); lignes.add(new THREE.LineSegments(g, m));
  const lab = (p, t, cls = '') => { const e = document.createElement('span'); e.className = 'cote-l ' + cls; e.textContent = t; cotesBox.appendChild(e); ancres.push({ e, p: new THREE.Vector3(...p), cls }); };
  lab([0, H + o, P], `${fr(L * 100)} cm`); lab([-L / 2 - o, H / 2, P], `${fr(H * 100)} cm`); lab([L / 2 + o, H, P / 2], `${fr(P * 100)} cm`);
  const col = (L - 2 * E - (v.c - 1) * E) / v.c; const yv = v.portes ? Math.min(H - .3, (v.socle ? .08 : 0) + .6) : (v.socle ? .08 : 0) + E; lab([-L / 2 + E + col / 2, yv + Math.min(.2, (H - yv) / 2), P], `vide ${fr(col * 100)} cm`, 'petit');
  // étiquettes de la vue éclatée
  lab([-L / 2 - .2, H - .05, P / 2], 'tourillons Ø 8', 'petit eclat'); lab([0, H * .7, -.3], 'fond en rainure de 8 mm', 'petit eclat'); lab([L / 4, H * .45, P + .32], 'tablettes sur taquets en laiton', 'petit eclat'); if (v.portes) lab([0, .3, P + .58], 'charnières invisibles', 'petit eclat');
}
// ---------- caméra : on tourne autour ----------
let az = .55, el = .16, azC = .55, elC = .16, dist = 6, face = false;
function cadrer(v) { const s = Math.max(v.L * 1.05, v.H * 1.25, 1.2); dist = s / (2 * Math.tan((camera.fov * Math.PI) / 360)) * 1.12 + v.P; }
function placerCam(v) { const tx = 0, ty = v.H / 2 + .04, tz = v.P / 2; camera.position.set(tx + Math.sin(azC) * Math.cos(elC) * dist, ty + Math.sin(elC) * dist, tz + Math.cos(azC) * Math.cos(elC) * dist); camera.lookAt(tx, ty, tz); }
function appliquerEclate() { for (const p of PIECES) p.position.copy(p.userData.p0).addScaledVector(p.userData.dir, eclate); }
let drag = null;
canvas?.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, az, el }; canvas.setPointerCapture(e.pointerId); });
canvas?.addEventListener('pointermove', (e) => { if (!drag) return; az = Math.max(-1.1, Math.min(1.1, drag.az - (e.clientX - drag.x) * .006)); el = Math.max(0, Math.min(.6, drag.el + (e.clientY - drag.y) * .004)); if (face) { face = false; $('#face').setAttribute('aria-pressed', 'false'); } });
canvas?.addEventListener('pointerup', () => { drag = null; }); canvas?.addEventListener('pointercancel', () => { drag = null; });
$('#eclate').addEventListener('click', (e) => { cibleE = cibleE ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', String(!!cibleE)); });
$('#face').addEventListener('click', (e) => { face = !face; e.currentTarget.setAttribute('aria-pressed', String(face)); if (face) { az = 0; el = 0; } else { az = .55; el = .16; } });
const pv = new THREE.Vector3();
let V;
function taille() { const r = vue.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
let last = 0;
function boucle(now) {
  requestAnimationFrame(boucle); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
  const k = reduce ? 1 : 1 - Math.exp(-dt * 6); azC += (az - azC) * k; elC += (el - elC) * k; const e0 = eclate; eclate += (cibleE - eclate) * (reduce ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(eclate - e0) > 1e-4) appliquerEclate();
  placerCam(V); renderer.render(scene, camera);
  const r = canvas.getBoundingClientRect();
  for (const a of ancres) { const isE = a.cls.includes('eclat'); const vis = isE ? eclate > .5 : eclate < .3; a.e.style.opacity = vis ? 1 : 0; if (!vis) continue; pv.copy(a.p); if (isE) pv.z += 0; pv.project(camera); a.e.style.left = ((pv.x * .5 + .5) * r.width).toFixed(1) + 'px'; a.e.style.top = ((-pv.y * .5 + .5) * r.height).toFixed(1) + 'px'; }
}

// ---------- le prix ----------
function chiffrer(v) {
  const { L, H, P, c, t } = v, S = v.socle ? .08 : 0, iw = L - 2 * E, colW = (iw - (c - 1) * E) / c, hp = v.portes ? Math.max(0, Math.min(H - .3, S + .6) - S) : 0;
  const m2 = 2 * H * P + 2 * iw * P + (c - 1) * (H - S - 2 * E) * P + c * t * colW * P + (v.portes ? c * colW * (P + hp) : 0) + (v.socle ? iw * S : 0);
  const fond = L * H, bois2 = (m2 * v.ess.m2 + fond * 60) * 1.15, nbT = c * t + (v.portes ? c : 0);
  const fin = { huile: .35, cire: .3, vernis: .42 }[v.fin], h = 14 + .9 * nbT + (v.portes ? 4 * c : 0) + 2 * (c - 1) + (m2 + fond) * fin + 16;
  const quinc = (v.portes ? 45 * c : 0) + 4 * c * t * 1.2, total = bois2 + h * 68 + quinc, kg = m2 * E * v.ess.dens + fond * .008 * 600;
  const sem = 10 + (v.ess.id === 'noyer' ? 1 : 0) + (L > 2.6 || H > 2.5 ? 1 : 0);
  $('#d-bois').textContent = `${fr(m2, 1)} m²`; $('#d-heures').textContent = `${Math.round(h)} h`; $('#d-delai').textContent = `${sem} à ${sem + 2} semaines`;
  $('#d-prix').textContent = `${fr(Math.round(total * .94 / 100) * 100)} à ${fr(Math.round(total * 1.06 / 100) * 100)}\u00a0€`;
  $('#d-note').textContent = `${v.ess.nom} massif de ${v.ess.o}, 22 mm. Fond en contreplaqué plaqué ${v.ess.nom.toLowerCase()}, ${c * t} tablettes sur taquets${v.portes ? `, ${c} porte${c > 1 ? 's' : ''}` : ''}. Environ ${Math.round(kg)} kg : il faudra deux personnes pour le poser.`;
  ['l', 'h', 'p'].forEach((k) => { $('#o-' + k).textContent = form[k].value + ' cm'; }); $('#o-c').textContent = c; $('#o-t').textContent = t;
  return { m2, total };
}

// ---------- les essences ----------
{ const choix = $('#ess-choix'), liste = $('#echantillons');
  ESS.forEach((e, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ess-b'; b.setAttribute('aria-pressed', String(i === 0)); const cv = bois(e, 160, 80, 9); b.appendChild(cv); b.append(e.nom);
    b.addEventListener('click', () => { essI = i; $$('.ess-b').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); maj(true); }); choix.appendChild(b);
    const li = document.createElement('li'); const c2 = bois(e, 300, 400, 4); li.appendChild(c2);
    li.insertAdjacentHTML('beforeend', `<h3>${e.nom}</h3><i>${e.latin}, ${e.o}</i><p>${e.t}</p><dl class="jauges"><div><dt>Dureté</dt><dd><s style="width:${e.d * 100}%"></s></dd></div><div><dt>Stabilité</dt><dd><s style="width:${e.s * 100}%"></s></dd></div><div><dt>Prix</dt><dd><s style="width:${e.p * 100}%"></s></dd></div></dl>`);
    liste.appendChild(li);
  }); }
function maj(mat) { const v = val(); if (ok && mat) materiaux(v.ess); V = ok ? construire() : v; chiffrer(v); }
form.addEventListener('input', () => maj(false)); form.addEventListener('change', (e) => maj(e.target.name === 'fin'));
if (ok) { materiaux(ESS[0]); V = construire(); taille(); addEventListener('resize', taille); requestAnimationFrame(boucle); }
chiffrer(val());

// ---------- menu ----------
{ const mb = document.getElementById('menu-b'), mn = document.getElementById('menu');
  const ouvrir = (o) => { mb.setAttribute('aria-expanded', String(o)); mn.hidden = !o; };
  mb.addEventListener('click', () => ouvrir(mn.hidden));
  mn.addEventListener('click', (e) => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mn.hidden) { ouvrir(false); mb.focus(); } });
  document.addEventListener('click', (e) => { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) ouvrir(false); }); }

// ---------- formulaire ----------
{ const f = $('#form'), m = $('#fmsg'); f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((q) => !q.value.trim()); req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro.'; bad[0].focus(); return; }
  const v = val(), joint = f.joindre.checked ? ` Votre bibliothèque de ${form.l.value} × ${form.h.value} × ${form.p.value} cm en ${v.ess.nom.toLowerCase()} est jointe à la demande.` : ''; m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Baptiste vous appelle pour fixer le rendez-vous.${joint} (Démonstration : rien n'est envoyé.)`; f.reset(); }); }
window.__menuisier = { set: (o) => { for (const k in o) { if (form[k].type === 'checkbox') form[k].checked = o[k]; else form[k].value = o[k]; } maj(false); }, eclate: () => $('#eclate').click(), ess: (i) => $$('.ess-b')[i].click() };
