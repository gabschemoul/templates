// Forages Vasseur : la page est un forage. Le défilement fait descendre la tige, la jauge donne la profondeur, l’eau apparaît à 31 m.
(() => {
  const desc = document.querySelector('[data-desc]'); if (!desc) return;
  const tube = desc.querySelector('[data-tube]'), tige = desc.querySelector('[data-tige]'), eau = desc.querySelector('[data-eau]');
  const prof = desc.querySelector('[data-prof]'), couche = desc.querySelector('[data-couche]');
  const cous = [...desc.querySelectorAll('.cou[data-de]')];
  const sol = desc.querySelector('.c-vege'), nappe = desc.querySelector('.c-eau');
  const NAPPE = 31;
  let geo = null;
  // positions dans le document, recalculées au redimensionnement
  const mesure = () => {
    const d0 = desc.getBoundingClientRect().top + scrollY;
    geo = { d0, sol: sol.getBoundingClientRect().top + scrollY, eau: nappe.getBoundingClientRect().top + scrollY, fin: d0 + desc.offsetHeight,
      c: cous.map((c) => ({ top: c.getBoundingClientRect().top + scrollY, h: c.offsetHeight, de: +c.dataset.de, a: +c.dataset.a, nom: c.dataset.nom })) };
    tube.style.top = (geo.sol - d0) + 'px';
  };
  const fmt = (m) => (m < 10 ? m.toFixed(1).replace('.', ',') : String(Math.round(m))) + ' m';
  let derniere = '', arret = 0;
  const maj = () => {
    if (!geo) mesure();
    const y = scrollY + innerHeight * .55;
    let m = 0, nom = 'Surface';
    for (const c of geo.c) if (y >= c.top) { m = c.de + (c.a - c.de) * Math.min(1, (y - c.top) / c.h); nom = c.nom; }
    const fond = geo.fin - geo.sol, h = Math.max(0, Math.min(fond, y - geo.sol));
    tube.style.height = h + 'px'; tige.style.height = h + 'px';
    const ze = geo.eau - geo.sol; eau.style.top = ze + 'px'; eau.style.height = Math.max(0, h - ze) + 'px';
    const mouille = m >= NAPPE;
    desc.classList.toggle('mouille', mouille);
    const txt = fmt(m), nm = mouille ? nom + ', dans l’eau' : nom;
    if (txt !== derniere) { prof.textContent = txt; derniere = txt; }
    if (couche.textContent !== nm) couche.textContent = nm;
    desc.classList.toggle('dehors', geo.fin < scrollY + innerHeight * .6);
    // la tête tourne tant qu’on descend
    if (h > 0 && h < fond) { desc.classList.add('fore'); clearTimeout(arret); arret = setTimeout(() => desc.classList.remove('fore'), 220); }
  };
  addEventListener('scroll', maj, { passive: true });
  addEventListener('resize', () => { mesure(); maj(); });
  addEventListener('load', () => { mesure(); maj(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { mesure(); maj(); }).observe(desc);
  mesure(); maj();
  // remonter à la surface
  const haut = desc.querySelector('[data-haut]');
  if (haut) haut.addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
})();
