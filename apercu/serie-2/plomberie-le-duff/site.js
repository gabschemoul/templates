// Plomberie Le Duff : régler la vanne de mélange d'un adoucisseur à l'aveugle, avec trois bandelettes par maison.
(() => {
  const J = document.querySelector('[data-jeu]'); if (!J) return;
  const M = [
    { th: 24, txt: 'Maison 1 : une longère à Bruz, eau d’un vieux puits. Famille de deux.' },
    { th: 36, txt: 'Maison 2 : une maison neuve à Pacé, eau de forage. Famille de quatre.' },
    { th: 48, txt: 'Maison 3 : une ferme rénovée près de Saint-Grégoire, forage profond. Six personnes.' },
  ];
  const fr = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 0 });
  const g = J.querySelector('.do-grad'), ai = J.querySelector('.do-ai');
  for (let i = 0; i <= 10; i++) { const a = (-135 + i * 27) * Math.PI / 180, x1 = 100 + Math.sin(a) * 72, y1 = 100 - Math.cos(a) * 72, x2 = 100 + Math.sin(a) * 82, y2 = 100 - Math.cos(a) * 82; g.insertAdjacentHTML('beforeend', `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>` + (i % 5 === 0 ? `<text x="${100 + Math.sin(a) * 58}" y="${104 - Math.cos(a) * 58}">${i * 10}</text>` : '')); }
  const m = J.querySelector('[data-m]'), o = J.querySelector('[data-o]'), strip = J.querySelector('.do-strip'), pads = [...strip.querySelectorAll('span')];
  const res = J.querySelector('[data-res]'), cas = J.querySelector('[data-cas]'), mai = J.querySelector('[data-maison]'), ess = J.querySelector('[data-ess]');
  const bt = J.querySelector('[data-test]'), suiv = J.querySelector('[data-suiv]');
  let k = 0, essais = 3, gagnes = 0, fini = false;
  const cat = (th) => (th < 8 ? 0 : th <= 15 ? 1 : th <= 25 ? 2 : 3);
  const majMol = () => { o.textContent = `${m.value} %`; ai.style.transform = `rotate(${-135 + m.value * 2.7}deg)`; };
  const charge = () => {
    const c = M[k]; mai.textContent = `Maison ${k + 1} sur 3`; cas.textContent = c.txt;
    essais = 3; fini = false; ess.textContent = '3 tests restants'; m.value = 0; majMol();
    pads.forEach((p) => p.classList.remove('on')); strip.classList.remove('douce');
    bt.disabled = false; suiv.hidden = true;
    res.textContent = 'Tournez la molette, puis testez. Plus de pads colorés, plus l’eau est dure.';
  };
  m.addEventListener('input', majMol);
  bt.addEventListener('click', () => {
    if (fini) return;
    const th = M[k].th * m.value / 100, c = cat(th);
    essais--; ess.textContent = `${essais} test${essais > 1 ? 's' : ''} restant${essais > 1 ? 's' : ''}`;
    pads.forEach((p, i) => p.classList.toggle('on', c > 0 && i <= c));
    strip.classList.toggle('douce', c === 0);
    const lib = ['trop douce, elle va attaquer les tuyaux', 'entre 8 et 15 °f, c’est le bon réglage', 'encore calcaire', 'très calcaire'][c];
    if (c === 1) {
      fini = true; gagnes++; bt.disabled = true;
      const sel = Math.round(M[k].th * (1 - m.value / 100) * [2, 4, 6][k] * 1.1);
      res.innerHTML = `<strong>Eau ${lib}</strong> : ${fr(th)} °f au robinet. Environ ${fr(sel)} kg de sel par an au lieu de ${fr(M[k].th * [2, 4, 6][k] * 1.1)} si l’appareil adoucissait à zéro.`;
    } else if (!essais) {
      fini = true; bt.disabled = true;
      res.innerHTML = `<strong>Plus de bandelette.</strong> L’eau est ${lib}. Le bon réglage était entre ${Math.ceil(8 / M[k].th * 100)} et ${Math.floor(15 / M[k].th * 100)} %. Chez vous, on mesure d’abord l’eau brute.`;
    } else res.innerHTML = `Eau <strong>${lib}</strong>. ${c === 0 ? 'Remélangez un peu d’eau dure.' : 'Réduisez la part d’eau dure.'}`;
    if (fini) {
      if (k < M.length - 1) { suiv.hidden = false; suiv.focus({ preventScroll: true }); }
      else res.innerHTML += ` <strong>${gagnes} maison${gagnes > 1 ? 's' : ''} sur 3 bien réglée${gagnes > 1 ? 's' : ''}.</strong>`;
    }
  });
  suiv.addEventListener('click', () => { k++; charge(); });
  charge();
})();
