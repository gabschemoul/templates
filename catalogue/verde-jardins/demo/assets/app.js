/* =========================================================
   TEMPLATE ARTISAN · interactions communes
   Les données de la page sont dans <script id="site-data">
   ========================================================= */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = JSON.parse(($("#site-data") || {}).textContent || "{}");
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// espace insécable normale : l'espace fine (U+202F) de toLocaleString est invisible dans certaines polices de titre
const nf = n => n.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
const eur = n => nf(Math.round(n)) + "\u00a0€";

/* Menu mobile */
const burger = $(".burger"), mm = $(".mobile-menu");
if (burger && mm) {
  const setMenu = o => {
    if (o) { const hd = burger.closest(".nav"); if (hd) mm.style.top = Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) + "px"; }
    mm.classList.toggle("open", o); burger.setAttribute("aria-expanded", o); document.body.style.overflow = o ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!mm.classList.contains("open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && mm.classList.contains("open")) { setMenu(false); burger.focus(); } });
  const wide = matchMedia("(min-width: 981px)");
  const onWide = () => { if (wide.matches && mm.classList.contains("open")) setMenu(false); };
  wide.addEventListener ? wide.addEventListener("change", onWide) : wide.addListener(onWide);
}

/* Statut ouvert / fermé */
const st = $("#live-status");
if (st && D.horaires) {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60, H = D.horaires;
  const open = H.jours.includes(now.getDay()) && h >= H.debut && h < H.fin;
  const dot = $(".live", st.parentNode);
  if (open) { dot && dot.classList.add("ok"); st.textContent = `Disponible maintenant · jusqu'à ${H.fin} h`; }
  else st.textContent = `Fermé · réouverture à ${H.debut} h, laissez un message`;
}

/* Coupure de courant simulée (électricien) */
const boBtn = $("[data-blackout]");
if (boBtn && D.gadget) {
  const bo = document.createElement("div"); bo.className = "blackout"; bo.setAttribute("role", "dialog"); bo.setAttribute("aria-label", "Coupure de courant simulée");
  bo.innerHTML = `<div class="bo-card"><b>${esc(D.gadget.titre)}</b><p>${esc(D.gadget.texte)}</p><div class="bo-btns"><a class="btn btn-accent" href="tel:${D.telLien}">${D.icoTel}${esc(D.tel)}</a><button type="button" class="btn btn-ghost" data-bo-off>Rallumer</button></div></div>`;
  document.body.appendChild(bo);
  const move = (x, y) => { bo.style.setProperty("--mx", x + "px"); bo.style.setProperty("--my", y + "px"); };
  bo.addEventListener("pointermove", e => move(e.clientX, e.clientY));
  const off = () => { bo.classList.remove("is-on", "is-flicker"); boBtn.focus(); };
  boBtn.addEventListener("click", e => {
    move(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
    bo.classList.add("is-on"); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) bo.classList.add("is-flicker");
    setTimeout(() => { const o = $("[data-bo-off]", bo); o && o.focus(); }, 900);
  });
  bo.addEventListener("click", e => { if (e.target.closest("[data-bo-off]")) off(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && bo.classList.contains("is-on")) off(); });
}

/* ===================== CARTE DES ZONES ===================== */
const zmap = $("[data-zv-map]");
if (zmap && D.geo) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const shapes = $$(".cm", zmap), tip = $("[data-zv-tip]", zmap), inner = $(".zv-map-inner", zmap);
  const input = $("[data-zv-input]", zmap), sugg = $("[data-zv-sugg]", zmap), result = $("[data-zv-result]", zmap), rName = $("[data-zv-name]", zmap), rLink = $("[data-zv-link]", zmap);
  const nrm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[-']/g, " ");
  // révélation en vague depuis la ville principale
  shapes.forEach(p => { p.style.transitionDelay = (reduce ? 0 : Math.round(+p.dataset.dist * 1.4)) + "ms"; });
  new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { zmap.classList.add("is-in"); ob.disconnect(); setTimeout(() => shapes.forEach(p => { p.style.transitionDelay = "0ms"; }), 2200); } }, { threshold: .2 }).observe(zmap);
  const showTip = (name, x, y) => { tip.hidden = false; tip.style.left = x + "px"; tip.style.top = y + "px"; $("b", tip).textContent = name; $("span", tip).textContent = D.geo.tip; };
  const tipFor = (p, ev) => {
    const mr = zmap.getBoundingClientRect();
    if (ev) return showTip(p.dataset.name, ev.clientX - mr.left, ev.clientY - mr.top);
    const r = inner.getBoundingClientRect(), vb = $("svg", inner).viewBox.baseVal;
    showTip(p.dataset.name, r.left - mr.left + (+p.dataset.cx - vb.x) / vb.width * r.width, r.top - mr.top + (+p.dataset.cy - vb.y) / vb.height * r.height);
  };
  let gl = null;
  const select = name => {
    const p = shapes.find(s => s.dataset.name === name);
    shapes.forEach(q => q.classList.remove("is-on"));
    if (p) { p.classList.add("is-on"); p.parentNode.insertBefore(p, p.parentNode.querySelector(".mm-labels")); if (!zmap.classList.contains("gl-ready")) tipFor(p); }
    if (gl) gl.select(name);
    $$(".zchips a", zmap).forEach(a => a.classList.toggle("hit", a.dataset.name === name));
    rName.textContent = name; result.hidden = false; rLink.href = D.geo.hrefs[name] || D.contactHref;
  };
  shapes.forEach(p => {
    p.addEventListener("pointermove", e => tipFor(p, e));
    p.addEventListener("pointerleave", () => { if (!p.classList.contains("is-on")) tip.hidden = true; });
    p.addEventListener("click", () => { if (p.classList.contains("is-on")) location.href = p.dataset.href; else select(p.dataset.name); });
  });
  $$(".zchips a", zmap).forEach(a => {
    a.addEventListener("mouseenter", () => { const p = shapes.find(s => s.dataset.name === a.dataset.name); if (p) p.classList.add("is-on"); if (gl) gl.hover(a.dataset.name); });
    a.addEventListener("mouseleave", () => { const p = shapes.find(s => s.dataset.name === a.dataset.name); if (p && rName.textContent !== a.dataset.name) p.classList.remove("is-on"); if (gl) gl.hover(null); });
  });
  // recherche avec suggestions et clavier
  const names = Object.keys(D.geo.hrefs).map(n => ({ n, k: nrm(n) }));
  const cps = {}; $$(".zchips a", zmap).forEach(a => { cps[a.dataset.name] = a.dataset.zone; });
  let active = -1, current = [];
  const render = () => {
    const q = nrm(input.value.trim());
    current = q ? names.filter(o => o.k.includes(q) || (cps[o.n] || "").includes(q)).slice(0, 6) : [];
    sugg.innerHTML = current.map((o, i) => `<li role="option" data-i="${i}"${i === active ? ' class="is-active"' : ""}>${esc(o.n)}<small>page dédiée</small></li>`).join("");
    if (q && !current.length) sugg.innerHTML = `<li>Hors zone ? Appelez-nous, on vous dit tout de suite.</li>`;
  };
  const pick = i => { const o = current[i]; if (!o) return; input.value = o.n; sugg.innerHTML = ""; select(o.n); };
  input.addEventListener("input", () => { active = -1; render(); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { active = Math.min(active + 1, current.length - 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); render(); e.preventDefault(); }
    else if (e.key === "Enter") { pick(active < 0 ? 0 : active); e.preventDefault(); }
    else if (e.key === "Escape") sugg.innerHTML = "";
  });
  sugg.addEventListener("click", e => { const li = e.target.closest("li[data-i]"); if (li) pick(+li.dataset.i); });
  document.addEventListener("click", e => { if (!e.target.closest(".zv-search")) sugg.innerHTML = ""; });

  /* Carte 3D MapLibre, chargée à l'approche de la section */
  const glHost = $("[data-zv-gl]", zmap);
  const canGl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
  if (glHost && canGl) {
    let started = false;
    new IntersectionObserver((en, ob) => {
      if (!en[0].isIntersecting || started) return; started = true; ob.disconnect();
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css"; document.head.appendChild(l);
      const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js"; sc.onload = initGl; document.head.appendChild(sc);
    }, { rootMargin: "400px" }).observe(glHost);
  }
  function initGl() {
    const ml = window.maplibregl; if (!ml) return;
    const css = getComputedStyle(document.documentElement), ACC = css.getPropertyValue("--accent").trim() || "#ff5722", V = (n, d) => css.getPropertyValue(n).trim() || d;
    const mobile = innerWidth < 1000;
    const padFor = extra => {
      if (mobile) return { top: 40 + extra, bottom: 40 + extra, left: 20 + extra, right: 20 + extra };
      const panel = $(".zv-panel", zmap), pr = panel.getBoundingClientRect(), hr = glHost.getBoundingClientRect();
      return { top: 70 + extra, bottom: 70 + extra, left: Math.max(60, pr.right - hr.left + 40) + extra, right: 60 + extra };
    };
    const B = D.geo.bounds;
    const map = window.__zvMap = new ml.Map({ container: glHost, style: "https://tiles.openfreemap.org/styles/dark", bounds: B, fitBoundsOptions: { padding: padFor(0) },
      pitch: 0, bearing: 0, maxPitch: 70, attributionControl: { compact: true }, cooperativeGestures: true, locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte', 'ScrollZoomBlocker.CtrlMessage': 'Ctrl + molette pour zoomer sur la carte', 'ScrollZoomBlocker.CmdMessage': '⌘ + molette pour zoomer sur la carte', 'TouchPanBlocker.Message': 'Deux doigts pour déplacer la carte', 'AttributionControl.ToggleAttribution': 'Afficher les crédits', 'NavigationControl.ZoomIn': 'Zoomer', 'NavigationControl.ZoomOut': 'Dézoomer', 'NavigationControl.ResetBearing': 'Remettre le nord en haut' }, fadeDuration: 0 });
    map.addControl(new ml.NavigationControl({ showCompass: true, visualizePitch: true }), "top-right");
    let hovered = null, selected = null, idleSpin = false;
    const ids = {}; D.geo.fc.features.forEach(f => { ids[f.properties.name] = f.id; });
    map.on("load", () => {
      // fond recoloré aux couleurs du site
      map.getStyle().layers.forEach(l => {
        try {
          if (l.id === "background") map.setPaintProperty(l.id, "background-color", V("--g-950", "#111110"));
          else if (l.id === "water") map.setPaintProperty(l.id, "fill-color", "#17222a");
          else if (/^landuse|^landcover/.test(l.id) && l.type === "fill") map.setPaintProperty(l.id, "fill-color", V("--g-900", "#151514"));
          else if (l.type === "line" && /highway|road|railway/.test(l.id)) map.setPaintProperty(l.id, "line-color", /motorway|major/.test(l.id) ? V("--g-700", "#3a3936") : V("--g-800", "#262624"));
          else if (l.type === "symbol") { map.setLayoutProperty(l.id, "visibility", /water_name/.test(l.id) ? "visible" : "none"); map.setPaintProperty(l.id, "text-color", "#4f6470"); }
        } catch (_) {}
      });
      if (map.getLayer("building")) map.setLayoutProperty("building", "visibility", "none");
      try { map.addLayer({ id: "bat3d", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 12.5, paint: { "fill-extrusion-color": V("--g-800", "#2a2a27"), "fill-extrusion-height": ["coalesce", ["get", "render_height"], 8], "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0], "fill-extrusion-opacity": .85 } }); } catch (_) {}
      map.addSource("zones", { type: "geojson", data: D.geo.fc });
      const COLOR = ["case", ["boolean", ["feature-state", "sel"], false], ACC, ["boolean", ["feature-state", "hover"], false], "#ffffff", ["==", ["get", "main"], 1], ACC, V("--map-commune", "#5a4a40")];
      map.addLayer({ id: "z-ext", type: "fill-extrusion", source: "zones", paint: { "fill-extrusion-color": COLOR, "fill-extrusion-height": 0, "fill-extrusion-opacity": .82, "fill-extrusion-height-transition": { duration: 1800, delay: 0 }, "fill-extrusion-color-transition": { duration: 400 } } });
      map.addLayer({ id: "z-glow", type: "line", source: "zones", paint: { "line-color": ACC, "line-width": 6, "line-blur": 6, "line-opacity": .55 } });
      map.addLayer({ id: "z-line", type: "line", source: "zones", paint: { "line-color": "#f0d6c8", "line-width": 1.2, "line-opacity": .9 } });
      map.addSource("lab", { type: "geojson", data: D.geo.labels });
      map.addLayer({ id: "lab", type: "symbol", source: "lab", layout: { "text-offset": ["case", ["==", ["get", "main"], 1], ["literal", [0, 1.4]], ["literal", [0, 0]]], "text-field": ["get", "name"], "text-font": ["case", ["==", ["get", "main"], 1], ["literal", ["Noto Sans Bold"]], ["literal", ["Noto Sans Regular"]]], "text-size": ["interpolate", ["linear"], ["zoom"], 9.5, ["case", ["==", ["get", "main"], 1], 14, 11], 12, ["case", ["==", ["get", "main"], 1], 18, 14]], "text-allow-overlap": false, "text-padding": 2 },
        paint: { "text-color": "#ffffff", "text-halo-color": "rgba(10,10,9,.9)", "text-halo-width": 1.6 } });
      const H0 = ["case", ["boolean", ["feature-state", "sel"], false], 3000, ["boolean", ["feature-state", "hover"], false], 2400, ["==", ["get", "main"], 1], 2000, 1100];
      const HEIGHT = ["interpolate", ["linear"], ["zoom"], 9.5, H0, 12.5, ["*", .22, H0]];
      // ouverture cinématique : vue du dessus -> 3D, puis les communes sortent de terre
      const intro = () => {
        if (selected !== null) return;
        map.resize(); const cam = map.cameraForBounds(B, { padding: padFor(0) }) || map.cameraForBounds(B, { padding: 20 });
        if (!cam) return;
        map.easeTo({ center: cam.center, zoom: cam.zoom + .2, pitch: 42, bearing: -12, duration: reduce ? 0 : 3200, easing: t => 1 - Math.pow(1 - t, 3) });
        setTimeout(() => { if (selected === null) map.setPaintProperty("z-ext", "fill-extrusion-height", HEIGHT); }, reduce ? 0 : 900);
        setTimeout(() => { if (selected === null && !touched) idleSpin = true; }, reduce ? 0 : 3400);
      };
      new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { ob.disconnect(); intro(); } }, { threshold: .35 }).observe(zmap);
      const pin = document.createElement("div"); pin.className = "zv-pin"; pin.innerHTML = "<i></i><b></b><b></b>";
      new ml.Marker({ element: pin }).setLngLat(D.geo.center).addTo(map);
      zmap.classList.add("gl-ready"); tip.hidden = true;
      const setHover = id => { if (hovered !== null && hovered !== id) map.setFeatureState({ source: "zones", id: hovered }, { hover: false }); hovered = id; if (id !== null) map.setFeatureState({ source: "zones", id }, { hover: true }); };
      map.on("mousemove", "z-ext", e => {
        const f = e.features[0]; if (!f) return; setHover(f.id); map.getCanvas().style.cursor = "pointer";
        const mr = zmap.getBoundingClientRect(), hr = glHost.getBoundingClientRect();
        showTip(f.properties.name, e.point.x + hr.left - mr.left, e.point.y + hr.top - mr.top);
      });
      map.on("mouseleave", "z-ext", () => { setHover(null); tip.hidden = true; map.getCanvas().style.cursor = ""; });
      map.on("click", "z-ext", e => { const f = e.features[0]; if (!f) return; if (selected === f.id) { location.href = D.geo.hrefs[f.properties.name]; return; } select(f.properties.name); });
      let touched = false; ["dragstart", "zoomstart", "rotatestart", "pitchstart"].forEach(ev => map.on(ev, e => { if (e.originalEvent) { idleSpin = false; touched = true; } }));
      if (!reduce) setInterval(() => { if (idleSpin && !document.hidden) map.easeTo({ bearing: map.getBearing() + .35, duration: 1000, easing: t => t }); }, 1000);
      const bbox = g => { const b = [180, 90, -180, -90]; const w = c => { if (typeof c[0] === "number") { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); } else c.forEach(w); }; w(g.coordinates); return b; };
      gl = {
        hover: name => setHover(name ? ids[name] : null),
        select: name => {
          const f = D.geo.fc.features.find(x => x.properties.name === name); if (!f) return;
          idleSpin = false;
          if (selected !== null) map.setFeatureState({ source: "zones", id: selected }, { sel: false });
          selected = f.id; map.setFeatureState({ source: "zones", id: selected }, { sel: true });
          // mode focus : la commune choisie ressort, les autres s'effacent
          map.setPaintProperty("z-ext", "fill-extrusion-color", ["case", ["boolean", ["feature-state", "sel"], false], ACC, ["boolean", ["feature-state", "hover"], false], "#ffffff", V("--g-800", "#2e2b28")]);
          map.setPaintProperty("z-ext", "fill-extrusion-height", ["interpolate", ["linear"], ["zoom"], 9.5, ["case", ["boolean", ["feature-state", "sel"], false], 2200, ["boolean", ["feature-state", "hover"], false], 900, 250], 12.5, ["case", ["boolean", ["feature-state", "sel"], false], 600, 40]]);
          map.setPaintProperty("z-glow", "line-opacity", .15);
          const b = bbox(f.geometry);
          map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: padFor(60), pitch: 50, bearing: map.getBearing() - 20, duration: reduce ? 0 : 2400, maxZoom: 12.4 });
        },
      };
    });
  }
}

/* Avant / après */
$$(".ba input").forEach(r => { const f = () => r.parentNode.style.setProperty("--pos", r.value + "%"); r.addEventListener("input", f); f(); });

/* Galerie */
$$("[data-gal]").forEach(nav => {
  const g = $(nav.dataset.gal); if (!g) return;
  $$("button", nav).forEach(b => b.addEventListener("click", () => g.scrollBy({ left: (b.dataset.dir === "next" ? 1 : -1) * 320, behavior: "smooth" })));
});

/* Recherche de commune */
const zs = $("#zone-search");
if (zs) zs.addEventListener("input", () => {
  const q = zs.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  $$("[data-zone]").forEach(el => {
    const hit = !q || el.dataset.zone.includes(q);
    el.classList.toggle("dim", !hit); el.classList.toggle("hit", !!q && hit);
  });
});

/* Formulaire (à brancher : Formspree, Web3Forms, Getform…) */
$$(".form").forEach(f => {
  $$(".type", f).forEach(t => t.addEventListener("click", () => {
    $$(".type", f).forEach(x => x.setAttribute("aria-pressed", x === t));
    const h = $("input[name=type]", f); if (h) h.value = t.dataset.v;
  }));
  f.addEventListener("submit", async e => {
    e.preventDefault();
    if (f.action && !f.action.endsWith("#")) { try { await fetch(f.action, { method: "POST", body: new FormData(f), headers: { Accept: "application/json" } }); } catch (_) {} }
    f.classList.add("sent"); f.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

/* Diagnostic express */
const dl = $("#diag-list"), dout = $("#diag-out");
if (dl && dout && D.diag) {
  const lv = ["Projet", "À traiter vite", "Urgent"];
  const show = i => {
    const s = D.diag[i];
    $$(".diag-btn", dl).forEach((b, j) => b.setAttribute("aria-pressed", j === i));
    dout.innerHTML = `<span class="lvl l${s.lvl}">${lv[s.lvl]}</span><h3>${esc(s.titre)}</h3>
      <ol class="steps-n">${s.gestes.map(g => `<li>${esc(g)}</li>`).join("")}</ol>
      <p class="what"><b>Ce que fait votre ${esc(D.artisan)} :</b> ${esc(s.action)}</p>
      <div class="prices3">${s.prix.map(p => `<div><small>À partir de</small><b>${esc(p[0])}<sup> TTC</sup></b><span>${esc(p[1])}</span></div>`).join("")}</div>
      <div class="diag-actions"><a class="btn btn-accent" href="tel:${D.telLien}">${D.icoTel}${esc(D.tel)}</a><a class="btn btn-ghost" href="${D.contactHref}">Devis gratuit</a></div>
      <p class="diag-note">Prix TTC de départ, confirmés avant intervention.</p>`;
  };
  dl.addEventListener("click", e => { const b = e.target.closest(".diag-btn"); if (b) show(+b.dataset.i); });
  show(D.diagDefault || 0);
}

/* ===================== MODULES SIGNATURE ===================== */
const mod = $("[data-module]");
if (mod && D.module) ({ tableau, serrure, credit, estimateur }[mod.dataset.module] || (() => {}))(mod, D.module);

/* Électricien : tableau électrique interactif */
function tableau(root, M) {
  const rows = M.rows; // [{diff:{nom,cal}, circuits:[{nom, cal, room}]}]
  const state = { main: true, diff: rows.map(() => true), c: rows.map(r => r.circuits.map(() => true)) };
  const msg = $("#m-msg", root);
  const say = (t, p, warn) => { msg.className = "m-msg" + (warn ? " warn" : ""); msg.innerHTML = `<b>${esc(t)}</b><p>${esc(p)}</p>`; };
  const render = () => {
    $$(".brk[data-k]", root).forEach(b => {
      const [t, r, c] = b.dataset.k.split("-").map((x, i) => i ? +x : x);
      const on = t === "main" ? state.main : t === "d" ? state.diff[r] : state.c[r][c];
      b.classList.toggle("off", !on);
    });
    $$(".room", root).forEach(el => {
      const id = el.dataset.room; let lit = false;
      rows.forEach((r, ri) => r.circuits.forEach((c, ci) => { if (c.room === id && state.main && state.diff[ri] && state.c[ri][ci]) lit = true; }));
      el.classList.toggle("on", lit);
    });
  };
  const trip = b => { b.classList.remove("tripped"); void b.offsetWidth; b.classList.add("tripped"); };
  root.addEventListener("click", e => {
    const b = e.target.closest(".brk[data-k]");
    if (b) {
      const [t, r, c] = b.dataset.k.split("-").map((x, i) => i ? +x : x);
      if (t === "main") { state.main = !state.main; say(state.main ? "Courant rétabli." : "Disjoncteur général coupé.", state.main ? "Toute la maison est à nouveau alimentée." : "C'est le geste à faire en cas d'odeur de brûlé ou d'étincelle : tout est coupé.", !state.main); }
      else if (t === "d") { state.diff[r] = !state.diff[r]; say(state.diff[r] ? "Différentiel réarmé." : `${rows[r].diff.nom} coupé.`, state.diff[r] ? "Les circuits de cette rangée sont de nouveau alimentés." : "Un différentiel protège les personnes : il coupe toute sa rangée dès qu'il détecte une fuite de courant.", !state.diff[r]); }
      else { state.c[r][c] = !state.c[r][c]; const k = rows[r].circuits[c]; say(state.c[r][c] ? `${k.nom} réalimenté.` : `${k.nom} coupé.`, state.c[r][c] ? "Le circuit fonctionne normalement." : "Un disjoncteur divisionnaire protège un seul circuit contre la surcharge et le court-circuit.", !state.c[r][c]); }
      render(); return;
    }
    const s = e.target.closest("[data-scn]");
    if (!s) return;
    $$("[data-scn]", root).forEach(x => x.setAttribute("aria-pressed", x === s && s.dataset.scn !== "reset"));
    const sc = M.scenarios.find(x => x.id === s.dataset.scn);
    state.main = true; state.diff = rows.map(() => true); state.c = rows.map(r => r.circuits.map(() => true));
    if (sc && sc.diff != null) { state.diff[sc.diff] = false; trip($(`.brk[data-k="d-${sc.diff}"]`, root)); }
    if (sc && sc.circuit) { const [r, c] = sc.circuit; state.c[r][c] = false; trip($(`.brk[data-k="c-${r}-${c}"]`, root)); }
    if (sc) say(sc.titre, sc.texte, true); else say("Tout fonctionne.", "Appuyez sur un disjoncteur pour le couper, ou provoquez une panne.");
    render();
  });
  render();
}

/* Serrurier : résistance de la porte */
function serrure(root, M) {
  const sel = { porte: 0, serrure: 0, points: 0 };
  const out = $("#m-out", root);
  const upd = () => {
    const p = M.portes[sel.porte], s = M.serrures[sel.serrure], pt = M.points[sel.points];
    const min = Math.max(.5, s.min * p.coef + pt.bonus);
    const pct = Math.min(100, min / M.max * 100), mk = M.seuil / M.max * 100;
    const ok = min >= M.seuil;
    out.innerHTML = `<small class="mono" style="color:var(--g-400);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase">Temps de résistance estimé</small>
      <div class="result-big" style="margin-top:8px">${min < 1 ? "< 1" : Math.round(min)}<small> min</small></div>
      <div class="gauge"><i style="width:${pct}%"></i><span class="mark" style="left:${mk}%"><span>${M.seuil} min : un cambrioleur abandonne</span></span></div>
      <div class="m-msg ${ok ? "" : "warn"}"><b>${ok ? "Bonne protection." : "Votre porte est vulnérable."}</b><p>${esc(ok ? M.okTxt : s.conseil)}</p></div>
      <div class="split3"><div><small>Serrure</small><b>${esc(s.court)}</b></div><div><small>Points</small><b>${esc(pt.court)}</b></div><div class="hl"><small>Mise à niveau</small><b>${ok ? "Inutile" : "dès " + esc(M.prixUpgrade)}</b></div></div>`;
  };
  root.addEventListener("click", e => {
    const b = e.target.closest(".opt[data-g]"); if (!b) return;
    sel[b.dataset.g] = +b.dataset.i;
    $$(`.opt[data-g="${b.dataset.g}"]`, root).forEach(x => x.setAttribute("aria-pressed", x === b));
    upd();
  });
  upd();
}

/* Paysagiste : crédit d'impôt 50 % */
function credit(root, M) {
  const range = $("#m-surf", root), out = $("#m-out", root), val = $("#m-surf-v", root);
  const upd = () => {
    const s = +range.value; val.textContent = nf(s) + "\u00a0m²";
    let tot = 0;
    $$("input[data-i]", root).forEach(c => { if (c.checked) { const p = M.presta[+c.dataset.i]; tot += p.fixe + p.parM2 * s; } });
    const base = Math.min(tot, M.plafond), cr = base * .5, net = tot - cr;
    out.innerHTML = `<small class="mono" style="color:var(--g-400);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase">Votre reste à charge annuel</small>
      <div class="result-big" style="margin-top:8px">${eur(net)}<small> / an</small></div>
      <p style="margin-top:8px;font-size:.92rem">soit environ <b style="color:#fff">${eur(net / 12)} par mois</b> pour un jardin impeccable toute l'année.</p>
      <div class="split3"><div><small>Coût total</small><b>${eur(tot)}</b></div><div class="hl"><small>Crédit d'impôt</small><b>− ${eur(cr)}</b></div><div><small>Reste à charge</small><b>${eur(net)}</b></div></div>
      <div class="m-msg"><b>Comment ça marche ?</b><p>${esc(M.explication)}</p></div>`;
  };
  root.addEventListener("input", upd); upd();
}

/* BTP : estimateur de projet */
function estimateur(root, M) {
  const sel = { type: 0, fin: 0 };
  const range = $("#m-q", root), out = $("#m-out", root), val = $("#m-q-v", root), unit = $("#m-q-u", root);
  const setType = i => {
    sel.type = i; const t = M.types[i];
    range.min = t.min; range.max = t.max; range.step = t.step; range.value = t.def; unit.textContent = t.unite;
  };
  const upd = () => {
    const t = M.types[sel.type], f = M.finitions[sel.fin], q = +range.value;
    val.textContent = nf(q) + "\u00a0" + t.unite;
    const lo = (t.fixe + t.bas * q) * f.coef, hi = (t.fixe + t.haut * q) * f.coef;
    const sem = Math.max(1, Math.round(t.semaines[0] + t.semaines[1] * q));
    out.innerHTML = `<small class="mono" style="color:var(--g-400);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase">Budget estimatif TTC</small>
      <div class="result-big" style="margin-top:8px">${eur(Math.round(lo / 100) * 100)} <small>à</small> ${eur(Math.round(hi / 100) * 100)}</div>
      <div class="split3"><div><small>Durée</small><b>≈ ${sem} sem.</b></div><div><small>Finition</small><b>${esc(f.nom)}</b></div><div class="hl"><small>Devis</small><b>Gratuit</b></div></div>
      <div class="m-msg"><b>${esc(t.nom)} : à savoir</b><p>${esc(t.note)}</p></div>`;
  };
  root.addEventListener("click", e => {
    const b = e.target.closest(".opt[data-g]"); if (!b) return;
    $$(`.opt[data-g="${b.dataset.g}"]`, root).forEach(x => x.setAttribute("aria-pressed", x === b));
    if (b.dataset.g === "type") setType(+b.dataset.i); else sel.fin = +b.dataset.i;
    upd();
  });
  range.addEventListener("input", upd);
  setType(0); upd();
}
})();
