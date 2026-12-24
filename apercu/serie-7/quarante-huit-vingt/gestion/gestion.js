// Gestion du site : montures, agenda, horaires, équipe, prix, actualités, textes.
// B = brouillon (ce qu'on modifie), P = publié (ce que voit le public). Rien ne part en ligne sans « Publier ».
import { esc, typo, maj, JOURS, MOIS, SEMAINE, iso, deIso, plus, maintenant, dateLongue, dateCourte, heure, hhmm, mn, prix, ident, etat, plages, exception, feries, creneaux, faitImg } from '../outils.mjs';
import { liste, ajoute, change, efface } from '../agenda.mjs';
import { range, prend, vide, adresses, envoyees } from '../photos-envoyees.mjs';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], clone = (o) => JSON.parse(JSON.stringify(o));
const D = document.body.dataset, cle = D.cms, API = D.api || '', app = $('.app'), plan = $('.plan'), canal = 'BroadcastChannel' in window ? new BroadcastChannel(cle) : { postMessage() {} };
let B, P, base, dims, S, version = '', section = 'jour', ouvert = null, filtre = '', rayon = '', jour = iso(maintenant()), agenda = [], URLS = {}, page = '';
const T = () => maintenant(), pluriel = (n, a, b) => `${n} ${n > 1 ? b : a}`;
const lisChemin = (o, c) => c.split('.').reduce((x, k) => x?.[k], o), poseChemin = (o, c, v) => { const k = c.split('.'), d = k.pop(); k.reduce((x, y) => (x[y] ??= {}), o)[d] = v; };

/* ---------- champs des collections ---------- */
const COL = () => ({
  montures: { un: 'monture', titre: 'Montures', intro: 'Changez un prix ou un stock directement dans la liste. Cliquez sur un nom pour ouvrir la fiche.', nom: (m) => m.nom, page: (m) => (base.montures.some((x) => x.id === m.id) ? `lunettes/${m.id}/` : `lunettes/monture/?m=${m.id}`), liste: 'lunettes/',
    neuf: () => ({ nom: '', marque: '', forme: S.listes.formes[0], matiere: S.listes.matieres[0], couleur: '', pour: S.listes.pour?.[0] || '', prix: 120, verre: 49, pont: 20, branche: 145, stock: 1, photo: '', texte: '', nouveau: true, cent: false, visible: true, ...(S.neuf?.montures || {}) }),
    champs: [['photo', 'Photo', 'photo', 'g12'], ['nom', 'Nom', 'texte'], ['marque', 'Marque ou atelier', 'texte'], ['prix', 'Prix de la monture', 'prix', 'g4'], ['stock', 'En boutique', 'pas', 'g4'], ['couleur', 'Couleur', 'texte', 'g4'], ['forme', 'Forme', 'choix:formes', 'g4'], ['matiere', 'Matière', 'choix:matieres', 'g4'], ['pour', 'Rayon', 'choix:pour', 'g4'], ['verre', 'Largeur du verre', 'mm', 'g4'], ['pont', 'Pont', 'mm', 'g4'], ['branche', 'Branche', 'mm', 'g4'], ['texte', 'Description', 'long:420', 'g12'], ...(S.champs?.montures || []), ['nouveau', 'Afficher « Nouveau »', 'oui'], ['cent', 'Éligible 100 % Santé', 'oui'], ['visible', 'Visible sur le site', 'oui']] },
  equipe: { un: 'personne', titre: 'Équipe', intro: 'Les personnes présentées sur la page de la boutique.', nom: (m) => m.nom, sous: (m) => m.role, portrait: 1, liste: S.pages.equipe, neuf: () => ({ nom: '', role: '', texte: '', photo: '', visible: true }), champs: [['photo', 'Portrait', 'photo', 'g12'], ['nom', 'Nom', 'texte'], ['role', 'Métier', 'texte'], ['texte', 'Présentation', 'long:320', 'g12'], ['visible', 'Visible sur le site', 'oui']] },
  tarifs: { un: 'prix', titre: 'Prix', intro: 'Verres, examens, réparations. Un prix à 0 s’affiche « Offert ».', nom: (m) => m.nom, sous: (m) => `${m.groupe}, ${m.des ? 'dès ' : ''}${prix(m.prix)}`, liste: S.pages.tarifs, neuf: () => ({ groupe: S.listes.tarifs[0], nom: '', prix: 0, des: false, texte: '', visible: true }), champs: [['nom', 'Intitulé', 'texte'], ['groupe', 'Rubrique', 'choix:tarifs'], ['prix', 'Prix', 'prix'], ['des', 'Écrire « dès » devant le prix', 'oui'], ['texte', 'Précision', 'long:200', 'g12'], ['visible', 'Visible sur le site', 'oui']] },
  actus: { un: 'actualité', titre: 'Actualités', intro: 'La plus récente apparaît sur l’accueil. Une date future garde l’actualité cachée jusqu’à ce jour.', nom: (m) => m.titre, sous: (m) => (m.date ? dateCourte(deIso(m.date), 1) : ''), liste: S.pages.actus, neuf: () => ({ titre: '', date: iso(T()), texte: '', photo: '', visible: true }), champs: [['photo', 'Photo', 'photo:paysage', 'g12'], ['titre', 'Titre', 'texte'], ['date', 'Date', 'date'], ['texte', 'Texte', 'long:900', 'g12'], ['visible', 'Visible sur le site', 'oui']] },
  questions: { un: 'question', titre: 'Questions', intro: 'Les réponses que vous donnez dix fois par semaine.', nom: (m) => m.q, liste: S.pages.questions, neuf: () => ({ q: '', r: '', visible: true }), champs: [['q', 'Question', 'texte', 'g12'], ['r', 'Réponse', 'long:600', 'g12'], ['visible', 'Visible sur le site', 'oui']] },
});
let K;
const MENU = [['jour', 'Aujourd’hui'], ['agenda', 'Rendez-vous'], ['montures', 'Montures'], ['horaires', 'Horaires'], ['tarifs', 'Prix'], ['equipe', 'Équipe'], ['actus', 'Actualités'], ['questions', 'Questions'], ['textes', 'Textes du site']];

/* ---------- différences entre brouillon et publié ---------- */
function differences() {
  const R = [], j = JSON.stringify;
  for (const [c, k] of Object.entries(K)) {
    const a = P[c] || [], b = B[c] || [], L = Object.fromEntries(k.champs.map(([n, l]) => [n, l.toLowerCase()]));
    for (const x of b) { const y = a.find((z) => z.id === x.id); if (!y) { R.push([k.nom(x) || 'Sans nom', 'à ajouter']); continue; } const m = Object.keys({ ...x, ...y }).filter((f) => f !== 'id' && j(x[f]) !== j(y[f])); if (m.length) R.push([k.nom(x) || 'Sans nom', m.map((f) => (f === 'prix' ? `prix ${prix(y.prix)} devient ${prix(x.prix)}` : f === 'stock' ? `stock ${y.stock} devient ${x.stock}` : f === 'visible' ? (x.visible ? 'visible à nouveau' : 'caché du site') : (L[f] || f) + ' modifié')).join(', ')]); }
    for (const y of a) if (!b.some((x) => x.id === y.id)) R.push([k.nom(y), 'à retirer']);
    if (j(a.map((x) => x.id).filter((i) => b.some((x) => x.id === i))) !== j(b.map((x) => x.id).filter((i) => a.some((x) => x.id === i)))) R.push([k.titre, 'ordre changé']);
  }
  for (const d of SEMAINE) if (j(B.horaires[d]) !== j(P.horaires[d])) R.push([maj(JOURS[d]), (B.horaires[d] || []).length ? B.horaires[d].map((p) => `${p[0].replace(':', ' h ')} à ${p[1].replace(':', ' h ')}`).join(', ') : 'fermé']);
  if (j(B.exceptions) !== j(P.exceptions) || B.feriesFermes !== P.feriesFermes) R.push(['Fermetures', 'modifiées']);
  for (const g of S.textes) for (const [c, n] of g.champs) if (j(lisChemin(B, c)) !== j(lisChemin(P, c))) R.push([g.groupe, n.toLowerCase() + ' modifié']);
  return R;
}
let sauve;
function bouge(sansEnvoi) {
  clearTimeout(sauve); sauve = setTimeout(() => { if (!sansEnvoi) try { localStorage[cle + ':brouillon'] = JSON.stringify(B); } catch {} canal.postMessage('change'); }, 180);
  const n = differences().length, p = $('[data-publie]'); p.disabled = !n; p.textContent = n ? `Publier ${pluriel(n, 'changement', 'changements')}` : 'Tout est en ligne'; $('[data-etat]').textContent = n ? 'Brouillon enregistré' : 'Rien à publier'; $('[data-jette]').hidden = !n;
  for (const c of ['montures']) { const e = $(`[data-s="${c}"] i`); if (e) e.textContent = B[c].length; }
}
let minuteur; function pain(x, b, f) { const e = $('.pain'); e.innerHTML = typo(`<span>${esc(x)}</span>`) + (b ? `<button type="button">${esc(b)}</button>` : ''); if (b) $('button', e).onclick = () => { f(); e.classList.remove('la'); }; e.classList.add('la'); clearTimeout(minuteur); minuteur = setTimeout(() => e.classList.remove('la'), b ? 7000 : 3200); }
const fen = $('dialog'); function dit(h) { fen.innerHTML = typo(h); if (!fen.open) fen.showModal(); $('input:not([type=hidden]),select,textarea,.b.f', fen)?.focus(); } fen.addEventListener('click', (e) => { if (e.target === fen || e.target.closest('[data-ferme]')) fen.close(); });

/* ---------- petits morceaux ---------- */
const img = (n, alt) => faitImg(dims, '../', URLS)(n, alt, { sizes: '220px' });
const fl = (d) => `<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M2 9l5-5 5 5' : 'M2 5l5 5 5-5'}"/></svg>`;
function champ(c, o, [n, l, type, g = ''], id = 'f-' + n) {
  const v = lisChemin(o, n) ?? '', w = c ? `${c}.${n}` : n, [t, x] = type.split(':'), lab = (h, aide = '') => `<label class="c ${g} ${t === 'long' ? 'gl' : ''}" for="${id}"><span>${l}</span>${h}${aide}</label>`;
  if (t === 'oui') return `<label class="inter ${g}"><input type="checkbox" data-c="${w}"${v ? ' checked' : ''}><span>${l}</span></label>`;
  if (t === 'photo') return `<div class="c ${g} gl"><span class="l">${l}</span><div class="photo" data-depot="${w}" data-genre="${x || (g && c.startsWith('montures') ? 'monture' : c.startsWith('equipe') ? 'portrait' : 'paysage')}"><div class="vi ${c.startsWith('montures') ? '' : 'po'}" ${c.startsWith('actus') ? 'style="aspect-ratio:8/5"' : ''}>${v ? img(v, 'Photo actuelle') : '<span>Aucune photo</span>'}</div><div class="a"><label class="b" for="${id}">${v ? 'Changer la photo' : 'Choisir une photo'}</label><input type="file" id="${id}" accept="image/*">${v ? `<button type="button" class="b t r" data-sansphoto="${w}">Retirer</button>` : ''}<small>${c.startsWith('montures') ? 'Posez la monture sur une feuille blanche, le téléphone fait le reste. Le fond est éclairci tout seul.' : 'Vous pouvez aussi glisser une photo ici.'}</small></div></div></div>`;
  if (t === 'choix') return lab(`<select id="${id}" data-c="${w}">${[...new Set([...(S.listes[x] || []), ...(v ? [v] : [])])].map((y) => `<option value="${esc(y)}"${y === v ? ' selected' : ''}>${esc(y)}</option>`).join('')}</select>`);
  if (t === 'long') return lab(`<textarea id="${id}" data-c="${w}" maxlength="${x || 600}" rows="4">${esc(v)}</textarea>`, `<small data-reste="${w}">${(x || 600) - String(v).length} signes restants</small>`);
  if (t === 'prix') return lab(`<span class="eur" style="display:block"><input id="${id}" data-c="${w}" data-n inputmode="decimal" value="${String(v).replace('.', ',')}"></span>`);
  if (t === 'mm') return lab(`<input id="${id}" data-c="${w}" data-n inputmode="numeric" value="${esc(v)}">`);
  if (t === 'pas') return `<div class="c ${g}"><span class="l">${l}</span>${pas(w, v)}</div>`;
  return lab(`<input id="${id}" data-c="${w}" type="${t === 'date' ? 'date' : t === 'tel' ? 'tel' : t === 'mel' ? 'email' : 'text'}" value="${esc(v)}"${x ? ` maxlength="${x}"` : ''}>`);
}
const pas = (w, v) => `<div class="pas${+v ? '' : ' bas'}"><button type="button" data-pas="-1" data-w="${w}" aria-label="Un de moins">−</button><b aria-live="polite">${+v || 0}</b><button type="button" data-pas="1" data-w="${w}" aria-label="Un de plus">+</button></div>`;

/* ---------- écrans ---------- */
const E = {
  jour() {
    const t = T(), e = etat(B, t), L = agenda.filter((r) => r.jour === iso(t) && r.etat !== 'annule'), bas = B.montures.filter((m) => m.visible !== false && !+m.stock), sans = B.montures.filter((m) => !m.photo), F = []; for (let i = 0; i < 45; i++) { const d = plus(t, i), x = exception(B, d); if (x && !F.some((y) => y.x === x || (x.ferie && y.x.motif === x.motif))) F.push({ x, d }); }
    const N = [];
    if (bas.length) N.push([`${pluriel(bas.length, 'monture épuisée', 'montures épuisées')}`, bas.map((m) => m.nom).slice(0, 4).join(', '), 'Voir', 'montures', 'epuise']);
    if (sans.length) N.push([`${pluriel(sans.length, 'monture sans photo', 'montures sans photo')}`, sans.map((m) => m.nom || 'Sans nom').slice(0, 4).join(', '), 'Ajouter', 'montures', 'sansphoto']);
    for (const f of F.slice(0, 3)) N.push([`${maj(dateLongue(f.d))}`, `${f.x.motif || 'Fermeture'}, ${(f.x.plages || []).length ? 'horaires spéciaux' : 'fermé'}`, 'Changer', 'horaires', '']);
    return `<div class="tt"><div><h1>${maj(dateLongue(t))}</h1><p class="intro">${e.court}. ${L.length ? pluriel(L.length, 'rendez-vous dans la journée.', 'rendez-vous dans la journée.') : 'Aucun rendez-vous pour l’instant.'}</p></div><div class="outils" style="margin:0"><button class="b" data-va="montures" data-neuf="montures">Ajouter une monture</button><button class="b" data-rdvneuf="${iso(t)}">Noter un rendez-vous</button></div></div>
    <div class="deux"><section class="bloc"><h2>Les rendez-vous du jour</h2>${L.length ? L.map(ligneRdv).join('') : '<p class="vide">Rien dans l’agenda. Le site prend les rendez-vous tout seul, ils arrivent ici.</p>'}</section>
    <section class="bloc"><h2>À regarder</h2>${N.length ? N.map((n) => `<div class="note"><p>${esc(n[0])}<span>${esc(n[1])}</span></p><button class="b p" data-va="${n[3]}" data-rayon="${n[4]}">${n[2]}</button></div>`).join('') : '<p class="vide">Rien à signaler.</p>'}<div class="note"><p>Fermeture imprévue ?<span>Le site affiche « Fermé » et bloque les rendez-vous.</span></p><button class="b p" data-fermer>Fermer aujourd’hui</button></div></section></div>`;
  },
  agenda() {
    const d = deIso(jour), lun = plus(d, -((d.getDay() + 6) % 7)), t = T(), L = agenda.filter((r) => r.jour === jour), M = B.motifs[0], libres = d >= plus(t, -1) ? creneaux(B, d, 30, agenda, t) : [], x = exception(B, d), Z = [...L.map((r) => [r.debut, ligneRdv(r)]), ...libres.map((m) => [m + 0.5, `<div class="rv libre"><time>${heure(m)}</time><p>Libre</p><div class="a"><button class="b p t" data-rdvneuf="${jour}" data-heure="${m}">Noter quelqu’un</button></div></div>`])].sort((a, b) => a[0] - b[0]);
    return `<div class="tt"><div><h1>${maj(dateLongue(d))}</h1><p class="intro">${plages(B, d).length ? plages(B, d).map((p) => heure(p[0]) + ' à ' + heure(p[1])).join(', ') : 'Fermé' + (x?.motif ? ' (' + esc(x.motif) + ')' : '')}</p></div><div class="outils" style="margin:0"><button class="b" data-imprime>Imprimer la journée</button><button class="b" data-rdvneuf="${jour}">Noter un rendez-vous</button></div></div>
    <div class="sem"><button class="va" data-jour="${iso(plus(d, -7))}" aria-label="Semaine d’avant">‹</button>${Array.from({ length: 7 }, (_, i) => plus(lun, i)).map((j) => { const n = agenda.filter((r) => r.jour === iso(j) && r.etat !== 'annule').length; return `<button data-jour="${iso(j)}" aria-pressed="${iso(j) === jour}" aria-label="${dateLongue(j)}, ${pluriel(n, 'rendez-vous', 'rendez-vous')}"><span>${maj(JOURS[j.getDay()].slice(0, 3))}</span><b>${j.getDate()}</b><span>${plages(B, j).length ? n + ' rdv' : 'fermé'}</span></button>`; }).join('')}<button class="va" data-jour="${iso(plus(d, 7))}" aria-label="Semaine d’après">›</button></div>
    <section class="bloc">${Z.length ? Z.map((z) => z[1]).join('') : '<p class="vide">Pas de rendez-vous ce jour.</p>'}</section>`;
  },
  horaires() {
    const F = feries(T().getFullYear()), G = feries(T().getFullYear() + 1), auj = iso(T()), pro = Object.entries({ ...F, ...G }).filter(([d]) => d >= auj).sort().slice(0, 3);
    return `<div class="tt"><div><h1>Horaires</h1><p class="intro">Ils servent partout : l’accueil, la page de contact, le bandeau « Ouvert » et les heures de rendez-vous.</p></div></div>
    <section class="bloc"><h2>La semaine</h2>${SEMAINE.map((d) => { const P = B.horaires[d] || []; return `<div class="jr"><strong>${maj(JOURS[d])}</strong><div class="pl">${P.length ? P.map((p, i) => `<span><input type="time" step="900" value="${p[0]}" data-h="${d}.${i}.0" aria-label="${JOURS[d]}, ouverture"><em>à</em><input type="time" step="900" value="${p[1]}" data-h="${d}.${i}.1" aria-label="${JOURS[d]}, fermeture"></span>`).join('') : '<em>Fermé</em>'}${P.length === 1 ? `<button class="b p t" data-coupure="${d}">Ajouter une coupure</button>` : P.length > 1 ? `<button class="b p t" data-sanscoupure="${d}">Sans coupure</button>` : ''}</div><label class="inter"><input type="checkbox" data-ouvre="${d}"${P.length ? ' checked' : ''}><span>${P.length ? 'Ouvert' : 'Fermé'}</span></label></div>`; }).join('')}</section>
    <section class="bloc"><h2>Fermetures et jours spéciaux</h2><label class="inter"><input type="checkbox" data-c="feriesFermes"${B.feriesFermes !== false ? ' checked' : ''}><span>Fermer les jours fériés (${pro.map(([d]) => dateCourte(deIso(d))).join(', ')}, etc.)</span></label>
    ${(B.exceptions || []).map((x, i) => `<div class="ex"><label class="c"><span>Du</span><input type="date" value="${x.du}" data-c="exceptions.${i}.du"></label><label class="c"><span>Au</span><input type="date" value="${x.au || x.du}" min="${x.du}" data-c="exceptions.${i}.au"></label><label class="c"><span>Raison affichée</span><input value="${esc(x.motif || '')}" data-c="exceptions.${i}.motif" maxlength="60"></label><button class="b r" data-sansex="${i}">Supprimer</button><label class="inter exl"><input type="checkbox" data-exo="${i}"${(x.plages || []).length ? ' checked' : ''}><span>Ouvert avec d’autres horaires</span></label>${(x.plages || []).map((p, k) => `<span class="pl exl"><input type="time" value="${p[0]}" data-c="exceptions.${i}.plages.${k}.0" aria-label="Ouverture"><em>à</em><input type="time" value="${p[1]}" data-c="exceptions.${i}.plages.${k}.1" aria-label="Fermeture"></span>`).join('')}</div>`).join('')}<button class="b" data-plusex style="margin-top:12px">Ajouter une fermeture</button></section>`;
  },
  textes: () => `<div class="tt"><div><h1>Textes du site</h1><p class="intro">Vous écrivez, l’aperçu change à côté. Les tailles et les couleurs suivent toutes seules.</p></div></div>${S.textes.map((g, i) => `<section class="bloc" data-page="${g.page}"><h2>${esc(g.groupe)}</h2><div class="grille">${g.champs.map((c, k) => champ('', B, c, `t-${i}-${k}`)).join('')}</div></section>`).join('')}`,
};
function ligneRdv(r) {
  const m = B.motifs.find((x) => x.id === r.motif), mo = r.monture && B.montures.find((x) => x.id === r.monture), pass = r.jour <= iso(T());
  return `<div class="rv ${r.etat}"><time>${heure(r.debut)}</time><p><strong>${esc(r.nom)}</strong><span>${esc(m?.nom || r.motif)}, ${r.duree} min${mo ? `, préparer la ${esc(mo.nom)}` : ''}</span><span>${esc(r.tel || '')}${r.mel ? ', ' + esc(r.mel) : ''}</span>${r.mot ? `<span>« ${esc(r.mot)} »</span>` : ''}</p><div class="a">${r.source === 'site' ? '<span class="et site">Pris sur le site</span>' : ''}${r.etat === 'venu' ? '<span class="et venu">Vu</span>' : r.etat === 'absent' ? '<span class="et">Absent</span>' : r.etat === 'annule' ? '<span class="et">Annulé</span>' : ''}${r.etat === 'prevu' ? `${pass ? `<button class="b p" data-rdv="${r.id}" data-e="venu">Vu</button><button class="b p" data-rdv="${r.id}" data-e="absent">Absent</button>` : ''}<button class="b p t r" data-rdv="${r.id}" data-e="annule">Annuler</button>` : `<button class="b p t" data-rdv="${r.id}" data-e="prevu">Remettre</button>`}</div></div>`;
}
function collection(c) {
  const k = K[c], L = B[c] || [], m = c === 'montures';
  if (ouvert) {
    const i = L.findIndex((x) => x.id === ouvert), o = L[i]; if (!o) { ouvert = null; return collection(c); }
    return `<div class="tt"><div><button class="b p t" data-retour style="margin-left:-6px">Retour à la liste</button><h1 data-titre>${esc(k.nom(o) || 'Nouvelle ' + k.un).replace('Nouvelle prix', 'Nouveau prix')}</h1></div><div class="outils" style="margin:0">${m ? `<button class="b" data-double="${o.id}">Dupliquer</button>` : ''}<button class="b r" data-supprime="${o.id}">Supprimer</button></div></div><section class="bloc"><div class="grille">${k.champs.map((f) => champ(`${c}.${i}`, o, f)).join('')}</div></section><button class="b f" data-retour>C’est bon, retour à la liste</button>`;
  }
  const q = filtre.toLowerCase(), ok = (x) => (!q || JSON.stringify([x.nom, x.marque, x.couleur, x.forme, x.titre, x.q]).toLowerCase().includes(q)) && (!rayon || (rayon === 'epuise' ? !+x.stock : rayon === 'sansphoto' ? !x.photo : rayon === 'cache' ? x.visible === false : x.pour === rayon || x.groupe === rayon));
  const V = L.map((x, i) => [x, i]).filter(([x]) => ok(x)), photo = k.champs.some((f) => f[2].startsWith('photo'));
  return `<div class="tt"><div><h1>${k.titre}</h1><p class="intro">${k.intro}</p></div><button class="b f" data-neuf="${c}">Ajouter une ${k.un}</button></div>`.replace('Ajouter une prix', 'Ajouter un prix') + `
  ${m ? `<div class="outils"><input type="search" data-filtre placeholder="Chercher un nom, une marque, une couleur" value="${esc(filtre)}" aria-label="Chercher dans les montures"><select data-rayonne aria-label="Filtrer" style="width:auto">${[['', 'Toutes'], ...(S.listes.pour || []).map((x) => [x, x]), ['epuise', 'Épuisées'], ['sansphoto', 'Sans photo'], ['cache', 'Cachées']].map(([v, n]) => `<option value="${v}"${v === rayon ? ' selected' : ''}>${n}</option>`).join('')}</select></div>` : ''}
  <section class="bloc" data-lignes>${V.length ? V.map(([x, i]) => `<div class="li${m ? '' : ' s' + (photo ? '' : ' sp')}${x.visible === false ? ' cache' : ''}">${photo ? `<div class="vi${m ? '' : ' po'}">${x.photo ? img(x.photo, '') : '<span class="sans-photo">Sans photo</span>'}</div>` : ''}<button class="q" data-ouvre-f="${x.id}"><strong>${esc(k.nom(x) || 'Sans nom')}</strong><span>${esc(m ? [x.marque, x.couleur, x.visible === false ? 'cachée' : ''].filter(Boolean).join(', ') : k.sous?.(x) || '')}</span></button>${m ? `<label class="eur"><input data-c="montures.${i}.prix" data-n inputmode="decimal" value="${String(x.prix).replace('.', ',')}" aria-label="Prix de ${esc(x.nom)}"></label>${pas(`montures.${i}.stock`, x.stock)}` : ''}<label class="inter" title="Visible sur le site"><input type="checkbox" data-c="${c}.${i}.visible" data-relit aria-label="${esc(k.nom(x) || 'Sans nom')} visible sur le site"${x.visible !== false ? ' checked' : ''}></label><div class="ordre"><button data-monte="-1" data-i="${i}" aria-label="Monter"${i ? '' : ' disabled'}>${fl(-1)}</button><button data-monte="1" data-i="${i}" aria-label="Descendre"${i < L.length - 1 ? '' : ' disabled'}>${fl(1)}</button></div></div>`).join('') : '<p class="vide">Rien ici avec ce filtre.</p>'}</section>`;
}
function montre(garde) {
  const y = scrollY, a = document.activeElement, w = garde && a?.dataset?.c; plan.lastElementChild.innerHTML = typo(E[section] ? E[section]() : collection(section));
  for (const b of $$('[data-s]')) b.dataset.s === section ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  if (garde) { scrollTo(0, y); if (w) $(`[data-c="${w}"]`)?.focus({ preventScroll: true }); } else scrollTo(0, 0);
  const k = K[section], o = k && ouvert && B[section].find((x) => x.id === ouvert); regarde(o ? (k.page ? k.page(o) : k.liste) : k ? k.liste : section === 'horaires' ? S.pages.horaires : section === 'agenda' ? 'rendez-vous/' : section === 'textes' ? S.textes[0].page : '');
}
const va = (s, o = {}) => { section = s; ouvert = o.ouvert || null; filtre = ''; rayon = o.rayon || ''; montre(); history.replaceState(null, '', '#' + s); };

/* ---------- aperçu ---------- */
const cadre = $('.voir .cadre'), ifr = $('.voir iframe'); let taille = 'ordi';
function mesure() { const W = cadre.clientWidth, H = cadre.clientHeight, w = taille === 'tel' ? 390 : 1360, k = taille === 'tel' ? Math.min(1, W / 390, H / 700) : W / w; ifr.style.width = w + 'px'; ifr.style.height = Math.round(taille === 'tel' ? Math.min(H / k, 844) : Math.min(H / k, w * 0.96)) + 'px'; ifr.style.transform = `scale(${k})`; ifr.style.left = Math.max(0, (W - w * k) / 2) + 'px'; }
function regarde(p) { if (p == null) return; const f = p !== page; page = p; $('[data-seul]').href = '../' + p; if (!app.classList.contains('vue')) return; const u = `../${p}${p.includes('?') ? '&' : '?'}brouillon`; if (f || ifr.getAttribute('src') !== u) ifr.src = u; }
new ResizeObserver(mesure).observe(cadre);
const vue = (o) => { app.classList.toggle('vue', o); $('[data-vue-b]').setAttribute('aria-pressed', o); localStorage[cle + ':vue'] = o ? '1' : ''; if (o) { regarde(page); setTimeout(mesure, 380); } };

/* ---------- photos ---------- */
async function charge(f) { try { return await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { throw new Error('Cette image ne s’ouvre pas. Essayez en JPG ou PNG.'); } }
async function envoie(f, w, genre) {
  if (!f) return; if (!/^image\//.test(f.type)) return pain('Il faut une image (JPG, PNG ou WebP).');
  try {
    const b = await charge(f), M = genre === 'monture' ? 1400 : 1600, r = genre === 'monture' ? 8 / 5 : genre === 'portrait' ? 4 / 5 : 0; let sw = b.width, sh = b.height, sx = 0, sy = 0;
    if (r) { if (sw / sh > r) { const n = sh * r; sx = (sw - n) / 2; sw = n; } else { const n = sw / r; sy = (sh - n) * (genre === 'portrait' ? 0.25 : 0.5); sh = n; } }
    const k = Math.min(1, M / sw), c = document.createElement('canvas'); c.width = Math.round(sw * k); c.height = Math.round(sh * k); const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, sx, sy, sw, sh, 0, 0, c.width, c.height);
    if (genre === 'monture') eclaircit(x, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.86)), n = 'u-' + Date.now().toString(36); await range(cle, n, blob); poseChemin(B, w, n); URLS = await adresses(cle, B); bouge(); montre(1); pain('Photo ajoutée. Elle partira en ligne quand vous publierez.');
  } catch (e) { pain(e.message || 'La photo n’a pas pu être ajoutée.'); }
}
// fond clair : on lit la lumière du bord de l'image et on la ramène au blanc
function eclaircit(x, W, H) {
  const I = x.getImageData(0, 0, W, H), a = I.data, coin = (X, Y) => { const s = [0, 0, 0]; let n = 0; for (let y = Y; y < Y + H * 0.08; y += 3) for (let u = X; u < X + W * 0.08; u += 3) { const i = ((y | 0) * W + (u | 0)) * 4; for (let c = 0; c < 3; c++) s[c] += a[i + c]; n++; } return s.map((v) => v / n); };
  const C = [coin(0, 0), coin(W * 0.91, 0), coin(0, H * 0.91), coin(W * 0.91, H * 0.91)]; if (C.some((c) => (c[0] + c[1] + c[2]) / 3 < 105)) return;
  for (let y = 0; y < H; y++) { const v = y / H; for (let u = 0; u < W; u++) { const t = u / W, i = (y * W + u) * 4; for (let c = 0; c < 3; c++) { const f = (C[0][c] * (1 - t) + C[1][c] * t) * (1 - v) + (C[2][c] * (1 - t) + C[3][c] * t) * v; a[i + c] = Math.min(255, (a[i + c] / f) * 252 + 1); } } } x.putImageData(I, 0, 0);
}

/* ---------- événements ---------- */
plan.addEventListener('input', (e) => {
  const d = e.target.dataset;
  if (d.c && e.target.type !== 'checkbox') { const v = 'n' in d ? parseFloat(e.target.value.replace(/\s/g, '').replace(',', '.')) || 0 : e.target.value; poseChemin(B, d.c, v); const r = $(`[data-reste="${d.c}"]`); if (r) r.textContent = typo(`${e.target.maxLength - v.length} signes restants`); const t = $('[data-titre]'); if (t && /\.(nom|titre|q)$/.test(d.c)) t.textContent = v || 'Sans nom'; bouge(); }
  if (d.h) { const [j, i, k] = d.h.split('.'); if (e.target.value) { B.horaires[j][i][k] = e.target.value; bouge(); } }
  if ('filtre' in d) { filtre = e.target.value; const s = e.target.selectionStart; montre(1); const f = $('[data-filtre]'); f.focus({ preventScroll: true }); f.setSelectionRange(s, s); }
});
plan.addEventListener('change', (e) => {
  const t = e.target, d = t.dataset;
  if (t.type === 'file') { const z = t.closest('[data-depot]'); return envoie(t.files[0], z.dataset.depot, z.dataset.genre); }
  if (t.type === 'checkbox' && d.c) { poseChemin(B, d.c, t.checked); bouge(); if ('relit' in d) montre(1); }
  if ('ouvre' in d) { B.horaires[d.ouvre] = t.checked ? [['10:00', '19:00']] : []; bouge(); montre(1); }
  if ('exo' in d) { B.exceptions[d.exo].plages = t.checked ? [['10:00', '16:00']] : []; bouge(); montre(1); }
  if ('rayonne' in d) { rayon = t.value; montre(1); }
});
plan.addEventListener('focusin', (e) => { const g = e.target.closest('[data-page]'); if (g) regarde(g.dataset.page); });
for (const n of ['dragover', 'dragleave', 'drop']) plan.addEventListener(n, (e) => { const z = e.target.closest('[data-depot]'); if (!z) return; e.preventDefault(); z.classList.toggle('sur', n === 'dragover'); if (n === 'drop') envoie(e.dataTransfer.files[0], z.dataset.depot, z.dataset.genre); });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b || (b.type === 'submit' && b.closest('form'))) return; const d = b.dataset;
  if (d.s) return va(d.s);
  if ('va' in d && !d.neuf) return va(d.va, { rayon: d.rayon });
  if ('vueB' in d) return vue(!app.classList.contains('vue'));
  if (d.taille) { taille = d.taille; $$('[data-taille]').forEach((x) => x.setAttribute('aria-pressed', x === b)); return mesure(); }
  if (d.neuf) { const c = d.neuf, n = { id: c.slice(0, 2) + Date.now().toString(36), ...K[c].neuf() }; B[c].unshift(n); bouge(); va(c, { ouvert: n.id }); return $('.plan input[type=text],.plan input:not([type])')?.focus(); }
  if (d.ouvreF) { ouvert = d.ouvreF; return montre(); }
  if ('retour' in d) { const c = section, o = B[c].find((x) => x.id === ouvert); if (o && c === 'montures' && /^mo/.test(o.id) && o.nom && !P.montures.some((x) => x.id === o.id)) { let i = ident(o.nom), n = 2; while (B.montures.some((x) => x !== o && x.id === i)) i = ident(o.nom) + '-' + n++; o.id = i; } if (o && !K[c].nom(o) && !P[c].some((x) => x.id === o.id)) { B[c] = B[c].filter((x) => x !== o); pain('Fiche vide, elle n’a pas été gardée.'); } ouvert = null; bouge(); return montre(); }
  if (d.supprime) { const c = section, i = B[c].findIndex((x) => x.id === d.supprime), o = B[c][i]; B[c].splice(i, 1); ouvert = null; bouge(); montre(); return pain(`${K[c].nom(o) || 'Fiche'} : supprimé`, 'Annuler', () => { B[c].splice(i, 0, o); bouge(); montre(); }); }
  if (d.double) { const o = clone(B.montures.find((x) => x.id === d.double)); o.id = 'mo' + Date.now().toString(36); o.nom += ' (copie)'; B.montures.unshift(o); ouvert = o.id; bouge(); return montre(); }
  if (d.monte) { const L = B[section], i = +d.i, k = i + +d.monte; [L[i], L[k]] = [L[k], L[i]]; bouge(); montre(1); return $(`[data-monte="${d.monte}"][data-i="${k}"]`)?.focus({ preventScroll: true }); }
  if (d.pas) { const v = Math.max(0, (+lisChemin(B, d.w) || 0) + +d.pas); poseChemin(B, d.w, v); const z = b.parentNode; $('b', z).textContent = v; z.classList.toggle('bas', !v); return bouge(); }
  if (d.sansphoto) { poseChemin(B, d.sansphoto, ''); bouge(); return montre(1); }
  if (d.coupure) { const p = B.horaires[d.coupure][0]; B.horaires[d.coupure] = [[p[0], '12:30'], ['14:00', p[1]]]; bouge(); return montre(1); }
  if (d.sanscoupure) { const p = B.horaires[d.sanscoupure]; B.horaires[d.sanscoupure] = [[p[0][0], p[p.length - 1][1]]]; bouge(); return montre(1); }
  if ('plusex' in d) { const j = iso(plus(T(), 7)); (B.exceptions ||= []).push({ id: 'x' + Date.now().toString(36), du: j, au: j, motif: 'Fermeture exceptionnelle' }); bouge(); return montre(1); }
  if (d.sansex) { const o = B.exceptions.splice(+d.sansex, 1)[0]; bouge(); montre(1); return pain('Fermeture supprimée', 'Annuler', () => { B.exceptions.splice(+d.sansex, 0, o); bouge(); montre(1); }); }
  if ('fermer' in d) { const j = iso(T()); if ((B.exceptions || []).some((x) => x.du === j && x.au === j)) return pain('La fermeture d’aujourd’hui est déjà notée.'); (B.exceptions ||= []).push({ id: 'x' + Date.now().toString(36), du: j, au: j, motif: 'Fermeture exceptionnelle' }); bouge(); montre(1); return pain('Fermeture notée. Publiez pour prévenir tout le monde.', 'Annuler', () => { B.exceptions.pop(); bouge(); montre(1); }); }
  if (d.jour) { jour = d.jour; montre(1); return $(`[data-jour="${jour}"][aria-pressed]`)?.focus({ preventScroll: true }); }
  if ('imprime' in d) return print();
  if (d.rdv) { try { await change(d.rdv, { etat: d.e }); agenda = await liste(B, 1); montre(1); if (d.e === 'annule') pain('Rendez-vous annulé, l’heure est de nouveau libre.', 'Remettre', async () => { await change(d.rdv, { etat: 'prevu' }); agenda = await liste(B, 1); montre(1); }); } catch (x) { pain(x.message); } return; }
  if (d.rdvneuf) return noteRdv(d.rdvneuf, d.heure);
  if ('publie' in d) { const L = differences(); return dit(`<h2>Mettre en ligne ?</h2><ul>${L.map(([a, x]) => `<li><strong>${esc(a)}</strong> : ${esc(x)}</li>`).join('')}</ul><p class="er" role="alert"></p><div class="fin"><button type="button" class="b" data-ferme>Pas encore</button><button type="button" class="b f" data-oui>Mettre en ligne</button></div>`); }
  if ('oui' in d) return publie(b);
  if ('jette' in d) return dit(`<h2>Revenir à la version en ligne ?</h2><p>Les changements pas encore publiés seront perdus.</p><div class="fin"><button type="button" class="b" data-ferme>Garder mon brouillon</button><button type="button" class="b f" data-jetteoui>Tout annuler</button></div>`);
  if ('jetteoui' in d) { B = clone(P); ouvert = null; bouge(); montre(); fen.close(); return pain('Le brouillon a été effacé.'); }
  if ('avant' in d) { const a = localStorage[cle + ':avant']; if (!a) return pain('Il n’y a pas encore de version précédente.'); B = JSON.parse(a); ouvert = null; bouge(); montre(); return pain('Version précédente reprise dans le brouillon. Publiez pour la remettre en ligne.'); }
  if ('depart' in d) return dit(`<h2>Remettre le site de départ ?</h2><p>Montures, textes, horaires et rendez-vous ajoutés dans cette démonstration seront effacés de ce navigateur.</p><div class="fin"><button type="button" class="b" data-ferme>Non</button><button type="button" class="b f" data-departoui>Tout remettre</button></div>`);
  if ('departoui' in d) { for (const k of ['brouillon', 'publie', 'avant']) localStorage.removeItem(`${cle}:${k}`); efface(); await vide(cle).catch(() => {}); B = clone(base); P = clone(base); agenda = await liste(B, 1); ouvert = null; bouge(1); montre(); fen.close(); return pain('Le site est revenu à son état de départ.'); }
});
function noteRdv(j, h) {
  const heures = () => { const F = $('form', fen), m = B.motifs.find((x) => x.id === F.motif.value), L = creneaux(B, deIso(F.jour.value), m.duree, agenda, T()), v = F.debut.value || h; F.debut.innerHTML = L.length ? L.map((x) => `<option value="${x}"${+v === x ? ' selected' : ''}>${heure(x)}</option>`).join('') : '<option value="">Rien de libre</option>'; };
  dit(`<h2>Noter un rendez-vous</h2><form class="grille" novalidate><label class="c"><span>Nom</span><input name="nom" autocomplete="off"></label><label class="c"><span>Téléphone</span><input name="tel" type="tel" autocomplete="off"></label><label class="c g12"><span>Pour quoi</span><select name="motif">${B.motifs.map((m) => `<option value="${m.id}">${esc(m.nom)}, ${m.duree} min</option>`).join('')}</select></label><label class="c"><span>Jour</span><input name="jour" type="date" value="${j < iso(T()) ? iso(T()) : j}" min="${iso(T())}"></label><label class="c"><span>Heure</span><select name="debut"></select></label><label class="c g12"><span>Note</span><input name="mot" maxlength="160" autocomplete="off"></label><p class="er g12" role="alert"></p><div class="fin g12" style="margin:0"><button type="button" class="b" data-ferme>Annuler</button><button class="b f">Noter</button></div></form>`);
  const F = $('form', fen); heures(); F.onchange = heures; F.onsubmit = async (e) => { e.preventDefault(); const er = $('.er', F); if (!F.nom.value.trim()) { er.textContent = 'Il manque le nom.'; return F.nom.focus(); } if (F.debut.value === '') { er.textContent = 'Aucune heure libre ce jour, essayez un autre jour.'; return F.jour.focus(); } const m = B.motifs.find((x) => x.id === F.motif.value); try { await ajoute({ jour: F.jour.value, debut: +F.debut.value, duree: m.duree, motif: m.id, nom: F.nom.value.trim(), tel: F.tel.value.trim(), mot: F.mot.value.trim(), source: 'boutique' }); jour = F.jour.value; agenda = await liste(B, 1); fen.close(); if (section !== 'jour' || jour !== iso(T())) va('agenda'); else montre(1); pain('Rendez-vous noté.'); } catch (x) { er.textContent = x.message; } };
}
const b64 = (b) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.readAsDataURL(b); });
async function publie(b) {
  const er = $('.er', fen); b.disabled = true; er.textContent = '';
  try {
    if (API) { const deja = envoyees(P), photos = []; for (const n of envoyees(B)) if (!deja.has(n)) { const f = await prend(cle, n); if (f) photos.push({ nom: n, donnees: await b64(f) }); } const r = await fetch(API + '?quoi=contenu', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ contenu: B, version, photos }) }), x = await r.json().catch(() => ({})); if (!r.ok) throw new Error(x.erreur || 'La publication n’est pas passée. Votre brouillon est gardé.'); version = x.version; }
    localStorage[cle + ':avant'] = JSON.stringify(P); if (!API) localStorage[cle + ':publie'] = JSON.stringify(B); P = clone(B); bouge(); fen.close(); pain(API ? 'C’est parti. Le site sera à jour dans une minute.' : 'C’est en ligne dans ce navigateur. Ouvrez le site pour voir.');
  } catch (x) { er.textContent = x.message; } finally { b.disabled = false; }
}

/* ---------- départ ---------- */
async function entre() {
  if (API) {
    const r = await fetch(API + '?quoi=contenu'); if (r.status === 401) { const z = $('.entree'); z.hidden = false; app.hidden = true; $('form', z).onsubmit = async (e) => { e.preventDefault(); const x = await fetch(API + '?quoi=entree', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mot: e.target.mot.value }) }); if (x.ok) { z.hidden = true; app.hidden = false; entre(); } else $('.er', z).textContent = (await x.json().catch(() => ({}))).erreur || 'Ce mot de passe ne marche pas.'; }; return; }
    const x = await r.json(); P = x.contenu; version = x.version;
  }
  [base, dims, S] = await Promise.all(['../contenu.json', '../photos.json', 'schema.json'].map((f) => fetch(f).then((r) => r.json()))); K = COL();
  const lis = (k) => { try { return JSON.parse(localStorage[`${cle}:${k}`] || 'null'); } catch { return null; } };
  if (!API) P = lis('publie') || clone(base); B = lis('brouillon') || clone(P); URLS = await adresses(cle, B); agenda = await liste(B, 1).catch(() => []);
  $('.cote nav').innerHTML = typo(MENU.filter(([s]) => !(S.sans || []).includes(s)).map(([s, n]) => `<button data-s="${s}">${n}${s === 'montures' ? '<i></i>' : ''}</button>`).join(''));
  const h = location.hash.slice(1); section = MENU.some((m) => m[0] === h) ? h : 'jour'; montre(); bouge(1); vue(innerWidth > 1180 && localStorage[cle + ':vue'] !== '');
  canal.onmessage = async (e) => { if (e.data === 'agenda') { agenda = await liste(B, 1); if (section === 'jour' || section === 'agenda') montre(1); } };
  document.documentElement.classList.add('prete');
}
entre().catch((e) => { plan.lastElementChild.innerHTML = `<p class="vide">La gestion n’a pas pu s’ouvrir. Rechargez la page.<br>${esc(e.message)}</p>`; });
