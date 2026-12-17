// Surprise : on descend dans un conduit de cheminée au défilement. Le ciel et le toit remontent, puis les briques défilent ;
// une couche de suie (canvas) est effacée par le hérisson au fur et à mesure ; un compteur de profondeur va jusqu’à 9 m.
(() => {
  const sec = document.querySelector('.conduit'); if (!sec) return;
  const ciel = sec.querySelector('.cd-ciel'), tube = sec.querySelector('.cd-tube'), br = sec.querySelector('[data-briques]');
  const cv = sec.querySelector('[data-suie]'), ctx = cv.getContext('2d'), her = sec.querySelector('[data-her]'), mEl = sec.querySelector('[data-m]');
  let W = 0, H = 0;
  const tex = document.createElement('canvas'), tx = tex.getContext('2d'), TH = 900;
  const size = () => {
    W = cv.width = tube.clientWidth; H = cv.height = tube.clientHeight; tex.width = W; tex.height = TH;
    tx.fillStyle = '#0c0c0c'; tx.fillRect(0, 0, W, TH);
    for (let i = 0; i < 320; i++) { tx.fillStyle = `rgba(${40 + Math.random() * 30},${30 + Math.random() * 20},20,${Math.random() * .5})`; tx.beginPath(); tx.arc(Math.random() * W, Math.random() * TH, 4 + Math.random() * 22, 0, 7); tx.fill(); }
    upd();
  };
  const feu = sec.querySelector('.cd-feu');
  const upd = () => {
    const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight, p = Math.max(0, Math.min(1, -r.top / Math.max(1, total)));
    const a = Math.min(1, p / .15);
    ciel.style.transform = `translateY(${-a * 100}%)`; tube.style.opacity = a;
    const d = Math.max(0, (p - .12) / .88), by = d * 2400;
    br.style.setProperty('--by', `${-by}px`);
    mEl.textContent = (d * 9).toFixed(1).replace('.', ',');
    // suie qui défile avec les briques, effacée au-dessus du hérisson
    ctx.clearRect(0, 0, W, H);
    const yH = H * .42 + 75, off = by % TH;
    for (let y = -off; y < H; y += TH) ctx.drawImage(tex, 0, y);
    ctx.clearRect(0, 0, W, yH);
    her.style.opacity = d > .97 ? 0 : 1;
    const f = Math.max(0, (d - .85) / .15); if (feu) feu.style.opacity = f; cv.style.opacity = 1 - f;
  };
  addEventListener('resize', size);
  addEventListener('scroll', upd, { passive: true }); size();
})();
