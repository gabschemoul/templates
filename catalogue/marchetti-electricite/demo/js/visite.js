// Marchetti Électricité : la visite. Le défilement de la page fait avancer la caméra dans la maison.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { makeMaterials } from './mat.js';
import { buildMaison, ROOMS } from './maison.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, canvas = $('#scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;
const low = small() || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]q=low/.test(location.search);
const tick = () => new Promise((r) => requestAnimationFrame(() => r()));
const lerp = (a, b, k) => a + (b - a) * k, clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), ss = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const win = (q, a0, a1, b0, b1) => ss(a0, a1, q) * (1 - ss(b0, b1, q)), fr = (n) => n.toFixed(1).replace('.', ',');

// Le chemin : chaque ligne est un point de passage à hauteur d'yeux. Le 4e nombre marque un arrêt.
const WP = [
  [15.7, 1.72, 5.3, 0], [14.8, 1.66, 5],
  [13.8, 1.56, 4.6, 1], [12.4, 1.62, 4.2], [10.8, 1.66, 3.9], [8.6, 1.66, 3.4], [7.2, 1.66, 2.5],
  [6.75, 1.62, 1.7, 2], [6.2, 1.66, 0.85], [5, 1.66, 0.68], [4.25, 1.66, 0.35], [3.85, 1.66, -0.7], [2.4, 1.66, -0.9], [0.8, 1.66, -0.8], [-0.55, 1.66, -0.3], [-1.12, 1.66, -0.4], [-1.18, 1.66, -1.1],
  [-1.45, 1.6, -2.15, 3], [-1.2, 1.64, -1.1], [-1.1, 1.66, -0.35], [-0.2, 1.62, 0.2], [0.7, 1.56, 1.3],
  [1.35, 1.5, 1.8, 4], [0.6, 1.42, 1.4],
  [-0.12, 1.28, 0.98, 5], [-0.05, 1.05, 1.4],
  [-0.2, 0.66, 1.68, 6], [0.5, 1.3, 1.5], [0.85, 1.62, 0.2], [1.6, 1.66, -0.75], [2.9, 1.66, -0.9],
  [4.1, 1.62, -0.85, 7], [2.6, 1.66, -0.9], [0.6, 1.66, -0.75], [-1.2, 1.66, -0.2], [-3, 1.66, -0.2], [-4.15, 1.66, -0.3], [-4.22, 1.66, -0.8],
  [-4.12, 1.62, -1.3, 8], [-4.2, 1.66, -0.7], [-3.4, 1.66, -0.2], [-1.4, 1.66, -0.2], [0.6, 1.66, -0.75], [3.7, 1.66, -0.8], [4.25, 1.66, 0.4], [4.35, 1.66, 2.2], [4.6, 1.66, 3.05], [5.6, 1.66, 3.05], [7.2, 1.64, 3.1],
  [8.3, 1.6, 3.15, 9], [6.6, 1.66, 3.05], [5.2, 1.66, 3.05],
  [4.25, 1.66, 3.3, 10], [4.1, 1.66, 3.7], [3.95, 1.66, 4.3], [3.7, 1.64, 5.6],
  [2.4, 1.64, 7.2, 11], [-0.6, 1.64, 7.6], [-2.7, 1.64, 9], [-3, 1.64, 11.6], [-1.4, 1.66, 13.3],
  [1.5, 1.7, 13.75, 12],
];
// où regarder à chaque arrêt ; le 4e nombre décale le regard (en degrés) sur grand écran, quand le cartel occupe la gauche
const LOOK = [[6, 1.5, 2.8], [11.35, 0.8, 2.35], [8.62, 1.36, 0.9], [-1.4, 1.48, -4, 7], [-0.95, 1.3, 1.25], [-0.95, 1.16, 0.7], [-0.95, 0.5, 1.3], [1.5, 1.05, -2.6], [-6.35, 1.1, -2.7], [5.8, 1.1, 4.55], [0.4, 1.2, 1.5], [-1.2, 0.5, 11.6], [0.8, 1.3, 4.2]].map((p) => ({ v: new THREE.Vector3(p[0], p[1], p[2]), yaw: ((p[3] || 0) * Math.PI) / 180 }));
const N = WP.length, K = []; WP.forEach((w, i) => { if (w[3] != null) K[w[3]] = i; });
const curve = new THREE.CatmullRomCurve3(WP.map((w) => new THREE.Vector3(w[0], w[1], w[2])), false, 'centripetal');
const stopPos = K.map((k) => curve.getPoint(k / (N - 1))), shortLeg = K.map((k, i) => i < K.length - 1 && stopPos[i].distanceTo(curve.getPoint(K[i + 1] / (N - 1))) < 1.6);
const CHIPS = [['coffret', 'Coffret de branchement', '', 1], ['linky', 'Compteur', '', 2], ['disj', 'Disjoncteur de branchement', '', 2],
  ['phase', 'Phase', 'ph', 4], ['neutre', 'Neutre', 'ne', 4], ['terre', 'Terre', 'te', 4], ['retour', 'Retour vers la lampe', 're', 4], ['s15', '1,5 mm² : lumière', '', 4], ['s25', '2,5 mm² : prises', '', 4],
  ['iPhase', 'La phase arrive', 'ph', 5], ['iRetour', 'Elle repart vers la lampe', 're', 5],
  ['pPhase', 'Phase', 'ph', 6], ['pNeutre', 'Neutre', 'ne', 6], ['pTerre', 'Terre', 'te', 6], ['v0', 'Volume 0', 'v0', 8], ['v1', 'Volume 1', 'v1', 8], ['v2', 'Volume 2', 'v2', 8], ['borne', 'Borne 7,4 kW', '', 9]];

// ---------- son ----------
const sound = {
  ctx: null, on: false,
  start() {
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const ctx = (this.ctx = new C()); this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
      const b = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const cricket = () => { if (this.on && !document.hidden) { const t = ctx.currentTime, f = 4300 + Math.random() * 500; for (let i = 0; i < 3 + ((Math.random() * 3) | 0); i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + i * 0.07; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.01 * outside, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05); o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.06); } } setTimeout(cricket, 500 + Math.random() * 1700); }; cricket(); }
    this.ctx.resume(); this.on = true; this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0.9, this.ctx.currentTime + 0.4);
  },
  stop() { this.on = false; if (this.ctx) { this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3); } },
  click(hi) { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = hi ? 2600 : 1500; f.Q.value = 4; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + 0.07); },
  clac() { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.28); g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.34); this.click(false); },
};
let outside = 1;
const sndBtn = $('.snd'); sndBtn.addEventListener('click', () => { const v = !sound.on; v ? sound.start() : sound.stop(); sndBtn.setAttribute('aria-pressed', String(v)); sndBtn.setAttribute('aria-label', v ? 'Couper le son' : 'Activer le son'); });

// ---------- défilement ----------
const stops = $$('.stop'); let anchors = [], vh = innerHeight;
function measure() { vh = innerHeight; anchors = stops.map((el) => { const r = $('.card', el).getBoundingClientRect(), top = r.top + scrollY, bot = r.bottom + scrollY; let a = top - vh * 0.84, b = bot - vh * 0.36; if (b < a + 80) b = a + 80; return [a, b]; }); anchors[0][0] = -1e9; }
function storyAt(y) { // renvoie la position dans le récit : n pendant l'arrêt n, n,5 à n+1 pendant le trajet
  const L = anchors.length;
  for (let i = 0; i < L; i++) { const [a, b] = anchors[i]; if (y <= b) return i + 0.5 * clamp01((y - a) / (b - a)); if (i === L - 1) return i + 0.5; const na = anchors[i + 1][0]; if (y < na) return i + 0.5 + 0.5 * ((y - b) / Math.max(1, na - b)); }
  return L - 0.5;
}
const pathAt = (q) => { const i = Math.min(K.length - 1, Math.floor(q)), f = q - i; if (f <= 0.5 || i >= K.length - 1) return K[i]; const t = (f - 0.5) * 2; return lerp(K[i], K[i + 1], t * t * (3 - 2 * t)); };

// ---------- scène ----------
let renderer, scene, camera, composer, bloom, maison, M, moon, key, torch, useBloom = !low;
function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x070c16); scene.fog = new THREE.Fog(0x070c16, 30, 230);
  camera = new THREE.PerspectiveCamera(small() ? 72 : 60, innerWidth / innerHeight, 0.08, 600);
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vD; void main(){ float h = normalize(vD).y; vec3 c = mix(vec3(0.5, 0.47, 0.44), vec3(0.3, 0.38, 0.6), pow(clamp(h, 0.0, 1.0), 0.5)); c = mix(c, vec3(0.32, 0.29, 0.25), smoothstep(0.0, -0.2, h)); gl_FragColor = vec4(c, 1.0); }' })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.04).texture; scene.environmentIntensity = 0.22; pm.dispose();
  moon = new THREE.DirectionalLight(0x8fa9ff, 0.85); moon.position.set(-28, 46, 30); moon.target.position.set(1, 0, 3); moon.castShadow = true; const sc = moon.shadow.camera, B = 26; sc.left = -B; sc.right = B; sc.top = B; sc.bottom = -B; sc.near = 5; sc.far = 140;
  moon.shadow.mapSize.setScalar(2048); moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.03; moon.shadow.radius = 3; moon.shadow.autoUpdate = false; moon.shadow.needsUpdate = true; scene.add(moon, moon.target);
  scene.add(new THREE.HemisphereLight(0x33457a, 0x0a0c12, 0.4));
  // une vraie lumière à ombres suit le visiteur de pièce en pièce
  key = new THREE.PointLight(0xffc48a, 0, 11, 1.4); key.castShadow = !low; key.shadow.mapSize.setScalar(1024); key.shadow.bias = -0.003; key.shadow.normalBias = 0.02; key.shadow.camera.near = 0.08; key.shadow.camera.far = 11; key.shadow.autoUpdate = false; scene.add(key);
  torch = new THREE.SpotLight(0xfff0d2, 0, 22, 0.5, 0.65, 0.9); torch.castShadow = !low; torch.shadow.mapSize.setScalar(1024); torch.shadow.bias = -0.001; scene.add(torch, torch.target);
  if (useBloom) try {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.38, 0.75, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
  } catch (e) { useBloom = false; }
}

// ---------- état du récit ----------
const on = {}, lvl = {}, st = { circ: (c) => c === 'rue' || (!blackout && !(test && c === 'eclairage')), lvl, xray: {}, vols: 0, test: false, keyRoom: null, keyK: 0 };
let blackout = false, wasBlack = false, test = false, kS = K[0], load = 2.2, loadS = 2.2, lastStop = -1;
const meter = $('#meter'), kva = $('#kva'), kbar = $('#kbar'), railBtns = [];
function script(q) {
  blackout = q >= 10.08 && q < 10.62;
  const cook = q >= 7.12 && q < 10.08; on.plaques = on.four = cook; on.sdb = q >= 8.12 && q < 10.08; on.borne = q >= 9.14 && q < 10.08; on.prises = !test; on.piscine = !blackout; on.clim = q >= 7.12 && q < 10.08; on.linge = on.ballon = false;
  load = blackout ? 0 : 2.2 + (cook ? 5.6 : 0) + (on.sdb ? 0.75 : 0) + (on.borne ? 7.4 : 0);
  st.xray.mur = win(q, 3.8, 3.98, 6.5, 6.72); st.vols = win(q, 7.88, 8.04, 8.5, 8.7);
  const G = maison.guide, g = [[1.2, 0.75], [2.25, 0.72], [3.36, 0.5], [3.4, 0.5], [6.56, 0.42], [7.3, 0.66], [8.3, 0.66], [10.66, 0.3]]; G.forEach((x, i) => { x.set((q - g[i][0]) / g[i][1]); x.dim(blackout ? 0.12 : 1); });
  if (test && (q < 2.8 || q > 3.75)) setTest(false); if (q < 4.8 || q > 5.8) maison.sw.sejour.on = true;
  if (blackout !== wasBlack) { wasBlack = blackout; if (blackout) sound.clac(); else sound.click(true); meter.classList.toggle('cut', blackout); body.classList.toggle('black', blackout); }
  meter.classList.toggle('over', load > 9);
  const s = Math.min(stops.length - 1, Math.floor(q + 0.25)); if (s !== lastStop) { lastStop = s; railBtns.forEach((b, i) => { b.toggleAttribute('aria-current', i === s); if (i === s) b.setAttribute('aria-current', 'true'); b.classList.toggle('done', i < s); }); }
  for (const c of chips) c.el.classList.toggle('show', win(q, c.stop - 0.06, c.stop + 0.04, c.stop + 0.48, c.stop + 0.56) > 0.5);
}
function setTest(v) { test = v; st.test = v; const b = $('[data-act="test"]'); b.classList.toggle('on', v); b.textContent = v ? 'Réarmer le différentiel' : 'Appuyer sur le bouton test'; }
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'test') { setTest(!test); test ? sound.clac() : sound.click(true); } else if (b.dataset.act === 'switch') { const s = maison.sw.sejour; s.on = !s.on; sound.click(s.on); }
});

// ---------- étiquettes posées sur la scène ----------
const chips = [], chipBox = $('#chips'), pv = new THREE.Vector3();
function buildChips() { for (const [key, label, cls, stop] of CHIPS) { const el = document.createElement('span'); el.className = 'chip ' + cls; el.innerHTML = '<i></i>' + label; chipBox.appendChild(el); chips.push({ el, pos: maison.labels[key], stop }); } }
function placeChips() { const W = innerWidth, H = innerHeight; for (const c of chips) { if (!c.el.classList.contains('show')) continue; pv.copy(c.pos).project(camera); if (pv.z > 1) { c.el.style.opacity = 0; continue; } c.el.style.opacity = ''; c.el.style.transform = `translate3d(${((pv.x * 0.5 + 0.5) * W + 12).toFixed(1)}px,${((-pv.y * 0.5 + 0.5) * H - 13).toFixed(1)}px,0)`; } }

// ---------- boucle ----------
const pos = new THREE.Vector3(), dir = new THREE.Vector3(), tan = new THREE.Vector3(), dA = new THREE.Vector3(), dB = new THREE.Vector3(), tgt = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), mLook = new THREE.Matrix4(), qT = new THREE.Quaternion(), qBase = new THREE.Quaternion(), qY = new THREE.Quaternion(), qP = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0);
let cutting = false, last = 0, first = true, mx = 0, my = 0, yaw = 0, pitch = 0, slow = 0, keyWant = null, torchK = 0, running = false;
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; } });
const roomAt = (p) => { for (const k of ['sejour', 'cuisine', 'cellier', 'sdb', 'couloir', 'ch1', 'ch2', 'garage']) { const r = ROOMS[k]; if (p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3]) return k; } return null; };
// distances cumulées le long du chemin, pour doser le regard en mètres plutôt qu'en points de passage
const D = [0]; for (let i = 1; i < N; i++) D[i] = D[i - 1] + Math.hypot(WP[i][0] - WP[i - 1][0], WP[i][1] - WP[i - 1][1], WP[i][2] - WP[i - 1][2]);
const distAt = (k) => { const i = Math.min(N - 2, Math.max(0, Math.floor(k))); return D[i] + (D[i + 1] - D[i]) * (k - i); };
// mélange deux directions par leur cap et leur inclinaison : pas de plongeon quand elles sont opposées
function mixDir(o, a, b, t) { const ya = Math.atan2(a.x, a.z), pa = Math.asin(Math.max(-1, Math.min(1, a.y))), pb = Math.asin(Math.max(-1, Math.min(1, b.y))); let dy = Math.atan2(b.x, b.z) - ya; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const y = ya + dy * t, p = pa + (pb - pa) * t, c = Math.cos(p); return o.set(Math.sin(y) * c, Math.sin(p), Math.cos(y) * c); }
const wide = () => innerWidth > 1000, aim = (d, L) => { d.copy(L.v).sub(pos).normalize(); if (L.yaw && wide()) d.applyAxisAngle(up, L.yaw); };
function offset() { const W = innerWidth, H = innerHeight; if (wide()) camera.setViewOffset(W, H, -Math.round(W * 0.165), 0, W, H); else camera.clearViewOffset(); }
let dbg = null;
function frame(now) {
  if (!running) return; requestAnimationFrame(frame);
  const raw = (now - last) / 1000 || 0.016, dt = Math.min(0.05, raw), t = now / 1000; last = now;
  const q = storyAt(scrollY), kt = pathAt(q); script(q);
  // un saut lointain (clic sur un repère) : fondu au noir plutôt qu'une course à travers la maison
  if (!first && !cutting && Math.abs(kt - kS) > 9) { cutting = true; canvas.style.opacity = 0; setTimeout(() => { first = true; canvas.style.opacity = 1; setTimeout(() => { cutting = false; }, 200); }, 280); }
  if (!cutting || first) kS = reduce || first ? kt : kS + (kt - kS) * (1 - Math.exp(-dt * 3.2)); curve.getPoint(kS / (N - 1), pos); pos.y += Math.sin(kS * 7) * 0.011;
  // direction du regard : vers l'objet de l'arrêt, ou droit devant pendant le trajet
  let i = 0; while (i < K.length - 2 && kS >= K[i + 1]) i++;
  const tot = D[K[i + 1]] - D[K[i]], d = distAt(kS) - D[K[i]], wa = Math.min(1.3, tot * 0.45), wb = Math.min(2.2, tot * 0.55);
  aim(dA, LOOK[i]); aim(dB, LOOK[i + 1]); curve.getPoint(Math.min(1, (kS + 0.85) / (N - 1)), tan).sub(pos); if (tan.lengthSq() < 0.01) curve.getTangent(Math.min(1, kS / (N - 1)), tan); tan.y *= 0.25; tan.normalize();
  if (shortLeg[i]) mixDir(dir, dA, dB, ss(0, tot, d)); else { mixDir(dir, dA, tan, ss(0, wa, d)); mixDir(dir, dir, dB, ss(tot - wb, tot, d)); }
  qT.setFromRotationMatrix(mLook.lookAt(pos, tgt.copy(pos).add(dir), up)); if (first) qBase.copy(qT); else qBase.slerp(qT, reduce ? 1 : 1 - Math.exp(-dt * 4.6));
  yaw += (-mx * 0.2 - yaw) * (1 - Math.exp(-dt * 4)); pitch += (-my * 0.11 - pitch) * (1 - Math.exp(-dt * 4));
  camera.position.copy(pos); camera.quaternion.copy(qY.setFromAxisAngle(up, yaw)).multiply(qBase).multiply(qP.setFromAxisAngle(X, pitch)); first = false;
  if (dbg) { camera.position.copy(dbg.p); camera.lookAt(dbg.l); }
  // appareils et compteur
  for (const k of ['prises', 'plaques', 'four', 'sdb', 'borne', 'piscine', 'clim', 'linge', 'ballon']) { const target = !blackout && on[k] ? 1 : 0; lvl[k] = (lvl[k] || 0) + (target - (lvl[k] || 0)) * (1 - Math.exp(-dt * 6)); }
  loadS += (load - loadS) * (1 - Math.exp(-dt * 7)); const shown = Math.abs(loadS - load) < 0.05 ? load : loadS, txt = fr(shown); if (kva.textContent !== txt) { kva.textContent = txt; kbar.style.width = Math.min(100, (shown / 9) * 100) + '%'; }
  // lumière à ombres de la pièce où l'on se trouve
  const room = roomAt(pos), sw = room && maison.sw[room], want = room && maison.roomLamp[room] && sw.on && st.circ('eclairage') ? room : null;
  if (want !== st.keyRoom) { st.keyK -= dt * 4; if (st.keyK <= 0) { st.keyK = 0; st.keyRoom = want; if (want) { key.position.copy(maison.roomLamp[want]); key.shadow.needsUpdate = true; } } } else if (want) st.keyK = Math.min(1, st.keyK + dt * 3); else st.keyK = 0;
  key.intensity = st.keyRoom ? st.keyK * (st.keyRoom === 'garage' ? 7 : 8) : 0; key.color.set(st.keyRoom === 'garage' ? 0xdfeaff : 0xffc48a);
  outside = room ? 0.25 : 1;
  // lampe torche pendant la coupure
  torchK += ((blackout ? 1 : 0) - torchK) * (1 - Math.exp(-dt * (blackout ? 2.5 : 8))); torch.intensity = torchK * 26; torch.visible = torchK > 0.01;
  if (torch.visible) { torch.position.copy(camera.position); tgt.set(0, 0, -1).applyQuaternion(camera.quaternion); torch.target.position.copy(camera.position).addScaledVector(tgt, 4); }
  maison.update(dt, t, st);
  if (useBloom) composer.render(dt); else renderer.render(scene, camera);
  placeChips(); body.classList.toggle('moved', scrollY > 30);
  if (raw < 0.5) { if (raw > 0.036) slow++; else slow = Math.max(0, slow - 2); if (slow > 50) { slow = 0; if (useBloom) useBloom = false; else { const p = renderer.getPixelRatio(); if (p > 1) { renderer.setPixelRatio(Math.max(1, p - 0.5)); renderer.setSize(innerWidth, innerHeight, false); } } } }
}
let rz = 0; addEventListener('resize', () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); if (composer) composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = small() ? 72 : 60; offset(); camera.updateProjectionMatrix(); clearTimeout(rz); rz = setTimeout(measure, 120); });
document.addEventListener('visibilitychange', () => { last = performance.now(); });

// ---------- pointeur : interrupteur, tableau, lampes ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) return; down = null; ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObjects(maison.hits, false)[0]; if (!h || h.distance > 7 || blackout) return; const u = h.object.userData;
  if (u.kind === 'tableau') { setTest(!test); test ? sound.clac() : sound.click(true); } else if (u.kind === 'switch' || u.kind === 'lamp') { const s = maison.sw[u.key]; s.on = !s.on; sound.click(s.on); }
});

// ---------- repères, formulaire, démarrage ----------
function buildRail() { const rail = $('#rail'); stops.forEach((el, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${el.dataset.title}</span><i></i>`; b.setAttribute('aria-label', 'Aller à : ' + el.dataset.title); b.addEventListener('click', () => goStop(i)); rail.appendChild(b); railBtns.push(b); }); }
function goStop(i, instant) { const y = i === 0 ? 0 : anchors[i][0] + (anchors[i][1] - anchors[i][0]) * 0.42; scrollTo({ top: y, behavior: instant || reduce ? 'auto' : 'smooth' }); }
{ // menu des étapes (tablette et téléphone)
  const rail = $('#rail'), mb = $('.menu-btn');
  const setMenu = (o, focusBtn) => { rail.classList.toggle('open', o); mb.setAttribute('aria-expanded', String(o)); if (!o && focusBtn) mb.focus(); };
  mb.addEventListener('click', () => setMenu(!rail.classList.contains('open')));
  rail.addEventListener('click', (e) => { if (e.target.closest('button')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && rail.classList.contains('open')) setMenu(false, true); });
  document.addEventListener('pointerdown', (e) => { if (rail.classList.contains('open') && !e.target.closest('#rail, .menu-btn')) setMenu(false); });
  matchMedia('(min-width: 1001px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}
$('#go-devis').addEventListener('click', (e) => { e.preventDefault(); $('#devis').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
$('.brand').addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
const form = $('#form'), fmsg = $('#fmsg');
form.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', form), bad = req.filter((f) => !f.value.trim()); req.forEach((f) => f.setAttribute('aria-invalid', String(bad.includes(f)))); if (bad.length) { fmsg.textContent = 'Il manque votre nom ou votre téléphone.'; bad[0].focus(); return; } fmsg.textContent = 'Merci ' + form.nom.value.trim().split(' ')[0] + '. Nous vous rappelons dans la journée. (Démonstration : rien n\'est envoyé.)'; form.reset(); });
const loadBar = $('#loadbar'), loadTxt = $('#loadtxt');
const step = async (p, t) => { loadBar.style.width = p + '%'; loadTxt.textContent = t; await tick(); await tick(); };
async function boot() {
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);
    await step(12, 'On allume la maison');
    await Promise.race([Promise.all([document.fonts.load('600 40px "Hanken Grotesk"'), document.fonts.load('500 60px "Newsreader"')]), new Promise((r) => setTimeout(r, 2500))]);
    M = makeMaterials(low); setup(); await step(40, 'On tire les câbles');
    maison = buildMaison(M, scene); await step(80, 'On branche le tableau');
    buildChips(); buildRail(); measure(); for (const k of ['prises', 'piscine']) lvl[k] = 1;
    offset(); camera.updateProjectionMatrix(); renderer.compile(scene, camera); running = true; last = performance.now(); requestAnimationFrame(frame);
    await step(100, 'Tout est prêt'); body.classList.remove('loading'); measure();
    if (location.hash === '#fin') $('#fin').scrollIntoView();
  } catch (err) { console.error(err); body.classList.remove('loading'); body.classList.add('no3d'); }
}
window.__visite = { cam: (p, l) => { dbg = p ? { p: new THREE.Vector3(...p), l: new THREE.Vector3(...l) } : null; }, get maison() { return maison; }, go: (i, fr = 0.42) => { const y = i === 0 ? 0 : anchors[i][0] + (anchors[i][1] - anchors[i][0]) * fr; scrollTo(0, y); first = true; }, between: (i, f) => { scrollTo(0, lerp(anchors[i][1], anchors[i + 1][0], f)); first = true; }, get s() { return { q: storyAt(scrollY), load, blackout, anchors, useBloom }; } };
boot();
