// Façades Ferracci : un trois-fenêtres marseillais dessiné, et son nuancier (enduit, volets, finition).
(() => {
  const fig = document.querySelector('.maison'); if (!fig) return;
  const svg = fig.querySelector('svg'), fen = svg.querySelector('.m-fen');
  // trois travées, trois niveaux (rez-de-chaussée avec porte au centre)
  let h = '';
  [80, 175, 270].forEach((x, i) => {
    [110, 230, 350].forEach((y, j) => {
      const porte = j === 2 && i === 1, hh = porte ? 100 : 80;
      h += `<rect class="enc" x="${x - 6}" y="${y - 6}" width="${62}" height="${hh + 12}"/>`;
      h += porte ? `<rect class="porte" x="${x}" y="${y}" width="50" height="${hh + 4}"/>` : `<rect class="vit" x="${x + 10}" y="${y}" width="30" height="${hh}"/>`;
      if (!porte) for (const dx of [-14, 44]) {
        h += `<rect class="vo" x="${x + (dx < 0 ? 0 : 30) + (dx < 0 ? -14 : 20)}" y="${y}" width="14" height="${hh}"/>`;
        for (let k = 8; k < hh; k += 8) h += `<line class="lame" x1="${x + (dx < 0 ? -14 : 50)}" y1="${y + k}" x2="${x + (dx < 0 ? 0 : 64)}" y2="${y + k}"/>`;
      }
    });
  });
  fen.innerHTML = h;
  const M = [['Ocre rose', '#e3a98b', 'Le ton le plus courant des trois-fenêtres du 5e et du 6e arrondissement.'], ['Jaune paille', '#ecc98a', 'Lumineux, il réchauffe une rue étroite exposée au nord.'], ['Terre de Sienne', '#c9875e', 'Plus soutenu, il se patine en rose au bout de quelques étés.'], ['Blanc de chaux', '#efe7da', 'Pour une bastide ou une façade très ornée, avec des encadrements en relief.'], ['Gris perle', '#cfc8bf', 'Discret, souvent demandé dans les noyaux villageois du littoral.']];
  const V = [['Vert volet', '#2e5e4e'], ['Bleu lavande', '#7a8fb5'], ['Gris olive', '#8a8a6a'], ['Rouge bordeaux', '#7a2e2e'], ['Bleu canard', '#1f5f6b']];
  const T = [['Talochée', 'talochee', 'Talochée : un grain fin et régulier, la finition la plus répandue à Marseille.'], ['Grattée', 'grattee', 'Grattée : le grain est arraché à la règle à clous, la façade accroche la lumière rasante.'], ['Lissée', 'lissee', 'Lissée : presque sans grain, pour les encadrements et les façades très exposées au vent.']];
  const d = fig.querySelector('[data-d]');
  let st = { mur: 0, vol: 0, tex: 0 };
  const render = () => {
    const root = document.documentElement.style;
    root.setProperty('--mur', M[st.mur][1]); root.setProperty('--vol', V[st.vol][1]);
    svg.querySelector('.m-tex').setAttribute('fill', `url(#tx-${T[st.tex][1]})`);
    d.textContent = `${M[st.mur][0]}, volets ${V[st.vol][0].toLowerCase()}. ${M[st.mur][2]} ${T[st.tex][2]}`;
    fig.querySelectorAll('[data-g]').forEach((g) => g.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', String(i === st[g.dataset.g]))));
  };
  const add = (g, list, lab, sw) => {
    const el = fig.querySelector(`[data-g="${g}"]`); el.setAttribute('role', 'radiogroup'); el.setAttribute('aria-label', lab);
    list.forEach((it, i) => {
      el.insertAdjacentHTML('beforeend', sw ? `<button type="button" role="radio" aria-label="${it[0]}" style="--c:${it[1]}"></button>` : `<button type="button" role="radio">${it[0]}</button>`);
    });
    const btns = [...el.querySelectorAll('button')];
    btns.forEach((b, i) => b.addEventListener('click', () => { st[g] = i; render(); }));
    el.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const i = btns.indexOf(document.activeElement); if (i < 0) return; const k = (i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length; btns[k].focus(); st[g] = k; render(); e.preventDefault(); });
  };
  add('mur', M, 'Teinte de l’enduit', true); add('vol', V, 'Couleur des volets', true); add('tex', T, 'Finition de l’enduit', false);
  render();
})();
