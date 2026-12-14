/* =========================================================
   TEMPLATE ARTISAN · objet 3D du hero (Three.js r170)
   Anneau chromé + symbole du métier, impulsion de lumière qui parcourt le tracé,
   poussière lumineuse, suit la souris / le doigt / l'inclinaison du téléphone.
   Repli : l'icône SVG reste affichée si WebGL n'est pas disponible.
   ========================================================= */
(function () {
let THREE, RoomEnvironment;
const host = document.querySelector("[data-3d]");
const D = JSON.parse((document.getElementById("site-data") || {}).textContent || "{}");
const CFG = D.hero3d;
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function supportsWebGL() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
function boot() {
  const go = async () => {
    try { THREE = await import("three"); ({ RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js")); init(); }
    catch (e) { /* l'icône SVG reste affichée */ }
  };
  if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 900);
}
if (host && CFG && supportsWebGL()) {
  const touch = !window.matchMedia("(pointer: fine)").matches || window.innerWidth < 1024;
  if (touch) {
    let started = false;
    const start = () => { if (started) return; started = true; boot(); };
    ["scroll", "touchstart", "pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, start, { passive: true, once: true }));
    window.addEventListener("load", () => setTimeout(start, 4000), { once: true });
  } else if (document.readyState === "complete") boot(); else window.addEventListener("load", boot, { once: true });
}

function init() {
  const ACCENT = new THREE.Color(CFG.accent || "#ff5722");
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const mobile = window.innerWidth < 1024;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9.5);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-4, 5, 6); scene.add(key);
  const rim = new THREE.PointLight(ACCENT, 40, 12, 2); rim.position.set(2.5, -2.2, 2.5); scene.add(rim);
  const rim2 = new THREE.PointLight(0xffffff, 12, 10, 2); rim2.position.set(-3, 2, -2); scene.add(rim2);
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd9d9d6, metalness: 1, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25 });

  const group = new THREE.Group(); scene.add(group);
  const R = 2.0, tubeR = 0.12;
  group.add(new THREE.Mesh(new THREE.TorusGeometry(R, tubeR, 28, 160), chrome));

  // Symbole du métier : tracé en coordonnées 24x24 (comme une icône), centré dans l'anneau
  const k = (R * 0.6) / 12;
  const P = (x, y) => new THREE.Vector3((x - 12) * k, -(y - 12) * k, 0);
  const curves = CFG.paths.map(cmds => {
    const path = new THREE.CurvePath(); let cur = null, start = null;
    cmds.forEach(c => {
      const [op, ...v] = c;
      if (op === "M") { cur = P(v[0], v[1]); start = cur.clone(); }
      else if (op === "L") { const n = P(v[0], v[1]); path.add(new THREE.LineCurve3(cur, n)); cur = n; }
      else if (op === "C") { const n = P(v[4], v[5]); path.add(new THREE.CubicBezierCurve3(cur, P(v[0], v[1]), P(v[2], v[3]), n)); cur = n; }
      else if (op === "A") { // cercle complet : A cx cy r
        const [cx, cy, r] = v, N = 48; let prev = P(cx + r, cy);
        for (let i = 1; i <= N; i++) { const a = (i / N) * Math.PI * 2, n = P(cx + Math.cos(a) * r, cy + Math.sin(a) * r); path.add(new THREE.LineCurve3(prev, n)); prev = n; }
        cur = prev; start = start || P(cx + r, cy);
      }
      else if (op === "Z" && start) { path.add(new THREE.LineCurve3(cur, start)); cur = start; }
    });
    return path;
  });
  const capGeo = new THREE.SphereGeometry(tubeR, 24, 12);
  curves.forEach(path => {
    group.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(60, path.curves.length * 24), tubeR, 18, false), chrome));
    // articulations arrondies aux angles
    path.curves.forEach(c => { const m = new THREE.Mesh(capGeo, chrome); m.position.copy(c.getPoint(0)); group.add(m); });
    const end = new THREE.Mesh(capGeo, chrome); end.position.copy(path.getPoint(1)); group.add(end);
  });

  // Impulsion de courant (shader additif)
  const pulseMat = (speed, offset, len) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: ACCENT }, uSpeed: { value: speed }, uOffset: { value: offset }, uLen: { value: len } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform float uTime; uniform vec3 uColor; uniform float uSpeed; uniform float uOffset; uniform float uLen; varying vec2 vUv;" +
      "void main(){ float d = fract(vUv.x - uTime * uSpeed + uOffset); float tail = smoothstep(1.0 - uLen, 1.0, d); float head = smoothstep(1.0, 0.985, d);" +
      "float a = tail * head; vec3 col = mix(uColor, vec3(1.0, 0.85, 0.7), pow(a, 6.0) * 0.6); gl_FragColor = vec4(col * a * 2.6, a); }"
  });
  const main = curves[0];
  const wavePulse = new THREE.Mesh(new THREE.TubeGeometry(main, Math.max(60, main.curves.length * 24), tubeR * 1.06, 14, false), pulseMat(0.3, 0, 0.42));
  group.add(wavePulse);
  const ringPulse = new THREE.Mesh(new THREE.TorusGeometry(R, 0.128, 14, 160), pulseMat(0.12, 0.5, 0.18));
  group.add(ringPulse);
  const extraPulses = curves.slice(1).map((c, i) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, Math.max(40, c.curves.length * 20), tubeR * 1.06, 12, false), pulseMat(0.4, i * 0.3, 0.5)); group.add(m); return m; });

  // Halo qui suit la tête de l'impulsion
  const hex = "#" + ACCENT.getHexString(), rgb = [ACCENT.r * 255, ACCENT.g * 255, ACCENT.b * 255].map(Math.round).join(",");
  const glowTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, "rgba(255,240,220,.95)"); grd.addColorStop(0.18, `rgba(${rgb},.55)`); grd.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  void hex;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(0.75); group.add(glow);
  const glow2 = glow.clone(); glow2.material = glow.material.clone(); glow2.scale.setScalar(0.6); group.add(glow2);

  // Poussière lumineuse
  const N = 260, pos = new Float32Array(N * 3), seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) { const r = 2.6 + Math.random() * 2.6, t = Math.random() * Math.PI * 2, ph = (Math.random() - 0.5) * 1.6; pos[i * 3] = Math.cos(t) * r; pos[i * 3 + 1] = Math.sin(t) * r * 0.75; pos[i * 3 + 2] = ph * 2; seeds[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); pg.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() }, uColor: { value: ACCENT } },
    vertexShader: "attribute float seed; uniform float uTime; uniform float uPR; varying float vA; varying float vS; void main(){ vec3 p = position; p.y += sin(uTime*0.3 + seed*20.0)*0.15; vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = (1.0 + seed*2.2) * uPR * (8.0 / -mv.z); vA = 0.25 + 0.5*abs(sin(uTime*0.6 + seed*30.0)); vS = seed; }",
    fragmentShader: "uniform vec3 uColor; varying float vA; varying float vS; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; vec3 c = vS > 0.86 ? uColor : vec3(0.85); gl_FragColor = vec4(c, vA*(1.0-d*2.0)); }"
  }));
  scene.add(dust);

  // Mise en page : décalé à droite sur grand écran, centré sur mobile
  let wide = false;
  function resize() {
    const r = host.getBoundingClientRect(), w = r.width, h = r.height; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; wide = window.innerWidth >= 980;
    if (wide) { camera.setViewOffset(w, h, -w * 0.25, h * 0.02, w, h); camera.position.z = Math.max(11.5, 11.5 * (1.6 / camera.aspect)); }
    else { camera.clearViewOffset(); camera.position.z = 8.6 / Math.min(1, camera.aspect); }
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  // Interactions : souris, doigt, inclinaison, défilement
  const target = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
  window.addEventListener("pointermove", e => { target.y = (e.clientX / window.innerWidth - 0.5) * 0.7; target.x = (e.clientY / window.innerHeight - 0.5) * 0.45; }, { passive: true });
  window.addEventListener("touchmove", e => { const t = e.touches[0]; if (!t) return; target.y = (t.clientX / window.innerWidth - 0.5) * 1.1; target.x = (t.clientY / window.innerHeight - 0.5) * 0.6; }, { passive: true });
  window.addEventListener("deviceorientation", e => { if (e.gamma == null) return; target.y = Math.max(-0.6, Math.min(0.6, e.gamma / 40)); target.x = Math.max(-0.4, Math.min(0.4, (e.beta - 50) / 60)); }, { passive: true });
  let scrollP = 0;
  window.addEventListener("scroll", () => { scrollP = Math.min(1, window.scrollY / ((host.closest(".hero") || host).offsetHeight || 1)); }, { passive: true });
  let visible = true;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }).observe(host);

  const clock = new THREE.Clock(), tmp = new THREE.Vector3();
  function frame() {
    const t = clock.getElapsedTime();
    cur.x += (target.x - cur.x) * 0.05; cur.y += (target.y - cur.y) * 0.05;
    group.rotation.x = -0.12 + cur.x + Math.sin(t * 0.5) * 0.04;
    const idle = wide ? 0.08 : 0.32;
    group.rotation.y = (wide ? -0.38 : -0.1) + cur.y + Math.sin(t * 0.35) * idle + scrollP * (wide ? 0.9 : 1.6);
    group.rotation.z = Math.sin(t * 0.25) * 0.03;
    group.position.y = Math.sin(t * 0.8) * 0.06 + scrollP * 0.6;
    group.scale.setScalar(1 - scrollP * 0.12);
    wavePulse.material.uniforms.uTime.value = t; ringPulse.material.uniforms.uTime.value = t; dust.material.uniforms.uTime.value = t;
    extraPulses.forEach(m => { m.material.uniforms.uTime.value = t; });
    glow.position.copy(main.getPointAt((t * 0.3) % 1, tmp));
    const hr = ((t * 0.12 - 0.5) % 1 + 1) % 1, ang = hr * Math.PI * 2; glow2.position.set(Math.cos(ang) * R, Math.sin(ang) * R, 0);
    rim.position.x = 2.5 + Math.sin(t * 0.7) * 1.2;
    renderer.render(scene, camera);
  }
  host.classList.add("is-3d");
  if (reduce) { frame(); return; }
  // Qualité adaptative : appareil lent -> définition réduite, puis image figée
  let last = 0, acc = 0, n = 0, level = 0;
  renderer.setAnimationLoop(now => {
    if (!visible || document.hidden) { last = 0; return; }
    frame();
    if (last) { acc += now - last; n++; } last = now;
    if (n === 24) { const avg = acc / n; acc = 0; n = 0;
      if (avg > 40 && level === 0) { level = 1; renderer.setPixelRatio(0.75); dust.visible = false; resize(); }
      else if (avg > 45 && level === 1) { level = 2; renderer.setAnimationLoop(null); frame(); } }
  });
}
})();
