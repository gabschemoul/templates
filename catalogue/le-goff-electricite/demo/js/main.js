/* Le Goff Électricité : comportements communs. Vanilla, différé, piloté par attributs data-*.
   Tout le contenu reste lisible et utilisable sans JavaScript. */
(function () {
  'use strict';
  var doc = document;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Apparitions au défilement : data-reveal reçoit .is-in en entrant à l'écran */
  var revealed = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !calm && revealed.length) {
    doc.documentElement.classList.add('js');
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        e.target.querySelectorAll('[data-count]').forEach(count);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    revealed.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0 && !el.hasAttribute('data-rail') && !el.hasAttribute('data-steps')) el.classList.add('is-in');
      else io.observe(el);
    });
  }

  /* Compteurs : le chiffre final est dans le HTML, il défile depuis zéro à l'apparition */
  function count(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    var t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1400);
      var v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = fmt.format(v).replace(/\u202f/g, '\u00a0');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* En-tête : ombre une fois la page défilée */
  var header = doc.querySelector('.header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Menu mobile : data-nav-toggle */
  var toggle = doc.querySelector('[data-nav-toggle]');
  var menu = doc.getElementById('menu');
  if (toggle && menu) {
    var label = toggle.querySelector('[data-nav-label]');
    var veil = doc.createElement('div');
    veil.className = 'nav-veil';
    veil.hidden = true;
    doc.body.appendChild(veil);
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('is-open', open);
      veil.hidden = !open;
      doc.documentElement.classList.toggle('is-nav-open', open);
      if (label) label.textContent = open ? 'Fermer' : 'Menu';
      toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    setOpen(false);
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    veil.addEventListener('click', function () { setOpen(false); });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 1180px)');
      var onWide = function () { if (wide.matches) setOpen(false); };
      if (wide.addEventListener) wide.addEventListener('change', onWide); else if (wide.addListener) wide.addListener(onWide);
    }
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
  }

  /* Tableaux à trois colonnes ou plus : chaque cellule reçoit l'intitulé de sa colonne pour l'affichage en blocs */
  doc.querySelectorAll('table.zone-table').forEach(function (t) {
    var heads = t.querySelectorAll('thead th');
    if (heads.length < 3) return;
    t.querySelectorAll('tbody tr').forEach(function (tr) {
      Array.prototype.forEach.call(tr.children, function (cell, i) {
        if (cell.tagName === 'TD' && heads[i]) cell.setAttribute('data-label', heads[i].textContent);
      });
    });
    t.classList.add('is-stackable');
    if (/^Commune/.test(heads[0].textContent)) t.classList.add('is-communes');
  });

  /* Ouvert maintenant : data-open-now, calculé à l'heure de Paris d'après les horaires de data-hours */
  var hoursEl = doc.querySelector('[data-hours]');
  var pills = doc.querySelectorAll('[data-open-now]');
  if (hoursEl && pills.length) {
    try {
      var h = JSON.parse(hoursEl.getAttribute('data-hours'));
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: h.tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var get = function (t) { for (var i = 0; i < parts.length; i++) if (parts[i].type === t) return parts[i].value; return ''; };
      var day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday')) + 1;
      var now = get('hour') + ':' + get('minute');
      var open = h.week.some(function (r) { return day >= r[0] && day <= r[1] && now >= r[2] && now < r[3]; });
      var urgent = now >= h.urgent[0] && now < h.urgent[1];
      var state = open ? ['is-open', 'Ouvert maintenant'] : urgent ? ['is-urgent-only', 'Bureau fermé, dépannage urgent jusqu\'à 22 h'] : ['is-closed', 'Fermé, dépannage urgent dès 7 h'];
      pills.forEach(function (p) {
        p.classList.add(state[0]);
        var t = p.querySelector('[data-open-now-text]');
        if (t) t.textContent = state[1];
        p.hidden = false;
      });
    } catch (e) { /* horaires illisibles : la pastille reste masquée */ }
  }

  /* Filtres des réalisations : data-filter sur les boutons, data-category sur les éléments */
  var filterBar = doc.querySelector('[data-filters]');
  if (filterBar) {
    var items = doc.querySelectorAll('[data-category]');
    var buttons = filterBar.querySelectorAll('[data-filter]');
    var status = doc.querySelector('[data-filter-status]');
    filterBar.hidden = false;
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        var shown = 0;
        buttons.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        items.forEach(function (it) {
          var ok = f === 'tout' || it.getAttribute('data-category') === f;
          it.hidden = !ok;
          if (ok) shown++;
        });
        if (status) status.textContent = shown + (shown > 1 ? ' chantiers affichés' : ' chantier affiché');
      });
    });
  }

  /* Avant / après : data-before-after (curseur utilisable au clavier, c'est un input range) */
  doc.querySelectorAll('[data-before-after]').forEach(function (fig) {
    var range = fig.querySelector('input[type="range"]');
    fig.classList.remove('is-static');
    if (!range) return;
    var set = function () { fig.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set);
    set();
  });

  /* Préférences cookies : panneau ouvert à la demande, choix gardé en stockage local */
  var panel = doc.querySelector('[data-cookie-panel]');
  if (panel) {
    var KEY = 'lg-prefs';
    var audience = panel.querySelector('[data-cookie-audience]');
    var close = function (val) {
      try { localStorage.setItem(KEY, JSON.stringify({ audience: val, date: new Date().toISOString().slice(0, 10) })); } catch (e) {}
      panel.hidden = true;
    };
    doc.querySelectorAll('[data-cookie-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && audience) audience.checked = !!saved.audience; } catch (e) {}
        panel.hidden = false;
        var first = panel.querySelector('button');
        if (first) first.focus();
      });
    });
    panel.querySelectorAll('[data-cookie-choice]').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = b.getAttribute('data-cookie-choice');
        close(c === 'accept' ? true : c === 'refuse' ? false : !!(audience && audience.checked));
      });
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') panel.hidden = true; });
  }

  /* Formulaires de démonstration (contact, candidature) : validation simple puis redirection vers /merci */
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
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        if (!verify(f) && !firstBad) firstBad = f;
      });
      if (firstBad) { firstBad.focus(); return; }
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
