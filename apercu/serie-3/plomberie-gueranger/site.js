// Plomberie Guéranger : une intervention réelle minute par minute, chrono, déroulé et facture annoncée avant.
(() => {
  const fig = document.querySelector('[data-chrono]'); if (!fig) return;
  const P = [
    { t: [['Appel', '8 h 02', 0, 'Fuite sous l’évier, eau coupée par vous au robinet d’arrivée.'], ['Arrivée', '9 h 10', 68, 'Annoncée à 9 h 15 au téléphone.'], ['Prix annoncé', '9 h 14', 72, 'Flexible usé et joint de siphon fendu : 91 €. Accepté.'], ['Réparé', '9 h 41', 99, 'Remis en eau, essuyé, vérifié dix minutes.'], ['Facture', '9 h 45', 103, 'Le montant annoncé, rien de plus.']], l: [['Déplacement', 39], ['Main d’œuvre, 30 min', 34], ['Flexible inox et joint', 18]] },
    { t: [['Appel', '13 h 20', 0, 'La chasse d’eau coule sans arrêt depuis deux semaines.'], ['Arrivée', '14 h 05', 45, 'Créneau donné : entre 14 h et 14 h 30.'], ['Prix annoncé', '14 h 09', 49, 'Mécanisme entartré, à changer : 115 €. Accepté.'], ['Réparé', '14 h 31', 71, 'Trois chasses d’essai devant vous.'], ['Facture', '14 h 34', 74, 'Le montant annoncé, rien de plus.']], l: [['Déplacement', 39], ['Main d’œuvre, 30 min', 34], ['Mécanisme de chasse', 42]] },
    { t: [['Appel', '7 h 48', 0, 'Le cumulus goutte par le groupe de sécurité.'], ['Arrivée', '8 h 40', 52, 'Avant le départ au travail de la cliente.'], ['Prix annoncé', '8 h 46', 58, 'Groupe de sécurité bloqué, à remplacer : 153 €. Accepté.'], ['Réparé', '9 h 38', 110, 'Cumulus vidangé en partie, groupe neuf, remis en chauffe.'], ['Facture', '9 h 42', 114, 'Le montant annoncé, rien de plus.']], l: [['Déplacement', 39], ['Main d’œuvre, 1 h', 68], ['Groupe de sécurité', 46]] },
    { t: [['Appel', '16 h 05', 0, 'Évier bouché, l’eau ne descend plus du tout.'], ['Arrivée', '16 h 50', 45, 'Dans le créneau annoncé.'], ['Prix annoncé', '16 h 53', 48, 'Bouchon de graisse dans le coude : 110 €. Accepté.'], ['Réparé', '17 h 49', 104, 'Siphon démonté, furet sur trois mètres, test au seau.'], ['Facture', '17 h 52', 107, 'Le montant annoncé, rien de plus.']], l: [['Déplacement', 39], ['Main d’œuvre, 1 h', 68], ['Joint de siphon', 3]] },
  ];
  const svg = fig.querySelector('.ch-cadran'), grad = svg.querySelector('.cd-graduations'), arc = svg.querySelector('.cd-arc'), aig = svg.querySelector('.cd-aiguille'), tx = svg.querySelector('.cd-t');
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r1 = i % 5 ? 84 : 78; grad.insertAdjacentHTML('beforeend', `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * 90}" y2="${100 - Math.cos(a) * 90}"/>`); }
  const ligne = fig.querySelector('.ch-ligne'), tk = fig.querySelector('.tk-l'), tot = fig.querySelector('[data-total]'), ann = fig.querySelector('[data-annonce]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duree = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')}` : `${Math.round(m)} min`);
  const pose = (m) => { const a = Math.min(m, 119.9) / 120 * Math.PI * 2; aig.setAttribute('transform', `rotate(${a * 180 / Math.PI} 100 100)`); const x = 100 + Math.sin(a) * 70, y = 100 - Math.cos(a) * 70; arc.setAttribute('d', m <= 0 ? '' : `M100 30 A70 70 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}`); tx.textContent = duree(m); };
  let anim = null, minutes = 0;
  const jouer = (i) => {
    cancelAnimationFrame(anim);
    const d = P[i], total = d.l.reduce((a, l) => a + l[1], 0), fin = d.t[d.t.length - 1][2];
    ligne.innerHTML = d.t.map(([n, h, , txt]) => `<li><time>${h}</time><div><b>${n}</b><span>${txt}</span></div></li>`).join('');
    tk.innerHTML = d.l.map(([n, v]) => `<div><dt>${n}</dt><dd>${v} €</dd></div>`).join('');
    ann.textContent = total + ' €';
    const lis = [...ligne.children], lks = [...tk.children];
    const t0 = performance.now(), D = reduce ? 0 : 2800;
    const step = (now) => {
      const p = D ? Math.min(1, (now - t0) / D) : 1; minutes = fin * p; pose(minutes);
      lis.forEach((li, k) => li.classList.toggle('on', d.t[k][2] <= minutes + .01));
      const pt = Math.max(0, (p - .75) / .25); lks.forEach((x, k) => x.classList.toggle('on', pt * lks.length > k || p === 1));
      tot.textContent = Math.round(total * pt) + ' €';
      if (p < 1) anim = requestAnimationFrame(step); else tot.textContent = total + ' €';
    };
    anim = requestAnimationFrame(step);
  };
  const bs = [...fig.querySelectorAll('[data-p]')];
  const choisir = (b) => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); jouer(+b.dataset.p); };
  bs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); choisir(n); e.preventDefault(); }); });
  let lance = false;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !lance) { lance = true; o.disconnect(); jouer(0); } }, { threshold: .3 }).observe(fig);
  pose(0);
})();
