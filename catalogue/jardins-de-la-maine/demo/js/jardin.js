// Les Jardins de la Maine : le défilement fait passer le temps dans le jardin des Guérin.
import * as THREE from 'three';
import { buildGarden, saison } from './jardin3d.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const body = document.body, root = document.documentElement, canvas = $('#scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = () => innerWidth <= 760;
const low = small() || (navigator.hardwareConcurrency || 8) <= 4 || /[?&]q=low/.test(location.search);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const saisonDe = (m) => (m >= 2 && m < 5 ? 'printemps' : m >= 5 && m < 8 ? 'ete' : m >= 8 && m < 11 ? 'automne' : 'hiver');

// caméra à chaque arrêt : position, point visé
const CAM = [
  [[10.5, 5.2, 14], [-.5, .8, -2]],
  [[13, 7.5, 12.5], [0, 0, -.5]],
  [[.4, 23, 4.2], [0, 0, -.4]],
  [[3.2, 3.6, 2.4], [-3.8, .2, -4.6]],
  [[-3.4, 2.6, 6.2], [-8, .4, 1.2]],
  [[-3.2, 2.2, 4.5], [-8.4, .5, .6]],
  [[-2.6, 2.4, 8], [4.2, 2.8, .4]],
  [[1.2, 2.7, 5.8], [8.6, 1.1, 5.2]],
  [[-8.5, 5.6, 13.5], [2, .8, -2]],
];
const PLAQUES = [
  ['terrasse', 'Terrasse en schiste, 28 m²', 3], ['muret', 'Muret en pierre sèche, 11 m', 3], ['pas', '14 pas japonais', 3],
  ['massif', 'Vivaces en godets, 164 plants', 4], ['haie', 'Charmille, plants de 80 cm', 4],
  ['nepeta', '<i>Nepeta × faassenii</i>', 5], ['echi', '<i>Echinacea purpurea</i>', 5], ['gram', '<i>Pennisetum</i>', 5],
  ['arbre', '<i>Amelanchier lamarckii</i>', 6], ['vigne', '<i>Parthenocissus tricuspidata</i>', 6],
  ['cornouiller', '<i>Cornus alba</i>, tiges rouges', 7], ['haie', 'La charmille garde ses feuilles sèches', 7], ['gram', 'Graminées blondes, coupées fin février', 7],
];

// ---------- défilement ----------
const stops = $$('.arret'), TS = stops.map((s) => +s.dataset.t); let anchors = [];
function measure() { const vh = innerHeight; anchors = stops.map((el) => { const r = $('.carte', el).getBoundingClientRect(), top = r.top + scrollY, bot = r.bottom + scrollY; let a = top - vh * .85, b = bot - vh * .4; if (b < a + 80) b = a + 80; return [a, b]; }); anchors[0][0] = -1e9; }
function storyAt(y) { const L = anchors.length; for (let i = 0; i < L; i++) { const [a, b] = anchors[i]; if (y <= b) return i + .5 * clamp((y - a) / (b - a)); if (i === L - 1) return i + .5; const na = anchors[i + 1][0]; if (y < na) return i + .5 + .5 * ((y - b) / Math.max(1, na - b)); } return L - .5; }
const travel = (q) => { const i = Math.min(stops.length - 1, Math.floor(q)), f = q - i; if (f <= .5 || i >= stops.length - 1) return [i, i, 0]; const t = (f - .5) * 2; return [i, i + 1, t * t * (3 - 2 * t)]; };

// ---------- scène ----------
let renderer, scene, camera, sun, hemi, sky, G, running = false;
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
function setup() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcfd8de, 30, 95);
  camera = new THREE.PerspectiveCamera(small() ? 58 : 42, innerWidth / innerHeight, .1, 400);
  sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = normalize(vP).y; gl_FragColor = vec4(mix(bot, top, smoothstep(-.02, .5, h)), 1.); }' }));
  scene.add(sky);
  const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 16, 8), new THREE.MeshBasicMaterial({ color: 0xbfcad2, side: THREE.BackSide })));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, .04).texture; scene.environmentIntensity = .35; pm.dispose();
  hemi = new THREE.HemisphereLight(0xdfe8f0, 0x4b5a3c, 1.1); scene.add(hemi);
  sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 80; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
}
const SKY = { hiver: ['#a9bccb', '#e3e6e4'], printemps: ['#7fb0df', '#e6eef0'], ete: ['#5d9be0', '#f2ecd9'], automne: ['#8ea9c4', '#efdcc4'] };
const tA = new THREE.Color(), tB = new THREE.Color();
function lumiere(st) {
  const m = st.m, sea = saisonDe(m), nxt = saisonDe((m + 1) % 12), k = ss(.6, 1, (m % 1));
  tA.set(SKY[sea][0]).lerp(tB.set(SKY[nxt][0]), sea === nxt ? 0 : k); skyU.top.value.copy(tA);
  tA.set(SKY[sea][1]).lerp(tB.set(SKY[nxt][1]), sea === nxt ? 0 : k); skyU.bot.value.copy(tA); scene.fog.color.copy(tA);
  const el = lerp(.32, 1.05, st.soleil); sun.position.set(18 * Math.cos(el) + 4, 30 * Math.sin(el) + 4, 14); sun.target.position.set(0, 0, 0);
  sun.color.set(st.soleil < .3 ? '#ffe6c8' : '#fff3df'); sun.intensity = lerp(1.7, 2.9, st.soleil) * (1 - st.gel * .15);
  hemi.intensity = lerp(1.25, .95, st.soleil);
}

// ---------- plaques posées sur la scène ----------
const plaqueBox = $('#plaques'), plaques = PLAQUES.map(([k, html, s]) => { const el = document.createElement('span'); el.className = 'plaque'; el.innerHTML = html; plaqueBox.appendChild(el); return { el, k, s }; });
const pv = new THREE.Vector3();
function placer(q) { for (const p of plaques) { const on = q > p.s - .08 && q < p.s + .55; p.el.classList.toggle('on', on); if (!on) continue; pv.copy(G.anchors[p.k]).project(camera); if (pv.z > 1 || Math.abs(pv.x) > 1 || Math.abs(pv.y) > 1) { p.el.classList.remove('on'); continue; } p.el.style.transform = `translate3d(${Math.min((pv.x * .5 + .5) * innerWidth + 10, innerWidth - p.el.offsetWidth - 8).toFixed(1)}px,${((-pv.y * .5 + .5) * innerHeight - 14).toFixed(1)}px,0)`; } }

// ---------- boucle ----------
const frise = $$('#frise li'), dateEl = $('#date');
const cp = new THREE.Vector3(), ct = new THREE.Vector3(), cpS = new THREE.Vector3(), ctS = new THREE.Vector3();
let TS_ = TS[0], first = true, last = 0, mx = 0, my = 0, ox = 0, oy = 0, lastM = -1, lastSea = '';
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });
function offset() { if (innerWidth > 1000) camera.setViewOffset(innerWidth, innerHeight, -Math.round(innerWidth * .16), 0, innerWidth, innerHeight); else camera.clearViewOffset(); camera.updateProjectionMatrix(); }
function frame(now) {
  if (!running) return; requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
  const q = storyAt(scrollY), [i, j, f] = travel(q);
  const Tg = lerp(TS[i], TS[j], f); TS_ = first || reduce ? Tg : TS_ + (Tg - TS_) * (1 - Math.exp(-dt * 4));
  const st = saison(TS_), planK = clamp(1 - Math.abs(q - 2.25) * 2.2);
  G.update(st, t, dt, planK); G.particles(st, dt); G.planMat.opacity = planK;
  cp.set(...CAM[i][0]).lerp(ct.set(...CAM[j][0]), f); const tg = new THREE.Vector3(...CAM[i][1]).lerp(new THREE.Vector3(...CAM[j][1]), f);
  if (first || reduce) { cpS.copy(cp); ctS.copy(tg); } else { const k = 1 - Math.exp(-dt * 3.2); cpS.lerp(cp, k); ctS.lerp(tg, k); }
  ox += (mx - ox) * (1 - Math.exp(-dt * 3)); oy += (my - oy) * (1 - Math.exp(-dt * 3));
  camera.position.copy(cpS); camera.position.x += ox * .8; camera.position.y -= oy * .4; camera.lookAt(ctS); first = false;
  lumiere(st); renderer.render(scene, camera); placer(q);
  // la frise des mois, la date, l'accent de saison
  const mi = Math.floor(st.m); if (mi !== lastM) { lastM = mi; frise.forEach((li, k) => li.classList.toggle('on', k === mi)); }
  const txt = `${MOIS[mi]} ${st.an}`; if (dateEl.textContent !== txt) dateEl.textContent = txt;
  const sea = saisonDe(st.m); if (sea !== lastSea && !body.classList.contains('dehors')) { lastSea = sea; root.dataset.season = sea; }
  const dehors = scrollY > anchors[anchors.length - 1][1] + innerHeight * .4; if (dehors !== body.classList.contains('dehors')) { body.classList.toggle('dehors', dehors); if (dehors) { root.dataset.season = saisonDe(new Date().getMonth()); lastSea = ''; } }
}
addEventListener('resize', () => { if (!renderer) return; renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = small() ? 58 : 42; offset(); measure(); });

// ---------- l'en-tête sur les sections sombres : le bouton d'appel passe à la couleur de saison ----------
{ const sombres = $$('.calendrier, .avis, .pied'), tb = $('.tete .tbtn.plein');
  const teinte = () => { const r = tb.getBoundingClientRect(), y = (r.top + r.bottom) / 2; body.classList.toggle('tete-sombre', sombres.some((s) => { const b = s.getBoundingClientRect(); return b.top <= y && b.bottom >= y; })); };
  addEventListener('scroll', teinte, { passive: true }); addEventListener('resize', teinte); teinte(); }

// ---------- le calendrier ----------
const CAL = [
  ['janvier', 'repos', [['Taille des fruitiers', 'pommiers et poiriers, hors gel'], ['Élagage', 'quand les arbres sont sans feuilles'], ['Plantation d\'arbres', 'si la terre n\'est pas gelée'], ['On laisse les graminées', 'elles tiennent le givre']]],
  ['février', 'on prépare', [['Coupe des graminées', 'au ras, avant la repousse'], ['Taille des rosiers', 'en fin de mois'], ['Taille des cornouillers', 'pour garder des tiges rouges'], ['Dernières plantations de haies', 'avant mars']]],
  ['mars', 'ça repart', [['Plantation des vivaces', 'jusqu\'en juin'], ['Première tonte', 'tondeuse réglée haut'], ['Paillage', 'sur une terre réchauffée'], ['Division des vivaces', 'celles qui ont trop poussé']]],
  ['avril', 'les fleurs', [['Remise en route de l\'arrosage', 'contrôle des goutteurs'], ['Semis de gazon', 'quand la terre dépasse 10 °C'], ['Désherbage à la main', 'avant les graines'], ['Amélanchier en fleur', 'il ne dure que dix jours']]],
  ['mai', 'tout pousse', [['Tonte toutes les semaines', 'on garde 6 cm'], ['Tuteurage des vivaces hautes', 'avant qu\'elles ne versent'], ['Plantation des annuelles', 'après les saints de glace'], ['Taille des arbustes de printemps', 'juste après la floraison']]],
  ['juin', 'premier sec', [['Taille des haies', 'après la nidification si possible'], ['Arrosage au goutte-à-goutte', 'tôt le matin'], ['Tonte plus haute', 'l\'herbe souffre moins'], ['Récolte des fruits rouges', 'pour les merles aussi']]],
  ['juillet', 'on économise l\'eau', [['On rabat la nepeta', 'elle refleurit en septembre'], ['Pas d\'arrosage du gazon', 'il jaunit, il repart'], ['Paillage complété', 'là où la terre se voit'], ['Surveillance des jeunes arbres', 'un arrosage profond par semaine']]],
  ['août', 'le plus sec', [['Arrosage des plantations de l\'année', 'seulement elles'], ['Taille légère des haies', 'deuxième passage'], ['On ne plante rien', 'on attend la pluie'], ['Les graminées montent en épis', 'le plus beau moment']]],
  ['septembre', 'la deuxième saison', [['Semis et regarnissage du gazon', 'avec les pluies'], ['Division des vivaces de printemps', 'iris, géraniums'], ['Dernières tontes régulières', 'plus espacées'], ['Commande des arbres et des haies', 'pour novembre']]],
  ['octobre', 'les couleurs', [['Plantation des bulbes', 'tulipes, narcisses'], ['Feuilles mortes', 'broyées à la tondeuse, laissées aux massifs'], ['Début des plantations d\'arbres', 'la meilleure période commence'], ['Vidange de l\'arrosage', 'avant les gelées']]],
  ['novembre', 'on plante', [['Plantation des haies et des arbres', 'le meilleur mois en Anjou'], ['Rabattage des vivaces abîmées', 'on garde les belles tiges'], ['Paillage des pieds sensibles', 'agapanthes, sauges'], ['Rentrée des pots fragiles', 'citronniers, oliviers jeunes']]],
  ['décembre', 'le calme', [['Plantation à racines nues', 'hors gel'], ['Entretien des outils', 'affûtage, révision'], ['Plans des jardins de l\'année suivante', 'c\'est la saison des visites'], ['On regarde le jardin d\'hiver', 'graminées, écorces, baies']]],
];
{ const box = $('#cal-mois'), det = $('#cal-detail'), now = new Date().getMonth();
  const show = (k) => { $$('button', box).forEach((b, i) => { b.setAttribute('aria-selected', String(i === k)); b.tabIndex = i === k ? 0 : -1; }); const [n, sous, l] = CAL[k]; det.innerHTML = `<h3>${n[0].toUpperCase() + n.slice(1)}<em>${sous}</em></h3><ul>${l.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`; };
  CAL.forEach(([n, sous], k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.innerHTML = `${['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][k]}<small>${sous}</small>`; if (k === now) b.classList.add('maintenant'); b.addEventListener('click', () => show(k)); b.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); const n2 = (k + d + 12) % 12; show(n2); box.children[n2].focus(); } }); box.appendChild(b); });
  show(now); }

// ---------- la palette végétale ----------
{ const btns = $$('.f'), items = $$('#plantes li'), vide = $('#plantes-vide'), sel = new Set();
  btns.forEach((b) => b.addEventListener('click', () => { const f = b.dataset.f, grp = ['soleil', 'mi', 'ombre'].includes(f) ? ['soleil', 'mi', 'ombre'] : ['sec', 'humide']; const on = !sel.has(f); grp.forEach((g) => sel.delete(g)); if (on) sel.add(f); btns.forEach((x) => x.setAttribute('aria-pressed', String(sel.has(x.dataset.f))));
    let n = 0; items.forEach((li) => { const tags = li.dataset.t.split(' '), ok = [...sel].every((s) => tags.includes(s)); li.hidden = !ok; n += ok; }); vide.hidden = n > 0; })); }

// ---------- formulaire ----------
{ const f = $('#form'), m = $('#fmsg');
  f.addEventListener('submit', (e) => { e.preventDefault(); const req = $$('[required]', f), bad = req.filter((x) => !x.value.trim()); req.forEach((x) => x.setAttribute('aria-invalid', String(bad.includes(x)))); if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro de téléphone.'; bad[0].focus(); return; } m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Étienne vous appelle cette semaine pour fixer la visite. (Démonstration : rien n'est envoyé.)`; f.reset(); }); }

// ---------- menu ----------
{ const mb = document.getElementById('menu-b'), mn = document.getElementById('menu');
  const ouvrir = (o) => { mb.setAttribute('aria-expanded', String(o)); mn.hidden = !o; };
  mb.addEventListener('click', () => ouvrir(mn.hidden));
  mn.addEventListener('click', (e) => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mn.hidden) { ouvrir(false); mb.focus(); } });
  document.addEventListener('click', (e) => { if (!mn.hidden && !mn.contains(e.target) && !mb.contains(e.target)) ouvrir(false); }); }

// ---------- démarrage ----------
const bar = $('#charge-barre'), btxt = $('#charge-txt'), tick = () => new Promise((r) => requestAnimationFrame(() => r()));
async function boot() {
  try {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; scrollTo(0, 0);
    bar.style.width = '15%'; await tick();
    await Promise.race([Promise.all([document.fonts.load('italic 300 40px "Fraunces"'), document.fonts.load('400 20px "Alegreya Sans"')]), new Promise((r) => setTimeout(r, 2500))]);
    setup(); bar.style.width = '40%'; btxt.textContent = 'On plante'; await tick(); await tick();
    G = buildGarden(scene, low); G.drawPlan((px) => `italic 400 ${px}px "Fraunces", Georgia, serif`);
    bar.style.width = '80%'; btxt.textContent = 'On arrose'; await tick();
    measure(); offset(); renderer.compile(scene, camera); running = true; last = performance.now(); requestAnimationFrame(frame);
    bar.style.width = '100%'; await tick(); body.classList.remove('loading'); measure();
  } catch (e) { console.error(e); body.classList.remove('loading'); body.classList.add('no3d'); }
}
window.__jardin = { go: (i, fr = .42) => { scrollTo(0, i === 0 ? 0 : anchors[i][0] + (anchors[i][1] - anchors[i][0]) * fr); first = true; }, between: (i, f) => { scrollTo(0, lerp(anchors[i][1], anchors[i + 1][0], f)); first = true; }, get s() { return { q: storyAt(scrollY), T: TS_ }; } };
boot();
