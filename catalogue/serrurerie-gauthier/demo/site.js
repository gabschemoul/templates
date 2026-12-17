// Mini-jeu « Tailler la clé » : 5 crans de profondeur 1 à 6, huit essais ; chaque goupille dit seulement si elle est à la bonne hauteur.
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const NS = 'http://www.w3.org/2000/svg';
  const lame = box.querySelector('[data-lame]'), gp = box.querySelector('[data-goupilles]'), crans = box.querySelector('[data-crans]');
  const hist = box.querySelector('[data-hist]'), msg = box.querySelector('.t-msg'), nEl = box.querySelector('[data-n]'), go = box.querySelector('[data-go]');
  const X = [290, 350, 410, 470, 530];
  let code, val = [3, 3, 3, 3, 3], essai = 1, fini = false;
  const pins = X.map((x) => { const r = document.createElementNS(NS, 'rect'); r.setAttribute('x', x - 12); r.setAttribute('width', 24); r.setAttribute('rx', 4); r.setAttribute('class', 'gp neutre'); gp.appendChild(r); return r; });
  const draw = () => {
    // lame : dos droit, crans en bas selon la profondeur
    let d = 'M150 92H560L580 110'; const base = 128;
    for (let i = 4; i >= 0; i--) { const y = base + (7 - val[i]) * 7; d += `L${X[i] + 22} ${base}L${X[i] + 10} ${y}L${X[i] - 10} ${y}L${X[i] - 22} ${base}`; }
    d += 'L150 128Z'; lame.setAttribute('d', d);
    pins.forEach((p, i) => { const top = 26, h = 40 + (7 - val[i]) * 4; p.setAttribute('y', top); p.setAttribute('height', h); });
    crans.querySelectorAll('output').forEach((o, i) => (o.textContent = val[i]));
  };
  X.forEach((_, i) => {
    const c = document.createElement('div'); c.className = 'cran';
    c.innerHTML = `<button type="button" aria-label="Cran ${i + 1} plus profond">▲</button><output aria-label="Profondeur du cran ${i + 1}">3</output><button type="button" aria-label="Cran ${i + 1} moins profond">▼</button><span>cran ${i + 1}</span>`;
    const [up, , down] = c.children;
    up.addEventListener('click', () => { if (!fini) { val[i] = Math.min(6, val[i] + 1); draw(); } });
    down.addEventListener('click', () => { if (!fini) { val[i] = Math.max(1, val[i] - 1); draw(); } });
    crans.appendChild(c);
  });
  const reset = () => {
    code = X.map(() => 1 + Math.floor(Math.random() * 6)); val = [3, 3, 3, 3, 3]; essai = 1; fini = false; nEl.textContent = 1; hist.innerHTML = '';
    pins.forEach((p) => p.setAttribute('class', 'gp neutre')); go.disabled = false;
    msg.textContent = 'Réglez chaque cran avec les flèches, puis essayez. Une goupille verte est à la bonne hauteur.'; draw();
  };
  go.addEventListener('click', () => {
    if (fini) return;
    const ok = val.map((v, i) => v === code[i]);
    pins.forEach((p, i) => p.setAttribute('class', 'gp ' + (ok[i] ? 'ok' : 'ko')));
    const li = document.createElement('li'); li.innerHTML = val.map((v, i) => `<b class="${ok[i] ? 'ok' : 'ko'}">${v}</b>`).join(''); hist.appendChild(li);
    const n = ok.filter(Boolean).length;
    if (n === 5) { fini = true; msg.textContent = `La serrure tourne, au bout de ${essai} essai${essai > 1 ? 's' : ''}. À la boutique, la machine le fait en 40 secondes, à partir de votre clé.`; go.disabled = true; return; }
    if (essai >= 8) { fini = true; msg.textContent = `Huit essais, ${n} goupille${n > 1 ? 's' : ''} sur 5. La bonne clé était ${code.join(' ')}. Pour une porte bloquée, appelez-nous plutôt.`; go.disabled = true; return; }
    essai++; nEl.textContent = essai; msg.textContent = `${n} goupille${n > 1 ? 's' : ''} sur 5 à la bonne hauteur. Changez les autres.`;
  });
  box.querySelector('[data-new]').addEventListener('click', reset);
  reset();
})();
