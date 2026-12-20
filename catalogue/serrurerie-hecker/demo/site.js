// Serrurerie Hecker : remplir l'organigramme (quelle clé ouvre quelle porte) d'après des règles, puis vérifier.
(() => {
  const J = document.querySelector('[data-jeu]'); if (!J) return;
  const COUL = ['#c9a227', '#3d6fa8', '#2e5d4b', '#a3423a', '#6b4a8a'];
  // portes : [libellé court, type] ; types : entree, commun, cave:X, appart:X, tech, chauff
  const N = [
    { nom: 'Niveau 1 · l’immeuble', cles: ['Mme Weber', 'M. Roth', 'Gardienne'],
      portes: [['Entrée', 'entree'], ['Vélos', 'commun'], ['Poubelles', 'commun'], ['Cave Weber', 'cave:0'], ['Cave Roth', 'cave:1'], ['Appart. Weber', 'appart:0'], ['Appart. Roth', 'appart:1']],
      regles: ['Chaque résident ouvre l’entrée, les vélos, les poubelles, sa cave et son appartement.', 'Un résident n’ouvre ni la cave ni l’appartement de l’autre.', 'La gardienne ouvre l’entrée, les locaux communs et toutes les caves, aucun appartement.'],
      ok: (k, p) => (k < 2 ? ['entree', 'commun'].includes(p) || p === 'cave:' + k || p === 'appart:' + k : !p.startsWith('appart')) },
    { nom: 'Niveau 2 · avec le syndic et les artisans', cles: ['Mme Weber', 'M. Roth', 'Gardienne', 'Syndic', 'Chauffagiste'],
      portes: [['Entrée', 'entree'], ['Vélos', 'commun'], ['Cave Weber', 'cave:0'], ['Cave Roth', 'cave:1'], ['Appart. Weber', 'appart:0'], ['Appart. Roth', 'appart:1'], ['Chaufferie', 'chauff']],
      regles: ['Résidents et gardienne : mêmes règles qu’au niveau 1. Personne d’autre que le chauffagiste et le syndic n’ouvre la chaufferie.', 'Le syndic a le passe général : il ouvre toutes les portes.', 'Le chauffagiste ouvre seulement l’entrée et la chaufferie.'],
      ok: (k, p) => (k < 2 ? ['entree', 'commun'].includes(p) || p === 'cave:' + k || p === 'appart:' + k : k === 2 ? !p.startsWith('appart') && p !== 'chauff' : k === 3 ? true : p === 'entree' || p === 'chauff') },
  ];
  let L = 0, M = [];
  const tab = J.querySelector('[data-tab]'), reg = J.querySelector('[data-reg]'), niv = J.querySelector('[data-niv]'), res = J.querySelector('[data-res]'), suiv = J.querySelector('[data-suiv]');
  const build = () => {
    const n = N[L]; niv.textContent = n.nom;
    reg.innerHTML = n.regles.map((r) => `<li>${r}</li>`).join('');
    M = n.cles.map(() => n.portes.map(() => false));
    tab.innerHTML = `<table><thead><tr><td></td>${n.portes.map(([l]) => `<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>${n.cles.map((c, i) => `<tr><th scope="row"><i style="background:${COUL[i]}"></i>${c}</th>${n.portes.map(([l], j) => `<td><button type="button" aria-pressed="false" data-i="${i}" data-j="${j}" aria-label="${c} ouvre ${l}"></button></td>`).join('')}</tr>`).join('')}</tbody></table>`;
    suiv.hidden = true; res.textContent = 'Cochez une case quand la clé de la ligne doit ouvrir la porte de la colonne.';
  };
  tab.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, j = +b.dataset.j; M[i][j] = !M[i][j];
    b.setAttribute('aria-pressed', String(M[i][j])); b.classList.remove('err');
  });
  J.querySelector('[data-ver]').addEventListener('click', () => {
    const n = N[L]; let manque = 0, trop = 0;
    tab.querySelectorAll('button').forEach((b) => {
      const i = +b.dataset.i, j = +b.dataset.j, doit = n.ok(i, n.portes[j][1]);
      const bad = doit !== M[i][j]; b.classList.toggle('err', bad);
      if (bad) { if (doit) manque++; else trop++; }
    });
    if (!manque && !trop) {
      res.innerHTML = `<strong>Organigramme juste.</strong> ${n.cles.length} clés, ${n.portes.length} cylindres. ${L < N.length - 1 ? 'Passez au niveau suivant : le syndic et les artisans arrivent.' : 'C’est le tableau qu’on signe avec le conseil syndical avant de commander les cylindres.'}`;
      if (L < N.length - 1) suiv.hidden = false;
    } else {
      res.innerHTML = `<strong>${manque + trop} erreur${manque + trop > 1 ? 's' : ''}</strong> (entourées) : ${trop ? `${trop} porte${trop > 1 ? 's' : ''} ouverte${trop > 1 ? 's' : ''} à quelqu’un qui ne devrait pas` : ''}${trop && manque ? ', ' : ''}${manque ? `${manque} porte${manque > 1 ? 's' : ''} qui reste${manque > 1 ? 'nt' : ''} fermée${manque > 1 ? 's' : ''} à tort` : ''}.`;
    }
  });
  J.querySelector('[data-raz]').addEventListener('click', build);
  suiv.addEventListener('click', () => { L++; build(); });
  build();
})();
