// Surprise : l’accueil est un poste de radio. On règle la fréquence (bouton à tourner, molette, flèches, ou boutons de station) ;
// l’œil magique s’allume près d’une station et l’émission correspondante s’affiche. Friture optionnelle (son coupé par défaut).
(() => {
  const R = document.querySelector('[data-radio]'); if (!R) return;
  const ech = R.querySelector('[data-echelle]'), aig = R.querySelector('[data-aig]'), oeil = R.querySelector('[data-oeil]');
  const btn = R.querySelector('[data-bouton]'), sts = R.querySelector('[data-stations]'), emi = document.querySelector('[data-emission]'), sonB = document.querySelector('[data-son]');
  const ST = [
    [14, 'Dépannage', '94,2', 'Plus de courant, un disjoncteur qui saute : on vient dans la journée au Havre. Déplacement et première heure, 89 €.', 'prestations/depannage/', 'Le dépannage'],
    [29, 'Tableau', '97,8', 'Un tableau à fusibles se remplace en une journée : différentiels 30 mA, circuits étiquetés, schéma dans la porte.', 'prestations/tableau/', 'Le tableau électrique'],
    [44, 'Perret', '101,1', 'Les appartements du centre reconstruit ont des plinthes et corniches creuses : on y repasse les câbles sans saigner le béton.', 'prestations/renovation/', 'La rénovation'],
    [59, 'Borne', '103,6', 'Une borne de 7 kW recharge une voiture en une nuit. Julie est qualifiée IRVE, la pose prend une demi-journée.', 'prestations/borne/', 'La borne de recharge'],
    [74, 'Tarifs', '105,9', 'Les prix sont affichés avant qu’on vienne : dépannage, tableau, mise en sécurité, rénovation au mètre carré.', 'tarifs/', 'Tous les tarifs'],
    [89, 'Contact', '107,4', `Pour prendre l’antenne : ${document.querySelector('.h-tel')?.textContent || ''}, du lundi au samedi. Ou laissez un message, on rappelle dans la journée.`, 'contact/', 'Nous écrire'],
  ];
  for (let f = 0; f <= 100; f += 2.5) { const i = document.createElement('i'); i.style.left = f + '%'; if (f % 10 === 0) i.className = 'g'; ech.appendChild(i); }
  for (let f = 10; f <= 90; f += 20) { const s = document.createElement('span'); s.style.left = f + '%'; s.textContent = (88 + f * .2).toFixed(0); ech.appendChild(s); }
  ST.forEach(([f, n], k) => {
    const b = document.createElement('b'); b.style.left = f + '%'; b.textContent = n; ech.appendChild(b);
    const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = n; bt.setAttribute('aria-pressed', 'false'); bt.addEventListener('click', () => glide(f)); sts.appendChild(bt);
  });
  let pos = 8, cur = -1, audio = null, noise = null, gain = null, son = false;
  const set = (p) => {
    pos = Math.max(2, Math.min(98, p)); aig.style.left = pos + '%'; btn.style.transform = `rotate(${pos * 5.4}deg)`; btn.setAttribute('aria-valuenow', Math.round(pos));
    let best = -1, d = 99; ST.forEach(([f], k) => { const dd = Math.abs(f - pos); if (dd < d) { d = dd; best = k; } });
    const sig = Math.max(0, 1 - d / 5); oeil.style.setProperty('--sig', sig.toFixed(2));
    if (gain) gain.gain.value = son ? (1 - sig) * .05 : 0;
    const k = sig > .55 ? best : -1;
    if (k !== cur) {
      cur = k; [...sts.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
      if (k < 0) { emi.className = 'emission friture'; emi.innerHTML = '<p>… friture …</p><p>Continuez de tourner le bouton.</p>'; }
      else { const [, n, mhz, t, href, lien] = ST[k]; emi.className = 'emission'; emi.innerHTML = `<p class="em-f">${mhz} MHz · ${n}</p><h2>${lien}</h2><p>${t}</p><a href="${href}">${lien}, la suite</a>`; }
    }
  };
  let anim;
  const glide = (to) => { cancelAnimationFrame(anim); const step = () => { const d = to - pos; if (Math.abs(d) < .2) return set(to); set(pos + d * .18); anim = requestAnimationFrame(step); }; step(); };
  // bouton : glisser en tournant
  let drag = null;
  btn.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, p: pos }; btn.setPointerCapture(e.pointerId); });
  btn.addEventListener('pointermove', (e) => { if (drag) set(drag.p + (e.clientX - drag.x) * .25); });
  btn.addEventListener('pointerup', () => (drag = null));
  btn.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); set(pos + 1.5); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); set(pos - 1.5); } });
  btn.addEventListener('wheel', (e) => { e.preventDefault(); set(pos + (e.deltaY > 0 ? 1.2 : -1.2)); }, { passive: false });
  R.querySelector('.ra-cadran').addEventListener('click', (e) => { const r = e.currentTarget.getBoundingClientRect(); glide((e.clientX - r.left) / r.width * 100); });
  sonB.addEventListener('click', () => {
    son = !son; sonB.setAttribute('aria-pressed', String(son)); sonB.textContent = son ? 'Son : friture' : 'Son : coupé';
    if (son && !audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)(); const buf = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noise = audio.createBufferSource(); noise.buffer = buf; noise.loop = true; gain = audio.createGain(); noise.connect(gain).connect(audio.destination); noise.start();
    }
    set(pos);
  });
  set(8);
  // à l’arrivée, l’aiguille balaie jusqu’à la première station
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => glide(14), 600); else set(14);
})();
