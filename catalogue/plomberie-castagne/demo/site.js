// Plomberie Castagné : compteur de litres perdus par un robinet qui fuit (35 m³ par an, soit 1,11 ml par seconde).
(() => {
  const fig = document.querySelector('.goutte'); if (!fig) return;
  const out = fig.querySelector('[data-l]'), s = fig.querySelector('[data-s]'), eau = fig.querySelector('[data-e]');
  const parSec = 35000 / (365 * 24 * 3600); // litres par seconde
  const t0 = performance.now();
  const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const tick = () => {
    const l = ((performance.now() - t0) / 1000) * parSec * 60; // accéléré : une minute de fuite par seconde de visite
    out.textContent = fmt.format(l); s.textContent = l >= 2 ? 's' : '';
    eau.style.height = Math.min(100, (l % 0.25) / 0.25 * 100) + '%';
  };
  tick(); setInterval(tick, 1000);
  // le compteur va 60 fois plus vite que la réalité : on le dit
  fig.querySelector('.g-l').insertAdjacentHTML('beforeend', ' <span class="g-acc">(en accéléré : une minute de fuite par seconde)</span>');
})();
