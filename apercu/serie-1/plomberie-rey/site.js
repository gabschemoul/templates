// Mini-jeu « À l’écoute de la fuite » : une fuite cachée, un micro qui suit la souris, le doigt ou les flèches ;
// le signal (et un bip optionnel) monte près de la fuite ; on ouvre là où c’est le plus fort.
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const mur = box.querySelector('.j-mur'), mic = box.querySelector('.j-micro');
  const meter = box.querySelector('[data-meter]'), db = box.querySelector('[data-db]'), msg = box.querySelector('.j-msg'), casse = box.querySelector('[data-casse]');
  const btnSon = box.querySelector('[data-son]');
  let leak, pos = { x: .5, y: .5 }, broken = 0, found = false, audio = null, osc = null, gain = null, son = false;
  const reset = () => {
    leak = { x: .1 + Math.random() * .8, y: .12 + Math.random() * .76 }; broken = 0; found = false; casse.textContent = '0';
    mur.querySelectorAll('.j-trou').forEach((t) => t.remove());
    msg.textContent = 'Promenez le micro sur le mur. Quand le signal est au maximum, ouvrez.'; update();
  };
  const dist = () => Math.hypot((pos.x - leak.x) * 1.33, pos.y - leak.y);
  const update = () => {
    mic.style.left = pos.x * 100 + '%'; mic.style.top = pos.y * 100 + '%';
    const s = Math.max(0, 1 - dist() / .75) ** 2.2;
    mic.style.setProperty('--s', s.toFixed(2)); meter.style.width = (s * 100).toFixed(0) + '%'; db.textContent = Math.round(s * 62) + ' dB';
    if (gain) { gain.gain.value = son ? .04 + s * .1 : 0; osc.frequency.value = 180 + s * 900; }
  };
  const setPos = (e) => { const r = mur.getBoundingClientRect(); pos = { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; update(); };
  mur.addEventListener('pointermove', setPos);
  mur.addEventListener('pointerdown', (e) => { setPos(e); if (e.pointerType === 'mouse') open(); });
  mur.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[e.key];
    if (k) { e.preventDefault(); pos = { x: Math.min(1, Math.max(0, pos.x + k[0])), y: Math.min(1, Math.max(0, pos.y + k[1])) }; update(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
  const open = () => {
    if (found) return;
    const t = document.createElement('span'); t.className = 'j-trou';
    const cx = (Math.floor(pos.x * 8) + .5) / 8, cy = (Math.floor(pos.y * 6) + .5) / 6;
    t.style.left = cx * 100 + '%'; t.style.top = cy * 100 + '%'; mur.appendChild(t);
    if (Math.floor(leak.x * 8) === Math.floor(pos.x * 8) && Math.floor(leak.y * 6) === Math.floor(pos.y * 6)) {
      found = true; t.classList.add('ok');
      msg.textContent = broken === 0 ? 'Trouvée du premier coup. Un seul carreau à reposer : c’est notre métier.' : `Trouvée, après ${broken} carreau${broken > 1 ? 'x' : ''} cassé${broken > 1 ? 's' : ''} pour rien. Avec le gaz traceur, on l’aurait eue du premier coup.`;
    } else { broken++; casse.textContent = broken; msg.textContent = dist() < .25 ? 'Pas loin : le signal est fort, cherchez à côté.' : 'Carreau cassé pour rien. Écoutez mieux le signal.'; }
  };
  box.querySelector('[data-ouvrir]').addEventListener('click', open);
  box.querySelector('[data-new]').addEventListener('click', reset);
  btnSon.addEventListener('click', () => {
    son = !son; btnSon.setAttribute('aria-pressed', String(son)); btnSon.textContent = son ? 'Son : activé' : 'Son : coupé';
    if (son && !audio) { audio = new (window.AudioContext || window.webkitAudioContext)(); osc = audio.createOscillator(); gain = audio.createGain(); osc.type = 'sine'; osc.connect(gain).connect(audio.destination); gain.gain.value = 0; osc.start(); }
    update();
  });
  reset();
})();
