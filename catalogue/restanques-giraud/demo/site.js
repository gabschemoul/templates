// Mur de restanque : pierres irrégulières générées, posées une à une de bas en haut (au chargement puis au défilement).
(() => {
  const g = document.querySelector('.pierres'); if (!g) return;
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const stones = [];
  const rows = 9, top = 216, H = 300 / rows;
  for (let r = 0; r < rows; r++) {
    const y = 516 - (r + 1) * H; let x = r % 2 ? -20 : -6;
    while (x < 640) {
      const w = 46 + rnd() * 54, h = H - 2 - rnd() * 6, j = () => (rnd() - .5) * 6;
      const d = `M${x + j()} ${y + h + j()}L${x + 4 + j()} ${y + 2 + j()}L${x + w * .5 + j()} ${y + j()}L${x + w - 3 + j()} ${y + 3 + j()}L${x + w + j()} ${y + h - 2 + j()}Z`;
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'wait ' + ['p1', 'p2', 'p3'][Math.floor(rnd() * 3)]);
      g.appendChild(p); stones.push(p); x += w + 2;
    }
  }
  const out = document.querySelector('[data-n]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shown = 0;
  const show = (n) => { for (; shown < Math.min(n, stones.length); shown++) stones[shown].classList.remove('wait'); if (out) out.textContent = shown; };
  if (reduce) return show(stones.length);
  let k = 0; const auto = setInterval(() => { k += 3; show(k); if (k > stones.length * .55) clearInterval(auto); }, 50);
  addEventListener('scroll', () => { const f = Math.min(1, scrollY / 400); show(Math.round(stones.length * (.55 + .45 * f))); }, { passive: true });
})();
