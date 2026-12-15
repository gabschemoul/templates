// Castagné Électricité : filtre du planning par électricien, ordre d'apparition des cartes, formulaire.
(() => {
  const tb = document.getElementById('tb');
  document.querySelectorAll('.jour').forEach((j) => j.querySelectorAll('.carte').forEach((c, i) => c.style.setProperty('--i', i)));
  const bts = [...document.querySelectorAll('.filtres button')];
  bts.forEach((b) => b.addEventListener('click', () => {
    bts.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (b.dataset.f) tb.dataset.f = b.dataset.f; else delete tb.dataset.f;
  }));
  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim());
    req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q))));
    if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; }
    m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Aurélie vous rappelle pour vous trouver une place. (Démonstration : rien n'est envoyé.)`;
    f.reset();
  });
})();
