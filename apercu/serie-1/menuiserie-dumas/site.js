// Coupe de profil : grille de dessin, choix de l’essence (couleur, performance, prix indicatif).
(() => {
  const fig = document.querySelector('.profil'); if (!fig) return;
  const NS = 'http://www.w3.org/2000/svg', gr = fig.querySelector('.grille');
  for (let i = 0; i <= 520; i += 20) { for (const [a, b, c, d] of [[i, 0, i, 520], [0, i, 520, i]]) { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', a); l.setAttribute('y1', b); l.setAttribute('x2', c); l.setAttribute('y2', d); gr.appendChild(l); } }
  const E = {
    pin: ['#d8b07a', '#c99a5e', 'Pin sylvestre : clair, facile à peindre. Uw 1,3. Fenêtre deux vantaux posée dès 950 €.'],
    chene: ['#b98d5a', '#9c7142', 'Chêne : dense, dure soixante ans et plus. Uw 1,3. Environ 22 % de plus que le pin.'],
    meleze: ['#c98b5c', '#b07446', 'Mélèze : résineux, supporte bien l’humidité, grise joliment sans lasure côté abrité.'],
    boisalu: ['#d8b07a', '#c99a5e', 'Bois-aluminium : bois à l’intérieur, capot aluminium dehors, plus de lasure à refaire. Environ 30 % de plus.'],
  };
  const t = fig.querySelector('.ess-t');
  const set = (k) => {
    fig.querySelectorAll('[data-e]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.e === k)));
    fig.querySelectorAll('.bois').forEach((p) => (p.style.fill = p.classList.contains('ouvrant') ? E[k][1] : E[k][0]));
    fig.classList.toggle('alu', k === 'boisalu'); t.textContent = E[k][2];
  };
  fig.querySelectorAll('[data-e]').forEach((b) => b.addEventListener('click', () => set(b.dataset.e)));
  set('pin');
})();
