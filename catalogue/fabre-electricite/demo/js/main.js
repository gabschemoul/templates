// Fabre Électricité : la maison en 3D, le compteur, le tableau et les panneaux.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeMaterials, std } from './mat.js';
import { buildVilla } from './villa.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, canvas = $('#scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;
const low = small() || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]q=low/.test(location.search);
const tick = () => new Promise((r) => requestAnimationFrame(() => r()));
const lerp = (a, b, k) => a + (b - a) * k, clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), easeIO = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
const fr = (n) => n.toFixed(1).replace('.', ',');

const ITEMS = [
  { key: 'eclairage', label: 'Éclairage', kw: 0.3, panel: 'eclairage' }, { key: 'prises', label: 'Télé, box, bureau', kw: 0.4, panel: 'prises' },
  { key: 'plaques', label: 'Plaques de cuisson', kw: 3.2, panel: 'cuisine' }, { key: 'four', label: 'Four', kw: 2.4, panel: 'cuisine' }, { key: 'linge', label: 'Lave-linge', kw: 2.2, panel: 'cuisine' },
  { key: 'ballon', label: 'Chauffe-eau', kw: 2.4, panel: 'chauffe-eau' }, { key: 'clim', label: 'Climatisation', kw: 1.8, panel: 'clim' }, { key: 'sdb', label: 'Sèche-serviettes', kw: 0.75, panel: 'sdb' },
  { key: 'borne', label: 'Borne de recharge', kw: 7.4, panel: 'borne' }, { key: 'piscine', label: 'Piscine et jardin', kw: 1.2, panel: 'exterieur' },
];
const BASE = 0.3, LIMIT = 9, BY = Object.fromEntries(ITEMS.map((i) => [i.key, i]));
const PAGES = { tableau: 'Le tableau', tarifs: 'Tarifs', avis: 'Avis clients', equipe: "L'équipe", zone: 'Secteur', questions: 'Questions', devis: 'Devis gratuit' };
const VIEW = {
  maison: { t: [1.5, 0, 3.3], az: 40, el: 43, d: 45 }, depannage: { t: [-0.6, 0.8, -1.2], az: 26, el: 52, d: 24 },
  eclairage: { t: [2.2, 0.8, 1], az: 56, el: 40, d: 15 }, prises: { t: [0.6, 0.8, 2.5], az: 72, el: 38, d: 13 }, plaques: { t: [2.5, 0.9, -2.1], az: 30, el: 46, d: 12.5 }, four: { t: [1.4, 1, -2.6], az: 66, el: 36, d: 10.5 },
  linge: { t: [-2.2, 0.8, -2.7], az: 56, el: 50, d: 11 }, ballon: { t: [-1.2, 1.1, -2.9], az: 14, el: 44, d: 10.5 }, tableau: { t: [-1.5, 1.2, -3], az: 4, el: 40, d: 10 }, clim: { t: [3.6, 1.4, -2.7], az: 18, el: 32, d: 11.5 },
  sdb: { t: [-5.2, 0.9, -2.4], az: 58, el: 48, d: 12 }, borne: { t: [7, 0.9, -1.7], az: 64, el: 40, d: 14 }, piscine: { t: [0.6, 0, 9.4], az: 30, el: 36, d: 23 },
  tarifs: { t: [1.4, 0.5, 2.5], az: 60, el: 44, d: 11 }, avis: { t: [1.3, 1.1, -3], az: 62, el: 34, d: 10 }, equipe: { t: [2.6, 0.9, -3], az: 30, el: 48, d: 21 }, zone: { t: [12, 1, 3.6], az: 76, el: 28, d: 17 },
  questions: { t: [2.1, 0.9, -1.8], az: 44, el: 46, d: 9 }, devis: { t: [5.4, 1, 3.2], az: 74, el: 28, d: 11 },
  cuisine: { t: [2.5, 0.9, -2.1], az: 30, el: 46, d: 12.5 }, 'chauffe-eau': { t: [-1.2, 1.1, -2.9], az: 14, el: 44, d: 10.5 }, exterieur: { t: [0.6, 0, 9.4], az: 30, el: 36, d: 23 },
};

// ---------- lecture sans 3D ----------
let running = false, ready = false;
function textMode(on) { body.classList.toggle('textmode', on); running = !on && ready; if (!on) { scrollTo(0, 0); if (ready) requestAnimationFrame(loop); } }
for (const id of ['to-text', 'intro-text']) $('#' + id).addEventListener('click', (e) => { e.preventDefault(); textMode(true); });
$('.legal a').addEventListener('click', (e) => { e.preventDefault(); if (ready) textMode(false); });

// ---------- son ----------
const sound = {
  ctx: null, on: false,
  start() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const ctx = (this.ctx = new C()); this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
      const b = (this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const cricket = () => { // grillons la nuit
        if (this.on && !document.hidden && night > 0.5) { const t = ctx.currentTime, f = 4300 + Math.random() * 500; for (let i = 0; i < 3 + ((Math.random() * 3) | 0); i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + i * 0.07; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.012, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.05); o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.06); } }
        setTimeout(cricket, 500 + Math.random() * 1700);
      }; cricket();
    }
    this.ctx.resume(); this.on = true; this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0.9, this.ctx.currentTime + 0.4);
  },
  stop() { this.on = false; if (this.ctx) { this.master.gain.cancelScheduledValues(0); this.master.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.3); } },
  click(hi) { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = hi ? 2600 : 1500; f.Q.value = 4; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + 0.07); },
  clac() { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.28); g.gain.setValueAtTime(0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.34); this.click(false); },
  rise() { if (!this.on) return; const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(520, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.62); },
};
const sndBtn = $('.snd');
function setSound(v) { v ? sound.start() : sound.stop(); sndBtn.setAttribute('aria-pressed', String(v)); sndBtn.setAttribute('aria-label', v ? 'Couper le son' : 'Activer le son'); }
sndBtn.addEventListener('click', () => setSound(!sound.on));

// ---------- état électrique ----------
const on = { eclairage: true, prises: true, piscine: true }, lvl = {};
let tripped = false, shed = false, everTripped = false, overSince = 0, calc = { load: 0, borne: 0, paused: [] }, wires = 0, wiresT = 0, night = 0.82;
function compute() {
  const act = {}; let fixed = BASE; for (const it of ITEMS) if (on[it.key] && it.key !== 'borne') { act[it.key] = it.kw; fixed += it.kw; }
  const paused = []; let borne = on.borne ? 7.4 : 0;
  if (shed) {
    const order = ['ballon', 'sdb', 'linge', 'clim']; const drop = () => { for (const k of order) if (act[k]) { fixed -= act[k]; delete act[k]; paused.push(k); return true; } return false; };
    if (on.borne) { while (LIMIT - 0.3 - fixed < 1.4 && drop()); const avail = LIMIT - 0.3 - fixed; if (avail >= 1.4) borne = Math.min(7.4, avail); else { borne = 0; paused.push('borne'); } }
    while (fixed + borne > LIMIT - 0.2 && drop());
  }
  return { load: fixed + borne, borne, paused };
}
const rows = {}, statusEl = $('#status'), meterEl = $('.meter'), barF = $('#bar-f'), digitsEl = $('#digits');
const SEG = { a: 'M3 1h10l-2 2H5z', b: 'M14 2v9l-2-1.5V4z', c: 'M14 13v9l-2-2v-5.5z', d: 'M3 23h10l-2-2H5z', e: 'M2 13v9l2-2v-5.5z', f: 'M2 2v9l2-1.5V4z', g: 'M4.5 11h7l1.5 1-1.5 1h-7L3 12z' }, DIG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abfgcd'];
const digit = (n) => `<svg viewBox="0 0 16 24" aria-hidden="true">${Object.keys(SEG).map((k) => `<path d="${SEG[k]}" class="${n >= 0 && DIG[n].includes(k) ? '' : 'off'}" fill="currentColor"/>`).join('')}</svg>`;
let shown = '', dispLoad = 0;
function showDigits(v) { const s = v.toFixed(1).padStart(4, ' '); if (s === shown) return; shown = s; digitsEl.innerHTML = digit(s[0] === ' ' ? -1 : +s[0]) + digit(+s[1]) + '<span class="dp"></span>' + digit(+s[3]); digitsEl.setAttribute('aria-label', fr(v) + ' kVA'); }
function apply() {
  calc = compute(); const over = !tripped && calc.load > LIMIT;
  if (over && !overSince) overSince = performance.now(); if (!over) overSince = 0;
  for (const it of ITEMS) {
    const r = rows[it.key], isOn = !!on[it.key] && !tripped, paused = calc.paused.includes(it.key);
    r.li.classList.toggle('on', isOn && !paused); r.li.classList.toggle('paused', isOn && paused); r.lever.setAttribute('aria-pressed', String(isOn));
    r.kw.textContent = paused && isOn ? 'en pause' : it.key === 'borne' && isOn && shed && calc.borne < 7.3 ? fr(calc.borne) + ' kW' : fr(it.kw) + ' kW';
    const p = pins.find((x) => x.key === it.key); if (p) { p.el.classList.toggle('on', isOn && !paused); p.el.classList.toggle('paused', isOn && paused); p.el.setAttribute('aria-pressed', String(isOn)); }
  }
  meterEl.classList.toggle('over', over); meterEl.classList.toggle('warn', !over && !tripped && calc.load > 6.9);
  barF.style.width = Math.min(100, (calc.load / 11) * 100) + '%';
  let s;
  if (tripped) s = 'Plus de courant. Le tableau est dans le cellier : touchez le repère rouge pour réarmer.';
  else if (over) s = fr(calc.load) + ' kVA demandés pour un abonnement de 9. Ça va sauter.';
  else if (shed && calc.paused.length) s = 'Le délesteur met en pause : ' + calc.paused.map((k) => BY[k].label.toLowerCase()).join(', ') + '.';
  else if (shed && on.borne && calc.borne < 7.3) s = 'Le délesteur ralentit la borne à ' + fr(calc.borne) + ' kW. Rien ne saute.';
  else if (calc.load > 6.9) s = 'On approche de la limite. Encore un appareil ?';
  else if (calc.load < 1) s = 'Tout est éteint, ou presque.';
  else s = 'Tout va bien. Allumez autre chose.';
  if (statusEl.textContent !== s) statusEl.textContent = s;
}
function toggle(key, quiet) {
  if (tripped) return; on[key] = !on[key]; sound.click(on[key]); villa.flash(key);
  if (key === 'eclairage') for (const k of Object.keys(villa.sw)) if (villa.sw[k].circ === 'eclairage') villa.sw[k].on = true;
  apply(); stopTour();
  if (!quiet) { const it = BY[key]; toast(it.label + (on[key] ? ' : ' + fr(it.kw) + ' kW de plus.' : ' : éteint.'), 3600, 'Voir la prestation', () => goItem(key)); }
}
function trip() {
  tripped = true; overSince = 0; body.classList.add('tripped'); sound.clac(); $('#rearm').hidden = false; $('#main-txt').textContent = 'Disjoncté';
  const p = pins.find((x) => x.key === 'tableau'); p.el.classList.add('reset', 'show'); $('.lbl', p.el).textContent = 'Réarmer ici';
  toast('Clac. ' + fr(calc.load) + ' kVA demandés, 9 autorisés : le compteur a tout coupé.', 6500); closePanel(); flyTo(VIEW.depannage, 2.2); apply();
}
function rearm() {
  if (!tripped) return; tripped = false; body.classList.remove('tripped'); $('#rearm').hidden = true; $('#main-txt').textContent = 'Sous tension'; sound.rise();
  for (const it of ITEMS) on[it.key] = it.key === 'eclairage' || it.key === 'prises';
  const p = pins.find((x) => x.key === 'tableau'); p.el.classList.remove('reset', 'show'); $('.lbl', p.el).textContent = PAGES.tableau;
  Object.keys(villa.sw).filter((k) => villa.sw[k].circ === 'eclairage').forEach((k, i) => { villa.sw[k].on = false; setTimeout(() => { villa.sw[k].on = true; sound.click(true); }, 150 + i * 110); });
  apply(); toast('Courant rétabli. Les gros appareils sont restés éteints.', 4200);
  if (!everTripped) { everTripped = true; setTimeout(() => { if (!tripped) { openPanel('depannage'); flyTo(VIEW.depannage); } }, 1700); }
}
$('#rearm').addEventListener('click', rearm); $('#main-sw').addEventListener('click', () => (tripped ? rearm() : goPage('depannage')));
$('#all-on').addEventListener('click', () => { if (tripped) return; for (const it of ITEMS) on[it.key] = true; for (const k of Object.keys(villa.sw)) villa.sw[k].on = true; sound.click(true); ITEMS.forEach((it) => villa.flash(it.key)); apply(); stopTour(); });
$('#all-off').addEventListener('click', () => { if (tripped) return; for (const it of ITEMS) on[it.key] = false; sound.click(false); apply(); stopTour(); });
$('#shed-btn').addEventListener('click', () => { shed = true; $('#shed-row').hidden = false; $('#shed-btn').textContent = 'Délesteur posé'; $('#shed-btn').disabled = true; closePanel(); flyTo(VIEW.maison); apply(); toast('Délesteur posé. Touchez « Tout allumer » : il met en pause ce qui peut attendre, et rien ne saute.', 7000); });
$('#wires').addEventListener('click', (e) => { wiresT = wiresT ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', String(!!wiresT)); if (wiresT) toast('Chaque câble part du tableau. Ceux qui sont sous tension s’animent.', 4500); });

// ---------- scène ----------
let renderer, scene, camera, controls, villa, M, sun, hemi, torch, table;
const C = (h) => new THREE.Color(h), sunDir = new THREE.Vector3();
const DAY = { bg: C(0xdcd5c8), table: C(0xd6cfc1), sun: C(0xfff1dc), skyH: C(0xdfe9ff), gndH: C(0xb7ab97) }, NIGHT = { bg: C(0x090f1b), table: C(0x0b1220), sun: C(0x8fa9ff), skyH: C(0x33457a), gndH: C(0x080b12) };
function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene(); scene.background = NIGHT.bg.clone(); scene.fog = new THREE.Fog(scene.background, 60, 150);
  camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.5, 400);
  // lumière d'ambiance : un simple dégradé de ciel
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 vD; void main(){ float h = normalize(vD).y; vec3 c = mix(vec3(0.86, 0.84, 0.8), vec3(0.62, 0.74, 0.95), pow(clamp(h, 0.0, 1.0), 0.5)); c = mix(c, vec3(0.5, 0.46, 0.4), smoothstep(0.0, -0.2, h)); gl_FragColor = vec4(c, 1.0); }' })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose();
  sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; const sc = sun.shadow.camera, B = 21; sc.left = -B; sc.right = B; sc.top = B; sc.bottom = -B; sc.near = 5; sc.far = 140;
  sun.shadow.mapSize.setScalar(low ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; sun.target.position.set(1.5, 0, 3.5); scene.add(sun, sun.target);
  hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  torch = new THREE.SpotLight(0xfff0d2, 0, 120, 0.085, 0.55, 0); torch.castShadow = !low; torch.shadow.mapSize.setScalar(1024); torch.shadow.bias = -0.0005; scene.add(torch, torch.target);
  table = new THREE.Mesh(new THREE.CircleGeometry(160, 48).rotateX(-Math.PI / 2), std({ color: 0xffffff, roughness: 1 })); table.position.y = -2.2; table.receiveShadow = true; scene.add(table);
  controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = 0.08; controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.75; controls.panSpeed = 0.6;
  controls.minDistance = 5; controls.maxDistance = 70; controls.minPolarAngle = 0.3; controls.maxPolarAngle = 1.18; controls.minAzimuthAngle = -0.25; controls.maxAzimuthAngle = 1.8; controls.screenSpacePanning = false; controls.autoRotateSpeed = 0.35;
  controls.addEventListener('start', () => { fly = null; controls.autoRotate = false; canvas.classList.add('drag'); stopTour(); }); controls.addEventListener('end', () => canvas.classList.remove('drag'));
  controls.addEventListener('change', () => { const t = controls.target; t.x = Math.min(14, Math.max(-11, t.x)); t.z = Math.min(14, Math.max(-7, t.z)); t.y = Math.min(4, Math.max(0, t.y)); });
}
function setNight(n) {
  night = n; body.classList.toggle('day', n < 0.42);
  const az = THREE.MathUtils.degToRad(lerp(-38, 118, n)), el = THREE.MathUtils.degToRad(lerp(56, 40, n)); sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  sun.position.copy(sunDir).multiplyScalar(70).add(sun.target.position); sun.color.lerpColors(DAY.sun, NIGHT.sun, n); base.sun = lerp(3.1, 0.42, easeIO(n));
  hemi.color.lerpColors(DAY.skyH, NIGHT.skyH, n); hemi.groundColor.lerpColors(DAY.gndH, NIGHT.gndH, n); base.hemi = lerp(1.0, 0.72, n);
  scene.background.lerpColors(DAY.bg, NIGHT.bg, easeIO(n)); scene.fog.color.copy(scene.background); table.material.color.lerpColors(DAY.table, NIGHT.table, easeIO(n));
  base.env = lerp(0.95, 0.2, easeIO(n)); renderer.toneMappingExposure = lerp(1.0, 1.18, n); dimNow();
}
const base = { sun: 1, hemi: 1, env: 1 }; let black = 0;
function dimNow() { const k = 1 - 0.62 * black * night; sun.intensity = base.sun * k; hemi.intensity = base.hemi * k; scene.environmentIntensity = base.env * k; } // pendant la coupure, la nuit devient plus noire
$('#night').addEventListener('input', (e) => setNight(parseFloat(e.target.value)));

// ---------- caméra ----------
let fly = null, offK = 0, introK = 1, panelOpen = false;
const sph = new THREE.Spherical(), tmp = new THREE.Vector3();
const fit = () => { const a = innerWidth / innerHeight; return (a < 1.2 ? Math.min(1.9, 1.25 / a) : 1) * (panelOpen && !small() ? 1.08 : 1); };
function viewPos(v, out) { const az = THREE.MathUtils.degToRad(v.az), el = THREE.MathUtils.degToRad(v.el), d = v.d * fit(); return out.set(v.t[0] + Math.sin(az) * Math.cos(el) * d, v.t[1] + Math.sin(el) * d, v.t[2] + Math.cos(az) * Math.cos(el) * d); }
function flyTo(v, dur = 1.7) {
  const toT = new THREE.Vector3(...v.t), toP = viewPos(v, new THREE.Vector3());
  if (reduce || dur <= 0) { controls.target.copy(toT); camera.position.copy(toP); camera.lookAt(toT); fly = null; return; }
  const a = new THREE.Spherical().setFromVector3(tmp.copy(camera.position).sub(controls.target)), b = new THREE.Spherical().setFromVector3(tmp.copy(toP).sub(toT));
  let dth = b.theta - a.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth)); fly = { t0: performance.now(), dur: dur * 1000, fromT: controls.target.clone(), toT, a, b, dth }; controls.autoRotate = false;
}
function stepFly(now) { if (!fly) return; const k = easeIO(clamp01((now - fly.t0) / fly.dur)); controls.target.lerpVectors(fly.fromT, fly.toT, k); sph.set(lerp(fly.a.radius, fly.b.radius, k), lerp(fly.a.phi, fly.b.phi, k), fly.a.theta + fly.dth * k); camera.position.setFromSpherical(sph).add(controls.target); camera.lookAt(controls.target); if (k >= 1) fly = null; }
function applyOffset() { // la maison reste centrée dans la zone libre : à droite du tableau, au-dessus du compteur
  const W = innerWidth, H = innerHeight, free = (1 - offK) * (1 - introK);
  if (small()) camera.setViewOffset(W, H, 0, H * (0.3 * offK + 0.24 * introK + 0.09 * free), W, H); else camera.setViewOffset(W, H, 215 * offK - W * 0.2 * introK - (W > 1100 ? 135 : 0) * free, 48 * free, W, H);
}

// ---------- panneaux ----------
let current = null, lastFocus = null, toastT = 0, toastFn = null;
const toastEl = $('#toast'), toastB = $('#toast-b');
function toast(msg, ms = 4200, action, fn) { $('#toast-t').textContent = msg; toastB.hidden = !action; if (action) toastB.textContent = action; toastFn = fn || null; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), ms); }
toastB.addEventListener('click', () => { toastEl.classList.remove('show'); if (toastFn) toastFn(); });
function openPanel(id) {
  const el = $('#p-' + id); if (!el || el === current) return; if (current) current.classList.remove('open'); else lastFocus = document.activeElement;
  current = el; el.classList.add('open'); el.scrollTop = 0; panelOpen = true; body.classList.add('panel-open'); $('#board').classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false');
  const h = $('h2', el); h.tabIndex = -1; h.focus({ preventScroll: true });
  $$('.pages button, .pages-m button').forEach((b) => (b.dataset.go === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  for (const it of ITEMS) rows[it.key].li.classList.toggle('cur', it.panel === id);
}
function closePanel() { if (!current) return; current.classList.remove('open'); current = null; panelOpen = false; body.classList.remove('panel-open'); $$('.pages button, .pages-m button').forEach((b) => b.removeAttribute('aria-current')); for (const it of ITEMS) rows[it.key].li.classList.remove('cur'); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
function goPage(key) { openPanel(key); flyTo(VIEW[key] || VIEW.maison); }
function goItem(key) { openPanel(BY[key].panel); flyTo(VIEW[key] || VIEW.maison); }
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go],[data-item],.x'); if (!b || b.closest('.pins')) return;
  if (b.classList.contains('x')) { closePanel(); stopTour(); return; }
  e.preventDefault(); if (body.classList.contains('textmode')) { if (!ready) return; textMode(false); } stopTour();
  if (b.dataset.item) goItem(b.dataset.item); else goPage(b.dataset.go);
});
const closeBoard = (focusBtn) => { const b = $('#board'); if (!b.classList.contains('open')) return; const had = b.contains(document.activeElement); b.classList.remove('open'); $('.menu-btn').setAttribute('aria-expanded', 'false'); if (focusBtn && had) $('.menu-btn').focus(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (current) closePanel(); closeBoard(true); stopTour(); } });
$('.menu-btn').addEventListener('click', (e) => { const o = $('#board').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', String(o)); });
document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#board, .menu-btn')) closeBoard(); });
// visite guidée
const TOUR = ['maison', 'plaques', 'clim', 'sdb', 'borne', 'piscine', 'tableau', 'devis']; let tourI = -1, tourT = 0;
function stopTour() { if (tourI < 0) return; tourI = -1; clearTimeout(tourT); $('#tour').setAttribute('aria-pressed', 'false'); }
function nextTour() { if (tourI < 0) return; const k = TOUR[tourI % TOUR.length]; tourI++; const keep = tourI; if (BY[k]) { openPanel(BY[k].panel); flyTo(VIEW[k], 2.4); } else { openPanel(k); flyTo(VIEW[k], 2.4); } tourI = keep; tourT = setTimeout(nextTour, 7500); }
$('#tour').addEventListener('click', (e) => { if (tourI >= 0) { stopTour(); return; } tourI = 0; e.currentTarget.setAttribute('aria-pressed', 'true'); nextTour(); });
// formulaire
const form = $('#form'), fmsg = $('#fmsg');
function showErr(f) { // premier champ en erreur : focus, et le panneau défile pour montrer le champ et le message
  f.focus({ preventScroll: true });
  const box = body.classList.contains('textmode') ? null : f.closest('.panel'), r = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
  const vt = r.top + (box ? 50 : 100), vb = r.bottom - 16, ft = f.getBoundingClientRect().top - 30, mb = fmsg.getBoundingClientRect().bottom;
  let d = mb > vb ? mb - vb : (ft < vt ? ft - vt : 0); if (ft - d < vt) d = ft - vt;
  if (d) (box || window).scrollBy({ top: d, behavior: reduce ? 'auto' : 'smooth' });
}
form.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', form), bad = req.filter((f) => !f.value.trim()); req.forEach((f) => f.setAttribute('aria-invalid', String(bad.includes(f)))); if (bad.length) { fmsg.textContent = 'Il manque votre nom ou votre téléphone.'; showErr(bad[0]); return; } fmsg.textContent = 'Merci ' + form.nom.value.trim().split(' ')[0] + '. Nous vous rappelons dans la journée. (Démonstration : rien n\'est envoyé.)'; form.reset(); });

// ---------- tableau et repères ----------
const pins = [], pinBox = $('#pins');
const ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.6v6M4.5 4.3a5 5 0 1 0 7 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
function buildUI() {
  const ul = $('#rows');
  for (const it of ITEMS) {
    const li = document.createElement('li'); li.innerHTML = `<button class="lever" type="button" aria-pressed="false" aria-label="Allumer ou éteindre : ${it.label}"><i></i></button><button class="rl" type="button" data-item="${it.key}">${it.label}</button><span class="rk"></span>`;
    ul.appendChild(li); rows[it.key] = { li, lever: $('.lever', li), kw: $('.rk', li) }; rows[it.key].lever.addEventListener('click', () => toggle(it.key, true));
    const el = document.createElement('button'); el.type = 'button'; el.className = 'pin power'; el.innerHTML = `<span class="dot">${ICON}</span><span class="lbl">${it.label}, ${fr(it.kw)} kW</span>`; el.setAttribute('aria-label', 'Allumer ou éteindre : ' + it.label);
    el.addEventListener('click', () => toggle(it.key)); pinBox.appendChild(el); pins.push({ el, pos: villa.pins[it.key], key: it.key, x: -1, y: -1 });
  }
  for (const k of Object.keys(PAGES)) { const el = document.createElement('button'); el.type = 'button'; el.className = 'pin page'; el.innerHTML = `<span class="dot"></span><span class="lbl">${PAGES[k]}</span>`; el.setAttribute('aria-label', PAGES[k]); el.addEventListener('click', () => (k === 'tableau' && tripped ? rearm() : goPage(k))); pinBox.appendChild(el); pins.push({ el, pos: villa.pins[k], key: k, x: -1, y: -1 }); }
}
const pv = new THREE.Vector3();
function placePins() { const W = innerWidth, H = innerHeight; for (const p of pins) { pv.copy(p.pos).project(camera); const x = (pv.x * 0.5 + 0.5) * W, y = (-pv.y * 0.5 + 0.5) * H, vis = pv.z < 1 && x > -40 && x < W + 40 && y > -40 && y < H + 40; if (!vis) { if (p.x !== -9999) { p.el.style.visibility = 'hidden'; p.x = -9999; } continue; } if (Math.abs(x - p.x) > 0.3 || Math.abs(y - p.y) > 0.3) { if (p.x === -9999) p.el.style.visibility = ''; p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; p.x = x; p.y = y; } } }

// ---------- pointeur ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.7), aim = new THREE.Vector3(-1.4, 1.2, -3.6), aimT = aim.clone(); let down = null, hot = null;
function pick(e) { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(villa.hits, false)[0]; return h ? h.object.userData : null; }
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null; if (moved > 7 || dt > 600) return;
  const u = pick(e); if (!u) return;
  if (u.kind === 'tableau') { tripped ? rearm() : goPage('tableau'); return; } if (tripped) return;
  if (u.kind === 'item') toggle(u.key); else if (u.kind === 'page') goPage(u.key); else if (u.kind === 'lamp' && on.eclairage) { const s = villa.sw[u.key]; s.on = !s.on; sound.click(s.on); villa.flash('eclairage'); }
});
canvas.addEventListener('pointermove', (e) => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); if (tripped) ray.ray.intersectPlane(ground, aimT);
  if (e.pointerType !== 'mouse' || e.buttons) return; const u = pick(e), k = u ? u.key : null; if (k === hot) return; hot = k; canvas.classList.toggle('hover', !!u); for (const p of pins) p.el.classList.toggle('hot', p.key === k);
});

// ---------- boucle ----------
let last = 0, slow = 0, pr = 0;
function adapt(dt) { if (dt > 0.034) slow++; else slow = Math.max(0, slow - 2); if (slow > 45) { slow = 0; pr = pr || renderer.getPixelRatio(); if (pr > 1) { pr = Math.max(1, pr - 0.5); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(sun.shadow.mapSize.x / 2); sun.shadow.map?.dispose(); sun.shadow.map = null; } } }
const st = { circ: (c) => c === 'rue' || (!tripped && !!on[c]), lvl, wires: 0, night: 0, load: 0, tripped: false };
function loop(now) {
  if (!running) return; requestAnimationFrame(loop);
  const raw = (now - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = now; if (raw < 0.5) adapt(raw);
  if (overSince && now - overSince > 950) trip();
  for (const it of ITEMS) { const k = it.key, target = tripped || calc.paused.includes(k) || !on[k] ? 0 : k === 'borne' ? Math.max(0.3, calc.borne / 7.4) : 1; lvl[k] = (lvl[k] || 0) + (target - (lvl[k] || 0)) * (1 - Math.exp(-dt * 7)); }
  wires += (wiresT - wires) * (1 - Math.exp(-dt * 5)); dispLoad += ((tripped ? 0 : calc.load) - dispLoad) * (1 - Math.exp(-dt * 9)); showDigits(Math.abs(dispLoad - (tripped ? 0 : calc.load)) < 0.04 ? (tripped ? 0 : calc.load) : dispLoad);
  st.wires = wires; st.night = night; st.load = tripped ? 0 : calc.load; st.tripped = tripped; villa.update(dt, now / 1000, st);
  // lampe torche pendant la coupure
  const tk = tripped ? 1 : 0; if (black !== tk) { black += (tk - black) * (1 - Math.exp(-dt * 5)); if (Math.abs(black - tk) < 0.004) black = tk; dimNow(); }
  torch.intensity += (tk * lerp(2.5, 9, night) - torch.intensity) * (1 - Math.exp(-dt * 6)); torch.visible = torch.intensity > 0.02;
  if (torch.visible) { aim.lerp(aimT, 1 - Math.exp(-dt * 10)); torch.position.copy(camera.position); torch.target.position.copy(aim); }
  const ot = panelOpen ? 1 : 0, it = body.classList.contains('entered') ? 0 : 1;
  if (offK !== ot || introK !== it) { offK += (ot - offK) * (1 - Math.exp(-dt * 6)); if (Math.abs(offK - ot) < 0.003) offK = ot; introK += (it - introK) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(introK - it) < 0.003) introK = it; applyOffset(); }
  stepFly(now); if (!fly) controls.update();
  renderer.render(scene, camera); placePins();
}
addEventListener('resize', () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); applyOffset(); });
document.addEventListener('visibilitychange', () => { last = performance.now(); });

// ---------- démarrage ----------
const loadBar = $('#loadbar'), loadTxt = $('#loadtxt');
const step = async (p, t) => { loadBar.style.width = p + '%'; loadTxt.textContent = t; await tick(); await tick(); };
async function boot() {
  try {
    await step(10, 'On tire les câbles');
    await Promise.race([Promise.all([document.fonts.load('700 40px "Bricolage Grotesque"'), document.fonts.load('500 30px "Bricolage Grotesque"')]), new Promise((r) => setTimeout(r, 2500))]);
    M = makeMaterials(low); setup();
    await step(40, 'On pose les prises');
    villa = buildVilla(M, scene);
    await step(75, 'On branche le tableau');
    buildUI(); setNight(night); apply(); for (const it of ITEMS) lvl[it.key] = on[it.key] ? 1 : 0;
    const v = { ...VIEW.maison, az: 30, el: 36, d: 40 }; controls.target.set(...v.t); viewPos(v, camera.position); camera.lookAt(controls.target); controls.autoRotate = !reduce; applyOffset();
    renderer.compile(scene, camera); ready = true; running = true; last = performance.now(); requestAnimationFrame(loop);
    await step(100, 'Tout est sous tension'); $('#load').style.visibility = 'hidden';
    for (const id of ['enter', 'enter-snd']) { const b = $('#' + id); b.disabled = false; b.addEventListener('click', () => enter(id === 'enter-snd')); }
    if (window.self === window.top) $('#enter').focus({ preventScroll: true }); if (location.hash === '#lire') textMode(true); // pas de vol de focus dans un aperçu en iframe
  } catch (err) { console.error(err); loadTxt.textContent = "La 3D n'est pas disponible sur cet appareil."; textMode(true); }
}
function enter(withSound) {
  $('#intro').classList.add('gone'); body.classList.add('entered'); if (withSound) setSound(true); controls.autoRotate = false; flyTo(VIEW.maison, 2.8);
  setTimeout(() => toast('Touchez un repère pour allumer un appareil. Le compteur est en bas.', 7000), 1400);
}
window.__maison = { toggle, trip, rearm, goPage, goItem, view: (v) => flyTo(v, 0), close: () => closePanel(), night: (n) => { $('#night').value = n; setNight(n); }, wires: (v) => { wiresT = v; wires = v; }, get s() { return { calc, tripped, shed, on, renderer }; } };
boot();
