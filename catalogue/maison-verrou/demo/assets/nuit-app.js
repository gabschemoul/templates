/* =========================================================
   DESIGN « NUIT » : cylindre animé + carte radar
   ========================================================= */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse(($("#site-data") || {}).textContent || "{}");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = getComputedStyle(document.documentElement), V = (n, d) => css.getPropertyValue(n).trim() || d;
const ACC = V("--accent", "#f0412c");
const etaOf = km => Math.round(10 + (km || 0) * 1.4);

/* Horloges */
const clocks = $$("[data-clock]");
if (clocks.length) { const f = () => clocks.forEach(c => { c.textContent = new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }); }); f(); setInterval(f, 10000); }

/* Cylindre : la clé entre, les goupilles s'alignent, ça s'ouvre */
const lock = $("[data-lock]");
if (lock) {
  const txt = $("[data-lock-txt]", lock), tm = $("[data-lock-time]", lock);
  $$(".pin", lock).forEach((p, i) => p.style.setProperty("--d", (i * .09) + "s"));
  let timers = [], raf, vis = true;
  const run = () => {
    timers.forEach(clearTimeout); cancelAnimationFrame(raf); timers = [];
    lock.classList.remove("in", "open"); txt.textContent = "VERROUILLÉ"; tm.textContent = "00:00";
    const t0 = performance.now(), sec = 24 + Math.round(Math.random() * 20);
    const count = n => { const p = Math.min(1, (n - t0) / 2000), s = Math.round(sec * p); tm.textContent = "00:" + String(s).padStart(2, "0"); if (p < 1) raf = requestAnimationFrame(count); };
    timers.push(setTimeout(() => { lock.classList.add("in"); raf = requestAnimationFrame(count); }, 350));
    timers.push(setTimeout(() => { lock.classList.add("open"); txt.textContent = "OUVERT"; }, 2350));
  };
  $("[data-lock-go]", lock).addEventListener("click", run);
  new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(lock);
  setTimeout(run, 900);
  if (!reduce) setInterval(() => { if (vis && !document.hidden) run(); }, 8000);
}

/* Liste de patrouille : recherche */
const pq = $("[data-patrol-q]");
if (pq) { const nrm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); pq.addEventListener("input", () => { const v = nrm(pq.value.trim()); $$(".n-plist li").forEach(li => li.classList.toggle("dim", !!v && !li.dataset.q.includes(v))); }); }

/* Carte radar */
const host = $("[data-radar]");
if (host && D.geo) {
  const glHost = $("[data-radar-gl]", host), card = $("[data-radar-card]", host);
  const canGl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
  let started = false;
  if (canGl) new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css"; document.head.appendChild(l);
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js"; s.onload = init; document.head.appendChild(s);
  }, { rootMargin: "400px" }).observe(host);
  function init() {
    const ml = window.maplibregl, fc = D.geo.fc, C0 = D.geo.center;
    const map = window.__radarMap = new ml.Map({ container: glHost, style: "https://tiles.openfreemap.org/styles/dark", bounds: D.geo.bounds, fitBoundsOptions: { padding: 60 }, attributionControl: { compact: true }, cooperativeGestures: true });
    map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
    const byName = {}; fc.features.forEach(f => { byName[f.properties.name] = f; });
    let sel = null;
    map.on("load", () => {
      map.getStyle().layers.forEach(l => { try {
        if (l.id === "background") map.setPaintProperty(l.id, "background-color", V("--g-950", "#0c0b0a"));
        else if (l.id === "water") map.setPaintProperty(l.id, "fill-color", "#1a1d1f");
        else if (/^landuse|^landcover/.test(l.id) && l.type === "fill") map.setPaintProperty(l.id, "fill-color", V("--g-900", "#151413"));
        else if (l.type === "line" && /highway|road|railway/.test(l.id)) map.setPaintProperty(l.id, "line-color", /motorway|major/.test(l.id) ? "#3a3632" : "#24211f");
        else if (l.type === "symbol") map.setLayoutProperty(l.id, "visibility", "none");
        if (l.id === "building") map.setLayoutProperty(l.id, "visibility", "none");
      } catch (_) {} });
      map.addSource("z", { type: "geojson", data: fc });
      map.addLayer({ id: "z-fill", type: "fill", source: "z", paint: { "fill-color": ACC, "fill-opacity": ["case", ["boolean", ["feature-state", "sel"], false], .5, ["boolean", ["feature-state", "ping"], false], .38, ["boolean", ["feature-state", "hover"], false], .25, .06], "fill-opacity-transition": { duration: 900 } } });
      map.addLayer({ id: "z-line", type: "line", source: "z", paint: { "line-color": ACC, "line-width": ["case", ["boolean", ["feature-state", "sel"], false], 2.4, 1], "line-opacity": ["case", ["boolean", ["feature-state", "ping"], false], 1, .45], "line-opacity-transition": { duration: 900 } } });
      map.addSource("lab", { type: "geojson", data: D.geo.labels });
      map.addLayer({ id: "lab", type: "symbol", source: "lab", layout: { "text-offset": ["case", ["==", ["get", "main"], 1], ["literal", [0, 1.4]], ["literal", [0, 0]]], "text-field": ["get", "name"], "text-font": ["literal", ["Noto Sans Regular"]], "text-size": ["case", ["==", ["get", "main"], 1], 15, 12], "text-letter-spacing": .04 }, paint: { "text-color": "#fff3ea", "text-halo-color": "rgba(12,11,10,.9)", "text-halo-width": 1.6 } });
      // radar centré sur la base
      const el = document.createElement("div"); el.className = "n-sweep";
      const pin = document.createElement("div"); pin.className = "zv-pin"; pin.innerHTML = "<i></i><b></b><b></b>";
      new ml.Marker({ element: el }).setLngLat(C0).addTo(map);
      new ml.Marker({ element: pin }).setLngLat(C0).addTo(map);
      let angles = [];
      const layout = () => {
        const c = map.project(C0); let mx = 0;
        angles = fc.features.map(f => { const p = map.project([f.properties.cx, f.properties.cy]), dx = p.x - c.x, dy = p.y - c.y; mx = Math.max(mx, Math.hypot(dx, dy)); return { id: f.id, name: f.properties.name, a: (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360 }; });
        el.style.setProperty("--s", Math.max(240, mx * 2.4) + "px");
      };
      map.on("move", layout); layout();
      const items = {}; $$(".n-plist li").forEach(li => { items[li.dataset.name] = li; });
      let last = 0;
      const loop = n => {
        const a = (n / 6000 * 360) % 360; el.style.setProperty("--a", a + "deg");
        angles.forEach(o => {
          const inBeam = (a - o.a + 360) % 360 < 8;
          if (inBeam && !o.on) { o.on = true; map.setFeatureState({ source: "z", id: o.id }, { ping: true }); items[o.name] && items[o.name].classList.add("ping"); setTimeout(() => { map.setFeatureState({ source: "z", id: o.id }, { ping: false }); items[o.name] && items[o.name].classList.remove("ping"); o.on = false; }, 700); }
        });
        last = n; if (!reduce) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop); void last;
      let hov = null;
      const setHover = id => { if (hov !== null) map.setFeatureState({ source: "z", id: hov }, { hover: false }); hov = id; if (id !== null) map.setFeatureState({ source: "z", id }, { hover: true }); };
      map.on("mousemove", "z-fill", e => { const f = e.features[0]; if (f) { setHover(f.id); map.getCanvas().style.cursor = "pointer"; } });
      map.on("mouseleave", "z-fill", () => { setHover(null); map.getCanvas().style.cursor = ""; });
      const select = name => {
        const f = byName[name]; if (!f) return;
        if (sel !== null) map.setFeatureState({ source: "z", id: sel }, { sel: false });
        sel = f.id; map.setFeatureState({ source: "z", id: sel }, { sel: true });
        card.hidden = false; $("[data-rc-eta]", card).textContent = etaOf(f.properties.km) + " min"; $("[data-rc-name]", card).textContent = `${name} · ${f.properties.km} km`; $("[data-rc-link]", card).href = D.geo.hrefs[name];
        $$(".n-plist li").forEach(li => li.classList.toggle("on", li.dataset.name === name));
        map.flyTo({ center: [f.properties.cx, f.properties.cy], zoom: Math.max(map.getZoom(), 11.4), duration: reduce ? 0 : 1600 });
      };
      map.on("click", "z-fill", e => { const f = e.features[0]; if (!f) return; if (sel === f.id) { location.href = D.geo.hrefs[f.properties.name]; return; } select(f.properties.name); });
      $$(".n-plist li").forEach(li => {
        li.addEventListener("mouseenter", () => { const f = byName[li.dataset.name]; if (f) setHover(f.id); });
        li.addEventListener("mouseleave", () => setHover(null));
        li.querySelector("a").addEventListener("click", ev => { if (sel !== byName[li.dataset.name]?.id) { ev.preventDefault(); select(li.dataset.name); } });
      });
    });
  }
}
})();
