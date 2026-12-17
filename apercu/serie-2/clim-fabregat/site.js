// Clim Fabregat : une journée de juillet (8 h à 20 h) en 36 secondes. Volets et climatisation pour tenir 24 à 27 °C.
(() => {
  const J = document.querySelector('[data-jeu]'); if (!J) return;
  const svg = J.querySelector('svg');
  const sol = svg.querySelector('.j-soleil'), ray = svg.querySelector('.j-rayon'), vol = svg.querySelector('.j-volet');
  const tEl = J.querySelector('[data-t]'), hEl = J.querySelector('[data-h]'), cur = J.querySelector('[data-cur]'), res = J.querySelector('[data-res]');
  const bVol = J.querySelector('[data-vol]'), bClim = [...J.querySelectorAll('[data-clim]')], go = J.querySelector('[data-go]');
  const DUREE = 36; // secondes réelles pour 12 heures
  const fmt1 = (x) => x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  let s; // état
  const reset = () => { s = { h: 8, T: 26, volets: false, clim: 0, kwh: 0, ok: 0, run: false, last: 0 }; draw(); };
  const Tout = (h) => 27 + 8 * Math.sin(Math.PI * (h - 8) / 14);
  const soleil = (h) => Math.max(0, Math.sin(Math.PI * (h - 11) / 9)); // fenêtre ouest-sud-ouest
  const drawVolet = () => {
    if (s.volets) {
      let h = '<rect x="250" y="110" width="120" height="150"/>';
      for (let y = 122; y < 260; y += 12) h += `<line x1="250" y1="${y}" x2="370" y2="${y}"/>`;
      vol.innerHTML = h;
    } else vol.innerHTML = '<rect x="226" y="110" width="22" height="150"/><rect x="372" y="110" width="22" height="150"/>';
  };
  const draw = () => {
    // soleil sur un arc à gauche du mur
    const a = (s.h - 8) / 12, x = 20 + a * 170, y = 300 - Math.sin(a * Math.PI) * 250;
    sol.setAttribute('cx', x); sol.setAttribute('cy', y);
    const S = soleil(s.h);
    ray.setAttribute('d', S > 0 && !s.volets ? `M${x} ${y} L250 110 L370 260 L${x + 10} ${y + 10} Z` : '');
    ray.style.opacity = S;
    const r = document.documentElement.style;
    r.setProperty('--ciel1', a < .5 ? '#8fd0f2' : `hsl(${200 - (a - .5) * 120} 70% ${74 - (a - .5) * 20}%)`);
    r.setProperty('--ciel2', a < .5 ? '#ffe2b8' : `hsl(${30 - (a - .5) * 20} 95% ${82 - (a - .5) * 22}%)`);
    drawVolet();
    tEl.textContent = `${fmt1(s.T)} °C`; tEl.classList.toggle('chaud', s.T > 27); tEl.classList.toggle('froid', s.T < 24);
    hEl.textContent = `${Math.floor(s.h)} h ${String(Math.floor((s.h % 1) * 60)).padStart(2, '0')} · dehors ${Math.round(Tout(s.h))} °C`;
    cur.style.left = `calc(${Math.max(0, Math.min(1, (s.T - 20) / 18)) * 100}% - 2px)`;
    J.dataset.clim = s.clim;
    bVol.setAttribute('aria-pressed', String(s.volets)); bVol.textContent = s.volets ? 'Fermés' : 'Ouverts';
    bClim.forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.clim === s.clim)));
  };
  const step = (now) => {
    if (!s.run) return;
    const dt = Math.min(.1, (now - s.last) / 1000); s.last = now;
    const dh = dt * 12 / DUREE; // heures de jeu écoulées
    const S = soleil(s.h);
    const gain = (s.volets ? .4 : 2.2) * S + .12 * (Tout(s.h) - s.T);
    const froid = [0, 1.1, 3.6][s.clim];
    s.T += (gain - froid) * dh;
    s.kwh += [0, .4, 1.1][s.clim] * dh;
    if (s.T >= 24 && s.T <= 27) s.ok += dh;
    s.h += dh;
    draw();
    if (s.h >= 20) return fin();
    requestAnimationFrame(step);
  };
  const fin = () => {
    s.run = false; go.textContent = 'Rejouer'; go.disabled = false;
    const pct = Math.round(s.ok / 12 * 100), eur = s.kwh * .25;
    const note = pct >= 90 && s.kwh < 6 ? 'Parfait : c’est exactement comme ça qu’on règle une clim.' : pct >= 90 ? 'Confort tenu, mais la clim a beaucoup tourné. Fermez les volets plus tôt.' : s.T > 27 ? 'La chambre a chauffé. Les volets fermés avant midi font la moitié du travail.' : 'Trop froid par moments : le mode fort n’est utile que pour rattraper.';
    res.innerHTML = `<strong>${pct} %</strong> de la journée entre 24 et 27 °C, <strong>${fmt1(s.kwh)} kWh</strong> consommés (environ ${fmt1(eur)} €). ${note}`;
  };
  go.addEventListener('click', () => {
    reset(); s.run = true; s.last = performance.now(); go.disabled = true; go.textContent = 'Journée en cours…';
    res.textContent = 'La journée commence. Il fait déjà 27 °C dehors.';
    requestAnimationFrame(step);
  });
  bVol.addEventListener('click', () => { s.volets = !s.volets; draw(); });
  bClim.forEach((b) => b.addEventListener('click', () => { s.clim = +b.dataset.clim; draw(); }));
  reset();
})();
