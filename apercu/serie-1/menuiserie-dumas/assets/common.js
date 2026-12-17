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
    const txt = (c) => (c.km === 0 ? "L'atelier est ici, intervention rapide en journée." : `${c.km} km depuis l'atelier, environ ${c.min} min de route.`);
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
    // Mode MapLibre
    if (box.dataset.mode === 'gl' && D.geo) {
      const host = box.querySelector('.carte-gl');
      const css = getComputedStyle(box);
      const v = (n, d) => (css.getPropertyValue(n).trim() || d);
      const init = () => {
        const ml = window.maplibregl; if (!ml) return;
        const xs = D.geo.features.flatMap((f) => f.geometry.coordinates[0]);
        const b = [[Math.min(...xs.map((p) => p[0])), Math.min(...xs.map((p) => p[1]))], [Math.max(...xs.map((p) => p[0])), Math.max(...xs.map((p) => p[1]))]];
        gl = new ml.Map({ container: host, style: 'https://tiles.openfreemap.org/styles/' + D.glStyle, bounds: b, fitBoundsOptions: { padding: 30 }, attributionControl: { compact: true }, cooperativeGestures: true,
          locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MacHelpText': '⌘ + molette pour zoomer sur la carte', 'CooperativeGesturesHandler.MobileHelpText': 'Deux doigts pour déplacer la carte', 'AttributionControl.ToggleAttribution': 'Afficher les crédits', 'NavigationControl.ZoomIn': 'Zoomer', 'NavigationControl.ZoomOut': 'Dézoomer' } });
        gl.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
        gl.on('load', () => {
          gl.addSource('z', { type: 'geojson', data: D.geo });
          gl.addLayer({ id: 'z-fill', type: 'fill', source: 'z', paint: { 'fill-color': v('--map-fill', '#ffffff'), 'fill-opacity': +v('--map-fill-op', '.35') } });
          gl.addLayer({ id: 'z-on', type: 'fill', source: 'z', filter: ['==', ['get', 'slug'], cur || base.slug], paint: { 'fill-color': v('--map-on', v('--accent', '#c2410c')), 'fill-opacity': .55 } });
          gl.addLayer({ id: 'z-line', type: 'line', source: 'z', paint: { 'line-color': v('--map-line', '#222'), 'line-width': 1.6 } });
          const el = document.createElement('div'); el.className = 'gl-atelier'; new ml.Marker({ element: el }).setLngLat(D.atelier).addTo(gl);
          gl.on('mousemove', 'z-fill', (e) => { gl.getCanvas().style.cursor = 'pointer'; show(e.features[0].properties.slug); });
          gl.on('mouseleave', 'z-fill', () => { gl.getCanvas().style.cursor = ''; show(cur); });
          gl.on('click', 'z-fill', (e) => show(e.features[0].properties.slug, true));
          box.classList.add('is-gl');
        });
      };
      const load = () => {
        if (window.maplibregl) return init();
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.css'; document.head.appendChild(l);
        const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.0/dist/maplibre-gl.js'; s.onload = init; document.head.appendChild(s);
      };
      new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '300px' }).observe(box);
    }
  });
})();
