// Les parties du site qui viennent de la gestion. Même code à la construction et dans l'aperçu.
import { prix, visibles, horairesGroupes, dateCourte, deIso, iso, maintenant, maj } from './outils.mjs';
import { FORMES, NOMS, cle, svg, icone } from './face.mjs';
const lis = (o, c) => c.split('.').reduce((x, k) => x?.[k], o), SEM = [1, 2, 3, 4, 5, 6, 0], total = (m) => 2 * m.verre + +m.pont;
export const visage = (m) => { const l = total(m); return l <= 113 ? 'étroit' : l <= 119 ? 'moyen' : 'large'; };
const paras = (h, x) => String(x || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${h.esc(p)}</p>`).join('');
export const t = (h, C, a) => h.esc(lis(C, a) || '');
export const tp = (h, C, a) => paras(h, lis(C, a));
export const donnees = (h, C) => JSON.stringify({ boutique: C.boutique, horaires: C.horaires, exceptions: C.exceptions, feriesFermes: C.feriesFermes, postes: C.postes, motifs: C.motifs, tarifs: C.tarifs.filter((x) => x.visible !== false && x.groupe === 'Monture sur mesure').map(({ nom, prix }) => ({ nom, prix })), montures: C.montures.filter((m) => m.visible !== false).map(({ id, nom, prix, cent, verre, pont, branche, forme }) => ({ id, nom, prix, cent, verre: +verre, pont: +pont, branche: +branche, forme })) }).replace(/</g, '\\u003c');

// ---------- montures : une ligne par paire, de la plus étroite à la plus large ----------
const tri = (L) => [...L].sort((a, b) => total(a) - total(b) || a.verre - b.verre);
export const cotes = (m) => `<span class="ct"><b>${m.verre}</b><i aria-hidden="true"></i><b>${m.pont}</b><small>${m.branche}</small><span class="hors"> : verre ${m.verre} millimètres, pont ${m.pont}, branche ${m.branche}</span></span>`;
const rang = (h, m, tag) => `<li class="rg" data-id="${m.id}" data-forme="${cle(m.forme)}" data-v="${m.verre}" data-p="${m.pont}" data-l="${total(m)}" data-visage="${visage(m)}"><a href="${h.lien(m)}">${cotes(m)}<span class="rg-i">${h.img(m.photo, `Monture ${m.nom}, ${m.couleur}`, { sizes: '(max-width:760px) 60vw, 26vw' })}</span><span class="rg-t"><${tag}>${h.esc(m.nom)}</${tag}><span>${h.esc(m.forme)}, ${h.esc(m.couleur.toLowerCase())}</span><span class="rg-m">${h.esc(m.marque)}${m.nouveau ? '. Nouvelle' : ''}</span></span><span class="rg-p"><strong>${prix(m.prix)}</strong><small>${+m.stock ? `${m.stock} en boutique` : 'sur commande'}</small></span></a></li>`;
export const rangs = (h, C, n) => { const V = visibles(C.montures).filter((m) => m.photo), S = n ? [...V.filter((m) => /atelier$/.test(m.marque)), ...V.filter((m) => !/atelier$/.test(m.marque))].slice(0, +n) : V; return tri(S).map((m) => rang(h, m, n ? 'h3' : 'h2')).join(''); };
export const compte = (h, C) => { const n = visibles(C.montures).length; return `${n} monture${n > 1 ? 's' : ''}`; };
export const formes = (h, C) => { const F = [...new Set(visibles(C.montures).map((m) => cle(m.forme)))]; return Object.keys(FORMES).filter((k) => F.includes(k)).map((k) => `<button type="button" data-forme="${k}" aria-pressed="false">${icone(k)}<span>${NOMS[k]}</span></button>`).join(''); };
export const monture = (h, C, a) => {
  const id = a === '?' ? h.q?.get('m') : a, m = C.montures.find((x) => x.id === id);
  if (!m || (m.visible === false && !h.q?.has('brouillon'))) return `<section class="fm fm-0"><h1>Cette monture n’est plus au présentoir</h1><p>Elle est partie, ou elle a changé de nom. D’autres ont presque les mêmes cotes.</p><p><a class="bouton" href="${h.rac}lunettes/">Voir les montures</a></p></section>`;
  const l = total(m), base = visibles(C.tarifs).find((x) => x.groupe.startsWith('Verres')), sm = visibles(C.tarifs).find((x) => x.groupe === 'Monture sur mesure'), ici = /atelier$/.test(m.marque), pr = tri(visibles(C.montures).filter((x) => x.id !== m.id && x.photo).sort((x, y) => Math.abs(total(x) - l) - Math.abs(total(y) - l)).slice(0, 3));
  return `<section class="fm"><div class="fm-i">${h.img(m.photo, `Monture ${m.nom}, ${m.forme.toLowerCase()}, ${m.couleur}`, { eager: true, sizes: '(max-width:900px) 100vw, 62vw' })}</div><div class="fm-t"><h1>${h.esc(m.nom)}</h1><p class="fm-s">${h.esc(m.forme)}, ${h.esc(m.matiere.toLowerCase())}, ${h.esc(m.couleur.toLowerCase())}. ${h.esc(m.marque)}.</p><p class="fm-x">${h.esc(m.texte)}</p><p class="fm-p"><strong>${prix(m.prix)}</strong> ${m.cent ? 'remboursés en totalité avec l’offre 100 % Santé' : base ? `la monture, ${prix(+m.prix + +base.prix)} avec des verres ${h.esc(base.nom.toLowerCase())}` : ''}</p><p class="fm-b"><a class="bouton" href="${h.rac}rendez-vous/?motif=conseil&amp;monture=${m.id}">L’essayer en boutique</a>${ici && sm ? `<a class="lien" href="${h.rac}sur-mesure/#${cle(m.forme)}">La faire à vos cotes</a>` : ''}</p><p class="fm-n">${+m.stock ? `${m.stock > 1 ? m.stock + ' exemplaires' : 'Un exemplaire'} en boutique aujourd’hui.` : 'Épuisée pour l’instant. On la recommande, comptez dix jours.'}</p></div></section>
<section class="fc"><div class="fc-g"><div><b>${m.verre}</b><p>millimètres de verre</p></div><i aria-hidden="true"></i><div><b>${m.pont}</b><p>de pont</p></div><div><b>${m.branche}</b><p>de branche</p></div></div><p class="fc-x">Soit ${l} millimètres d’un bout à l’autre des verres. Elle ira à un visage ${visage(m)}. Le contour ci-dessous est à la taille réelle une fois votre écran réglé : posez vos lunettes dessus pour comparer.</p><div class="fc-r" data-reel data-forme="${cle(m.forme)}" data-verre="${m.verre}" data-pont="${m.pont}">${svg({ R: FORMES[cle(m.forme)], verre: +m.verre, pont: +m.pont }, { titre: `Contour de la monture ${h.esc(m.nom)}` })}</div><p class="fc-l" data-echelle><a class="lien" href="${h.rac}votre-taille/#ecran">Régler mon écran avec une carte bancaire</a></p></section>
${pr.length ? `<section class="fp"><h2>Presque les mêmes cotes</h2><ul class="rangs">${pr.map((x) => rang(h, x, 'h3')).join('')}</ul></section>` : ''}`;
};

// ---------- prix ----------
const ligne = (h, x) => `<li><div><h3>${h.esc(x.nom)}</h3><p>${h.esc(x.texte || '')}</p></div><strong>${x.des ? '<small>dès</small> ' : ''}${prix(x.prix)}</strong></li>`;
export const tarifs = (h, C, g) => visibles(C.tarifs).filter((x) => x.groupe === g).map((x) => ligne(h, x)).join('');
// tableau : montures en lignes, verres en colonnes, total dans les cases
export const tableau = (h, C) => {
  const V = visibles(C.tarifs).filter((x) => x.groupe.startsWith('Verres')), M = visibles(C.montures).filter((m) => !m.cent), P = M.map((m) => +m.prix), cent = visibles(C.montures).find((m) => m.cent), sm = visibles(C.tarifs).find((x) => x.groupe === 'Monture sur mesure'); if (!V.length || !P.length) return '';
  const R = [], ici = M.filter((m) => /atelier$/.test(m.marque)), aut = M.filter((m) => !/atelier$/.test(m.marque)), b = (L) => Math.min(...L.map((m) => +m.prix));
  if (aut.length) R.push(['Une monture du Jura ou de l’Ain', b(aut), 1]); if (ici.length) R.push(['Une monture de l’atelier', b(ici), 1]); if (sm) R.push(['Une monture à vos cotes', +sm.prix, 1]);
  return `<table><caption class="hors">Prix d’une paire complète selon la monture et les verres</caption><thead><tr><td></td>${V.map((v) => `<th scope="col">${h.esc(v.nom)}</th>`).join('')}</tr></thead><tbody>${R.map(([n, p, d]) => `<tr><th scope="row">${n}<small>${d ? 'dès ' : ''}${prix(p)}</small></th>${V.map((v) => `<td data-n="${h.esc(v.nom)}">${prix(p + +v.prix)}</td>`).join('')}</tr>`).join('')}${cent ? `<tr class="cent"><th scope="row">L’offre 100 % Santé<small>${h.esc(cent.nom)}, ${prix(cent.prix)}</small></th><td colspan="${V.length}">0 € à payer, avec une complémentaire responsable</td></tr>` : ''}</tbody></table>`;
};

// ---------- maison ----------
export const equipe = (h, C) => visibles(C.equipe).map((p) => `<li><div class="verre">${h.img(p.photo, `Portrait de ${p.nom}`, { sizes: '(max-width:760px) 90vw, 30vw' })}</div><h3>${h.esc(p.nom)}</h3><p class="eq-r">${h.esc(p.role)}</p><p>${h.esc(p.texte)}</p></li>`).join('');
const passees = (C) => visibles(C.actus).filter((a) => !a.date || a.date <= iso(maintenant())).sort((a, b) => (a.date < b.date ? 1 : -1));
const actu = (h, a, tag) => `<article class="ac" id="${h.esc(a.id)}"><div class="paire">${h.img(a.photo, '', { sizes: '(max-width:760px) 100vw, 60vw' })}</div><div class="ac-t"><p class="ac-d">${a.date ? maj(dateCourte(deIso(a.date), 1)) : ''}</p><${tag}>${h.esc(a.titre)}</${tag}>${paras(h, a.texte)}</div></article>`;
export const derniere = (h, C) => { const a = passees(C)[0]; return a ? actu(h, a, 'h2') : ''; };
export const actus = (h, C) => passees(C).map((a) => actu(h, a, 'h2')).join('') || '<p>Pas d’actualité pour le moment.</p>';
export const questions = (h, C) => visibles(C.questions).map((q) => `<details><summary>${h.esc(q.q)}</summary>${paras(h, q.r)}</details>`).join('');

// ---------- horaires, adresse, rendez-vous ----------
export const horaires = (h, C) => horairesGroupes(C).map(([j, x]) => { const n = /( à | et )/.exec(j), noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], [a, b] = j.toLowerCase().split(/ à | et /).map((y) => noms.indexOf(y)), L = []; for (let i = SEM.indexOf(a); i <= SEM.indexOf(n ? b : a); i++) L.push(SEM[i]); return `<div data-jour="${L.join(',')}"><dt>${j}</dt><dd>${x.split(', ').map((y) => `<span>${y}</span>`).join(', ')}</dd></div>`; }).join('');
export const adresse = (h, C) => `${h.esc(C.boutique.adresse)}<br>${h.esc(C.boutique.cp)} ${h.esc(C.boutique.ville)}`;
export const tel = (h, C) => `<a class="lien" href="tel:${h.esc(C.boutique.tel.replace(/\D/g, '').replace(/^0/, '+33'))}">${h.esc(C.boutique.tel)}</a>`;
export const mel = (h, C) => `<a class="lien" href="mailto:${h.esc(C.boutique.mel)}">${h.esc(C.boutique.mel)}</a>`;
export const motifs = (h, C) => C.motifs.map((m, i) => `<label class="mo"><input type="radio" name="motif" value="${m.id}"${i ? '' : ' checked'}><span><strong>${h.esc(m.nom)}</strong><small>${m.duree} min, ${h.esc(m.prix)}</small><em>${h.esc(m.texte)}</em></span></label>`).join('');
