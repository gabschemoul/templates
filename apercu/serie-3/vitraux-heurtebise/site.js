// Vitraux Heurtebise : le vitrail sert de sommaire. Le médaillon de la partie lue s’allume, et sa lumière tombe sur la section.
(() => {
  const vt = document.querySelector('[data-vt]'); if (!vt) return;
  const secs = [...vt.querySelectorAll('.vs')];
  const liens = [...vt.querySelectorAll('.md, .vt-mini a')];
  const mini = vt.querySelector('.vt-mini');
  let actif = -1;
  const allume = (i) => {
    if (i === actif) return; actif = i;
    secs.forEach((s, k) => s.classList.toggle('on', k === i));
    liens.forEach((a) => { const on = +a.dataset.i === i; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    const m = mini && mini.querySelector('a.on');
    if (m && getComputedStyle(mini).display !== 'none') mini.scrollTo({ left: m.offsetLeft - 20, behavior: 'smooth' });
  };
  // la section active est celle qui passe sous la ligne aux 40 % de l’écran
  const suivre = () => {
    const y = innerHeight * .4; let i = -1;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top <= y) i = k; }); // la dernière section commencée
    if (i < 0) i = 0;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) { const last = secs.length - 1; if (secs[last].getBoundingClientRect().top < innerHeight) i = last; }
    if (i >= 0) allume(i);
  };
  addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', suivre); suivre();
  // les liens SVG n’ont pas tous le défilement doux : on le fait nous-mêmes
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  liens.forEach((a) => a.addEventListener('click', (e) => {
    const id = (a.getAttribute('href') || '').slice(1), cible = document.getElementById(id); if (!cible) return;
    e.preventDefault(); cible.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', '#' + id); allume(+a.dataset.i);
    setTimeout(() => { cible.setAttribute('tabindex', '-1'); cible.focus({ preventScroll: true }); }, reduce ? 0 : 500);
  }));
})();

// La casse : quatre façons de réparer le même pétale.
(() => {
  const rep = document.querySelector('[data-rep]'); if (!rep) return;
  const v = rep.querySelector('.rep-v'), t = rep.querySelector('[data-rep-t]');
  const TXT = {
    casse: 'Une fente en travers du pétale, un éclat parti sur le bord. L’eau va passer, la fente va s’allonger avec le gel. Il faut intervenir, mais pas forcément remplacer.',
    colle: 'Collage à la résine, sur la table, panneau démonté. On garde le verre d’origine et sa peinture, la fente devient un fil à peine visible. C’est ce qu’on fait sur un verre ancien ou peint.',
    plomb: 'Plomb de casse : un plomb très fin suit la fente et tient les deux morceaux. Solide, rapide, et honnête : on voit qu’il y a eu une réparation. Courant sur les vitraux d’église.',
    neuf: 'Verre neuf : on coupe un rouge de même teinte, choisi à la lumière parmi nos verres soufflés. Pour un verre uni, c’est souvent la meilleure solution. L’ancien est gardé et vous est rendu.',
  };
  rep.querySelectorAll('[data-e]').forEach((b) => b.addEventListener('click', () => {
    rep.querySelectorAll('[data-e]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    v.setAttribute('data-etat', b.dataset.e); t.textContent = TXT[b.dataset.e];
  }));
})();
