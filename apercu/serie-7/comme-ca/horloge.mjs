// Ce qui dépend de l'heure : [data-ouvert] (ouvert ou fermé), [data-jour] (ligne d'horaire du jour), [data-prochains] (prochaines places libres)
import { etat, creneaux, maintenant, plus, plages, iso, heure, dateLongue, dateCourte, maj, typo, exception } from './outils.mjs'; import { liste } from './agenda.mjs';
const B = document.body;
async function passe() {
  const e = document.getElementById('cms'); if (!e) return; const C = JSON.parse(e.textContent), t = maintenant(), x = etat(C, t);
  for (const n of document.querySelectorAll('[data-ouvert]')) { n.textContent = typo(x.court); n.classList.toggle('est-ouvert', x.ouvert); }
  for (const n of document.querySelectorAll('[data-jour]')) n.classList.toggle('auj', n.dataset.jour.split(',').includes(String(t.getDay())));
  for (const n of document.querySelectorAll('[data-avis]')) { const L = []; for (let i = 0; i < 15 && L.length < 2; i++) { const d = plus(t, i), k = exception(C, d); if (k && !L.some((l) => l.k.motif === k.motif)) L.push({ d, k }); } n.hidden = !L.length; n.innerHTML = typo(L.map(({ d, k }) => `<span>${maj(dateLongue(d))} : ${plages(C, d).length ? plages(C, d).map((p) => `${heure(p[0])} à ${heure(p[1])}`).join(', ') : 'fermé'}${k.motif ? ` (${k.motif.replace(/</g, '&lt;')})` : ''}</span>`).join('')); }
  const P = document.querySelectorAll('[data-prochains]'); if (!P.length) return; const pris = await liste(C).catch(() => []);
  for (const n of P) { const m = C.motifs.find((y) => y.id === n.dataset.prochains) || C.motifs[0], N = +n.dataset.combien || 4, R = []; for (let i = 0; i < 40 && R.length < N; i++) { const d = plus(t, i), c = creneaux(C, d, m.duree, pris, t); for (const h of [c.find((v) => v < 780), c.find((v) => v >= 780)]) if (h != null && R.length < N) R.push([d, h, i]); } n.innerHTML = typo(R.map(([d, h, i]) => `<li><a href="${B.dataset.rac}rendez-vous/?motif=${m.id}&jour=${iso(d)}&heure=${h}"><span>${i === 0 ? 'Aujourd’hui' : i === 1 ? 'Demain' : maj(dateLongue(d))}</span> <strong>${heure(h)}</strong></a></li>`).join('')); }
}
if (document.documentElement.classList.contains('attend')) document.addEventListener('vues', passe); else { passe(); document.addEventListener('vues', passe); } setInterval(passe, 60000);
