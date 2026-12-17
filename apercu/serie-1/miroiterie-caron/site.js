// Vitres en coupe : la composition s’affiche au survol, au focus ou au toucher.
(() => {
  const vitres = document.querySelectorAll('.vitre'), lect = document.querySelector('.v-lect'); if (!lect) return;
  const def = lect.textContent;
  vitres.forEach((v) => {
    const on = () => { vitres.forEach((x) => x.classList.toggle('is-on', x === v)); lect.textContent = v.dataset.v; };
    v.addEventListener('mouseenter', on); v.addEventListener('focus', on); v.addEventListener('click', on);
  });
  document.querySelector('.vitres').addEventListener('mouseleave', () => { vitres.forEach((x) => x.classList.remove('is-on')); lect.textContent = def; });
})();
