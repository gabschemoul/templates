// Les parties du site qui viennent de la gestion. Même code à la construction et dans l'aperçu.
import { prix, visibles, horairesGroupes, dateLongue, dateCourte, deIso, iso, maintenant, maj, heure } from './outils.mjs';
const lis = (o, c) => c.split('.').reduce((x, k) => x?.[k], o), SEM = [1, 2, 3, 4, 5, 6, 0];
export const visage = (m) => { const l = 2 * m.verre + +m.pont; return l <= 113 ? 'étroit' : l <= 120 ? 'moyen' : 'large'; };
const paras = (h, x) => String(x || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${h.esc(p)}</p>`).join('');
// textes simples
export const t = (h, C, a) => h.esc(lis(C, a) || '');
export const tp = (h, C, a) => paras(h, lis(C, a));
export const donnees = (h, C) => JSON.stringify({ boutique: C.boutique, horaires: C.horaires, exceptions: C.exceptions, feriesFermes: C.feriesFermes, postes: C.postes, motifs: C.motifs, montures: C.montures.filter((m) => m.visible !== false).map(({ id, nom, prix, cent }) => ({ id, nom, prix, cent })) }).replace(/</g, '\\u003c');

// ---------- montures : un plateau à cases ----------
const caseM = (h, m, tag = 'h3', s = '(max-width:760px) 50vw, 33vw') => `<li class="case" data-forme="${h.esc(m.forme)}" data-matiere="${h.esc(m.matiere)}" data-visage="${visage(m)}" data-prix="${+m.prix}" data-cent="${m.cent ? 1 : 0}"><a href="${h.lien(m)}"><span class="case-i">${h.img(m.photo, `Monture ${m.nom}, ${m.couleur}`, { sizes: s })}${m.nouveau ? '<em>Nouveau</em>' : ''}</span><span class="case-t"><${tag}>${h.esc(m.nom)}</${tag}><strong>${prix(m.prix)}</strong><span>${h.esc(m.forme)}, ${h.esc(m.couleur.toLowerCase())}${+m.stock ? '' : ', sur commande'}</span></span></a></li>`;
export const plateau = (h, C, n) => visibles(C.montures).filter((m) => m.photo).slice(0, +n || 6).map((m) => caseM(h, m)).join('');
export const montures = (h, C) => visibles(C.montures).map((m) => caseM(h, m, 'h2')).join('');
export const compte = (h, C) => { const n = visibles(C.montures).length; return `${n} monture${n > 1 ? 's' : ''}`; };
export const filtres = (h, C) => {
  const V = visibles(C.montures), d = (k) => [...new Set(V.map((m) => m[k]))].filter(Boolean), s = (n, l, L) => `<label><span>${l}</span><select name="${n}"><option value="">Peu m’importe</option>${L.map((x) => `<option value="${h.esc(Array.isArray(x) ? x[0] : x)}">${h.esc(Array.isArray(x) ? x[1] : x)}</option>`).join('')}</select></label>`;
  return s('visage', 'Mon visage est', [['étroit', 'Plutôt étroit'], ['moyen', 'Moyen'], ['large', 'Plutôt large']]) + s('forme', 'Forme', d('forme')) + s('matiere', 'Matière', d('matiere')) + s('prix', 'Prix de la monture', [['30', '30 € (100 % Santé)'], ['150', 'Jusqu’à 150 €'], ['180', 'Jusqu’à 180 €']]);
};
const dessin = (m) => { const e = 100 / (2 * m.verre + +m.pont), v = m.verre * e, p = m.pont * e; return `<svg class="cotes" viewBox="-2 -4 104 40" role="img" aria-label="Verre ${m.verre} mm, pont ${m.pont} mm, branche ${m.branche} mm"><rect x="0" y="4" width="${v}" height="20" rx="8"/><rect x="${v + p}" y="4" width="${v}" height="20" rx="8"/><path d="M${v} 12q${p / 2} -5 ${p} 0"/><g><path d="M0 29h${v}M0 27.4v3.2M${v} 27.4v3.2M${v} 1h${p}M${v} -.6v3.2M${v + p} -.6v3.2"/></g><text x="${v / 2}" y="35.4">${m.verre} mm</text><text x="${v + p / 2}" y="35.4">${m.pont} mm</text><text x="${v * 1.5 + p}" y="16">branche ${m.branche} mm</text></svg>`; };
export const monture = (h, C, a) => {
  const id = a === '?' ? h.q?.get('m') : a, m = C.montures.find((x) => x.id === id);
  if (!m || (m.visible === false && !h.q?.has('brouillon'))) return `<section class="fi fi-0"><h1>Cette monture n’est plus sur le plateau</h1><p>Elle est partie, ou elle a changé de nom. On en a d’autres dans le même esprit.</p><p><a class="bouton" href="${h.rac}lunettes/">Voir les montures</a></p></section>`;
  const v = visage(m), base = visibles(C.tarifs).find((x) => x.groupe.startsWith('Verres')), proches = visibles(C.montures).filter((x) => x.id !== m.id && x.photo).sort((x, y) => (y.forme === m.forme) * 2 + (visage(y) === v) - (x.forme === m.forme) * 2 - (visage(x) === v)).slice(0, 3), n = [...m.nom].length;
  return `<section class="fi"><div class="fi-i" style="--n:${Math.max(5, n)}"><h1>${h.esc(m.nom)}</h1>${h.img(m.photo, `Monture ${m.nom}, ${m.forme.toLowerCase()}, ${m.couleur}`, { eager: true, sizes: '100vw' })}</div>
<div class="fi-t"><div class="fi-a"><p class="fi-p">${prix(m.prix)}${m.cent ? ' <span>remboursés en totalité avec l’offre 100 % Santé</span>' : base ? ` <span>la monture seule, et ${prix(+m.prix + +base.prix)} avec des verres ${h.esc(base.nom.toLowerCase())}</span>` : ''}</p><p class="fi-x">${h.esc(m.texte)}</p><p class="fi-s">${+m.stock ? `${m.stock > 1 ? m.stock + ' exemplaires' : 'Un exemplaire'} en boutique aujourd’hui.` : 'Épuisée pour l’instant. On la recommande pour vous, comptez dix jours.'}</p><p class="fi-b"><a class="bouton" href="${h.rac}rendez-vous/?motif=conseil&amp;monture=${m.id}">L’essayer en boutique</a><a class="lien" href="${h.rac}verres/?monture=${m.id}#total">Calculer avec mes verres</a></p></div>
<div class="fi-d">${dessin(m)}<dl><div><dt>Va plutôt à</dt><dd>un visage ${v}</dd></div><div><dt>Forme</dt><dd>${h.esc(m.forme)}</dd></div><div><dt>Matière</dt><dd>${h.esc(m.matiere)}</dd></div><div><dt>Couleur</dt><dd>${h.esc(m.couleur)}</dd></div><div><dt>Fabriquée par</dt><dd>${h.esc(m.marque)}</dd></div></dl><p>Ces trois nombres sont aussi écrits à l’intérieur d’une branche de vos lunettes actuelles. Si vous êtes bien dedans, cherchez une largeur de verre proche.</p></div></div></section>
${proches.length ? `<section class="fi-v"><h2>Dans le même esprit</h2><ul class="plateau p3">${proches.map((x) => caseM(h, x)).join('')}</ul></section>` : ''}`;
};

// ---------- prix ----------
const ligne = (h, x) => `<li><div><h3>${h.esc(x.nom)}</h3><p>${h.esc(x.texte || '')}</p></div><strong>${x.des ? '<small>dès</small> ' : ''}${prix(x.prix)}</strong></li>`;
export const tarifs = (h, C, g) => visibles(C.tarifs).filter((x) => x.groupe === g).map((x) => ligne(h, x)).join('');
export const paires = (h, C) => {
  const V = visibles(C.tarifs).filter((x) => x.groupe.startsWith('Verres')), M = visibles(C.montures), P = [], cent = M.find((m) => m.cent), chere = M.filter((m) => !m.cent && m.photo && +m.stock);
  if (cent) P.push([cent, 'Verres 100 % Santé, selon votre correction', 0]); if (V[0] && chere[0]) { const m = [...chere].sort((a, b) => a.prix - b.prix)[0]; P.push([m, `Verres ${V[0].nom.toLowerCase()}, pour voir de loin`, +m.prix + +V[0].prix]); } const pr = V.find((x) => /progressif/i.test(x.nom)), m3 = chere.find((m) => m.verre >= 53) || chere[1]; if (pr && m3) P.push([m3, `Verres ${pr.nom.toLowerCase()}, à toutes les distances`, +m3.prix + +pr.prix]);
  return P.map(([m, x, p], i) => `<li><a href="${h.lien(m)}"><span class="pa-i">${h.img(m.photo, '', { sizes: '(max-width:760px) 90vw, 30vw' })}</span><strong>${i === 0 && p === 0 ? '0 €' : prix(p)}</strong><span>${h.esc(m.nom)} à ${prix(m.prix)}<br>${h.esc(x)}</span><small>${p === 0 ? 'Reste à payer avec une complémentaire responsable' : 'Avant remboursement de votre complémentaire'}</small></a></li>`).join('');
};
export const calcul = (h, C) => {
  const V = visibles(C.tarifs).filter((x) => x.groupe.startsWith('Verres')), O = visibles(C.tarifs).filter((x) => x.groupe === 'Options'), M = visibles(C.montures);
  return `<label class="ch"><span>La monture</span><select name="monture"><option value="0">J’ai déjà ma monture</option>${M.map((m, i) => `<option value="${+m.prix}" data-id="${m.id}"${i === 1 ? ' selected' : ''}>${h.esc(m.nom)}, ${prix(m.prix)}</option>`).join('')}</select></label><fieldset><legend>Les verres</legend>${V.map((x, i) => `<label class="rad"><input type="radio" name="verres" value="${+x.prix}" data-n="${h.esc(x.nom)}"${i ? '' : ' checked'}><span>${h.esc(x.nom)}</span><b>${prix(x.prix)}</b></label>`).join('')}</fieldset><fieldset><legend>En plus, si besoin</legend>${O.map((x) => `<label class="rad"><input type="checkbox" name="option" value="${+x.prix}" data-n="${h.esc(x.nom)}"><span>${h.esc(x.nom)}</span><b>${prix(x.prix)}</b></label>`).join('')}</fieldset>`;
};

// ---------- boutique ----------
export const equipe = (h, C) => visibles(C.equipe).map((p) => `<li><div class="eq-i">${h.img(p.photo, `Portrait de ${p.nom}`, { sizes: '(max-width:760px) 100vw, 33vw' })}</div><h3>${h.esc(p.nom)}</h3><p class="eq-r">${h.esc(p.role)}</p><p>${h.esc(p.texte)}</p></li>`).join('');
const passees = (C) => visibles(C.actus).filter((a) => !a.date || a.date <= iso(maintenant())).sort((a, b) => (a.date < b.date ? 1 : -1));
const actu = (h, a, tag) => `<article class="ac" id="${h.esc(a.id)}"><div class="ac-i">${h.img(a.photo, '', { sizes: '(max-width:760px) 100vw, 50vw' })}</div><div class="ac-t"><p class="ac-d">${a.date ? maj(dateCourte(deIso(a.date), 1)) : ''}</p><${tag}>${h.esc(a.titre)}</${tag}>${paras(h, a.texte)}</div></article>`;
export const derniere = (h, C) => { const a = passees(C)[0]; return a ? actu(h, a, 'h2') : ''; };
export const actus = (h, C) => passees(C).map((a) => actu(h, a, 'h2')).join('') || '<p>Pas d’actualité pour le moment.</p>';
export const questions = (h, C) => visibles(C.questions).map((q) => `<details><summary>${h.esc(q.q)}</summary>${paras(h, q.r)}</details>`).join('');

// ---------- horaires, adresse, rendez-vous ----------
export const horaires = (h, C) => { let k = 0; return horairesGroupes(C).map(([j, x]) => { const n = /( à | et )/.exec(j), noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], [a, b] = j.toLowerCase().split(/ à | et /).map((y) => noms.indexOf(y)), L = []; for (let i = SEM.indexOf(a); i <= SEM.indexOf(n ? b : a); i++) L.push(SEM[i]); k++; return `<div data-jour="${L.join(',')}"><dt>${j}</dt><dd>${x.split(', ').map((y) => `<span>${y}</span>`).join(', ')}</dd></div>`; }).join(''); };
export const adresse = (h, C) => `${h.esc(C.boutique.adresse)}<br>${h.esc(C.boutique.cp)} ${h.esc(C.boutique.ville)}`;
export const tel = (h, C) => `<a class="lien" href="tel:${h.esc(C.boutique.tel.replace(/\D/g, '').replace(/^0/, '+33'))}">${h.esc(C.boutique.tel)}</a>`;
export const mel = (h, C) => `<a class="lien" href="mailto:${h.esc(C.boutique.mel)}">${h.esc(C.boutique.mel)}</a>`;
export const motifs = (h, C) => C.motifs.map((m, i) => `<label class="mo"><input type="radio" name="motif" value="${m.id}"${i ? '' : ' checked'}><span><strong>${h.esc(m.nom)}</strong><small>${m.duree} min, ${h.esc(m.prix)}</small><em>${h.esc(m.texte)}</em></span></label>`).join('');
