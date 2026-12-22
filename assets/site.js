// Studio Namma Templates : apparitions, menu mobile, filtres du catalogue, visionneuse, formulaire.
{
  // Apparitions : les éléments montent l'un après l'autre (70 ms d'écart par groupe)
  const items = document.querySelectorAll('.rise');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      let k = 0;
      for (const e of entries) {
        // Déjà dépassé (défilement rapide, page chargée plus bas) : on l'affiche aussi.
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        e.target.style.setProperty('--d', `${Math.min(k++, 6) * 0.07}s`);
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  // Menu mobile
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!open));
      burger.textContent = open ? 'Menu' : 'Fermer';
      menu.hidden = open;
      document.body.style.overflow = open ? '' : 'hidden';
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) burger.click(); });
  }

  // Catalogue : filtres (type, métier ou famille, ville) et pagination. #electricien, #eau-chauffage ou #3d dans l'adresse présélectionne un filtre.
  const box = document.querySelector('.filtres');
  if (box) {
    const grid = document.getElementById('grille');
    const cards = [...grid.querySelectorAll('.tcard')];
    const per = +box.dataset.par || 12;
    const typeBtns = box.querySelectorAll('[data-k="type"] button');
    const selJob = box.querySelector('select[data-k="job"]'), selCity = box.querySelector('select[data-k="city"]');
    const pager = document.querySelector('.pager'), vide = document.querySelector('.vide'), count = box.querySelector('[data-n]');
    const st = { type: 'tous', job: 'tous', city: 'tous', page: 1 };
    const render = (scroll) => {
      typeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === st.type)));
      selJob.value = st.job; selCity.value = st.city;
      const ok = cards.filter((c) => (st.type === 'tous' || c.dataset.type === st.type) && (st.job === 'tous' || c.dataset.job === st.job || c.dataset.fam === st.job) && (st.city === 'tous' || c.dataset.city === st.city));
      const pages = Math.max(1, Math.ceil(ok.length / per));
      st.page = Math.min(st.page, pages);
      const show = new Set(ok.slice((st.page - 1) * per, st.page * per));
      cards.forEach((c) => { c.hidden = !show.has(c); if (!c.hidden) c.classList.add('in'); });
      count.textContent = ok.length;
      vide.hidden = ok.length > 0;
      pager.hidden = pages < 2;
      pager.innerHTML = pages < 2 ? '' : `<button type="button" data-p="${st.page - 1}" ${st.page === 1 ? 'disabled' : ''} aria-label="Page précédente">←</button>`
        + Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}" ${i + 1 === st.page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('')
        + `<button type="button" data-p="${st.page + 1}" ${st.page === pages ? 'disabled' : ''} aria-label="Page suivante">→</button>`;
      const h = st.job !== 'tous' ? st.job : st.type !== 'tous' ? st.type : '';
      const hs = [h, st.page > 1 ? 'page=' + st.page : ''].filter(Boolean).join('&');
      history.replaceState(null, '', location.pathname + (hs ? '#' + hs : ''));
      if (scroll) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    box.querySelector('[data-k="type"]').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.type = b.dataset.f; st.page = 1; render(); });
    selJob.addEventListener('change', () => { st.job = selJob.value; st.page = 1; render(); });
    selCity.addEventListener('change', () => { st.city = selCity.value; st.page = 1; render(); });
    pager.addEventListener('click', (e) => { const b = e.target.closest('button[data-p]'); if (!b || b.disabled) return; st.page = +b.dataset.p; render(true); });
    document.querySelector('[data-reset]').addEventListener('click', () => { Object.assign(st, { type: 'tous', job: 'tous', city: 'tous', page: 1 }); render(); });
    const fromHash = () => {
      const h = ({ 'mini-jeu': 'interactif', surprise: 'immersif' })[location.hash.slice(1).split('&')[0]] || location.hash.slice(1).split('&')[0];
      const pg = (location.hash.match(/page=(\d+)/) || [])[1];
      if (h && [...selJob.options].some((o) => o.value === h)) { st.job = h; st.type = 'tous'; }
      else if (h && [...typeBtns].some((b) => b.dataset.f === h)) { st.type = h; st.job = 'tous'; }
      st.page = pg ? +pg : 1;
      render();
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  // Visionneuse des fiches : l'iframe ne se charge qu'à l'approche
  const viewer = document.querySelector('.viewer');
  if (viewer) {
    const frame = viewer.querySelector('iframe');
    const stage = viewer.querySelector('.vstage');
    const load = () => { if (!frame.src) frame.src = frame.dataset.src; };
    if ('IntersectionObserver' in window) {
      const vo = new IntersectionObserver((e) => { if (e[0].isIntersecting) { load(); vo.disconnect(); } }, { rootMargin: '400px' });
      vo.observe(viewer);
    } else load();
    viewer.querySelector('.vbar').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      stage.dataset.size = b.dataset.s;
      viewer.querySelectorAll('.vbar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  }

  // Formulaire de contact
  const form = document.getElementById('form');
  if (form) {
    const msg = document.getElementById('form-msg');
    const sel = document.getElementById('template');
    const pre = new URLSearchParams(location.search).get('template');
    if (pre && sel.querySelector(`option[value="${CSS.escape(pre)}"]`)) sel.value = pre;
    const say = (text) => { msg.textContent = text; msg.hidden = false; };
    form.addEventListener('submit', (e) => {
      let ok = true;
      form.querySelectorAll('[required]').forEach((f) => {
        const bad = !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.setAttribute('aria-invalid', String(bad));
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { e.preventDefault(); say('Merci de remplir les champs nom, métier, ville et e-mail.'); return; }
      if (form.getAttribute('action')) return; // envoi par le service de formulaire
      e.preventDefault();
      const email = form.dataset.email;
      if (!email) { say("Le formulaire n'est pas encore relié à une boîte mail. Votre message n'a pas été envoyé."); return; }
      const data = new FormData(form);
      const lines = [];
      for (const [k, v] of data) if (String(v).trim()) lines.push(`${k} : ${v}`);
      location.href = `mailto:${email}?subject=${encodeURIComponent('Demande de site : ' + (data.get('metier') || ''))}&body=${encodeURIComponent(lines.join('\n'))}`;
      say('Votre logiciel de messagerie va s\'ouvrir avec votre demande. Il ne reste qu\'à l\'envoyer.');
    });
  }
}
