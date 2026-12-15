// Lesage Électricité : le formulaire de démonstration.
(() => {
  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim());
    req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q))));
    if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; }
    m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. Gérard vous rappelle pour fixer une visite. (Démonstration : rien n'est envoyé.)`;
    f.reset();
  });
})();
