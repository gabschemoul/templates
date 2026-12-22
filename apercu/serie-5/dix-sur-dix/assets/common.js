// Socle commun : menu mobile, apparitions, formulaires, carte des communes, barre d'appel.
document.documentElement.classList.add('js');
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu mobile
  const btn = document.querySelector('.menu-btn');
  const nav = btn && document.getElementById(btn.getAttribute('aria-controls'));
  if (btn && nav) {
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); document.body.classList.toggle('menu-open', open); };
    btn.addEventListener('click', () => { const o = btn.getAttribute('aria-expanded') !== 'true'; set(o); if (o) nav.querySelector('a')?.focus(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', (e) => { if (btn.getAttribute('aria-expanded') === 'true' && !nav.contains(e.target) && !btn.contains(e.target)) set(false); });
    matchMedia('(min-width: 1061px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  // En-tête flottant : devient plein quand on quitte le haut de la page
  const hf = document.querySelector('.hv-flottant.site-h');
  if (hf) { const maj = () => hf.classList.toggle('h-plein', scrollY > 40); addEventListener('scroll', maj, { passive: true }); maj(); }

  // Apparitions au défilement (échelonnées par groupe)
  const items = document.querySelectorAll('[data-r]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      for (const e of entries) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        e.target.style.setProperty('--rd', Math.min(k++, 5) * 0.08 + 's');
        e.target.classList.add('in'); io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));
  } else items.forEach((el) => el.classList.add('in'));

  // Barre d'appel : masquée près du pied de page
  const bar = document.querySelector('.call-bar'), foot = document.querySelector('.site-f, footer');
  if (bar && foot && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => bar.classList.toggle('is-hidden', e.isIntersecting)).observe(foot);

  // Formulaires
  document.querySelectorAll('[data-form]').forEach((f) => {
    const err = f.querySelector('.f-err');
    f.addEventListener('submit', (e) => {
      const bad = [...f.querySelectorAll('[required]')].filter((i) => !i.value.trim());
      f.querySelectorAll('[required]').forEach((i) => i.setAttribute('aria-invalid', String(bad.includes(i))));
      if (bad.length) { e.preventDefault(); if (err) err.hidden = false; bad[0].focus(); }
    });
    f.addEventListener('input', (e) => { if (e.target.value.trim()) e.target.removeAttribute('aria-invalid'); if (err && ![...f.querySelectorAll('[required]')].some((i) => !i.value.trim())) err.hidden = true; });
  });

  // Carte des communes
  document.querySelectorAll('[data-carte]').forEach((box) => {
    const D = JSON.parse(box.querySelector('.carte-data').textContent);
    const byS = Object.fromEntries(D.communes.map((c) => [c.slug, c]));
    const base = D.communes[0];
    const nom = box.querySelector('.cf-nom'), info = box.querySelector('.cf-info'), lien = box.querySelector('.cf-lien');
    const txt = (c) => (c.km === 0 ? (D.infoBase || "L'atelier est ici.") : `${c.km} km depuis l'atelier, environ ${c.min} min de route.`);
    let cur = D.focus || '';
    let gl = null;
    const show = (slug, sticky) => {
      const c = byS[slug] || byS[cur] || base; if (!c) return;
      if (sticky) cur = c.slug;
      if (nom) nom.textContent = c.nom; if (info) info.textContent = txt(c); if (lien) { lien.href = c.href; }
      box.querySelectorAll('[data-slug]').forEach((el) => el.classList.toggle('is-on', el.dataset.slug === c.slug));
      box.dispatchEvent(new CustomEvent('carte:commune', { detail: c, bubbles: true }));
      if (gl) gl.setFilter && gl.getLayer('z-on') && gl.setFilter('z-on', ['==', ['get', 'slug'], c.slug]);
    };
    box.querySelectorAll('.c-com').forEach((a) => {
      a.addEventListener('mouseenter', () => show(a.dataset.slug));
      a.addEventListener('focus', () => show(a.dataset.slug));
      a.addEventListener('mouseleave', () => show(cur));
      a.addEventListener('click', (e) => { if (matchMedia('(hover: none)').matches && cur !== a.dataset.slug) { e.preventDefault(); show(a.dataset.slug, true); } });
    });
    if (cur) show(cur, true);
    // Recherche
    const inp = box.querySelector('.carte-cherche input'), res = box.querySelector('.cc-res');
    const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
    if (inp) inp.addEventListener('input', () => {
      const q = norm(inp.value); if (!q) { res.textContent = ''; return; }
      const hit = D.communes.find((c) => norm(c.nom).startsWith(q)) || D.communes.find((c) => norm(c.nom).includes(q));
      if (hit) { show(hit.slug, true); res.textContent = `${hit.nom} : on y va. ${txt(hit)}`; }
      else res.textContent = q.length > 2 ? "Pas dans notre secteur habituel. Appelez quand même : selon le chantier, on peut se déplacer." : '';
    });
    // Liste des communes à côté de la carte
    box.querySelectorAll('.cl-i').forEach((a) => {
      a.addEventListener('mouseenter', () => show(a.dataset.slug));
      a.addEventListener('focus', () => show(a.dataset.slug));
      a.addEventListener('mouseleave', () => show(cur));
    });
    // Fond de carte vectoriel (MapLibre + tuiles OpenFreeMap), recoloré avec la palette du site. La carte SVG reste en secours.
    if (box.dataset.mode === 'gl' && D.geo) {
      const host = box.querySelector('.carte-gl');
      const probe = document.createElement('i'); probe.style.display = 'none'; box.appendChild(probe);
      const col = (n, d) => {
        probe.style.color = ''; probe.style.color = `var(${n}, ${d})`;
        const c = getComputedStyle(probe).color, m = c.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)/);
        return m ? `rgba(${Math.round(m[1] * 255)}, ${Math.round(m[2] * 255)}, ${Math.round(m[3] * 255)}, ${m[4] ?? 1})` : c;
      };
      const num = (n, d) => { const x = parseFloat(getComputedStyle(box).getPropertyValue(n)); return Number.isFinite(x) ? x : d; };
      const T = {
        land: col('--map-land', '#f3f1ea'), urban: col('--map-urban', '#e6e2d8'), green: col('--map-green', '#dfe7d3'), water: col('--map-water', '#b9d3e3'),
        road: col('--map-road', '#cfc8b8'), road2: col('--map-road2', '#e2ddd1'), label: col('--map-label', '#222'), halo: col('--map-halo', '#fff'),
        zone: col('--map-zone', '#c2410c'), on: col('--map-on', '#c2410c'), mask: col('--map-mask', '#000'), ring: col('--map-ring', '#555'),
      };
      probe.remove();
      // garde-fou : une zone ou une sélection trop proche du fond de carte reprend une couleur lisible
      const rgb = (c) => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const lum = (c) => { const [r, g, b2] = rgb(c).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b2; };
      const ctr = (a, b2) => { const x = lum(a), y = lum(b2); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      if (ctr(T.zone, T.land) < 2) T.zone = ctr(T.on, T.land) >= 2 ? T.on : T.label;
      if (ctr(T.on, T.land) < 2) T.on = T.zone;
      const font = (w) => [w === 'b' ? 'Noto Sans Bold' : w === 'i' ? 'Noto Sans Italic' : 'Noto Sans Regular'];
      const cls = (...v) => ['in', ['get', 'class'], ['literal', v]];
      const W = (a, b2) => ['interpolate', ['exponential', 1.5], ['zoom'], 8, a, 14, b2];
      const omt = { source: 'omt' };
      const style = {
        version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
        sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': T.land } },
          { id: 'vert', type: 'fill', ...omt, 'source-layer': 'landcover', filter: cls('wood', 'grass', 'wetland'), paint: { 'fill-color': T.green, 'fill-opacity': .85 } },
          { id: 'parc', type: 'fill', ...omt, 'source-layer': 'park', paint: { 'fill-color': T.green } },
          { id: 'bati', type: 'fill', ...omt, 'source-layer': 'landuse', filter: cls('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail', 'quarter'), paint: { 'fill-color': T.urban } },
          { id: 'eau', type: 'fill', ...omt, 'source-layer': 'water', paint: { 'fill-color': T.water } },
          { id: 'riviere', type: 'line', ...omt, 'source-layer': 'waterway', paint: { 'line-color': T.water, 'line-width': W(1, 4) } },
          { id: 'immeubles', type: 'fill', ...omt, 'source-layer': 'building', minzoom: 13, paint: { 'fill-color': T.road2, 'fill-opacity': .6 } },
          { id: 'rail', type: 'line', ...omt, 'source-layer': 'transportation', filter: cls('rail'), paint: { 'line-color': T.road, 'line-width': 1, 'line-dasharray': [3, 3] } },
          { id: 'route3', type: 'line', ...omt, 'source-layer': 'transportation', minzoom: 11, filter: cls('minor', 'tertiary'), paint: { 'line-color': T.road2, 'line-width': W(.4, 4) }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
          { id: 'route2', type: 'line', ...omt, 'source-layer': 'transportation', filter: cls('primary', 'secondary', 'trunk'), paint: { 'line-color': T.road, 'line-width': W(.8, 7) }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
          { id: 'route1', type: 'line', ...omt, 'source-layer': 'transportation', filter: cls('motorway'), paint: { 'line-color': T.road, 'line-width': W(1.6, 10) }, layout: { 'line-cap': 'round', 'line-join': 'round' } },
          { id: 'eau-nom', type: 'symbol', ...omt, 'source-layer': 'water_name', layout: { 'text-field': ['get', 'name'], 'text-font': font('i'), 'text-size': 13, 'text-letter-spacing': .1 }, paint: { 'text-color': T.water, 'text-halo-color': T.land, 'text-halo-width': 0 } },
        ],
      };
      const init = () => {
        const ml = window.maplibregl; if (!ml) return;
        const xs = D.geo.features.flatMap((f) => f.geometry.coordinates[0]);
        const bb = [[Math.min(...xs.map((p) => p[0])), Math.min(...xs.map((p) => p[1]))], [Math.max(...xs.map((p) => p[0])), Math.max(...xs.map((p) => p[1]))]];
        const narrow = host.clientWidth < 600;
        // un site peut réserver de la place à gauche (panneau posé sur la carte) avec --map-pad-l
        const padL = narrow ? 0 : parseFloat(getComputedStyle(host).getPropertyValue('--map-pad-l')) || 0;
        gl = new ml.Map({ container: host, style, bounds: bb, fitBoundsOptions: { padding: narrow ? 18 : { top: 44, right: 44, bottom: 44, left: 44 + padL } }, maxZoom: 15, minZoom: 7, dragRotate: false, pitchWithRotate: false, touchPitch: false, attributionControl: { compact: true }, cooperativeGestures: true,
          locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte', 'AttributionControl.ToggleAttribution': 'Afficher les crédits', 'NavigationControl.ZoomIn': 'Zoomer', 'NavigationControl.ZoomOut': 'Dézoomer' } });
        gl.touchZoomRotate.disableRotation();
        gl.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
        gl.on('load', () => {
          // masque autour du secteur : le reste de la carte passe au second plan
          const big = [[bb[0][0] - 3, bb[0][1] - 2], [bb[1][0] + 3, bb[0][1] - 2], [bb[1][0] + 3, bb[1][1] + 2], [bb[0][0] - 3, bb[1][1] + 2], [bb[0][0] - 3, bb[0][1] - 2]];
          gl.addSource('masque', { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [big, ...(D.hull ? [D.hull] : [])] } } });
          gl.addLayer({ id: 'masque', type: 'fill', source: 'masque', paint: { 'fill-color': T.mask, 'fill-opacity': num('--map-mask-op', .2) } });
          gl.addSource('z', { type: 'geojson', data: D.geo, promoteId: 'slug' });
          gl.addLayer({ id: 'z-fill', type: 'fill', source: 'z', paint: { 'fill-color': ['case', ['boolean', ['feature-state', 'on'], false], T.on, T.zone], 'fill-opacity': ['case', ['boolean', ['feature-state', 'on'], false], num('--map-on-op', .42), num('--map-zone-op', .1)] } });
          gl.addLayer({ id: 'z-line', type: 'line', source: 'z', paint: { 'line-color': T.zone, 'line-width': ['case', ['boolean', ['feature-state', 'on'], false], 3, 1.4], 'line-opacity': .9 }, layout: { 'line-join': 'round' } });
          if (D.rings) {
            const circ = (km) => { const n = 72, lat = D.atelier[1], dx = km / (111.32 * Math.cos(lat * Math.PI / 180)), dy = km / 110.57; return Array.from({ length: n + 1 }, (_, i) => [D.atelier[0] + dx * Math.cos(i / n * 2 * Math.PI), D.atelier[1] + dy * Math.sin(i / n * 2 * Math.PI)]); };
            gl.addSource('rings', { type: 'geojson', data: { type: 'FeatureCollection', features: D.rings.flatMap((km) => [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: circ(km) } }, { type: 'Feature', properties: { t: km + ' km' }, geometry: { type: 'Point', coordinates: [D.atelier[0], D.atelier[1] + km / 110.57] } }]) } });
            gl.addLayer({ id: 'rings', type: 'line', source: 'rings', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': T.ring, 'line-width': 1.4, 'line-dasharray': [2, 3], 'line-opacity': .8 } });
            gl.addLayer({ id: 'rings-t', type: 'symbol', source: 'rings', filter: ['==', ['geometry-type'], 'Point'], layout: { 'text-field': ['get', 't'], 'text-font': font('b'), 'text-size': 12 }, paint: { 'text-color': T.ring, 'text-halo-color': T.land, 'text-halo-width': 2 } });
          }
          if (D.routes) {
            const arc = (a, b2) => { const mx = (a[0] + b2[0]) / 2 + (b2[1] - a[1]) * .18, my = (a[1] + b2[1]) / 2 - (b2[0] - a[0]) * .18; return Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [u * u * a[0] + 2 * u * t * mx + t * t * b2[0], u * u * a[1] + 2 * u * t * my + t * t * b2[1]]; }); };
            gl.addSource('routes', { type: 'geojson', data: { type: 'FeatureCollection', features: D.communes.filter((c) => c.km > 0).map((c) => ({ type: 'Feature', id: c.slug, properties: { slug: c.slug }, geometry: { type: 'LineString', coordinates: arc(D.atelier, c.c) } })) }, promoteId: 'slug' });
            gl.addLayer({ id: 'routes', type: 'line', source: 'routes', paint: { 'line-color': T.on, 'line-width': ['case', ['boolean', ['feature-state', 'on'], false], 3.5, 1.6], 'line-opacity': ['case', ['boolean', ['feature-state', 'on'], false], 1, .45], 'line-dasharray': [1, 2] }, layout: { 'line-cap': 'round' } });
          }
          gl.addSource('noms', { type: 'geojson', data: { type: 'FeatureCollection', features: D.communes.filter((c) => c.km > 0).map((c) => ({ type: 'Feature', id: c.slug, properties: { slug: c.slug, nom: c.nom, base: false }, geometry: { type: 'Point', coordinates: c.c } })) }, promoteId: 'slug' });
          gl.addLayer({ id: 'noms', type: 'symbol', source: 'noms', layout: { 'text-field': ['get', 'nom'], 'text-font': font('b'), 'text-size': ['case', ['get', 'base'], 15, 13], 'text-max-width': 8, 'text-padding': 4, 'text-variable-anchor': ['center', 'top', 'bottom'], 'text-radial-offset': .8, 'symbol-sort-key': ['case', ['get', 'base'], 0, 1] }, paint: { 'text-color': T.label, 'text-halo-color': T.halo, 'text-halo-width': 2.2, 'text-halo-blur': .3 } });
          const pin = document.createElement('div'); pin.className = 'gl-atelier'; pin.innerHTML = `<span><b>${base.nom}</b> ${D.atelierNom || 'atelier'}</span>`;
          new ml.Marker({ element: pin, anchor: 'bottom' }).setLngLat(D.atelier).addTo(gl);
          let lit = null;
          const light = (slug) => { if (lit === slug) return; ['z', 'routes'].forEach((src) => { if (!gl.getSource(src)) return; if (lit) gl.setFeatureState({ source: src, id: lit }, { on: false }); if (slug) gl.setFeatureState({ source: src, id: slug }, { on: true }); }); lit = slug; };
          box.addEventListener('carte:commune', (e) => light(e.detail.slug));
          light(cur || base.slug);
          gl.on('mousemove', 'z-fill', (e) => { gl.getCanvas().style.cursor = 'pointer'; show(e.features[0].properties.slug); });
          gl.on('mouseleave', 'z-fill', () => { gl.getCanvas().style.cursor = ''; show(cur); });
          gl.on('click', 'z-fill', (e) => show(e.features[0].properties.slug, true));
          const at = host.querySelector('.maplibregl-ctrl-attrib'); if (at) at.classList.remove('maplibregl-compact-show');
          box.classList.add('is-gl');
        });
      };
      const load = () => {
        if (window.maplibregl) return init();
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css'; document.head.appendChild(l);
        const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js'; s.onload = init; document.head.appendChild(s);
      };
      const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } })();
      if (webgl) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '400px' }).observe(box);
    }
  });
})();

// Variantes de blocs : onglets, défilés, formulaire par étapes, vidéo de fond.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Onglets (prestations)
  document.querySelectorAll('[data-onglets]').forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const go = (t, focus) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => go(t)); t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(tabs[(i + d + tabs.length) % tabs.length], true); } }); });
  });
  // Défilés horizontaux avec boutons précédent / suivant
  document.querySelectorAll('[data-defile]').forEach((box) => {
    const l = box.querySelector('.av-grand-l, .re-defile-l'); if (!l) return;
    const pas = () => (l.firstElementChild ? l.firstElementChild.getBoundingClientRect().width + 20 : l.clientWidth);
    box.querySelector('[data-prev]')?.addEventListener('click', () => l.scrollBy({ left: -pas(), behavior: reduce ? 'auto' : 'smooth' }));
    box.querySelector('[data-next]')?.addEventListener('click', () => l.scrollBy({ left: pas(), behavior: reduce ? 'auto' : 'smooth' }));
    l.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); l.scrollBy({ left: pas() }); } if (e.key === 'ArrowLeft') { e.preventDefault(); l.scrollBy({ left: -pas() }); } });
  });
  // Formulaire par étapes
  document.querySelectorAll('[data-etapes]').forEach((f) => {
    const E = [...f.querySelectorAll('.fe')], S = [...f.querySelectorAll('.fe-suivi li')];
    let i = 0;
    const go = (k) => { i = Math.max(0, Math.min(E.length - 1, k)); E.forEach((e, j) => e.classList.toggle('on', j === i)); S.forEach((s, j) => s.classList.toggle('on', j <= i)); f.classList.toggle('fin', i === E.length - 1); const x = E[i].querySelector('input, select, textarea'); if (x) x.focus({ preventScroll: true }); };
    f.querySelectorAll('[data-suite]').forEach((b) => b.addEventListener('click', () => go(i + 1)));
    f.querySelectorAll('[data-retour]').forEach((b) => b.addEventListener('click', () => go(i - 1)));
    f.addEventListener('submit', (e) => { const bad = [...f.querySelectorAll('[required]')].filter((x) => !x.value.trim()); if (bad.length) { const k = E.findIndex((s) => s.contains(bad[0])); if (k >= 0 && k !== i) { go(k); } } }, true);
    E.forEach((e) => e.classList.remove('on')); go(0);
  });
  // Vidéos de fond : pause au clic, rien si mouvement réduit, arrêt hors écran
  document.querySelectorAll('.hero-v').forEach((h) => {
    const v = h.querySelector('video'); if (!v) return;
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); return; }
    const b = h.querySelector('.hv-pause');
    const set = (play) => { if (play) v.play().catch(() => {}); else v.pause(); if (b) { b.textContent = play ? 'Pause' : 'Lecture'; b.setAttribute('aria-pressed', String(!play)); } };
    let voulu = true;
    if (b) b.addEventListener('click', () => { voulu = v.paused; set(voulu); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => set(e.isIntersecting && voulu)).observe(h);
  });
})();
