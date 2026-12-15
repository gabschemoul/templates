// Brémond Électricité : le défilement fait passer une journée de juin sur la maison des Mercier.
import * as THREE from 'three';
import { buildMas, COUL } from './mas3d.js';
import { simuler, aHeure, annee, N, PAS, PRIX_ACHAT, PRIX_VENTE } from './sim.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, canvas = $('#scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth <= 760;
const low = small() || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]q=low/.test(location.search);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const fr = (n, d = 1) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const hhmm = (h) => { const m = Math.round(h * 60) % 1440; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const JOUR = simuler();

const CAM = [
  [[-15, 4.2, 21], [1.5, 3.4, 0]],
  [[-5.5, 2.3, 14.5], [1.6, 2.6, 2]],
  [[1.5, 10, 19], [3.5, 4.2, 1.5]],
  [[13, 3, 11.5], [4.5, 2, 2]],
  [[2.6, 2.1, 12.2], [7.2, 1.1, 5.4]],
  [[15, 3.6, 13.5], [9.5, 1.4, 5.5]],
  [[-17, 6.5, 17], [2, 3.4, 0]],
  [[-10, 3.4, 19], [2, 3.4, 0]],
];
// écran en portrait : l'arrêt de 10 h recule pour garder le toit et le mur du garage (onduleur, batterie) dans le cadre
const CAM2M = [[15, 17, 17], [5.5, 5.5, 2]], cam = (k) => (k === 2 && innerWidth < innerHeight ? CAM2M : CAM[k]);
const ETQ = [['panneaux', '16 panneaux, 6,4 kWc', 'sol', 2], ['onduleur', 'Onduleur', 'sol', 2], ['batterie', 'Batterie 5 kWh', 'bat', 2], ['clim', 'Climatisation', 'mai', 3], ['borne', 'Borne pilotée', 'sol', 4], ['reseau', 'Coffret, revente du surplus', 'res', 5], ['onduleur', 'Onduleur', 'sol', 5], ['batterie', 'La batterie se vide', 'bat', 6]];

// ---------- défilement ----------
const stops = $$('.arret'), HS = stops.map((s) => +s.dataset.h); let anchors = [];
function measure() { const vh = innerHeight; anchors = stops.map((el) => { const r = $('.carte', el).getBoundingClientRect(), top = r.top + scrollY, bot = r.bottom + scrollY; let a = top - vh * .85, b = bot - vh * .4; if (b < a + 80) b = a + 80; return [a, b]; }); anchors[0][0] = -1e9; }
function storyAt(y) { const L = anchors.length; for (let i = 0; i < L; i++) { const [a, b] = anchors[i]; if (y <= b) return i + .5 * clamp((y - a) / (b - a)); if (i === L - 1) return i + .5; const na = anchors[i + 1][0]; if (y < na) return i + .5 + .5 * ((y - b) / Math.max(1, na - b)); } return L - .5; }
const travel = (q) => { const i = Math.min(stops.length - 1, Math.floor(q)), f = q - i; if (f <= .5 || i >= stops.length - 1) return [i, i, 0]; const t = (f - .5) * 2; return [i, i + 1, t * t * (3 - 2 * t)]; };

// ---------- le ciel et le soleil ----------
const RISE = 5.95, SET = 21.5, NOON = (RISE + SET) / 2, EMAX = 69 * Math.PI / 180;
function soleilDir(h, v) { const x = (h - RISE) / (SET - RISE), e = EMAX * Math.sin(Math.PI * x) - (x < 0 || x > 1 ? .0 : 0), A = (122 * Math.PI / 180) * clamp((h - NOON) / ((SET - RISE) / 2), -1.25, 1.25); const el = x < 0 ? -EMAX * .25 * Math.min(1, -x * 6) : x > 1 ? -EMAX * .25 * Math.min(1, (x - 1) * 6) : e; v.set(-Math.sin(A) * Math.cos(el), Math.sin(el), Math.cos(A) * Math.cos(el)); return el; }
const skyU = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uDay: { value: 1 }, uTw: { value: 0 } };
let renderer, scene, camera, sunL, hemi, stars, G, running = false;
function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfe0ee, 60, 260);
  camera = new THREE.PerspectiveCamera(small() ? 60 : 42, innerWidth / innerHeight, .1, 500);
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 uSun; uniform float uDay, uTw; varying vec3 vP;
      void main(){ vec3 d = normalize(vP); float h = d.y;
        vec3 day = mix(vec3(.80,.88,.94), vec3(.30,.56,.86), pow(clamp(h,0.,1.), .55));
        vec3 night = mix(vec3(.10,.13,.24), vec3(.02,.035,.08), pow(clamp(h,0.,1.), .5));
        vec3 c = mix(night, day, uDay);
        float toward = max(dot(normalize(d.xz + 1e-4), normalize(uSun.xz + 1e-4)), 0.);
        c += vec3(1., .52, .22) * uTw * exp(-max(h, 0.) * 7.) * (.25 + .9 * pow(toward, 3.));
        c += vec3(.95, .55, .65) * uTw * .25 * exp(-abs(h - .15) * 6.) * (1. - toward);
        float sd = max(dot(d, uSun), 0.); c += vec3(1., .85, .6) * (pow(sd, 900.) * 4. + pow(sd, 30.) * .25 * (uDay + uTw));
        gl_FragColor = vec4(c, 1.); }` })));
  { const n = 700, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = .05 + Math.random() * 1.45, d = 280; p[i * 3] = Math.cos(a) * Math.cos(e) * d; p[i * 3 + 1] = Math.sin(e) * d; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.6, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); scene.add(stars); }
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 16, 8), new THREE.MeshBasicMaterial({ color: 0xc6d4e2, side: THREE.BackSide })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .04).texture; pm.dispose();
  hemi = new THREE.HemisphereLight(0xdce8f5, 0x8a7a5c, 1); scene.add(hemi);
  sunL = new THREE.DirectionalLight(0xffffff, 3); sunL.castShadow = true; sunL.shadow.mapSize.setScalar(low ? 1024 : 2048); const sc = sunL.shadow.camera; sc.left = -22; sc.right = 22; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 140; sunL.shadow.bias = -.0005; sunL.shadow.normalBias = .04; scene.add(sunL, sunL.target);
}
const sd = new THREE.Vector3(), cW = new THREE.Color('#ffd7a8'), cN = new THREE.Color('#fff6ea');
function ciel(h) {
  const el = soleilDir(h, sd), deg = el * 180 / Math.PI; skyU.uSun.value.copy(sd);
  const day = ss(-7, 7, deg), tw = 1 - ss(2, 22, Math.abs(deg)); skyU.uDay.value = day; skyU.uTw.value = tw * (deg > -10 ? 1 : 0);
  sunL.position.copy(sd).multiplyScalar(60); sunL.target.position.set(1, 0, 2); sunL.intensity = 3.1 * ss(-1, 8, deg); sunL.color.copy(cW).lerp(cN, ss(4, 30, deg));
  hemi.intensity = .12 + .95 * day; hemi.color.set(day > .5 ? '#dce8f5' : '#8090b8');
  renderer.toneMappingExposure = lerp(1.25, 1.02, day); stars.material.opacity = 1 - ss(-12, 2, deg);
  scene.fog.color.setRGB(lerp(.1, .8, day), lerp(.13, .87, day), lerp(.24, .93, day));
  G.vitres.emissiveIntensity = (h < 7.4 || h > 20.4) ? (1 - day * .7) * 1.4 : 0;
}

// ---------- tableau de bord ----------
const T = { h: $('#t-heure'), p: $('#t-p'), c: $('#t-c'), b: $('#t-b'), bs: $('#t-bs'), r: $('#t-r'), rl: $('#t-rl'), prod: $('#t-prod'), auto: $('#t-auto') };
const cb = $('#courbe'), cx = cb.getContext('2d');
function courbe(h) {
  const W = cb.width, H = cb.height, X = (i) => (i / N) * W, Y = (kw) => H - 8 - (kw / 7) * (H - 16), now = Math.floor(h / PAS);
  cx.clearRect(0, 0, W, H); cx.strokeStyle = 'rgba(246,244,239,.12)'; cx.lineWidth = 1; for (let k = 0; k <= 24; k += 6) { cx.beginPath(); cx.moveTo(X(k * 12), 0); cx.lineTo(X(k * 12), H); cx.stroke(); }
  const area = (arr, upto, col) => { cx.beginPath(); cx.moveTo(0, Y(0)); for (let i = 0; i <= upto; i++) cx.lineTo(X(i), Y(arr[i])); cx.lineTo(X(upto), Y(0)); cx.closePath(); cx.fillStyle = col; cx.fill(); };
  const line = (arr, upto, col, w) => { cx.beginPath(); for (let i = 0; i <= upto; i++) i ? cx.lineTo(X(i), Y(arr[i])) : cx.moveTo(X(i), Y(arr[i])); cx.strokeStyle = col; cx.lineWidth = w; cx.stroke(); };
  area(JOUR.P, N - 1, 'rgba(244,180,0,.12)'); area(JOUR.P, now, 'rgba(244,180,0,.55)'); line(JOUR.C, N - 1, 'rgba(255,255,255,.18)', 2); line(JOUR.C, now, '#fff', 3);
  cx.fillStyle = '#F4B400'; cx.fillRect(X(now) - 1.5, 0, 3, H);
  cx.fillStyle = 'rgba(246,244,239,.5)'; cx.font = '500 20px "Red Hat Text", sans-serif'; ['0 h', '6 h', '12 h', '18 h'].forEach((t, k) => cx.fillText(t, X(k * 72) + 6, H - 10));
}
let lastI = -1;
function tableau(h) {
  const e = aHeure(JOUR, h); T.h.textContent = hhmm(h);
  if (e.i === lastI) return e; lastI = e.i;
  T.p.textContent = fr(e.p) + ' kW'; T.c.textContent = fr(e.c) + ' kW' + (e.b > .05 ? ' (dont voiture ' + fr(e.b) + ')' : '');
  T.b.textContent = Math.round(e.soc * 100) + ' %' + (e.ba > .05 ? ', se charge' : e.ba < -.05 ? ', alimente' : ''); T.bs.style.transform = `scaleX(${e.soc})`;
  T.rl.textContent = e.r > .05 ? 'Vendu au réseau' : e.r < -.05 ? 'Acheté au réseau' : 'Réseau'; T.r.textContent = fr(Math.abs(e.r)) + ' kW';
  T.prod.textContent = fr(e.prod) + ' kWh'; T.auto.textContent = e.prod > .2 ? Math.round((e.auto / e.prod) * 100) + ' %' : '0 %';
  courbe(h); return e;
}
{ const l = N - 1, c = JOUR.cum, eco = c.auto[l] * PRIX_ACHAT + c.vente[l] * PRIX_VENTE; $('#b-prod').textContent = fr(c.prod[l]) + ' kWh'; $('#b-conso').textContent = fr(c.conso[l]) + ' kWh'; $('#b-auto').textContent = Math.round(c.auto[l] / c.prod[l] * 100) + ' %'; $('#b-achat').textContent = fr(c.achat[l]) + ' kWh'; $('#b-vente').textContent = fr(c.vente[l]) + ' kWh'; $('#b-eco').textContent = fr(eco, 2) + ' €'; }

// ---------- étiquettes ----------
const etqBox = $('#etiquettes'), etqs = ETQ.map(([k, t, c, s]) => { const el = document.createElement('span'); el.className = 'etq ' + c; el.innerHTML = `<i style="background:var(--${c === 'mai' ? 'encre' : c})"></i>${t}`; etqBox.appendChild(el); return { el, k, s }; });
const pv = new THREE.Vector3();
function placer(q) { for (const e of etqs) { const on = q > e.s - .06 && q < e.s + .55; e.el.classList.toggle('on', on); if (!on) continue; pv.copy(G.anchors[e.k]).project(camera); if (pv.z > 1 || Math.abs(pv.x) > 1 || Math.abs(pv.y) > 1) { e.el.classList.remove('on'); continue; } e.el.style.transform = `translate3d(${Math.min((pv.x * .5 + .5) * innerWidth + 10, innerWidth - e.el.offsetWidth - 8).toFixed(1)}px,${((-pv.y * .5 + .5) * innerHeight - 14).toFixed(1)}px,0)`; } }

// ---------- boucle ----------
const cpS = new THREE.Vector3(), ctS = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
let hS = HS[0], first = true, last = 0, mx = 0, ox = 0;
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mx = e.clientX / innerWidth - .5; });
function offset() { if (innerWidth > 1000) camera.setViewOffset(innerWidth, innerHeight, -Math.round(innerWidth * .07), 0, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
function frame(now) {
  if (!running) return; requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
  const q = storyAt(scrollY), [i, j, f] = travel(q), hg = lerp(HS[i], HS[j], f);
  hS = first || reduce ? hg : hS + (hg - hS) * (1 - Math.exp(-dt * 4));
  a.set(...cam(i)[0]).lerp(b.set(...cam(j)[0]), f); if (i === 4 && j === 5) a.y += 2.6 * Math.sin(Math.PI * f); /* on passe au-dessus de la voiture, pas à travers */ const tg = new THREE.Vector3(...cam(i)[1]).lerp(new THREE.Vector3(...cam(j)[1]), f);
  if (first || reduce) { cpS.copy(a); ctS.copy(tg); } else { const k = 1 - Math.exp(-dt * 3); cpS.lerp(a, k); ctS.lerp(tg, k); }
  ox += (mx - ox) * (1 - Math.exp(-dt * 3)); camera.position.copy(cpS); camera.position.x += ox * 1.2; camera.lookAt(ctS); first = false;
  ciel(hS); const e = tableau(hS); e.clim = hS >= 14 && hS < 18.5; G.update(e, t);
  renderer.render(scene, camera); placer(q);
  body.classList.toggle('haut', scrollY < anchors[0][1] + innerHeight * .2);
  const dehors = scrollY > anchors[anchors.length - 1][1] + innerHeight * .3; if (dehors !== body.classList.contains('dehors')) body.classList.toggle('dehors', dehors);
}
addEventListener('resize', () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = small() ? 60 : 42; offset(); measure(); });

// ---------- simulateur ----------
{ const form = $('#sim'), sc = $('#sim-courbe'), x = sc.getContext('2d'), PRIX = { 3: 7900, 6.4: 13050, 9: 18350 }, PB = { 0: 0, 5: 4350, 10: 7550 };
  const draw = (s) => {
    const W = sc.width, H = sc.height, X = (i) => 50 + (i / N) * (W - 70), Y = (kw) => H - 40 - (kw / 9) * (H - 70);
    x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(246,244,239,.1)'; x.lineWidth = 1; x.fillStyle = 'rgba(246,244,239,.55)'; x.font = '500 20px "Red Hat Text", sans-serif';
    for (let k = 0; k <= 24; k += 3) { x.beginPath(); x.moveTo(X(k * 12), 20); x.lineTo(X(k * 12), H - 40); x.stroke(); x.fillText(k + ' h', X(k * 12) - 12, H - 12); }
    for (let kw = 0; kw <= 8; kw += 2) { x.beginPath(); x.moveTo(50, Y(kw)); x.lineTo(W - 20, Y(kw)); x.stroke(); x.fillText(kw + '', 18, Y(kw) + 7); }
    x.beginPath(); x.moveTo(X(0), Y(0)); s.P.forEach((p, i) => x.lineTo(X(i), Y(p))); x.lineTo(X(N - 1), Y(0)); x.closePath(); x.fillStyle = 'rgba(244,180,0,.45)'; x.fill(); x.strokeStyle = '#F4B400'; x.lineWidth = 3; x.stroke();
    x.beginPath(); s.C.forEach((c, i) => (i ? x.lineTo(X(i), Y(c)) : x.moveTo(X(i), Y(c)))); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke();
    if (s.bat) { x.beginPath(); s.soc.forEach((v, i) => (i ? x.lineTo(X(i), Y(v * 8)) : x.moveTo(X(i), Y(v * 8)))); x.strokeStyle = '#2FB36E'; x.setLineDash([10, 8]); x.lineWidth = 3; x.stroke(); x.setLineDash([]); }
    x.fillStyle = 'rgba(246,244,239,.55)'; x.fillText('kW', 14, 30);
  };
  const run = () => {
    const kwc = +form.kwc.value, bat = +form.bat.value, o = { kwc, bat, midi: form.midi.checked, routeur: form.routeur.checked, voiture: form.voiture.checked };
    draw(simuler({ ...o, juin: form.jour.value === 'juin' })); const y = annee(o), prix = PRIX[kwc] + PB[bat];
    $('#s-prod').textContent = (Math.round(y.prodA / 10) * 10).toLocaleString('fr-FR') + '\u00a0kWh'; $('#s-auto').textContent = Math.round(y.autoR * 100) + ' %'; $('#s-couv').textContent = Math.round(y.couv * 100) + ' %';
    $('#s-eco').textContent = (Math.round(y.eco / 10) * 10).toLocaleString('fr-FR') + '\u00a0€'; $('#s-prix').textContent = 'environ ' + (Math.round(prix / 100) * 100).toLocaleString('fr-FR') + '\u00a0€'; $('#s-retour').textContent = Math.round(prix / y.eco) + '\u00a0ans';
  };
  form.addEventListener('change', run); run(); }

// ---------- formulaire ----------
{ const f = $('#form'), m = $('#fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((x) => !x.value.trim()); req.forEach((x) => x.setAttribute('aria-invalid', String(bad.includes(x)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro de téléphone.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Coralie vous appelle pour fixer la visite du toit. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }

// ---------- menu ----------
{ const mb = document.getElementById('menu-b'), mn = document.getElementById('menu');
  const ouvrir = (o) => { mb.setAttribute('aria-expanded', String(o)); mn.hidden = !o; };
  mb.addEventListener('click', () => ouvrir(mn.hidden));
  mn.addEventListener('click', (e) => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mn.hidden) { ouvrir(false); mb.focus(); } });
  document.addEventListener('click', (e) => { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) ouvrir(false); }); }

// ---------- démarrage ----------
const bar = $('#charge'), btxt = $('#charge-txt'), tick = () => new Promise((r) => requestAnimationFrame(() => r()));
async function boot() {
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);
    bar.style.width = '20%'; await tick(); await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2000))]);
    setup(); bar.style.width = '45%'; btxt.textContent = 'On pose les panneaux'; await tick(); await tick();
    G = buildMas(scene, low); bar.style.width = '85%'; btxt.textContent = 'On raccorde'; await tick();
    measure(); offset(); renderer.compile(scene, camera); running = true; last = performance.now(); requestAnimationFrame(frame);
    bar.style.width = '100%'; await tick(); body.classList.remove('loading'); measure();
  } catch (e) { console.error(e); body.classList.remove('loading'); body.classList.add('no3d'); }
}
window.__soleil = { go: (i, fr2 = .42) => { scrollTo(0, i === 0 ? 0 : anchors[i][0] + (anchors[i][1] - anchors[i][0]) * fr2); first = true; }, between: (i, f) => { scrollTo(0, lerp(anchors[i][1], anchors[i + 1][0], f)); first = true; } };
boot();
