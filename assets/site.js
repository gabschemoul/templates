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

  // Filtres du catalogue (#electricien dans l'adresse présélectionne un métier)
  const filters = document.querySelector('.filters');
  if (filters) {
    const cards = document.querySelectorAll('#grille .tcard');
    const apply = (f) => {
      filters.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      cards.forEach((c) => { c.hidden = f !== 'tous' && c.dataset.job !== f; if (!c.hidden) c.classList.add('in'); });
    };
    filters.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      apply(b.dataset.f);
      history.replaceState(null, '', b.dataset.f === 'tous' ? location.pathname : '#' + b.dataset.f);
    });
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (h && filters.querySelector(`[data-f="${CSS.escape(h)}"]`)) apply(h);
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
