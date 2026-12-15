/* Formulaire de devis en quatre étapes (chargé sur /devis seulement).
   Sans JavaScript, toutes les étapes sont visibles à la suite et le formulaire s'envoie normalement.
   Démo : à l'envoi, redirection vers /merci. Pour brancher Webflow Forms ou un service tiers, voir le README. */
(function () {
  'use strict';
  var form = document.querySelector('[data-devis]');
  if (!form) return;
  var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
  var progress = form.querySelector('[data-devis-progress]');
  var current = 0;
  form.classList.add('is-enhanced');

  function show(i, focus) {
    current = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    progress.hidden = false;
    progress.textContent = 'Étape ' + (i + 1) + ' sur ' + steps.length;
    if (focus) {
      var legend = steps[i].querySelector('legend');
      legend.setAttribute('tabindex', '-1');
      legend.focus();
      form.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  function check(field) {
    var v = field.value.trim();
    var ok = true;
    if (field.required && !v) ok = false;
    else if (field.type === 'email' && v) ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    else if (field.type === 'tel' && v) ok = v.replace(/\D/g, '').length >= 10;
    var err = document.getElementById(field.id + '-erreur');
    field.setAttribute('aria-invalid', String(!ok));
    if (err) err.textContent = ok ? '' : err.getAttribute('data-message');
    return ok;
  }

  function validStep(i) {
    var bad = null;
    steps[i].querySelectorAll('[required]').forEach(function (f) { if (!check(f) && !bad) bad = f; });
    if (bad) bad.focus();
    return !bad;
  }

  /* Un champ signalé se revérifie dès qu'on le corrige, le message disparaît aussitôt */
  form.addEventListener('input', function (e) {
    if (e.target.getAttribute && e.target.getAttribute('aria-invalid') === 'true') check(e.target);
  });

  form.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.hasAttribute('data-next') && validStep(current)) show(current + 1, true);
    if (t.hasAttribute('data-prev')) show(current - 1, true);
  });

  /* Photos : 5 au plus, 8 Mo chacune, aperçu en vignettes */
  var file = form.querySelector('input[type="file"]');
  var thumbs = form.querySelector('[data-thumbs]');
  var fileErr = document.getElementById(file.id + '-erreur');
  file.addEventListener('change', function () {
    thumbs.innerHTML = '';
    fileErr.textContent = '';
    var list = Array.prototype.slice.call(file.files);
    if (list.length > 5) { fileErr.textContent = 'Cinq photos au plus : les suivantes ne seront pas envoyées.'; list = list.slice(0, 5); }
    list.forEach(function (f) {
      var li = document.createElement('li');
      li.className = 'devis_thumb';
      if (f.size > 8 * 1024 * 1024) {
        fileErr.textContent = 'Cette photo dépasse 8 Mo : ' + f.name;
        li.textContent = f.name;
        li.classList.add('is-error');
      } else {
        var img = document.createElement('img');
        img.alt = f.name;
        img.width = 96; img.height = 96;
        img.src = URL.createObjectURL(f);
        img.onload = function () { URL.revokeObjectURL(img.src); };
        li.appendChild(img);
      }
      thumbs.appendChild(li);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    for (var i = 0; i < steps.length; i++) {
      if (!validStep(i)) { show(i, false); return; }
    }
    window.location.href = 'merci.html';
  });

  show(0, false);
})();
