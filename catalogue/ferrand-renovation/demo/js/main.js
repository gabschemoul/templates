/* Ferrand Rénovation : comportements communs. Vanilla, différé, piloté par attributs data-*. */
(function () {
  'use strict';
  var doc = document;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Apparitions : data-reveal reçoit .is-in quand l'élément entre à l'écran */
  var items = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !calm && items.length) {
    doc.documentElement.classList.add('js');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Menu mobile */
  var toggle = doc.querySelector('[data-nav-toggle]');
  var menu = doc.getElementById('menu');
  if (toggle && menu) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      toggle.textContent = open ? 'Fermer' : 'Menu';
    };
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); } });
  }

  /* Avant / après */
  doc.querySelectorAll('[data-before-after]').forEach(function (fig) {
    var range = fig.querySelector('input[type="range"]');
    fig.classList.remove('is-static');
    var set = function () { fig.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set);
    set();
  });

  /* Filtres (réalisations) */
  var bar = doc.querySelector('[data-filters]');
  if (bar) {
    bar.hidden = false;
    var cards = doc.querySelectorAll('[data-category]');
    bar.querySelectorAll('[data-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        bar.querySelectorAll('[data-filter]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        cards.forEach(function (c) { c.hidden = !(f === 'tout' || c.getAttribute('data-category') === f); });
      });
    });
  }

  /* Préférences cookies */
  var panel = doc.querySelector('[data-cookie-panel]');
  if (panel) {
    doc.querySelectorAll('[data-cookie-open]').forEach(function (b) { b.addEventListener('click', function () { panel.hidden = false; panel.querySelector('button').focus(); }); });
    panel.querySelectorAll('[data-cookie-choice]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = panel.querySelector('[data-cookie-audience]');
        try { localStorage.setItem('fr-prefs', JSON.stringify({ audience: b.getAttribute('data-cookie-choice') === 'save' && a && a.checked })); } catch (e) {}
        panel.hidden = true;
      });
    });
  }

  /* Formulaires de démonstration : validation puis /merci */
  doc.querySelectorAll('form[data-demo-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    var verify = function (f) {
      var ok = f.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value) : f.type === 'tel' ? f.value.replace(/\D/g, '').length >= 10 : f.value.trim() !== '';
      var err = doc.getElementById(f.id + '-erreur');
      f.setAttribute('aria-invalid', String(!ok));
      if (err) err.textContent = ok ? '' : err.getAttribute('data-message');
      return ok;
    };
    /* Un champ signalé se revérifie dès qu'on le corrige */
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') verify(e.target);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        if (!verify(f) && !bad) bad = f;
      });
      if (bad) { bad.focus(); return; }
      window.location.href = 'merci.html';
    });
  });

  /* Bouton WhatsApp flottant : masqué quand le pied de page est à l'écran, pour ne cacher aucun de ses liens */
  var wa = doc.querySelector('.whatsapp');
  var foot = doc.querySelector('.footer');
  if (wa && foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      wa.classList.toggle('is-hidden', entries[0].isIntersecting);
    }).observe(foot);
  }
})();
