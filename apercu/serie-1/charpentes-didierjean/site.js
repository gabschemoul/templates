// Épure : survol ou clic sur une pièce (dessin ou liste) pour la hachurer et la nommer ; défilement automatique des pièces au départ.
(() => {
  const fig = document.querySelector('.ferme'); if (!fig) return;
  const pieces = [...fig.querySelectorAll('.piece')], btns = [...fig.querySelectorAll('[data-p]')];
  let lock = null;
  const on = (name) => { pieces.forEach((p) => p.classList.toggle('is-on', p.dataset.piece === name)); btns.forEach((b) => { b.classList.toggle('is-on', b.dataset.p === name); b.setAttribute('aria-pressed', String(b.dataset.p === name)); }); };
  btns.forEach((b) => {
    b.addEventListener('mouseenter', () => on(b.dataset.p));
    b.addEventListener('focus', () => on(b.dataset.p));
    b.addEventListener('click', () => { lock = lock === b.dataset.p ? null : b.dataset.p; on(lock); });
    b.addEventListener('mouseleave', () => on(lock));
  });
  pieces.forEach((p) => { p.addEventListener('mouseenter', () => on(p.dataset.piece)); p.addEventListener('mouseleave', () => on(lock)); p.addEventListener('click', () => { lock = p.dataset.piece; on(lock); }); });
  // tour automatique une fois le tracé fini, interrompu dès qu’on touche
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let i = 0, stop = false; fig.addEventListener('pointerenter', () => (stop = true), { once: true });
  setTimeout(function tour() { if (stop || lock) return; on(btns[i % btns.length].dataset.p); i++; if (i <= btns.length) setTimeout(tour, 1300); else on(null); }, 3200);
})();
