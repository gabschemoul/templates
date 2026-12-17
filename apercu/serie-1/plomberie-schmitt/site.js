// Schéma isométrique : éléments cliquables avec leur panne la plus fréquente ; calcul du calcaire dans le chauffe-eau.
(() => {
  const Q = {
    compteur: ['Le compteur', 'Il tourne alors que tout est fermé ? Il y a une fuite quelque part. Relevez-le le soir et le matin sans tirer d’eau : s’il a bougé, appelez-nous.'],
    vanne: ['La vanne d’arrêt', 'Elle grippe si on ne la manœuvre jamais. Tournez-la deux fois par an : le jour d’une fuite, elle doit fermer.'],
    ballon: ['Le chauffe-eau', 'Eau tiède, bruit de bouilloire : il est entartré. À Metz, un détartrage tous les trois ans prolonge sa vie de plusieurs années.'],
    groupe: ['Le groupe de sécurité', 'Il doit goutter un peu pendant la chauffe, c’est normal. S’il coule en continu, il est à changer : 20 minutes et environ 60 € de pièce.'],
    siphon: ['Le siphon', 'Évier qui se vide mal, odeur : neuf fois sur dix, c’est le siphon. Il se démonte à la main, au-dessus d’une bassine.'],
    douche: ['La douche', 'Joint noirci, eau au pied du bac : l’étanchéité a vieilli. On refait les joints avant que l’eau passe dans le plancher.'],
  };
  const n = document.querySelector('.iso-n'), d = document.querySelector('.iso-d');
  document.querySelectorAll('[data-q]').forEach((g) => {
    const on = () => { document.querySelectorAll('[data-q]').forEach((x) => x.classList.toggle('is-on', x === g)); n.textContent = Q[g.dataset.q][0]; d.textContent = Q[g.dataset.q][1]; };
    g.addEventListener('click', on); g.addEventListener('mouseenter', on); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on(); } });
  });
  const r = document.querySelector('[data-ans]'); if (!r) return;
  const out = document.querySelector('[data-out]'), res = document.querySelector('.calc-r');
  const upd = () => { const a = +r.value, kg = (a * 1.6).toFixed(1).replace('.', ','), surc = Math.min(40, Math.round(a * 3.5)); out.textContent = a + (a > 1 ? ' ans' : ' an'); res.textContent = `Environ ${kg} kg de calcaire au fond de la cuve, et ${surc} % d’électricité en plus pour chauffer l’eau.`; };
  r.addEventListener('input', upd); upd();
})();
