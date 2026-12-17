// Électricité Delannoy : schéma unifilaire du tableau. Chaque circuit s'allume au survol, au clavier ou en boucle.
(() => {
  const fig = document.querySelector('.schema'); if (!fig) return;
  const g = fig.querySelector('.sc-circ');
  const C = [
    ['C1', 'Éclairage', '10 A · séjour, entrée, couloir', 'Lumière bas'],
    ['C2', 'Éclairage', '10 A · chambres, salle de bain', 'Lumière haut'],
    ['C3', 'Prises', '16 A · séjour, 8 prises', 'Prises séjour'],
    ['C4', 'Prises', '16 A · chambres, 8 prises', 'Prises chambres'],
    ['C5', 'Plaque de cuisson', '32 A · ligne dédiée', 'Plaque'],
    ['C6', 'Lave-linge', '20 A · ligne dédiée', 'Lave-linge'],
    ['C7', 'Chauffe-eau', '20 A · heures creuses', 'Chauffe-eau'],
    ['C8', 'Salle de bain', '16 A · différentiel 30 mA type A', 'Salle de bain'],
  ];
  const x0 = 70, dx = 60;
  C.forEach(([n, , , lbl], i) => {
    const x = x0 + i * dx;
    g.insertAdjacentHTML('beforeend', `<g class="c" data-i="${i}" tabindex="0" role="button" aria-label="${n} : ${C[i][1]}, ${C[i][2]}"><line x1="${x}" y1="60" x2="${x}" y2="96"/><rect x="${x - 14}" y="96" width="28" height="44"/><text x="${x}" y="124">${n}</text><path d="M${x} 140 V${190 + (i % 2) * 30} "/><text class="lbl" transform="translate(${x + 5} ${206 + (i % 2) * 30}) rotate(90)" style="text-anchor:start">${lbl}</text></g>`);
  });
  const items = [...g.querySelectorAll('.c')];
  const n = fig.querySelector('[data-n]'), p = fig.querySelector('[data-p]'), d = fig.querySelector('[data-d]');
  let cur = 0, timer = null, user = false;
  const show = (i) => { cur = i; items.forEach((el, k) => el.classList.toggle('on', k === i)); n.textContent = C[i][0]; p.textContent = C[i][1]; d.textContent = C[i][2]; };
  const loop = () => { if (user) return; show((cur + 1) % C.length); timer = setTimeout(loop, 1800); };
  items.forEach((el, i) => {
    const pick = () => { user = true; clearTimeout(timer); show(i); };
    el.addEventListener('mouseenter', pick); el.addEventListener('focus', pick); el.addEventListener('click', pick);
    el.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); items[(i + (e.key === 'ArrowRight' ? 1 : C.length - 1)) % C.length].focus(); } });
  });
  show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(loop, 1800);
})();
