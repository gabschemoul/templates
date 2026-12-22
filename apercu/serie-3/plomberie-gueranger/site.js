// Plomberie Guéranger : la page est un ticket de caisse. On choisit une panne, l'intervention s'imprime ligne par ligne, puis la facture.
(() => {
  const d = document.querySelector('[data-date]');
  if (d) d.textContent = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const box = document.querySelector('[data-chrono]'); if (!box) return;
  const P = [
    { t: [['8 h 02', 'Appel', 'Fuite sous l’évier, eau coupée au robinet d’arrivée.'], ['9 h 10', 'Arrivée', 'Annoncée à 9 h 15 au téléphone.'], ['9 h 14', 'Prix annoncé', 'Flexible usé, joint de siphon fendu : 91 €. Accepté.'], ['9 h 41', 'Réparé', 'Remis en eau, vérifié dix minutes.']], l: [['Déplacement', 39], ['Main d’œuvre, 30 min', 34], ['Flexible inox et joint', 18]] },
    { t: [['13 h 20', 'Appel', 'La chasse coule sans arrêt depuis deux semaines.'], ['14 h 05', 'Arrivée', 'Créneau donné : entre 14 h et 14 h 30.'], ['14 h 09', 'Prix annoncé', 'Mécanisme entartré, à changer : 115 €. Accepté.'], ['14 h 31', 'Réparé', 'Trois chasses d’essai devant vous.']], l: [['Déplacement', 39], ['Main d’œuvre, 30 min', 34], ['Mécanisme de chasse', 42]] },
    { t: [['7 h 48', 'Appel', 'Le cumulus goutte par le groupe de sécurité.'], ['8 h 40', 'Arrivée', 'Avant le départ au travail de la cliente.'], ['8 h 46', 'Prix annoncé', 'Groupe de sécurité bloqué : 153 €. Accepté.'], ['9 h 38', 'Réparé', 'Groupe neuf, cumulus remis en chauffe.']], l: [['Déplacement', 39], ['Main d’œuvre, 1 h', 68], ['Groupe de sécurité', 46]] },
    { t: [['16 h 05', 'Appel', 'Évier bouché, l’eau ne descend plus du tout.'], ['16 h 50', 'Arrivée', 'Dans le créneau annoncé.'], ['16 h 53', 'Prix annoncé', 'Bouchon de graisse dans le coude : 110 €. Accepté.'], ['17 h 49', 'Réparé', 'Siphon démonté, furet sur trois mètres.']], l: [['Déplacement', 39], ['Main d’œuvre, 1 h', 68], ['Joint de siphon', 3]] },
  ];
  const L = box.querySelector('.imp-l'), F = box.querySelector('.imp-f'), tot = box.querySelector('[data-total]'), ann = box.querySelector('[data-annonce]'), tampon = box.querySelector('.tampon');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let minuterie = [];
  const imprime = (i) => {
    minuterie.forEach(clearTimeout); minuterie = [];
    const p = P[i], total = p.l.reduce((a, x) => a + x[1], 0);
    L.innerHTML = p.t.map(([h, n, txt]) => `<li><time>${h}</time><b>${n}</b><span>${txt}</span></li>`).join('');
    F.innerHTML = p.l.map(([n, v]) => `<div><dt>${n}</dt><dd>${v} €</dd></div>`).join('');
    ann.textContent = total + ' €'; tot.textContent = '…'; tampon.classList.remove('on');
    const lignes = [...L.children, ...F.children];
    lignes.forEach((li, k) => { if (reduce) li.classList.add('on'); else minuterie.push(setTimeout(() => li.classList.add('on'), 220 + k * 260)); });
    const fin = () => { tot.textContent = total + ' €'; tampon.classList.add('on'); };
    if (reduce) fin(); else minuterie.push(setTimeout(fin, 300 + lignes.length * 260));
  };
  const bs = [...box.querySelectorAll('[data-p]')];
  const choisir = (b) => { bs.forEach((x) => x.setAttribute('aria-checked', String(x === b))); imprime(+b.dataset.p); };
  bs.forEach((b, i) => { b.addEventListener('click', () => choisir(b)); b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); choisir(n); e.preventDefault(); }); });
  let lance = false;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !lance) { lance = true; o.disconnect(); imprime(0); } }, { threshold: .25 }).observe(box);
})();
