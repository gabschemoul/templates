/* =========================================================
   DESIGN « SAISONS » : paysage qui change de saison + carte tournée
   ========================================================= */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse(($("#site-data") || {}).textContent || "{}");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Saisons */
const vis = $("[data-seasons]");
if (vis) {
  const order = ["printemps", "ete", "automne", "hiver"];
  let cur = vis.dataset.seasons, touched = false;
  const set = s => { cur = s; vis.dataset.seasons = s; $$("[data-season]", vis).forEach(b => b.setAttribute("aria-selected", b.dataset.season === s)); $$(".s-task", vis).forEach(t => { t.hidden = t.dataset.for !== s; }); };
  $$("[data-season]", vis).forEach(b => b.addEventListener("click", () => { touched = true; set(b.dataset.season); }));
  if (!reduce) setInterval(() => { if (!touched && !document.hidden) set(order[(order.indexOf(cur) + 1) % 4]); }, 5000);
  // particules : pétales, lucioles, feuilles, neige
  const cv = $("[data-fx]", vis), g = cv.getContext("2d"); let W, H, parts = [], onScreen = true;
  const size = () => { const r = cv.getBoundingClientRect(), pr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height; cv.width = W * pr; cv.height = H * pr; g.setTransform(pr, 0, 0, pr, 0, 0); };
  size(); addEventListener("resize", size);
  new IntersectionObserver(en => { onScreen = en[0].isIntersecting; }).observe(cv);
  const conf = { printemps: { n: 18, col: ["#f7b7c8", "#fff0f4"], sz: [3, 6], vy: [.3, .8], shape: "petal" }, ete: { n: 14, col: ["#fff6a8", "#ffe36b"], sz: [1.5, 3], vy: [-.2, .2], shape: "dot" }, automne: { n: 22, col: ["#d9772f", "#e9a23b", "#b4442f"], sz: [5, 9], vy: [.6, 1.3], shape: "leaf" }, hiver: { n: 60, col: ["#ffffff"], sz: [1.5, 3.5], vy: [.4, 1], shape: "dot" } };
  const spawn = (c, top) => ({ x: Math.random() * W, y: top ? -10 : Math.random() * H, s: c.sz[0] + Math.random() * (c.sz[1] - c.sz[0]), vy: c.vy[0] + Math.random() * (c.vy[1] - c.vy[0]), vx: (Math.random() - .5) * .6, r: Math.random() * 6, vr: (Math.random() - .5) * .05, col: c.col[Math.floor(Math.random() * c.col.length)], ph: Math.random() * 6 });
  let last = "";
  const draw = t => {
    const c = conf[cur];
    if (cur !== last) { parts = Array.from({ length: c.n }, () => spawn(c, false)); last = cur; }
    if (onScreen) {
      g.clearRect(0, 0, W, H);
      parts.forEach((p, i) => {
        p.y += p.vy; p.x += p.vx + Math.sin(t / 900 + p.ph) * .4; p.r += p.vr;
        if (p.y > H + 12 || p.y < -14 || p.x < -14 || p.x > W + 14) parts[i] = spawn(c, p.vy > 0);
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.col;
        if (c.shape === "dot") { g.globalAlpha = cur === "ete" ? .5 + .5 * Math.sin(t / 300 + p.ph) : .9; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill(); }
        else if (c.shape === "petal") { g.beginPath(); g.ellipse(0, 0, p.s, p.s * .55, 0, 0, 7); g.fill(); }
        else { g.beginPath(); g.moveTo(0, -p.s); g.quadraticCurveTo(p.s, 0, 0, p.s); g.quadraticCurveTo(-p.s, 0, 0, -p.s); g.fill(); }
        g.restore();
      });
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* Tournée : filtres par jour + carte */
const tour = $("[data-tour]");
const TD = JSON.parse(($("[data-tour-data]") || {}).textContent || "null");
const plan = $(".s-plan");
let mapApi = null;
if (plan && TD) {
  $$("[data-day]", plan).forEach(b => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    $$("[data-day]", plan).forEach(x => x.setAttribute("aria-pressed", x === b && on));
    plan.classList.toggle("filtered", on);
    $$(".s-col", plan).forEach(c => c.classList.toggle("on", on && c.dataset.col === b.dataset.day));
    if (mapApi) mapApi.day(on ? +b.dataset.day : null);
  }));
  $$(".s-col a", plan).forEach(a => {
    a.addEventListener("mouseenter", () => mapApi && mapApi.hover(a.dataset.name));
    a.addEventListener("mouseleave", () => mapApi && mapApi.hover(null));
    a.addEventListener("click", ev => { if (mapApi && !a.classList.contains("on")) { ev.preventDefault(); mapApi.select(a.dataset.name); } });
  });
}
if (tour && D.geo && TD) {
  const glHost = $("[data-tour-gl]", tour), card = $("[data-tour-card]", tour);
  const canGl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
  let started = false;
  if (canGl) new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css"; document.head.appendChild(l);
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js"; s.onload = init; document.head.appendChild(s);
  }, { rootMargin: "400px" }).observe(tour);
  function init() {
    const ml = window.maplibregl;
    const fc = JSON.parse(JSON.stringify(D.geo.fc));
    fc.features.forEach(f => { f.properties.day = TD.days[f.properties.name] ?? -1; });
    const colorExpr = ["match", ["get", "day"], ...TD.couleurs.flatMap((c, i) => [i, c]), "#14261a"];
    const map = window.__tourMap = new ml.Map({ container: glHost, style: "https://tiles.openfreemap.org/styles/positron", bounds: D.geo.bounds, fitBoundsOptions: { padding: 50 }, attributionControl: { compact: true }, cooperativeGestures: true });
    map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
    const byName = {}; fc.features.forEach(f => { byName[f.properties.name] = f; });
    let sel = null, dayF = null;
    map.on("load", () => {
      map.getStyle().layers.forEach(l => { try { if (l.type === "symbol") map.setLayoutProperty(l.id, "visibility", "none"); if (l.id === "background") map.setPaintProperty(l.id, "background-color", "#f2ede0"); if (l.id === "water") map.setPaintProperty(l.id, "fill-color", "#cfe0e3"); } catch (_) {} });
      map.addSource("z", { type: "geojson", data: fc });
      map.addLayer({ id: "z-fill", type: "fill", source: "z", paint: { "fill-color": colorExpr, "fill-opacity": ["case", ["boolean", ["feature-state", "sel"], false], .85, ["boolean", ["feature-state", "dim"], false], .08, ["boolean", ["feature-state", "hover"], false], .7, .45], "fill-opacity-transition": { duration: 500 } } });
      map.addLayer({ id: "z-line", type: "line", source: "z", paint: { "line-color": "#ffffff", "line-width": 2 } });
      map.addSource("lab", { type: "geojson", data: D.geo.labels });
      map.addLayer({ id: "lab", type: "symbol", source: "lab", layout: { "text-offset": ["case", ["==", ["get", "main"], 1], ["literal", [0, 1.4]], ["literal", [0, 0]]], "text-field": ["get", "name"], "text-font": ["literal", ["Noto Sans Bold"]], "text-size": ["case", ["==", ["get", "main"], 1], 15, 12] }, paint: { "text-color": "#14261a", "text-halo-color": "rgba(255,255,255,.95)", "text-halo-width": 2 } });
      const pin = document.createElement("div"); pin.className = "zv-pin"; pin.innerHTML = "<i></i><b></b><b></b>";
      new ml.Marker({ element: pin }).setLngLat(D.geo.center).addTo(map);
      let hov = null;
      const setHover = id => { if (hov !== null) map.setFeatureState({ source: "z", id: hov }, { hover: false }); hov = id; if (id !== null) map.setFeatureState({ source: "z", id }, { hover: true }); };
      map.on("mousemove", "z-fill", e => { const f = e.features[0]; if (f) { setHover(f.id); map.getCanvas().style.cursor = "pointer"; } });
      map.on("mouseleave", "z-fill", () => { setHover(null); map.getCanvas().style.cursor = ""; });
      const select = name => {
        const f = byName[name]; if (!f) return;
        if (sel !== null) map.setFeatureState({ source: "z", id: sel }, { sel: false });
        sel = f.id; map.setFeatureState({ source: "z", id: sel }, { sel: true });
        const d = f.properties.day;
        card.hidden = false; $("[data-tc-day]", card).textContent = d < 0 ? "Tous les jours" : TD.jours[d]; $("[data-tc-day]", card).style.color = d < 0 ? "" : TD.couleurs[d];
        $("[data-tc-name]", card).textContent = d < 0 ? `${name} · passage quotidien` : `${name} · toutes les semaines`; $("[data-tc-link]", card).href = D.geo.hrefs[name];
        $$(".s-col a").forEach(a => a.classList.toggle("on", a.dataset.name === name));
        map.flyTo({ center: [f.properties.cx, f.properties.cy], zoom: Math.max(map.getZoom(), 11.2), duration: reduce ? 0 : 1500 });
      };
      map.on("click", "z-fill", e => { const f = e.features[0]; if (!f) return; if (sel === f.id) { location.href = D.geo.hrefs[f.properties.name]; return; } select(f.properties.name); });
      mapApi = {
        select, hover: n => setHover(n && byName[n] ? byName[n].id : null),
        day: d => { dayF = d; fc.features.forEach(f => map.setFeatureState({ source: "z", id: f.id }, { dim: d !== null && f.properties.day !== d && f.properties.day !== -1 })); },
      };
      void dayF;
    });
  }
}
})();
