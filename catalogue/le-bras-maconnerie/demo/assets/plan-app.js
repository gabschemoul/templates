/* =========================================================
   DESIGN « PLAN » : maison qui se construit + carte des chantiers
   ========================================================= */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse(($("#site-data") || {}).textContent || "{}");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = getComputedStyle(document.documentElement), V = (n, d) => css.getPropertyValue(n).trim() || d;

/* Construction phase par phase */
const b = $("[data-build]");
if (b) {
  let ph = 0, touched = false, vis = true;
  const bar = $("[data-build-bar]", b);
  const set = n => { ph = n; ["s1", "s2", "s3", "s4"].forEach(c => b.classList.toggle(c, c === "s" + n)); $$("[data-phase]", b).forEach(x => x.setAttribute("aria-pressed", +x.dataset.phase === n)); bar.style.width = (n * 25) + "%"; };
  $$("[data-phase]", b).forEach(x => x.addEventListener("click", () => { touched = true; set(+x.dataset.phase); }));
  new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(b);
  setTimeout(() => set(1), 700);
  if (reduce) set(4);
  else setInterval(() => { if (touched || !vis || document.hidden) return; set(ph >= 4 ? 1 : ph + 1); }, 2200);
}

/* Carte des chantiers */
const host = $("[data-sites]");
const SD = JSON.parse(($("[data-sites-data]") || {}).textContent || "null");
if (host && SD && D.geo) {
  const glHost = $("[data-sites-gl]", host), card = $("[data-site-card]", host);
  const items = $$(".p-items li"), icons = {};
  items.forEach(li => { icons[li.dataset.id] = li.querySelector(".p-ico").innerHTML; });
  let api = null, type = "Tous";
  const applyFilter = () => { items.forEach(li => li.classList.toggle("hide", type !== "Tous" && li.dataset.type !== type)); if (api) api.filter(type); };
  $$(".p-filters button").forEach(btn => btn.addEventListener("click", () => { type = btn.dataset.type; $$(".p-filters button").forEach(x => x.setAttribute("aria-pressed", x === btn)); applyFilter(); }));
  items.forEach(li => li.querySelector("a").addEventListener("click", ev => { if (api && !li.classList.contains("on")) { ev.preventDefault(); api.select(+li.dataset.id); } }));
  const canGl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
  let started = false;
  if (canGl) new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css"; document.head.appendChild(l);
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js"; s.onload = init; document.head.appendChild(s);
  }, { rootMargin: "400px" }).observe(host);
  function init() {
    const ml = window.maplibregl;
    const map = window.__sitesMap = new ml.Map({ container: glHost, style: "https://tiles.openfreemap.org/styles/dark", bounds: D.geo.bounds, fitBoundsOptions: { padding: 60 }, attributionControl: { compact: true }, cooperativeGestures: true });
    map.addControl(new ml.NavigationControl({ showCompass: false }), "top-left");
    const mks = {};
    map.on("load", () => {
      map.getStyle().layers.forEach(l => { try {
        if (l.id === "background") map.setPaintProperty(l.id, "background-color", V("--g-900", "#182722"));
        else if (l.id === "water") map.setPaintProperty(l.id, "fill-color", V("--g-950", "#0f1a16"));
        else if (/^landuse|^landcover/.test(l.id) && l.type === "fill") map.setPaintProperty(l.id, "fill-color", V("--g-900", "#182722"));
        else if (l.type === "line" && /highway|road|railway/.test(l.id)) map.setPaintProperty(l.id, "line-color", /motorway|major/.test(l.id) ? "rgba(190,215,255,.45)" : "rgba(190,215,255,.18)");
        else if (l.type === "symbol") map.setLayoutProperty(l.id, "visibility", "none");
        if (l.id === "building") map.setPaintProperty(l.id, "fill-color", "rgba(190,215,255,.08)");
      } catch (_) {} });
      map.addSource("z", { type: "geojson", data: D.geo.fc });
      map.addLayer({ id: "z-fill", type: "fill", source: "z", paint: { "fill-color": "#ffffff", "fill-opacity": ["case", ["boolean", ["feature-state", "sel"], false], .12, .03] } });
      map.addLayer({ id: "z-line", type: "line", source: "z", paint: { "line-color": "#ffffff", "line-width": 1.2, "line-opacity": .7, "line-dasharray": [3, 2] } });
      map.addSource("lab", { type: "geojson", data: D.geo.labels });
      map.addLayer({ id: "lab", type: "symbol", source: "lab", layout: { "text-field": ["upcase", ["get", "name"]], "text-font": ["literal", ["Noto Sans Regular"]], "text-size": ["case", ["==", ["get", "main"], 1], 13, 10], "text-letter-spacing": .12, "text-offset": [0, 1.6] }, paint: { "text-color": "rgba(255,255,255,.75)", "text-halo-color": V("--g-900", "#182722"), "text-halo-width": 2 } });
      let selZ = null;
      const select = id => {
        const o = mks[id]; if (!o) return; const c = o.c;
        Object.values(mks).forEach(x => x.el.classList.toggle("on", x === o));
        items.forEach(li => li.classList.toggle("on", +li.dataset.id === id));
        card.hidden = false;
        $("[data-sc-type]", card).textContent = `${c.type} · ${c.annee}`;
        $("[data-sc-title]", card).textContent = c.titre;
        $("[data-sc-meta]", card).textContent = `${c.commune}${c.duree ? " · durée " + c.duree : ""}`;
        $("[data-sc-link]", card).href = c.href || D.contactHref;
        const f = D.geo.fc.features.find(x => x.properties.name === c.commune);
        if (selZ !== null) map.setFeatureState({ source: "z", id: selZ }, { sel: false });
        if (f) { selZ = f.id; map.setFeatureState({ source: "z", id: selZ }, { sel: true }); }
        map.flyTo({ center: [c.lng, c.lat], zoom: Math.max(map.getZoom(), 12), duration: reduce ? 0 : 1500 });
        const li = items.find(x => +x.dataset.id === id); if (li) li.scrollIntoView({ block: "nearest" });
      };
      SD.forEach(c => {
        const el = document.createElement("button"); el.className = "p-mk"; el.type = "button"; el.setAttribute("aria-label", c.titre); el.innerHTML = icons[c.id] || "";
        el.addEventListener("click", () => select(c.id));
        mks[c.id] = { el, c, m: new ml.Marker({ element: el }).setLngLat([c.lng, c.lat]).addTo(map) };
      });
      api = { select, filter: tp => Object.values(mks).forEach(x => x.el.classList.toggle("hide", tp !== "Tous" && x.c.type !== tp)) };
      applyFilter();
    });
  }
}
})();
