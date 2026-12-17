// Cuisines Darrieux : plan de cuisine vu de dessus et triangle d'activité (réfrigérateur, évier, plaque).
(() => {
  const fig = document.querySelector('.plan'); if (!fig) return;
  const svg = fig.querySelector('svg'), mb = svg.querySelector('.pl-meubles'), tri = svg.querySelector('.pl-tri'), pts = svg.querySelector('.pl-pts');
  const n = fig.querySelector('[data-n]'), t = fig.querySelector('[data-t]');
  // pièce de 380 × 300 unités = 3,42 × 2,70 m (1 unité = 0,9 cm)
  const U = 0.9 / 100;
  const F = {
    i: { m: [[13, 13, 374, 50]], f: [40, 38], e: [200, 38], p: [330, 38], txt: 'En I : tout sur un mur. Le triangle s’aplatit, on fait des allers-retours. Bien pour une échoppe étroite.' },
    l: { m: [[13, 13, 374, 50], [13, 63, 50, 230]], f: [38, 250], e: [200, 38], p: [330, 38], txt: 'En L : deux murs, un angle. Le triangle s’ouvre, on cuisine face à la pièce.' },
    u: { m: [[13, 13, 374, 50], [13, 63, 50, 230], [337, 63, 50, 230]], f: [38, 150], e: [200, 38], p: [362, 150], txt: 'En U : trois murs, le plus de plan de travail. Il faut au moins 1,20 m entre les deux branches.' },
    ilot: { m: [[13, 13, 374, 50], [150, 175, 170, 60]], f: [362, 38], e: [235, 205], p: [120, 38], txt: 'Avec îlot : l’évier sur l’îlot, face au séjour. Il faut 1 m de passage entre l’îlot et le plan de travail.' },
  };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) * U;
  const fmt = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const show = (k) => {
    const c = F[k];
    mb.innerHTML = c.m.map(([x, y, w, h]) => `<rect class="plan" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');
    tri.setAttribute('d', `M${c.f[0]} ${c.f[1]} L${c.e[0]} ${c.e[1]} L${c.p[0]} ${c.p[1]} Z`);
    pts.innerHTML = [['f', c.f, 'Frigo'], ['e', c.e, 'Évier'], ['p', c.p, 'Plaque']].map(([cl, [x, y], l]) => `<circle class="${cl}" cx="${x}" cy="${y}" r="11"/><text x="${x + 16}" y="${y + 4}">${l}</text>`).join('');
    const tot = dist(c.f, c.e) + dist(c.e, c.p) + dist(c.p, c.f);
    n.textContent = `${fmt(tot)} m`;
    t.textContent = `${tot < 4 ? 'Un peu court : on se gêne à deux. ' : tot > 7 ? 'Un peu long : on marche beaucoup. ' : 'Entre 4 et 7 m : on y cuisine bien. '}${c.txt}`;
    fig.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.f === k)));
  };
  const tabs = [...fig.querySelectorAll('[data-f]')];
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => show(b.dataset.f));
    b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const k = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; tabs[k].focus(); show(tabs[k].dataset.f); e.preventDefault(); });
  });
  show('l');
})();
