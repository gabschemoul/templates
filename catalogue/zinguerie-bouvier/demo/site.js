// Zinguerie Bouvier : les joints debout se dessinent un à un, et la finition du zinc se choisit.
(() => {
  const fig = document.querySelector('.toit'); if (!fig) return;
  const g = fig.querySelector('.toit-joints');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // pan trapézoïdal : bords en pente de (40,120)->(300,20) et (300,20)->(560,120)
  const topY = (x) => (x <= 300 ? 120 - (x - 40) * (100 / 260) : 20 + (x - 300) * (100 / 260));
  const lines = [];
  for (let x = 70; x <= 540; x += 38) {
    const y1 = topY(x) + 6;
    g.insertAdjacentHTML('beforeend', `<line class="sh" x1="${x + 3}" y1="${y1}" x2="${x + 3}" y2="396"/><line x1="${x}" y1="${y1}" x2="${x}" y2="396"/>`);
  }
  g.querySelectorAll('line:not(.sh)').forEach((l) => lines.push(l));
  if (!reduce) {
    lines.forEach((l, i) => {
      const len = 400; l.style.strokeDasharray = len; l.style.strokeDashoffset = len;
      l.style.transition = `stroke-dashoffset .7s ${0.25 + i * 0.09}s cubic-bezier(.2,.8,.2,1), stroke .8s`;
    });
    requestAnimationFrame(() => requestAnimationFrame(() => lines.forEach((l) => (l.style.strokeDashoffset = 0))));
  }
  const D = {
    naturel: 'Brillant à la pose, il grise en deux à cinq ans.',
    ardoise: 'Prépatiné gris ardoise : se marie avec les brisis en ardoise du centre.',
    anthracite: 'Prépatiné anthracite, presque noir : pour les maisons contemporaines.',
    cuivre: 'Pour un bandeau ou une lucarne : le cuivre vire au brun, puis au vert en trente ans.',
  };
  const d = fig.querySelector('[data-d]');
  const btns = fig.querySelectorAll('[data-p]');
  btns.forEach((b) => b.addEventListener('click', () => {
    fig.dataset.p = b.dataset.p; d.textContent = D[b.dataset.p];
    btns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  }));
  // flèches gauche/droite dans le groupe de boutons radio
  fig.querySelector('[role="radiogroup"]').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const a = [...btns], i = a.indexOf(document.activeElement); if (i < 0) return;
    const n = a[(i + (e.key === 'ArrowRight' ? 1 : a.length - 1)) % a.length]; n.focus(); n.click(); e.preventDefault();
  });
})();
