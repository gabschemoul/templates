// Plâtrerie Vialle : la cloison se monte couche par couche, puis on peut revenir sur chaque couche.
(() => {
  const fig = document.querySelector('.coupe'); if (!fig) return;
  const svg = fig.querySelector('svg');
  const g = svg.querySelector('.cp-grille');
  for (let x = 20; x < 520; x += 20) g.insertAdjacentHTML('beforeend', `<line x1="${x}" y1="0" x2="${x}" y2="440"/>`);
  for (let y = 20; y < 440; y += 20) g.insertAdjacentHTML('beforeend', `<line x1="0" y1="${y}" x2="520" y2="${y}"/>`);
  const L = [...svg.querySelectorAll('.cp-l')];
  const T = [
    'Le rail, vissé au sol et au plafond, tracé au laser.',
    'Les montants tous les 60 cm, renforcés là où iront les meubles.',
    'La laine minérale dans le vide : 45 mm, pour le bruit et la chaleur.',
    'Les plaques de 13 mm, vissées des deux côtés, joints décalés.',
    'Les bandes sur les joints, deux passes d’enduit, puis le ponçage.',
  ];
  const n = fig.querySelector('[data-n]'), t = fig.querySelector('[data-t]');
  const btns = [...fig.querySelectorAll('[data-go]')];
  const show = (k) => {
    L.forEach((l, i) => { l.classList.toggle('on', i <= k); l.classList.toggle('now', i === k); });
    n.textContent = String(k + 1).padStart(2, '0'); t.textContent = T[k];
    btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0, timer = null;
  const play = () => { show(k); if (k < L.length - 1) timer = setTimeout(() => { k++; play(); }, 1100); };
  btns.forEach((b, i) => b.addEventListener('click', () => { clearTimeout(timer); k = i; show(i); }));
  if (reduce) show(L.length - 1);
  else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .3 }).observe(fig);
})();
