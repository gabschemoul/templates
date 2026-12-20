// Poêles Chazal : éphéméride de l'hiver (1er novembre au 31 mars). Une page par jour, qu'on arrache.
(() => {
  const E = document.querySelector('[data-eph]'); if (!E) return;
  const pile = E.querySelector('[data-pile]');
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const CONSEILS = [
    ['Le bois', 'Brûlez du bois coupé il y a deux ans : moins de 20 % d’humidité, il chauffe deux fois plus.'],
    ['L’allumage', 'Allumez par le haut : grosses bûches en bas, petit bois et allume-feu dessus. Moins de fumée, plus vite chaud.'],
    ['La vitre', 'Une vitre noire, c’est un feu qui manque d’air. Ouvrez l’arrivée d’air un quart d’heure.'],
    ['Le cendrier', 'Videz le cendrier tous les deux jours, mais laissez un lit de cendre sur la sole : il protège la fonte.'],
    ['La nuit', 'Le soir, une grosse bûche de chêne et l’air à moitié fermé : le poêle tient jusqu’au matin.'],
    ['Le ramonage', 'Le ramonage de mi-saison, c’est maintenant. Le certificat se garde pour l’assurance.'],
    ['Le stock', 'Rentrez trois jours de bois à l’intérieur : il sèche encore et brûle mieux.'],
    ['Le joint', 'Glissez une feuille de papier dans la porte fermée. Si elle glisse, le joint est fatigué.'],
    ['La chaleur', 'Un ventilateur de poêle posé dessus pousse l’air chaud vers les autres pièces, sans électricité.'],
    ['Le conduit', 'Une odeur de fumée dans la pièce au démarrage ? Le conduit tire mal à froid : préchauffez avec du papier.'],
    ['Les granulés', 'Gardez les sacs de granulés au sec et loin du mur : ils prennent l’humidité en quelques jours.'],
    ['Le redoux', 'Par temps doux, faites des petits feux vifs plutôt qu’un feu couvant qui encrasse le conduit.'],
  ];
  // températures moyennes de saison à Saint-Étienne (environ 500 m d'altitude) : minimum vers le 15 janvier
  const meteo = (d) => {
    const j = (d - debut) / 864e5; // jours depuis le 1er novembre
    const moy = 2.4 + 5.2 * Math.pow(Math.abs(j - 76) / 76, 1.3); // de 7,6 °C début novembre à 2,4 °C mi-janvier
    const vari = Math.sin(j * 1.7) * 1.8 + Math.sin(j * .61) * 1.4; // fluctuation régulière, identique à chaque visite
    return Math.round((moy + vari) * 10) / 10;
  };
  const annee = (() => { const n = new Date(); return n.getMonth() >= 6 ? n.getFullYear() : n.getFullYear() - 1; })();
  const debut = new Date(annee, 10, 1), fin = new Date(annee + 1, 2, 31);
  const jours = []; for (let d = new Date(debut); d <= fin; d.setDate(d.getDate() + 1)) jours.push(new Date(d));
  const aujourdhui = () => { const n = new Date(); n.setHours(0, 0, 0, 0); const i = jours.findIndex((d) => d.getTime() === n.getTime()); return i < 0 ? 0 : i; };
  let i = aujourdhui();
  const fr = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const page = (k) => {
    const d = jours[k], t = meteo(d), bois = Math.max(4, (18 - t) * 1.25); // kg de bois par jour, maison de 100 m² correctement isolée
    const c = CONSEILS[k % CONSEILS.length], flammes = Math.max(2, Math.min(7, Math.round((18 - t) / 2.5)));
    const el = document.createElement('div');
    el.className = 'page' + (d.getDay() === 0 ? ' dim' : '');
    el.innerHTML = `<p class="pg-mois">${MOIS[d.getMonth()]} ${d.getFullYear()}</p><p class="pg-j">${d.getDate()}</p><div><p class="pg-sem">${JOURS[d.getDay()]}</p><dl class="pg-info"><div><dt>Dehors</dt><dd>${fr(t)} °C</dd></div><div><dt>Bois du jour</dt><dd>${fr(Math.round(bois))} kg</dd></div></dl><div class="pg-flamme" aria-hidden="true">${Array.from({ length: flammes }, (_, n) => `<i style="height:${18 + ((n * 7 + k) % 5) * 4}px"></i>`).join('')}</div></div><p class="pg-conseil"><strong>${c[0]}</strong>${c[1]}</p>`;
    el.setAttribute('aria-label', `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]} : ${fr(t)} degrés, ${fr(Math.round(bois))} kilos de bois. ${c[1]}`);
    return el;
  };
  const show = () => { pile.querySelectorAll('.page:not(.part)').forEach((p) => p.remove()); pile.appendChild(page(i)); };
  const arracher = () => {
    if (i >= jours.length - 1) return;
    const cur = pile.querySelector('.page:not(.part)');
    i++; pile.insertBefore(page(i), cur);
    cur.classList.add('part'); cur.addEventListener('animationend', () => cur.remove(), { once: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) cur.remove();
  };
  E.querySelector('[data-suiv]').addEventListener('click', arracher);
  E.querySelector('[data-prec]').addEventListener('click', () => { if (i > 0) { i--; show(); } });
  E.querySelector('[data-auj]').addEventListener('click', () => { i = aujourdhui(); show(); });
  // glisser la page vers le bas pour l'arracher
  let y0 = null;
  pile.addEventListener('pointerdown', (e) => { y0 = e.clientY; });
  pile.addEventListener('pointerup', (e) => { if (y0 !== null && e.clientY - y0 > 40) arracher(); y0 = null; });
  show();
})();
