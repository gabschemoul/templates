// Lecoq Menuiseries : nuancier RAL qui recolore le profilé (et le liseré des cartes, le bouton téléphone).
(() => {
  const fig = document.querySelector('.profil'); if (!fig) return;
  const R = [
    ['7016', 'Gris anthracite', '#383e42'], ['9016', 'Blanc signalisation', '#f1f0ea'], ['7035', 'Gris clair', '#c5c7c4'],
    ['6005', 'Vert mousse', '#0f4336'], ['3004', 'Rouge pourpre', '#6b1c23'], ['1015', 'Ivoire clair', '#e6d2b5'], ['9005', 'Noir foncé', '#0e0e10'],
  ];
  const l = fig.querySelector('.ral-l'), n = fig.querySelector('[data-n]'), t = fig.querySelector('[data-t]');
  R.forEach(([code, nom, c], i) => l.insertAdjacentHTML('beforeend', `<button type="button" role="radio" aria-checked="${i === 0}" aria-label="RAL ${code}, ${nom}" style="--c:${c}" data-i="${i}"></button>`));
  const btns = [...l.querySelectorAll('button')];
  const pick = (i) => {
    const [code, nom, c] = R[i];
    n.textContent = `RAL ${code}`; t.textContent = nom;
    // le blanc et l'ivoire ne servent pas de couleur d'interface : on garde l'anthracite pour le bouton et les liserés
    document.documentElement.style.setProperty('--ral', ['9016', '1015', '7035'].includes(code) ? '#383e42' : c);
    fig.querySelectorAll('.pr-alu path').forEach((p) => (p.style.fill = c));
    btns.forEach((b, k) => b.setAttribute('aria-checked', String(k === i)));
  };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  l.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const i = btns.indexOf(document.activeElement); if (i < 0) return;
    const k = (i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length; btns[k].focus(); pick(k); e.preventDefault();
  });
})();
