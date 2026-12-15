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

// Menu des petits écrans : le bouton ouvre le sommaire, Échap, un lien ou un clic ailleurs le referment.
(() => {
  const b = document.querySelector('.menu-btn'); if (!b) return;
  const nav = document.getElementById(b.getAttribute('aria-controls')), tete = b.closest('.tete');
  const ouvert = () => b.getAttribute('aria-expanded') === 'true';
  const regle = (o) => { b.setAttribute('aria-expanded', String(o)); tete.classList.toggle('ouvert', o); };
  b.addEventListener('click', () => regle(!ouvert()));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) regle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert()) { regle(false); b.focus(); } });
  document.addEventListener('click', (e) => { if (ouvert() && !tete.contains(e.target)) regle(false); });
  matchMedia('(min-width: 1001px)').addEventListener('change', (m) => { if (m.matches) regle(false); });
})();
