// Mini-jeu « Réglez la courbe de chauffe » : eau = 20 + pente × (20 − dehors) + décalage ;
// intérieur (équilibre simplifié) = (eau + 1,2 × dehors) / 2,2. Objectif : 19 à 21 °C les sept jours.
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const NS = 'http://www.w3.org/2000/svg';
  const P = box.querySelector('[data-pente]'), D = box.querySelector('[data-dec]');
  const sem = box.querySelector('[data-sem]'), msg = box.querySelector('.cb-msg');
  const J = [['lun.', -6], ['mar.', -2], ['mer.', 3], ['jeu.', 8], ['ven.', 1], ['sam.', -9], ['dim.', 5]];
  const sx = (t) => 50 + (t + 12) / 30 * 490, sy = (w) => 260 - (w - 20) / 60 * 240; // dehors -12..18, eau 20..80
  const grad = box.querySelector('[data-grad]');
  for (let t = -10; t <= 15; t += 5) { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', sx(t)); l.setAttribute('x2', sx(t)); l.setAttribute('y1', 20); l.setAttribute('y2', 260); grad.appendChild(l); const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', sx(t)); tx.setAttribute('y', 276); tx.setAttribute('text-anchor', 'middle'); tx.textContent = t; grad.appendChild(tx); }
  for (let w = 30; w <= 80; w += 10) { const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', 40); tx.setAttribute('y', sy(w) + 4); tx.setAttribute('text-anchor', 'end'); tx.textContent = w; grad.appendChild(tx); }
  const line = (f) => 'M' + [-12, 18].map((t) => `${sx(t)} ${sy(Math.max(20, Math.min(80, f(t))))}`).join('L');
  box.querySelector('[data-ideal]').setAttribute('d', line((t) => 44 - 1.2 * t));
  J.forEach(([j]) => { const li = document.createElement('li'); li.innerHTML = `<span>${j}</span><b>--</b><small></small>`; sem.appendChild(li); });
  const fr = (n) => String(n).replace('.', ',');
  const upd = () => {
    const p = +P.value, d = +D.value, eau = (t) => 20 + p * (20 - t) + d;
    box.querySelector('[data-op]').textContent = fr(p.toFixed(1)); box.querySelector('[data-od]').textContent = (d > 0 ? '+' : '') + d;
    box.querySelector('[data-ligne]').setAttribute('d', line(eau));
    let ok = 0, kwh = 0;
    [...sem.children].forEach((li, i) => {
      const t = J[i][1], w = eau(t), tin = Math.round(((w + 1.2 * t) / 2.2) * 10) / 10;
      kwh += Math.max(0, w - 20) * 1.6;
      li.querySelector('b').textContent = fr(tin.toFixed(1)) + '°'; li.querySelector('small').textContent = `${t}° dehors`;
      li.className = tin < 19 ? 'froid' : tin > 21 ? 'chaud' : 'ok'; if (tin >= 19 && tin <= 21) ok++;
    });
    const ideal = J.reduce((s, [, t]) => s + Math.max(0, 44 - 1.2 * t - 20) * 1.6, 0);
    const surplus = Math.round((kwh / ideal - 1) * 100);
    msg.textContent = ok === 7 ? `Sept jours sur sept entre 19 et 21 °C${surplus > 2 ? `, mais ${surplus} % de gaz en trop : baissez un peu.` : '. C’est le réglage qu’on laisserait en partant.'}` : `${ok} jour${ok > 1 ? 's' : ''} sur 7 dans le confort. ${surplus > 0 ? `Et ${surplus} % de gaz en plus que nécessaire.` : 'Il fait trop froid les jours de gel : montez la pente.'}`;
  };
  [P, D].forEach((i) => i.addEventListener('input', upd)); upd();
})();
