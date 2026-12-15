// Vanhoutte Électricité : le formulaire de démonstration.
(() => {
  const f = document.getElementById('form'), m = document.getElementById('fmsg');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const req = [...f.querySelectorAll('[required]')], bad = req.filter((q) => !q.value.trim());
    req.forEach((q) => q.setAttribute('aria-invalid', String(bad.includes(q))));
    if (bad.length) { m.textContent = 'Il nous faut votre nom et un numéro pour vous rappeler.'; bad[0].focus(); return; }
    const n = f.fichier.files.length;
    m.textContent = `Merci ${f.nom.value.trim().split(' ')[0]}. ${n ? (n > 1 ? n + ' fichiers reçus. ' : 'Rapport reçu. ') : ''}Benoît vous rappelle dans la journée. (Démonstration : rien n'est envoyé.)`;
    f.reset();
  });
})();
