// Maisons Brévan : la maquette 3D du chantier et son interface.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeMaterials } from './tex.js';
import { runSteps, prog, ease, lerp, clamp01 } from './steps.js';
import { buildHouse } from './house.js';
import { buildSite } from './site.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, canvas = $('#scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;
const low = small() || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]q=low/.test(location.search);
const tick = () => new Promise((r) => requestAnimationFrame(() => r()));

const PHASES = [
  { key: 'fondations', t0: 0, t1: 4, show: 3.2, cut: false },
  { key: 'murs', t0: 4, t1: 12.4, show: 10.4, cut: false },
  { key: 'toiture', t0: 12.4, t1: 16, show: 15.2, cut: false },
  { key: 'menuiseries', t0: 16, t1: 18, show: 17.8, cut: false },
  { key: 'reseaux', t0: 18, t1: 24, show: 21.3, cut: true },
  { key: 'finitions', t0: 24, t1: 32.01, show: 29, cut: false },
];
const SUB = [[0, 'Le terrain, implanté par le géomètre'], [0.3, 'Décapage de la terre végétale'], [1.2, 'Ouverture des tranchées'], [2, 'Coulage des semelles'], [2.8, 'Vide sanitaire'], [3.5, 'Dalle du rez-de-chaussée'],
  [4, 'Murs du rez-de-chaussée'], [7.5, "Plancher de l'étage"], [8.5, "Murs de l'étage"], [11.5, 'Pignons'], [12.4, 'Pose des fermettes'], [14, 'Écran et liteaux'], [14.6, 'Pose des tuiles'], [16, 'Fenêtres et portes'],
  [18, 'Gaines électriques'], [19.5, 'Plomberie'], [20.5, 'Plancher chauffant'], [21.6, 'Chape et isolation'], [23, 'Cloisons et plafonds'], [24, 'Enduit de façade'], [26.5, "Escalier, sols, départ de l'échafaudage"],
  [28, 'Cuisine, départ de la grue'], [29.3, 'Remblai, allée, terrasse'], [30.3, 'Jardin et plantations'], [31.2, 'Réception et remise des clés']];
const PAID = [[0.3, 15], [4, 25], [12.4, 40], [16, 60], [24, 75], [30, 95], [32, 100]];
const VIEW = {
  maison: { t: [-1.5, 3, 0], az: 36, el: 15, d: 41 }, fondations: { t: [-1.5, 0, 0], az: 30, el: 36, d: 36 }, murs: { t: [-1, 2.5, 0], az: 48, el: 22, d: 38 }, toiture: { t: [0, 6, 0], az: 28, el: 32, d: 36 },
  menuiseries: { t: [0, 3, 1], az: 14, el: 12, d: 31 }, reseaux: { t: [-1, 3.1, 0], az: 4, el: 13, d: 30 }, finitions: { t: [-1, 3, 0], az: 36, el: 15, d: 42 },
  prix: { t: [8.6, 9.3, -8.2], az: 40, el: 5, d: 27 }, bureau: { t: [-11.3, 1.5, 7.6], az: 16, el: 13, d: 13.5 }, avis: { t: [8.2, 1.3, 10.3], az: 10, el: 7, d: 12.5 }, panneau: { t: [2.3, 1.4, 10.3], az: -6, el: 5, d: 6.4 },
  questions: { t: [1, 1.2, 8.9], az: 32, el: 12, d: 9 }, devis: { t: [24, 2, -1.5], az: 22, el: 22, d: 34 }, r3: { t: [-30, 3.5, -0.5], az: 22, el: 15, d: 34 }, r1: { t: [-38, 2, 32], az: 200, el: 15, d: 30 }, r2: { t: [44, 3, 32.5], az: 162, el: 15, d: 32 },
};
const PLACES = { prix: 'Les prix', r1: 'Talant', r2: 'Chenôve', r3: 'Fontaine-lès-Dijon', bureau: 'Le bureau', avis: 'Les avis', panneau: 'Garanties', questions: 'Vos questions', devis: 'Votre projet' };
const PHASE_NAMES = { fondations: 'Fondations', murs: 'Murs', toiture: 'Toiture', menuiseries: 'Fenêtres', reseaux: 'Réseaux', finitions: 'Finitions' };

// ---------- lecture sans 3D ----------
let running = false, ready = false;
function textMode(on) { body.classList.toggle('textmode', on); running = !on && ready; if (!on) { scrollTo(0, 0); if (ready) requestAnimationFrame(loop); } }
for (const id of ['to-text', 'intro-text']) $('#' + id).addEventListener('click', (e) => { e.preventDefault(); textMode(true); });
$('.legal a').addEventListener('click', (e) => { e.preventDefault(); if (ready) textMode(false); });
$('.legal a').textContent = 'Revenir à la maquette 3D';

// ---------- son, synthétisé dans le navigateur ----------
const sound = {
  ctx: null, on: false, last: 0,
  start() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const ctx = (this.ctx = new C()); this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
      const b = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; const g = ctx.createGain(); g.gain.value = 0.045; s.connect(f).connect(g).connect(this.master); s.start();
      const bird = () => {
        if (this.on && !document.hidden) { const t = ctx.currentTime, n = 2 + ((Math.random() * 3) | 0), base = 2300 + Math.random() * 1700;
          for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), gg = ctx.createGain(), t0 = t + i * 0.14; o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.5), t0 + 0.08); gg.gain.setValueAtTime(0.0001, t0); gg.gain.linearRampToValueAtTime(0.03, t0 + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11); o.connect(gg).connect(this.master); o.start(t0); o.stop(t0 + 0.13); } }
        setTimeout(bird, 1600 + Math.random() * 5200);
      }; bird();
    }
    this.ctx.resume(); this.on = true; this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0.9, this.ctx.currentTime + 0.5);
  },
  stop() { this.on = false; if (this.ctx) { this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3); } },
  tick(kind) {
    if (!this.on) return; const now = performance.now(); if (now - this.last < 60) return; this.last = now;
    const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), hi = kind === 'tile';
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = hi ? 2500 + Math.random() * 900 : 600 + Math.random() * 260; f.Q.value = hi ? 6 : 3;
    g.gain.setValueAtTime(hi ? 0.1 : 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (hi ? 0.05 : 0.09)); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + 0.12);
  },
};
const sndBtn = $('.snd');
function setSound(on) { on ? sound.start() : sound.stop(); sndBtn.setAttribute('aria-pressed', String(on)); sndBtn.setAttribute('aria-label', on ? 'Couper le son du chantier' : 'Activer le son du chantier'); }
sndBtn.addEventListener('click', () => setSound(!sound.on));

// ---------- scène ----------
let renderer, scene, camera, controls, house, site, M, sun, hemi, porch, skyU;
const sunDir = new THREE.Vector3();
const C = (h) => new THREE.Color(h);
const DAY = { zen: C(0x3f7fd0), hor: C(0xd6e6f2), sun: C(0xfff0d8), light: C(0xfff3e0), fog: C(0xd0dfea) }, DUSK = { zen: C(0x2c4470), hor: C(0xf6b98a), sun: C(0xffb066), light: C(0xffb070), fog: C(0xe6b594) };

function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06; renderer.localClippingEnabled = true;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(DAY.fog.clone(), 55, 260);
  camera = new THREE.PerspectiveCamera(33, innerWidth / innerHeight, 0.5, 1500);
  skyU = { zen: { value: DAY.zen.clone() }, hor: { value: DAY.hor.clone() }, sunDir: { value: sunDir }, sunCol: { value: DAY.sun.clone() }, sunK: { value: 1 } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 zen; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunK; varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = d.y; vec3 c = mix(hor, zen, pow(clamp(h, 0.0, 1.0), 0.45)); c = mix(c, hor * 0.9, smoothstep(0.0, -0.05, h));
float s = max(dot(d, normalize(sunDir)), 0.0); c += sunCol * sunK * (pow(s, 700.0) * 2.5 + pow(s, 28.0) * 0.2 + pow(s, 5.0) * 0.07);
gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky); scene.userData.sky = sky;
  // quelques nuages très loin
  const cc = document.createElement('canvas'); cc.width = 256; cc.height = 128; const cx = cc.getContext('2d');
  for (let i = 0; i < 26; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, rr = 18 + Math.random() * 30, g = cx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(0, 0, 256, 128); }
  const ct = new THREE.CanvasTexture(cc); ct.colorSpace = THREE.SRGBColorSpace; const cm = new THREE.SpriteMaterial({ map: ct, fog: false, depthWrite: false, transparent: true, opacity: 0.9 }); scene.userData.cloudMat = cm;
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + Math.random() * 0.5, d = 380 + Math.random() * 160, sp = new THREE.Sprite(cm); sp.position.set(Math.cos(a) * d, 70 + Math.random() * 110, Math.sin(a) * d); const sc = 150 + Math.random() * 130; sp.scale.set(sc, sc * 0.42, 1); sp.renderOrder = -5; scene.add(sp); }
  setSun(0);
  // lumière d'ambiance tirée du ciel
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), em = skyMat.clone(); em.uniforms.sunDir.value = sunDir.clone(); em.uniforms.sunK.value = 0.25;
  es.add(new THREE.Mesh(sky.geometry, em)); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.85; pm.dispose();
  sun = new THREE.DirectionalLight(0xfff3e0, 3.1); sun.castShadow = true; const sc = sun.shadow.camera, B = 42;
  sc.left = -B; sc.right = B; sc.top = B; sc.bottom = -B; sc.near = 5; sc.far = 220; sun.shadow.mapSize.setScalar(low ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  sun.target.position.set(-2, 0, 4); scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xd6e6ff, 0x9a917c, 0.95); scene.add(hemi);
  porch = new THREE.PointLight(0xffb86b, 0, 11, 2); porch.position.set(-0.1, 2.9, 4.5); scene.add(porch);
  controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.55; controls.zoomSpeed = 0.75; controls.panSpeed = 0.6;
  controls.minDistance = 5; controls.maxDistance = 135; controls.minPolarAngle = 0.2; controls.maxPolarAngle = Math.PI / 2 - 0.035; controls.screenSpacePanning = false; controls.autoRotateSpeed = 0.45;
  controls.addEventListener('start', () => { fly = null; controls.autoRotate = false; canvas.classList.add('drag'); }); controls.addEventListener('end', () => canvas.classList.remove('drag'));
  controls.addEventListener('change', () => { controls.target.x = Math.min(60, Math.max(-60, controls.target.x)); controls.target.z = Math.min(60, Math.max(-50, controls.target.z)); controls.target.y = Math.min(16, Math.max(0, controls.target.y)); });
}
function setSun(k) { // k : 0 en journée, 1 au coucher du soleil
  const az = THREE.MathUtils.degToRad(lerp(lerp(34, 16, prog(week, 0, 31)), 64, k)), el = THREE.MathUtils.degToRad(lerp(lerp(42, 50, prog(week, 0, 31)), 9, k));
  sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  if (!sun) return;
  sun.position.copy(sunDir).multiplyScalar(110).add(sun.target.position); sun.color.lerpColors(DAY.light, DUSK.light, k); sun.intensity = lerp(2.9, 3.4, k);
  scene.userData.cloudMat.color.lerpColors(C(0xffffff), C(0xffc79a), k); skyU.zen.value.lerpColors(DAY.zen, DUSK.zen, k); skyU.hor.value.lerpColors(DAY.hor, DUSK.hor, k); skyU.sunCol.value.lerpColors(DAY.sun, DUSK.sun, k); scene.fog.color.lerpColors(DAY.fog, DUSK.fog, k);
  hemi.intensity = lerp(1.15, 1.3, k); scene.environmentIntensity = lerp(1.1, 0.8, k); porch.intensity = k * 9;
  for (const m of M.glass.twins || [M.glass]) m.emissiveIntensity = k * 1.7; M.glassFar.emissiveIntensity = k * 0.75; for (const m of M.lamp.twins || [M.lamp]) m.emissiveIntensity = k * 6;
}

// ---------- caméra ----------
let fly = null, offK = 0, panelOpen = false;
const sph = new THREE.Spherical(), tmp = new THREE.Vector3();
const fit = () => { const a = innerWidth / innerHeight; return (a < 1.2 ? Math.min(1.75, 1.2 / a) : 1) * (panelOpen && !small() ? 1.1 : 1); };
function viewPos(v, out) { const az = THREE.MathUtils.degToRad(v.az), el = THREE.MathUtils.degToRad(v.el), d = v.d * fit(); return out.set(v.t[0] + Math.sin(az) * Math.cos(el) * d, v.t[1] + Math.sin(el) * d, v.t[2] + Math.cos(az) * Math.cos(el) * d); }
function flyTo(v, dur = 1.7) {
  const toT = new THREE.Vector3(...v.t), toP = viewPos(v, new THREE.Vector3());
  if (reduce || dur <= 0) { controls.target.copy(toT); camera.position.copy(toP); camera.lookAt(toT); fly = null; return; }
  const a = new THREE.Spherical().setFromVector3(tmp.copy(camera.position).sub(controls.target)), b = new THREE.Spherical().setFromVector3(tmp.copy(toP).sub(toT));
  let dth = b.theta - a.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
  fly = { t0: performance.now(), dur: dur * 1000, fromT: controls.target.clone(), toT, a, b, dth }; controls.autoRotate = false;
}
function stepFly(now) {
  if (!fly) return; const k = ease.inOut(clamp01((now - fly.t0) / fly.dur));
  controls.target.lerpVectors(fly.fromT, fly.toT, k); sph.set(lerp(fly.a.radius, fly.b.radius, k), lerp(fly.a.phi, fly.b.phi, k), fly.a.theta + fly.dth * k);
  camera.position.setFromSpherical(sph).add(controls.target); camera.lookAt(controls.target); if (k >= 1) fly = null;
}
let introK = 1; // 1 tant que l'écran d'entrée est affiché : la maison est décalée pour rester visible à côté du titre
function applyOffset() {
  const W = innerWidth, H = innerHeight; if (offK < 0.002 && introK < 0.002) { if (camera.view) camera.clearViewOffset(); return; }
  if (small()) camera.setViewOffset(W, H, 0, H * (0.3 * offK + 0.24 * introK), W, H); else camera.setViewOffset(W, H, 220 * offK - W * 0.2 * introK, 0, W, H);
}

// ---------- frise ----------
let week = 32, phase = null, playing = false, weekTween = null, cutT = 0, cutK = 0;
const slider = $('#week'), fill = $('#fill'), wkEl = $('#wk'), dateEl = $('#date'), pnameEl = $('#pname'), paidB = $('#paid b'), paidS = $('#paid s'), playBtn = $('.play'), cutBtn = $('#cut');
const START = new Date(2026, 2, 2);
function setWeek(w, src) {
  week = Math.min(32, Math.max(0, w)); runSteps(week); setSun(ease.inOut(prog(week, 31.2, 32)));
  if (src !== 'slider') slider.value = week.toFixed(1);
  fill.style.width = (week / 32) * 100 + '%';
  const n = Math.floor(week + 1e-6); wkEl.textContent = 'Semaine ' + n; slider.setAttribute('aria-valuetext', 'Semaine ' + n);
  const d = new Date(START); d.setDate(d.getDate() + n * 7); dateEl.textContent = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  let name = SUB[0][1]; for (const [t, s] of SUB) if (week >= t) name = s; if (pnameEl.textContent !== name) pnameEl.textContent = name;
  let paid = 0; for (const [t, p] of PAID) if (week >= t) paid = p; paidB.textContent = paid + ' %'; paidS.style.width = paid + '%';
  const ph = PHASES.find((p) => week < p.t1) || PHASES[5];
  if (ph !== phase) {
    const prev = phase; phase = ph;
    $$('#phases button').forEach((b) => b.toggleAttribute('aria-current', b.dataset.phase === ph.key)); $$('#phases button[aria-current]').forEach((b) => b.setAttribute('aria-current', 'true'));
    if (src !== 'init') {
      setCut(ph.cut); if (current && current.dataset.phasePanel && src !== 'phase') openPanel(ph.key);
      if (ph.cut && prev && !prev.cut && src !== 'rewind') toast("La maquette s'ouvre pour montrer l'intérieur.");
      if (src === 'play' && prev && ph.cut !== prev.cut) { flyTo(ph.cut ? VIEW.reseaux : VIEW.maison, 2.4); controls.autoRotate = false; }
    }
  }
  for (const p of pins) if (p.phase) { p.el.classList.toggle('off', week < p.phase.t0 - 0.001 && p.phase.t0 > 0); p.el.classList.toggle('current', p.phase === ph); }
}
function setCut(on, now) { cutT = on ? 1 : 0; cutBtn.setAttribute('aria-pressed', String(!!on)); if (now && house) { cutK = cutT; house.setCut(cutK); } }
function setPlaying(on) { playing = on; playBtn.setAttribute('aria-pressed', String(on)); playBtn.setAttribute('aria-label', on ? 'Mettre le chantier en pause' : 'Lancer le chantier'); if (on && week >= 31.99) setWeek(0, 'rewind'); }
function tweenWeek(to, dur, src, done) { weekTween = { from: week, to, t0: performance.now(), dur: (dur ?? Math.min(2.8, Math.max(0.9, Math.abs(to - week) * 0.11))) * 1000, src, done }; }
slider.addEventListener('input', () => { weekTween = null; setPlaying(false); setWeek(parseFloat(slider.value), 'slider'); });
playBtn.addEventListener('click', () => { weekTween = null; setPlaying(!playing); });
cutBtn.addEventListener('click', () => { setCut(!cutT); if (cutT) flyTo({ ...VIEW.reseaux, t: [-1, 3.1, 0] }); });

// ---------- panneaux et lieux ----------
let current = null, lastFocus = null, toastT = 0;
const toastEl = $('#toast');
function toast(msg, ms = 4200) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms); }
function openPanel(id) {
  const el = $('#p-' + id); if (!el || el === current) return;
  if (current) current.classList.remove('open'); else lastFocus = document.activeElement;
  current = el; el.classList.add('open'); el.scrollTop = 0; panelOpen = true; body.classList.add('panel-open'); $('#rail').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
  const h = $('h2', el); h.tabIndex = -1; h.focus({ preventScroll: true });
  $$('#rail button').forEach((b) => (b.dataset.place === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  site.setGhost(id === 'devis' ? 1 : 0);
}
function closePanel() {
  if (!current) return; current.classList.remove('open'); current = null; panelOpen = false; body.classList.remove('panel-open'); site.setGhost(0);
  $$('#rail button').forEach((b) => b.removeAttribute('aria-current')); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
function goPlace(key) {
  weekTween = null; setPlaying(false);
  if (key === 'maison') { openPanel('maison'); flyTo(VIEW.maison); return; }
  openPanel(key); flyTo(VIEW[key]);
}
function goPhase(key) {
  const ph = PHASES.find((p) => p.key === key); setPlaying(false); openPanel(key); flyTo(VIEW[key], 2);
  if (reduce) setWeek(ph.show, 'phase'); else tweenWeek(ph.show, null, 'phase'); setCut(ph.cut);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-place],[data-phase],.x'); if (!b || b.closest('.pins')) return;
  if (b.classList.contains('x')) { closePanel(); return; }
  e.preventDefault(); if (body.classList.contains('textmode')) { if (!ready) return; textMode(false); }
  if (b.dataset.place) goPlace(b.dataset.place); else goPhase(b.dataset.phase);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (current) closePanel(); if ($('#rail').classList.contains('open')) { $('#rail').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false'); if ($('#rail').contains(document.activeElement)) $('.menu-btn').focus(); } } });
$('.menu-btn').addEventListener('click', (e) => { const o = $('#rail').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(o)); });
document.addEventListener('pointerdown', (e) => { if ($('#rail').classList.contains('open') && !e.target.closest('#rail, .menu-btn')) { $('#rail').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false'); } });

// ---------- formulaire ----------
const form = $('#form'), fmsg = $('#fmsg');
function showErr(f) { // premier champ en erreur : focus, et le panneau défile pour montrer le champ et le message
  f.focus({ preventScroll: true });
  const box = body.classList.contains('textmode') ? null : f.closest('.panel'), r = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const vt = r.top + (box ? 50 : 100), vb = r.bottom - 16, ft = f.getBoundingClientRect().top - 30, mb = fmsg.getBoundingClientRect().bottom;
  let d = mb > vb ? mb - vb : (ft < vt ? ft - vt : 0); if (ft - d < vt) d = ft - vt;
  if (d) (box || window).scrollBy({ top: d, behavior: reduce ? 'auto' : 'smooth' });
}
form.addEventListener('submit', (e) => {
  e.preventDefault(); const req = $$('[required]', form), bad = req.filter((f) => !f.value.trim());
  req.forEach((f) => f.setAttribute('aria-invalid', String(bad.includes(f))));
  if (bad.length) { fmsg.textContent = 'Il manque votre nom ou votre téléphone.'; showErr(bad[0]); return; }
  fmsg.textContent = 'Merci ' + form.nom.value.trim().split(' ')[0] + '. Demande enregistrée, nous vous rappelons sous 48 heures ouvrées. (Démonstration : rien n\'est envoyé.)'; form.reset();
});

// ---------- repères sur la maquette ----------
const pins = [], pinBox = $('#pins');
function addPin(key, pos, label, phaseObj, n) {
  const el = document.createElement('button'); el.type = 'button'; el.className = 'pin ' + (phaseObj ? 'phase' : 'place');
  el.innerHTML = `<span class="dot">${phaseObj ? n : ''}</span><span class="lbl">${label}</span>`; el.setAttribute('aria-label', (phaseObj ? 'Étape ' + n + ' : ' : 'Lieu : ') + label);
  el.addEventListener('click', () => (phaseObj ? goPhase(key) : goPlace(key))); pinBox.appendChild(el); pins.push({ el, pos, key, phase: phaseObj, x: -1, y: -1 });
}
const pv = new THREE.Vector3();
function placePins() {
  const W = innerWidth, H = innerHeight;
  for (const p of pins) {
    pv.copy(p.pos).project(camera); const x = (pv.x * 0.5 + 0.5) * W, y = (-pv.y * 0.5 + 0.5) * H, vis = pv.z < 1 && x > -40 && x < W + 40 && y > -40 && y < H + 40;
    if (!vis) { if (p.x !== -9999) { p.el.style.visibility = 'hidden'; p.x = -9999; } continue; }
    if (Math.abs(x - p.x) > 0.3 || Math.abs(y - p.y) > 0.3) { if (p.x === -9999) p.el.style.visibility = ''; p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; p.x = x; p.y = y; }
    p.z = pv.z;
  }
  // deux étiquettes de lieux qui se recouvrent : on garde celle de devant, l'autre ne montre que son repère
  const vis = pins.filter((p) => !p.phase && p.x !== -9999).sort((a, b) => a.z - b.z), kept = [];
  for (const p of vis) {
    p.lw = p.lw || p.el.querySelector('.lbl').offsetWidth || 90;
    const r = [p.x - 16, p.y - 18, p.x + 24 + p.lw, p.y + 14];
    const hit = kept.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
    if (hit !== !!p.tuck) { p.tuck = hit; p.el.classList.toggle('tuck', hit); }
    if (!hit) kept.push(r);
  }
}

// ---------- pointeur : survol et clic sur les objets ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let down = null, hot = null;
function pick(e) { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(site.hits, false)[0]; return h ? h.object.userData.place : null; }
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null; if (moved > 7 || dt > 600) return;
  const place = pick(e); if (!place) return; if (place === 'maison') { setPlaying(false); openPanel(phase.key); } else goPlace(place);
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || e.buttons) return; const place = pick(e); if (place === hot) return; hot = place; canvas.classList.toggle('hover', !!place);
  for (const p of pins) p.el.classList.toggle('hot', !p.phase && p.key === place);
});

// ---------- boucle ----------
let last = 0, slow = 0, pr = 0;
function adapt(dt) { // si l'appareil peine, on baisse la finesse plutôt que la fluidité
  if (dt > 0.034) slow++; else slow = Math.max(0, slow - 2);
  if (slow > 45) { slow = 0; pr = pr || renderer.getPixelRatio(); if (pr > 1) { pr = Math.max(1, pr - 0.5); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(sun.shadow.mapSize.x / 2); sun.shadow.map?.dispose(); sun.shadow.map = null; } }
}
function loop(now) {
  if (!running) return; requestAnimationFrame(loop);
  const raw = (now - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = now; if (raw < 0.5) adapt(raw);
  if (weekTween) { const k = clamp01((now - weekTween.t0) / weekTween.dur); setWeek(lerp(weekTween.from, weekTween.to, ease.inOut(k)), weekTween.src); if (k >= 1) { const d = weekTween.done; weekTween = null; if (d) d(); } }
  else if (playing) { setWeek(week + dt * 0.95, 'play'); if (week >= 32) { setPlaying(false); toast('La maison est livrée. Touchez les repères orange pour visiter le chantier.', 6000); } }
  if (cutK !== cutT) { cutK += (cutT - cutK) * (1 - Math.exp(-dt * 7)); if (Math.abs(cutK - cutT) < 0.004) cutK = cutT; house.setCut(cutK); }
  const ot = panelOpen ? 1 : 0, it = body.classList.contains('entered') ? 0 : 1;
  if (offK !== ot || introK !== it) { offK += (ot - offK) * (1 - Math.exp(-dt * 6)); if (Math.abs(offK - ot) < 0.003) offK = ot; introK += (it - introK) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(introK - it) < 0.003) introK = it; applyOffset(); }
  stepFly(now); if (!fly) controls.update();
  site.update(dt, now / 1000);
  scene.userData.sky.position.copy(camera.position);
  renderer.render(scene, camera); placePins();
}
addEventListener('resize', () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); applyOffset(); });
document.addEventListener('visibilitychange', () => { last = performance.now(); });

// ---------- démarrage ----------
const loadBar = $('#loadbar'), loadTxt = $('#loadtxt');
const step = async (p, t) => { loadBar.style.width = p + '%'; loadTxt.textContent = t; await tick(); await tick(); };
async function boot() {
  try {
    await step(8, 'Préparation du terrain');
    await Promise.race([Promise.all([document.fonts.load('600 40px "Instrument Sans"'), document.fonts.load('500 30px "IBM Plex Mono"'), document.fonts.load('400 30px "IBM Plex Mono"')]), new Promise((r) => setTimeout(r, 2500))]);
    M = makeMaterials(low); setup();
    await step(30, 'Livraison des matériaux');
    const hb = buildHouse(M, { tick: (k) => sound.tick(k) }); house = hb; scene.add(hb.group);
    await step(62, 'Montage de la grue');
    site = buildSite(M, scene);
    for (const [i, ph] of PHASES.entries()) addPin(ph.key, hb.pins[ph.key], PHASE_NAMES[ph.key], ph, i + 1);
    for (const k of Object.keys(PLACES)) addPin(k, site.pins[k], PLACES[k]);
    await step(88, 'Dernier coup de balai');
    setWeek(32, 'init'); house.setCut(0);
    const v = { ...VIEW.maison, az: 30, el: 8, d: 40 }; controls.target.set(...v.t); viewPos(v, camera.position); camera.lookAt(controls.target); controls.autoRotate = !reduce; applyOffset();
    renderer.compile(scene, camera); ready = true; running = true; last = performance.now(); requestAnimationFrame(loop);
    await step(100, 'La maison est prête'); $('#load').style.visibility = 'hidden';
    for (const id of ['enter', 'enter-snd']) { const b = $('#' + id); b.disabled = false; b.addEventListener('click', () => enter(id === 'enter-snd')); }
    if (window.self === window.top) $('#enter').focus({ preventScroll: true }); // pas de vol de focus dans un aperçu en iframe
    if (location.hash === '#lire') textMode(true);
  } catch (err) { console.error(err); loadTxt.textContent = "La 3D n'est pas disponible sur cet appareil."; textMode(true); }
}
function enter(withSound) {
  $('#intro').classList.add('gone'); body.classList.add('entered'); if (withSound) setSound(true);
  controls.autoRotate = false; flyTo(VIEW.maison, 3.2);
  if (reduce) { setWeek(0, 'rewind'); toast('Faites glisser la frise pour construire la maison. Touchez les repères orange.', 7000); return; }
  tweenWeek(0, 3.2, 'rewind', () => { setPlaying(true); controls.autoRotateSpeed = 0.22; controls.autoRotate = true; toast('Faites glisser la frise pour construire la maison. Touchez les repères orange.', 7000); });
}
window.__chantier = { setWeek: (w) => { weekTween = null; setPlaying(false); setWeek(w); }, goPlace, goPhase, setCut, enter, view: (v) => flyTo(v, 0), close: () => closePanel(), get s() { return { cutK, cutT, week, house, scene, renderer }; } };
boot();
