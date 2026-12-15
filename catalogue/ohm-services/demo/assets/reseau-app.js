/* =========================================================
   DESIGN « RÉSEAU » : oscilloscope, console, compteur, carte du réseau
   ========================================================= */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse(($("#site-data") || {}).textContent || "{}");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = getComputedStyle(document.documentElement);
const ACC = css.getPropertyValue("--accent").trim() || "#2563ff", VOLT = "#ffd60a";
const etaOf = km => Math.round(9 + (km || 0) * 1.5);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Horloges */
const clocks = $$("[data-clock]");
const tick = () => { const d = new Date(); clocks.forEach(c => { c.textContent = d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }); }); };
if (clocks.length) { tick(); setInterval(tick, 1000); }

/* Oscilloscope du hero : ondes qui réagissent à la souris */
const cv = $("[data-wave]");
if (cv) {
  const g = cv.getContext("2d"); let w, h, mx = .5, my = .5, amp = 1, vis = true;
  // les ondes passent dans la bande libre sous le texte du hero (jamais à travers le paragraphe)
  const hero = cv.parentElement, proofs = $(".r-proofs", hero) || $(".hero-actions", hero), con = $(".r-console", hero);
  let y0 = 0, A = 0;
  const band = () => {
    const cr = cv.getBoundingClientRect(), top = (proofs ? proofs.getBoundingClientRect().bottom - cr.top : h * .62) + 12;
    let bot = h - 6; if (con) { const ct = con.getBoundingClientRect().top - cr.top; if (ct > top) bot = Math.min(bot, ct - 12); }
    y0 = (top + bot) / 2; A = Math.max(0, (bot - top) / 2);
  };
  const size = () => { const r = cv.getBoundingClientRect(), pr = Math.min(devicePixelRatio, 2); w = r.width; h = r.height; cv.width = w * pr; cv.height = h * pr; g.setTransform(pr, 0, 0, pr, 0, 0); band(); };
  size(); addEventListener("resize", size); addEventListener("load", size); if (document.fonts) document.fonts.ready.then(size);
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; amp = 1.8; }, { passive: true });
  new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(cv);
  const lines = [[ACC, .55, 1.6, 0], ["#7aa2ff", .35, 2.4, 1.3], [VOLT, .5, 1.1, 2.1]];
  const draw = t => {
    if (vis) {
      g.clearRect(0, 0, w, h); amp += (1 - amp) * .02;
      lines.forEach(([col, a, f, ph], i) => {
        g.beginPath(); g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = i === 2 ? 1.2 : 1.6;
        for (let x = 0; x <= w; x += 4) {
          const k = x / w, near = Math.exp(-Math.pow((k - mx) * 4, 2));
          const y = y0 + Math.sin(k * Math.PI * 2 * f + t / 900 + ph) * (18 + near * 46 * amp) * Math.min(1, A / 101) * Math.sin(k * Math.PI);
          x ? g.lineTo(x, y) : g.moveTo(x, y);
        }
        g.stroke();
      });
      g.globalAlpha = 1;
    }
    if (!reduce) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* Console d'intervention */
const con = $("[data-console]");
if (con) {
  const sel = $("[data-con-select]", con), etaEl = $("[data-con-eta]", con), kmEl = $("[data-con-km]", con), log = $("[data-con-log]", con);
  const route = $("[data-route]", con), dest = $("[data-dest]", con), base = $(".cn-base", con);
  let cur = 0, anim;
  const count = to => { cancelAnimationFrame(anim); const from = cur, t0 = performance.now(); const step = n => { const p = Math.min(1, (n - t0) / 900); cur = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); etaEl.textContent = cur; if (p < 1) anim = requestAnimationFrame(step); }; anim = requestAnimationFrame(step); };
  const say = lines => { log.innerHTML = ""; lines.forEach((l, i) => setTimeout(() => { const li = document.createElement("li"); li.textContent = l; log.appendChild(li); }, i * 380)); };
  const go = () => {
    const o = sel.selectedOptions[0], km = +o.dataset.km, name = o.value, eta = etaOf(km);
    count(eta); kmEl.textContent = km + " km";
    say([`Demande reçue pour ${name}`, `Électricien disponible, départ immédiat`, `Arrivée estimée dans ${eta} min · prix annoncé avant`]);
    if (route) {
      $$(".cn-c", con).forEach(p => p.classList.toggle("on", p.dataset.n === name));
      const p = $$(".cn-c", con).find(x => x.dataset.n === name), bb = p.getBBox();
      const m = base.getAttribute("transform").match(/translate\(([\d.]+) ([\d.]+)\)/), bx = +m[1], by = +m[2];
      const dx = bb.x + bb.width / 2, dy = bb.y + bb.height / 2;
      dest.setAttribute("transform", `translate(${dx} ${dy})`);
      const mxp = (bx + dx) / 2 + (dy - by) * .25, myp = (by + dy) / 2 - (dx - bx) * .25;
      route.setAttribute("d", km ? `M${bx} ${by}Q${mxp} ${myp} ${dx} ${dy}` : "");
      if (!reduce && km) route.animate([{ strokeDashoffset: 200, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 900, easing: "ease-out" });
    }
  };
  sel.addEventListener("change", go);
  // démo : quelques communes défilent tant que le visiteur n'a pas choisi
  let touched = false; sel.addEventListener("focus", () => { touched = true; }); sel.addEventListener("pointerdown", () => { touched = true; });
  setTimeout(go, 1600);
  if (!reduce && sel.options.length > 2) { let i = 0; const demo = setInterval(() => { if (touched) return clearInterval(demo); i = (i + 3) % sel.options.length || 1; sel.selectedIndex = i; go(); }, 6500); }
}

/* Compteur : appareils, abonnement, disjonction */
const meter = $("[data-meter]");
if (meter) {
  let kva = 9; const card = $(".r-gauge-card", meter), msg = $("[data-meter-msg]", meter);
  const upd = () => {
    const on = $$(".r-app[aria-pressed=true]", meter), kw = on.reduce((a, b) => a + +b.dataset.kw, 0), r = kw / kva;
    $("[data-kw-now]", meter).textContent = kw.toFixed(1).replace(".", ",");
    $("[data-kva-now]", meter).textContent = kva;
    $("[data-arc]", meter).style.strokeDashoffset = 100 - Math.min(1, r) * 100;
    $("[data-needle]", meter).style.transform = `rotate(${-90 + Math.min(1.08, r) * 180}deg)`;
    if (r > 1) {
      card.classList.remove("trip"); void card.offsetWidth; card.classList.add("trip");
      msg.className = "r-msg trip";
      msg.innerHTML = `<b>Disjonction : ${kw.toFixed(1).replace(".", ",")} kW pour ${kva} kVA.</b>Votre compteur coupe tout pour protéger l'installation. Solutions : délester, créer une ligne dédiée, poser un gestionnaire d'énergie ou augmenter l'abonnement. On vous conseille la plus économique.<br><a class="btn btn-accent btn-sm" href="tel:${D.telLien}">Appeler un électricien</a>`;
      setTimeout(() => { on.forEach(b => b.setAttribute("aria-pressed", "false")); card.classList.remove("trip"); upd(); msg.className = "r-msg trip"; msg.innerHTML = `<b>Courant coupé.</b>Rallumez vos appareils un par un… ou passez à un abonnement supérieur.`; }, 2200);
    } else if (r > .75) { card.classList.remove("trip"); msg.className = "r-msg warn"; msg.innerHTML = `<b>Vous approchez de la limite.</b>Encore un appareil puissant et ça disjoncte. Un gestionnaire d'énergie peut délester automatiquement.`; }
    else { card.classList.remove("trip"); msg.className = "r-msg"; msg.innerHTML = `<b>Tout va bien.</b>Votre abonnement supporte la charge actuelle. Allumez d'autres appareils pour tester.`; }
  };
  meter.addEventListener("click", e => {
    const a = e.target.closest(".r-app"); if (a) { a.setAttribute("aria-pressed", a.getAttribute("aria-pressed") !== "true"); upd(); return; }
    const k = e.target.closest("[data-kva]"); if (k) { kva = +k.dataset.kva; $$("[data-kva]", meter).forEach(x => x.setAttribute("aria-pressed", x === k)); upd(); }
  });
  upd();
}

/* Réseau : tableau des départs + carte MapLibre */
const net = $("[data-netmap]"), board = $("[data-board]");
if (board) {
  const q = $("[data-board-q]", board), rows = $$(".r-row", board);
  const nrm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  q.addEventListener("input", () => { const v = nrm(q.value.trim()); rows.forEach(r => r.classList.toggle("dim", !!v && !r.dataset.q.includes(v))); });
}
if (net && D.geo) {
  const glHost = $("[data-netmap-gl]", net), card = $("[data-net-card]", net);
  const canGl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
  let started = false;
  if (canGl) new IntersectionObserver((en, ob) => {
    if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css"; document.head.appendChild(l);
    const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js"; s.onload = init; document.head.appendChild(s);
  }, { rootMargin: "400px" }).observe(net);
  function init() {
    const ml = window.maplibregl, fc = D.geo.fc, C0 = D.geo.center;
    const lines = { type: "FeatureCollection", features: fc.features.filter(f => !f.properties.main).map(f => ({ type: "Feature", id: f.id, properties: { name: f.properties.name }, geometry: { type: "LineString", coordinates: [C0, [(C0[0] + f.properties.cx) / 2 + (f.properties.cy - C0[1]) * .15, (C0[1] + f.properties.cy) / 2 - (f.properties.cx - C0[0]) * .15], [f.properties.cx, f.properties.cy]] } })) };
    const map = window.__netMap = new ml.Map({ container: glHost, style: "https://tiles.openfreemap.org/styles/positron", bounds: D.geo.bounds, fitBoundsOptions: { padding: 50 }, attributionControl: { compact: true }, cooperativeGestures: true });
    map.addControl(new ml.NavigationControl({ showCompass: false }), "top-left");
    const byName = {}; fc.features.forEach(f => { byName[f.properties.name] = f; });
    let sel = null;
    map.on("load", () => {
      map.getStyle().layers.forEach(l => { try { if (l.type === "symbol" && !/place_city|water/.test(l.id)) map.setLayoutProperty(l.id, "visibility", "none"); } catch (_) {} });
      map.addSource("z", { type: "geojson", data: fc });
      map.addSource("lines", { type: "geojson", data: lines });
      map.addLayer({ id: "z-fill", type: "fill", source: "z", paint: { "fill-color": ["case", ["boolean", ["feature-state", "sel"], false], VOLT, ["boolean", ["feature-state", "hover"], false], ACC, ["==", ["get", "main"], 1], ACC, ACC], "fill-opacity": ["case", ["boolean", ["feature-state", "sel"], false], .55, ["boolean", ["feature-state", "hover"], false], .32, ["==", ["get", "main"], 1], .28, .1] } });
      map.addLayer({ id: "z-line", type: "line", source: "z", paint: { "line-color": ACC, "line-width": 1.2, "line-opacity": .7 } });
      map.addLayer({ id: "l-base", type: "line", source: "lines", layout: { "line-cap": "round" }, paint: { "line-color": ACC, "line-width": 2, "line-opacity": .25 } });
      map.addLayer({ id: "l-flow", type: "line", source: "lines", layout: { "line-cap": "round" }, paint: { "line-color": ACC, "line-width": 2.4, "line-dasharray": [0, 4, 3] } });
      map.addLayer({ id: "l-sel", type: "line", source: "lines", filter: ["==", ["get", "name"], ""], layout: { "line-cap": "round" }, paint: { "line-color": VOLT, "line-width": 5, "line-blur": 1 } });
      map.addSource("lab", { type: "geojson", data: D.geo.labels });
      map.addLayer({ id: "lab", type: "symbol", source: "lab", layout: { "text-offset": ["case", ["==", ["get", "main"], 1], ["literal", [0, 1.4]], ["literal", [0, 0]]], "text-field": ["get", "name"], "text-font": ["literal", ["Noto Sans Bold"]], "text-size": ["case", ["==", ["get", "main"], 1], 15, 12] }, paint: { "text-color": "#0a1431", "text-halo-color": "#fff", "text-halo-width": 2 } });
      const pin = document.createElement("div"); pin.className = "zv-pin"; pin.innerHTML = "<i></i><b></b><b></b>";
      new ml.Marker({ element: pin }).setLngLat(C0).addTo(map);
      // le courant circule le long des lignes
      const seq = [[0, 4, 3], [.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, .5], [3, 4, 0], [0, .5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, .5]];
      let st = 0; if (!reduce) setInterval(() => { if (document.hidden) return; st = (st + 1) % seq.length; map.setPaintProperty("l-flow", "line-dasharray", seq[st]); }, 70);
      let hov = null;
      const setHover = id => { if (hov !== null) map.setFeatureState({ source: "z", id: hov }, { hover: false }); hov = id; if (id !== null) map.setFeatureState({ source: "z", id }, { hover: true }); };
      map.on("mousemove", "z-fill", e => { const f = e.features[0]; if (f) { setHover(f.id); map.getCanvas().style.cursor = "pointer"; } });
      map.on("mouseleave", "z-fill", () => { setHover(null); map.getCanvas().style.cursor = ""; });
      map.on("click", "z-fill", e => { const f = e.features[0]; if (!f) return; if (sel === f.id) { location.href = D.geo.hrefs[f.properties.name]; return; } select(f.properties.name); });
      const select = name => {
        const f = byName[name]; if (!f) return;
        if (sel !== null) map.setFeatureState({ source: "z", id: sel }, { sel: false });
        sel = f.id; map.setFeatureState({ source: "z", id: sel }, { sel: true });
        map.setFilter("l-sel", ["==", ["get", "name"], name]);
        const km = f.properties.km;
        card.hidden = false; $("[data-nc-eta]", card).textContent = etaOf(km) + " min"; $("[data-nc-name]", card).textContent = `${name} · ${km} km`; $("[data-nc-link]", card).href = D.geo.hrefs[name];
        $$(".r-row").forEach(r => r.classList.toggle("on", r.dataset.name === name));
        map.flyTo({ center: [f.properties.cx, f.properties.cy], zoom: Math.max(map.getZoom(), 11.3), duration: reduce ? 0 : 1600, essential: true });
      };
      $$(".r-row").forEach(r => {
        r.addEventListener("mouseenter", () => { const f = byName[r.dataset.name]; if (f) setHover(f.id); });
        r.addEventListener("mouseleave", () => setHover(null));
        r.querySelector("a").addEventListener("click", ev => { if (sel !== byName[r.dataset.name]?.id) { ev.preventDefault(); select(r.dataset.name); } });
      });
      window.__netSelect = select;
    });
  }
}
})();
