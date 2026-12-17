// Ébénisterie Roumanille : la salle d'exposition. Rail de cinq meubles (défilement horizontal), bascule arrivée / départ.
(() => {
  const S = document.querySelector('[data-salle]'); if (!S) return;
  const rail = S.querySelector('[data-rail]'), ex = [...rail.querySelectorAll('.ex')], pos = S.querySelector('[data-pos]');
  const cur = () => Math.round(rail.scrollLeft / rail.clientWidth);
  const aller = (i) => { i = Math.max(0, Math.min(ex.length - 1, i)); rail.scrollTo({ left: i * rail.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  S.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => aller(cur() + +b.dataset.d)));
  rail.addEventListener('scroll', () => { pos.textContent = `${cur() + 1} / ${ex.length}`; }, { passive: true });
  rail.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { aller(cur() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { aller(cur() - 1); e.preventDefault(); } });
  const etats = [...S.querySelectorAll('[data-e]')];
  const poser = (e) => { ex.forEach((x) => (x.dataset.etat = e)); etats.forEach((b) => b.setAttribute('aria-checked', String(b.dataset.e === e))); };
  etats.forEach((b, i) => {
    b.addEventListener('click', () => poser(b.dataset.e));
    b.addEventListener('keydown', (e) => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return; const n = etats[1 - i]; n.focus(); poser(n.dataset.e); e.preventDefault(); });
  });
})();
