// Vitrerie Ottaviani : prendre six cotes dans une feuillure qui n'est pas d'équerre, puis commander la bonne vitre.
(() => {
  const jeu = document.querySelector('[data-jeu]'); if (!jeu) return;
  const svg = jeu.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  const F = [
    { l: [612, 609, 614], h: [823, 826, 821], nom: 'Fenêtre de cuisine, rue Saint-Antoine' },
    { l: [458, 455, 457], h: [1102, 1098, 1100], nom: 'Porte-fenêtre étroite, place de la Castre' },
    { l: [736, 741, 739], h: [604, 601, 606], nom: 'Imposte au-dessus d’une porte, rue du Suquet' },
  ];
  const fenEl = jeu.querySelector('[data-fen]'), scEl = jeu.querySelector('[data-score]'), msg = jeu.querySelector('[data-msg]');
  const choix = jeu.querySelector('[data-choix]'), cc = choix.querySelector('.ct-c'), suiv = jeu.querySelector('[data-suiv]');
  const bm = [...jeu.querySelectorAll('[data-m]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, score = 0, faits = new Set(), g = null;
  // coins de la feuillure, déformés pour montrer le défaut d'équerre
  const coins = (f) => { const L = (f.l[0] + f.l[2]) / 2, H = (f.h[0] + f.h[2]) / 2, k = 2.2; return { tl: [100 - (f.l[0] - L) * k, 80 - (f.h[0] - H) * k], tr: [340 + (f.l[0] - L) * k, 80 - (f.h[2] - H) * k], br: [340 + (f.l[2] - L) * k, 330 + (f.h[2] - H) * k], bl: [100 - (f.l[2] - L) * k, 330 + (f.h[0] - H) * k] }; };
  const dessine = () => {
    svg.textContent = ''; const f = F[i], c = coins(f);
    el('rect', { class: 'ct-mur', x: 0, y: 0, width: 440, height: 400 });
    el('rect', { class: 'ct-cadre', x: 52, y: 36, width: 336, height: 340, rx: 4 });
    el('polygon', { class: 'ct-feuil', points: [c.tl, c.tr, c.br, c.bl].map((p) => p.join(',')).join(' ') });
    el('polygon', { class: 'ct-jour', points: [c.tl, c.tr, c.br, c.bl].map(([x, y]) => [x + (x < 220 ? 8 : -8), y + (y < 200 ? 8 : -8)].join(',')).join(' ') });
    g = el('g', { class: 'ct-mesures' });
    fenEl.textContent = `Fenêtre ${i + 1} sur 3 · ${f.nom}`;
  };
  const mesure = (m) => {
    const f = F[i], c = coins(f), axe = m[0], n = +m[1];
    if (faits.has(m)) return; faits.add(m);
    if (axe === 'l') { const y = 100 + n * 115, xl = c.tl[0] + (c.bl[0] - c.tl[0]) * (y - 80) / 250, xr = c.tr[0] + (c.br[0] - c.tr[0]) * (y - 80) / 250; el('line', { class: 'mt', x1: xl, y1: y, x2: xr, y2: y }, g); const t = el('text', { class: 'mt-t', x: n === 1 ? 168 : 220, y: y - 8, 'text-anchor': 'middle' }, g); t.textContent = f.l[n] + ' mm'; }
    else { const x = 125 + n * 95, yt = c.tl[1] + (c.tr[1] - c.tl[1]) * (x - 100) / 240, yb = c.bl[1] + (c.br[1] - c.bl[1]) * (x - 100) / 240; el('line', { class: 'mt', x1: x, y1: yt, x2: x, y2: yb }, g); const ty = n === 1 ? 268 : 160; const t = el('text', { class: 'mt-t', x: x + 6, y: ty, transform: `rotate(-90 ${x + 6} ${ty})`, 'text-anchor': 'middle' }, g); t.textContent = f.h[n] + ' mm'; }
    bm.find((b) => b.dataset.m === m).setAttribute('aria-pressed', 'true');
    msg.textContent = `${axe === 'l' ? 'Largeur' : 'Hauteur'} ${bm.find((b) => b.dataset.m === m).textContent} : ${axe === 'l' ? f.l[n] : f.h[n]} mm.` + (faits.size < 6 ? ` Encore ${6 - faits.size} mesure${6 - faits.size > 1 ? 's' : ''}.` : ' Toutes les cotes sont prises.');
    if (faits.size === 6) proposer();
  };
  const proposer = () => {
    const f = F[i], ml = Math.min(...f.l), mh = Math.min(...f.h), Ml = Math.max(...f.l), Mh = Math.max(...f.h);
    const opts = [['bon', ml - 3, mh - 3], ['juste', ml, mh], ['grand', Ml, Mh], ['petit', ml - 11, mh - 11]];
    const ordre = [[1, 3, 0, 2], [2, 0, 3, 1], [0, 2, 1, 3]][i];
    cc.innerHTML = ordre.map((k) => `<button type="button" data-o="${opts[k][0]}">${opts[k][1]} × ${opts[k][2]} mm</button>`).join('');
    choix.hidden = false;
    cc.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => commander(b.dataset.o)));
  };
  const TXT = { bon: 'La vitre entre, avec un millimètre et demi de jeu de chaque côté pour le mastic. Bien mesuré.', juste: 'Coupée à la cote exacte, sans jeu : elle bute sur la feuillure et ne rentre pas sans forcer. Il faut toujours retirer le jeu de pose.', grand: 'Trop grande : vous avez gardé la plus grande cote, sans jeu. La vitre bute là où la feuillure est la plus étroite.', petit: 'Trop petite : on voit le jour tout autour, le mastic ne tiendra pas. Retirez seulement le jeu de pose.' };
  const commander = (o) => {
    cc.querySelectorAll('button').forEach((b) => (b.disabled = true));
    const c = coins(F[i]), ok = o === 'bon';
    const ins = { bon: 4, juste: 0, grand: -6, petit: 16 }[o];
    const vit = el('polygon', { class: 'ct-vitre ' + o, points: [c.tl, c.tr, c.br, c.bl].map(([x, y]) => [x + (x < 220 ? ins : -ins), y + (y < 200 ? ins : -ins)].join(',')).join(' ') });
    vit.style.setProperty('--y', o === 'grand' || o === 'juste' ? '-18px' : '0px');
    if (!reduce) { vit.classList.add('entre'); }
    if (ok) score++;
    scEl.textContent = `${score} vitre${score > 1 ? 's' : ''} posée${score > 1 ? 's' : ''}`;
    msg.textContent = TXT[o]; msg.className = 'ct-msg ' + (ok ? 'ok' : 'ko');
    if (i < F.length - 1) { suiv.hidden = false; suiv.textContent = 'Fenêtre suivante'; }
    else { suiv.hidden = false; suiv.textContent = 'Recommencer'; msg.textContent += ` ${score} vitre${score > 1 ? 's' : ''} sur 3.` + (score === 3 ? ' Vous pouvez venir couper du verre rue Hoche.' : ' La plus petite cote, moins le jeu : c’est toute la règle.'); }
  };
  const charge = () => { faits = new Set(); bm.forEach((b) => b.setAttribute('aria-pressed', 'false')); choix.hidden = true; suiv.hidden = true; msg.className = 'ct-msg'; msg.textContent = 'Prenez les six mesures avant de commander.'; dessine(); };
  bm.forEach((b) => b.addEventListener('click', () => mesure(b.dataset.m)));
  suiv.addEventListener('click', () => { if (i < F.length - 1) i++; else { i = 0; score = 0; scEl.textContent = '0 vitre posée'; } charge(); });
  charge();
})();

// La vitrine horizontale : le défilement vertical fait avancer la piste de côté, sur grand écran seulement.
(() => {
  const sec = document.querySelector('[data-hz]'); if (!sec) return;
  const vue = sec.querySelector('.hz-vue'), piste = sec.querySelector('.hz-piste'), bar = sec.querySelector('[data-hzbar]'), num = sec.querySelector('[data-hzn]');
  const vitres = [...piste.children];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const grand = matchMedia('(min-width: 1000px) and (min-height: 640px)');
  let actif = false, course = 0;
  const mesure = () => {
    actif = grand.matches && !reduce;
    sec.classList.toggle('hz-on', actif);
    if (!actif) { sec.style.height = ''; piste.style.transform = ''; return; }
    course = Math.max(0, piste.scrollWidth - vue.clientWidth);
    sec.style.height = (course + vue.clientHeight) + 'px';
    maj();
  };
  const maj = () => {
    if (!actif) return;
    const r = sec.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / Math.max(1, sec.offsetHeight - vue.clientHeight)));
    piste.style.transform = `translate3d(${-p * course}px, 0, 0)`;
    bar.style.width = (p * 100) + '%';
    const x = p * course + vue.clientWidth / 2; let k = 0; vitres.forEach((v, i) => { if (v.offsetLeft <= x) k = i; });
    num.textContent = `Vitre ${k + 1} sur ${vitres.length}`;
  };
  // au clavier, la vitre qui reçoit le focus vient à l'écran
  piste.addEventListener('focusin', (e) => {
    if (!actif) return;
    const v = e.target.closest('.vitre'); if (!v) return;
    const top = sec.getBoundingClientRect().top + scrollY + (course ? Math.min(1, v.offsetLeft / course) : 0) * (sec.offsetHeight - vue.clientHeight);
    scrollTo({ top, behavior: 'auto' });
  });
  addEventListener('scroll', maj, { passive: true });
  addEventListener('resize', mesure); grand.addEventListener('change', mesure); addEventListener('load', mesure);
  mesure();
})();
