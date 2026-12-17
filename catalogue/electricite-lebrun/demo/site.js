// Façade de 1954 : 24 fenêtres ; on les allume au survol, au clic ou au doigt, et le compteur d’appartements rénovés monte.
(() => {
  const g = document.querySelector('.f-grille'); if (!g) return;
  const out = document.querySelector('[data-on]');
  for (let i = 0; i < 16; i++) {
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Appartement ${Math.floor(i / 4) + 1}e étage, n° ${i % 4 + 1}`); b.setAttribute('aria-pressed', 'false'); g.appendChild(b);
  }
  const bs = [...g.children];
  const count = () => { out.textContent = bs.filter((b) => b.classList.contains('is-on')).length; };
  const on = (b) => { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); count(); };
  bs.forEach((b) => { b.addEventListener('mouseenter', () => on(b)); b.addEventListener('click', () => { b.classList.toggle('is-on'); b.setAttribute('aria-pressed', String(b.classList.contains('is-on'))); count(); }); });
  // quelques fenêtres déjà allumées, comme un soir de semaine
  [2, 5, 11, 14].forEach((i, k) => setTimeout(() => on(bs[i]), 400 + k * 350));
})();
