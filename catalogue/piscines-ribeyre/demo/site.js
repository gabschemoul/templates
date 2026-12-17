// Calculateur de bassin : volume, filtration (règle de la température divisée par deux, 26 °C en juillet), budget indicatif.
(() => {
  const q = (s) => document.querySelector(s); const L = q('[data-l]'); if (!L) return;
  const W = q('[data-w]'), D = q('[data-d]');
  const fr = (n) => String(n).replace('.', ',');
  const upd = () => {
    const l = +L.value, w = +W.value, d = +D.value, v = Math.round(l * w * d);
    q('[data-ol]').textContent = fr(l) + ' m'; q('[data-ow]').textContent = fr(w) + ' m'; q('[data-od]').textContent = fr(d) + ' m';
    q('[data-v]').textContent = v + ' m³';
    q('[data-f]').textContent = '13 h par jour';
    const budget = Math.round((16000 + l * w * 620 + (d - 1.2) * 6000) / 500) * 500;
    q('[data-b]').textContent = budget.toLocaleString('fr-FR') + ' €';
  };
  [L, W, D].forEach((i) => i.addEventListener('input', upd)); upd();
})();
