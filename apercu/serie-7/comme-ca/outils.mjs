// Fonctions communes au site et à la gestion : dates, horaires, créneaux, prix, images. Sans dépendance, lues par Node et par le navigateur.
export const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const SEMAINE = [1, 2, 3, 4, 5, 6, 0];
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const typo = (h) => h.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<textarea[\s\S]*?<\/textarea>|<[^>]+>)/).map((x) => (x.startsWith('<') ? x : x.replace(/'/g, '’').replace(/ ([:;?!»€%])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (\d{3})(?!\d)/g, '$1\u202f$2').replace(/(\d) (h|m²|m|km|cm|mm|kg|cl|ans|min)(?![\wÀ-ÿ])/g, '$1\u00a0$2'))).join('');
export const mn = (s) => { const [h, m] = String(s).split(':'); return +h * 60 + +(m || 0); };
export const hhmm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
export const heure = (m) => `${Math.floor(m / 60)} h${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`;
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const maintenant = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
export const dateLongue = (d, an) => `${JOURS[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}${an ? ' ' + d.getFullYear() : ''}`;
export const dateCourte = (d, an) => `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}${an ? ' ' + d.getFullYear() : ''}`;
export const prix = (n, zero = 'Offert') => (+n === 0 ? zero : `${String(Number.isInteger(+n) ? +n : (+n).toFixed(2).replace('.', ',')).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`);
export const ident = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sans-nom';

// jours fériés français de l'année
export function feries(an) {
  const a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), jo = ((h + l - 7 * m + 114) % 31) + 1;
  const p = new Date(an, mo - 1, jo), F = { [`${an}-01-01`]: 'Jour de l’an', [`${an}-05-01`]: '1er mai', [`${an}-05-08`]: '8 mai', [`${an}-07-14`]: '14 juillet', [`${an}-08-15`]: '15 août', [`${an}-11-01`]: 'Toussaint', [`${an}-11-11`]: '11 novembre', [`${an}-12-25`]: 'Noël' };
  F[iso(plus(p, 1))] = 'Lundi de Pâques'; F[iso(plus(p, 39))] = 'Ascension'; F[iso(plus(p, 50))] = 'Lundi de Pentecôte'; return F;
}
// l'exception du jour, s'il y en a une : fermeture, horaires spéciaux ou jour férié
export function exception(C, d) {
  const j = iso(d), x = (C.exceptions || []).find((e) => e.du && j >= e.du && j <= (e.au || e.du)); if (x) return x;
  const f = C.feriesFermes !== false && feries(d.getFullYear())[j]; return f ? { motif: f, ferie: true } : null;
}
export function plages(C, d) { const x = exception(C, d); if (x) return (x.plages || []).map((p) => p.map(mn)); return (C.horaires[d.getDay()] || []).filter((p) => p[0] && p[1]).map((p) => p.map(mn)); }
// ouvert ou fermé, et la prochaine étape
export function etat(C, t = maintenant()) {
  const m = t.getHours() * 60 + t.getMinutes(), P = plages(C, t);
  for (const [a, b] of P) if (m >= a && m < b) return { ouvert: true, court: `Ouvert jusqu’à ${heure(b)}`, jusqua: b };
  for (const [a] of P) if (m < a) return { ouvert: false, court: `Ouvre à ${heure(a)}` };
  for (let i = 1; i < 45; i++) { const d = plus(t, i), Q = plages(C, d); if (Q.length) return { ouvert: false, court: `Ouvre ${i === 1 ? 'demain' : i < 7 ? JOURS[d.getDay()] : 'le ' + dateCourte(d)} à ${heure(Q[0][0])}` }; }
  return { ouvert: false, court: 'Fermé' };
}
// horaires regroupés : [« Mardi à vendredi », « 9 h 30 à 12 h 30, 14 h à 19 h »]
export function horairesGroupes(C) {
  const t = (P) => (P && P.filter((p) => p[0] && p[1]).length ? P.filter((p) => p[0] && p[1]).map((p) => `${heure(mn(p[0]))} à ${heure(mn(p[1]))}`).join(', ') : 'Fermé'), R = [];
  for (const j of SEMAINE) { const x = t(C.horaires[j]), l = R[R.length - 1]; if (l && l.x === x) l.b = j; else R.push({ a: j, b: j, x }); }
  return R.map((r) => [maj(r.a === r.b ? JOURS[r.a] : `${JOURS[r.a]} ${SEMAINE.indexOf(r.b) - SEMAINE.indexOf(r.a) === 1 ? 'et' : 'à'} ${JOURS[r.b]}`), r.x]);
}
// créneaux libres d'un jour (minutes), selon la durée et les rendez-vous déjà pris
export function creneaux(C, d, duree, pris = [], t = maintenant()) {
  const j = iso(d), auj = iso(t), m = t.getHours() * 60 + t.getMinutes(), L = pris.filter((r) => r.jour === j && r.etat !== 'annule'), pas = duree <= 15 ? 15 : 30, R = [];
  if (j < auj) return R;
  for (const [a, b] of plages(C, d)) for (let x = a; x + duree <= b; x += pas) { if (j === auj && x < m + 60) continue; if (L.filter((r) => x < r.debut + r.duree && r.debut < x + duree).length < (C.postes || 1)) R.push(x); }
  return R;
}
// rendez-vous de démonstration, toujours les mêmes pour un jour donné
const GENS = ['Camille Aubry', 'Moussa Keita', 'Jeanne Tessier', 'Yann Le Goff', 'Sonia Mrad', 'Pierre Vasseur', 'Lina Bouaziz', 'Hugues Marchal', 'Inès Carpentier', 'Paul Nguyen', 'Mireille Roche', 'Sacha Lemoine', 'Aline Fabre', 'Karim Saïdi', 'Odette Morin', 'Théo Blanchet'];
export function graines(C, t = maintenant()) {
  const R = [], M = C.motifs || []; if (!M.length) return R;
  for (let i = -1; i < 24; i++) {
    const d = plus(t, i); let s = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); const al = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); al(); al();
    for (const [a, b] of plages(C, d)) { let x = a; while (x + 15 <= b) { const mo = M[Math.floor(al() * M.length)]; if (al() < (i < 5 ? 0.62 : 0.34) && x + mo.duree <= b) { const g = Math.floor(al() * GENS.length); R.push({ id: `d${iso(d)}-${x}`, jour: iso(d), debut: x, duree: mo.duree, motif: mo.id, nom: GENS[g], tel: `06 39 98 ${String(10 + g * 3)} ${String(11 + (x % 80))}`, mot: '', source: al() < 0.6 ? 'site' : 'boutique', etat: i < 0 ? 'venu' : 'prevu', demo: true }); x += mo.duree; } else x += 30; x = Math.ceil(x / 15) * 15; } }
  }
  return R;
}
// balise image : photo du site (photos.json) ou photo envoyée depuis la gestion
export const faitImg = (dims, rac, envois = {}) => (n, alt = '', o = {}) => {
  const c = `${o.cls ? ` class="${o.cls}"` : ''}${o.style ? ` style="${o.style}"` : ''}${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"`;
  if (envois[n]) return `<img src="${envois[n]}" alt="${esc(alt)}"${c}>`;
  const d = dims[n]; if (!d) return `<span class="sans-photo" role="img" aria-label="${esc(alt || 'Photo à ajouter')}">Photo à ajouter</span>`;
  return `<img src="${rac}img/${n}.webp"${d[2] < d[0] ? ` srcset="${rac}img/${n}-s.webp ${d[2]}w, ${rac}img/${n}.webp ${d[0]}w" sizes="${o.sizes || '100vw'}"` : ''} width="${d[0]}" height="${d[1]}" alt="${esc(alt)}"${c}>`;
};
export const visibles = (L) => (L || []).filter((x) => x.visible !== false);
