// Nuancier : les murs du salon prennent la teinte choisie ; le nom de la teinte et son usage s’affichent.
(() => {
  const box = document.querySelector('.nuancier'); if (!box) return;
  const svg = document.querySelector('.piece svg'), t = document.querySelector('.nu-t');
  const T = [
    ['#7f9a86', 'Vert céladon', 'la teinte retrouvée avenue Foch, sous quatre couches de papier'],
    ['#c4553a', 'Rouge de Lorraine', 'pour une salle à manger, avec des boiseries claires'],
    ['#e3c76e', 'Ocre de Nancy', 'lumineux dans un couloir sans fenêtre'],
    ['#4f6d8a', 'Bleu ardoise', 'calme dans une chambre exposée au sud'],
    ['#efe7da', 'Blanc de chaux', 'le fond qui laisse parler les moulures'],
    ['#6b3e63', 'Aubergine', 'pour un bureau, sur un seul mur'],
  ];
  T.forEach(([c, n, d], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => { box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); svg.style.setProperty('--mur', c); t.textContent = `${n} : ${d}.`; });
    box.appendChild(b);
  });
  t.textContent = `${T[0][1]} : ${T[0][2]}.`;
})();
