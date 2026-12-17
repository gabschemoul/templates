// Mini-jeu « Chasse aux veilles » : 20 secondes pour éteindre les appareils en veille ; euros économisés par an (0,20 €/kWh).
(() => {
  const box = document.querySelector('[data-jeu]'); if (!box) return;
  const I = {
    tv: '<rect x="3" y="5" width="24" height="15" rx="2"/><path d="M11 25h8M15 20v5"/>',
    box: '<rect x="4" y="12" width="22" height="8" rx="2"/><path d="M9 12l-3-6M21 12l3-6"/>',
    console: '<rect x="5" y="9" width="20" height="12" rx="6"/><circle cx="11" cy="15" r="1.5"/><path d="M19 13v4M17 15h4"/>',
    micro: '<rect x="3" y="7" width="24" height="16" rx="2"/><rect x="6" y="10" width="13" height="10"/><path d="M22 11v1M22 15v1"/>',
    chargeur: '<rect x="9" y="4" width="12" height="22" rx="3"/><path d="M13 8h4"/>',
    lavelinge: '<rect x="5" y="3" width="20" height="24" rx="2"/><circle cx="15" cy="16" r="6"/><path d="M8 7h4"/>',
    ordi: '<rect x="5" y="6" width="20" height="13" rx="1"/><path d="M2 23h26"/>',
    enceinte: '<rect x="9" y="3" width="12" height="24" rx="3"/><circle cx="15" cy="18" r="4"/><circle cx="15" cy="9" r="2"/>',
    cafe: '<path d="M7 9h14v12a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4Z"/><path d="M21 12h3v5h-3"/>',
    imprimante: '<rect x="4" y="11" width="22" height="10" rx="2"/><path d="M9 11V5h12v6M9 18h12v7H9Z"/>',
  };
  const P = [
    ['Séjour', [['tv', 'Télévision', 12], ['box', 'Box internet', 14], ['console', 'Console', 11], ['enceinte', 'Barre de son', 6]]],
    ['Cuisine', [['micro', 'Micro-ondes', 3], ['cafe', 'Cafetière', 4]]],
    ['Bureau', [['ordi', 'Ordinateur', 5], ['imprimante', 'Imprimante', 4], ['chargeur', 'Chargeur', 1]]],
    ['Buanderie', [['lavelinge', 'Lave-linge', 2]]],
  ];
  const m = box.querySelector('[data-maison]');
  P.forEach(([nom, apps]) => {
    const p = document.createElement('div'); p.className = 'piece'; p.innerHTML = `<span class="piece-n">${nom}</span>`;
    apps.forEach(([k, n, w]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'app'; b.dataset.w = w; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${n}, ${w} W en veille`); b.innerHTML = `<svg viewBox="0 0 30 30" aria-hidden="true">${I[k]}</svg>${n}`; p.appendChild(b); });
    m.appendChild(p);
  });
  const apps = [...m.querySelectorAll('.app')], total = apps.reduce((s, a) => s + +a.dataset.w, 0);
  const T = box.querySelector('[data-t]'), E = box.querySelector('[data-eco]'), msg = box.querySelector('.v-msg'), go = box.querySelector('[data-go]');
  const euros = (w) => Math.round(w * 8760 / 1000 * 0.2);
  let run = false, t = 20, timer = null;
  const fin = (gagne) => {
    run = false; clearInterval(timer); go.textContent = 'Rejouer';
    const off = apps.filter((a) => a.classList.contains('off')).reduce((s, a) => s + +a.dataset.w, 0);
    msg.textContent = gagne ? `Tout est éteint en ${20 - t < 1 ? 'moins d’une seconde' : 20 - t === 1 ? '1 seconde' : (20 - t) + ' secondes'} : ${total} W de veilles, ${euros(total)} € par an. Une prise commandée le fait d’un seul geste.` : `Temps écoulé : ${off} W éteints sur ${total}. Il en reste ${euros(total - off)} € par an qui partent la nuit.`;
  };
  apps.forEach((a) => a.addEventListener('click', () => {
    if (!run) { msg.textContent = 'Cliquez d’abord sur « Commencer ».'; return; }
    if (a.classList.contains('off')) return;
    a.classList.add('off'); a.setAttribute('aria-pressed', 'true');
    E.textContent = euros(apps.filter((x) => x.classList.contains('off')).reduce((s, x) => s + +x.dataset.w, 0));
    if (apps.every((x) => x.classList.contains('off'))) fin(true);
  }));
  go.addEventListener('click', () => {
    apps.forEach((a) => { a.classList.remove('off'); a.setAttribute('aria-pressed', 'false'); });
    t = 20; T.textContent = t; E.textContent = 0; run = true; go.textContent = 'Recommencer'; msg.textContent = 'Allez-y : chaque lumière rouge est un appareil en veille.';
    clearInterval(timer); timer = setInterval(() => { t--; T.textContent = t; if (t <= 0) fin(false); }, 1000);
  });
})();
