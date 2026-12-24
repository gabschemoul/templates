// Prise de rendez-vous : s'accroche à [data-rdv], quel que soit l'habillage du site
import { creneaux, exception, plages, iso, deIso, plus, maintenant, heure, hhmm, dateLongue, maj, JOURS, MOIS, typo, esc } from './outils.mjs'; import { liste, ajoute, change } from './agenda.mjs';
const S = { motif: '', jour: '', debut: null, monture: '', mois: null }; let C, F, pris = [];
const $ = (s, e = F) => e.querySelector(s), t = maintenant(), q = new URLSearchParams(location.search), fin = plus(t, 60);
const motif = () => C.motifs.find((m) => m.id === S.motif) || C.motifs[0], libres = (d) => creneaux(C, d, motif().duree, pris);
function jours() {
  const Z = $('[data-jours]'), mois = Z.dataset.jours === 'mois'; let h = '';
  const b = (d) => { const n = d < plus(t, -1) || d > fin ? 0 : libres(d).length, x = exception(C, d), o = plages(C, d).length; return `<button type="button" data-j="${iso(d)}" aria-pressed="${S.jour === iso(d)}"${n ? '' : ' disabled'}${x ? ` title="${esc(x.motif || 'Fermé')}"` : ''} aria-label="${dateLongue(d)}, ${n ? n + (n > 1 ? ' heures libres' : ' heure libre') : o ? 'complet' : 'fermé'}"><span class="j-n">${JOURS[d.getDay()].slice(0, 3)}</span><span class="j-d">${d.getDate()}</span><span class="j-m">${MOIS[d.getMonth()]}</span><span class="j-l">${n ? n + (n > 1 ? ' libres' : ' libre') : o ? 'complet' : 'fermé'}</span></button>`; };
  if (mois) {
    const a = S.mois || (S.mois = new Date((S.jour ? deIso(S.jour) : t).getFullYear(), (S.jour ? deIso(S.jour) : t).getMonth(), 1)), k = (a.getDay() + 6) % 7, N = new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), prem = new Date(t.getFullYear(), t.getMonth(), 1), der = new Date(fin.getFullYear(), fin.getMonth(), 1);
    h = `<div class="j-t"><button type="button" data-mois="-1" aria-label="Mois d’avant"${a <= prem ? ' disabled' : ''}>Avant</button><strong aria-live="polite">${maj(MOIS[a.getMonth()])} ${a.getFullYear()}</strong><button type="button" data-mois="1" aria-label="Mois d’après"${a >= der ? ' disabled' : ''}>Après</button></div><div class="j-g">${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((x) => `<span class="j-e" aria-hidden="true">${x}</span>`).join('')}${'<span></span>'.repeat(k)}${Array.from({ length: N }, (_, i) => b(plus(a, i))).join('')}</div>`;
  } else { let n = 0; for (let i = 0; i < 60 && n < 14; i++) { const d = plus(t, i); if (plages(C, d).length) { h += b(d); n++; } } h = `<div class="j-g">${h}</div>`; }
  Z.innerHTML = typo(h);
}
function heures() {
  const Z = $('[data-heures]'); if (!S.jour) { Z.innerHTML = typo('<p class="h-v">Choisissez d’abord un jour.</p>'); return; }
  const L = libres(deIso(S.jour)); if (!L.includes(S.debut)) S.debut = null;
  const g = (n, X) => (X.length ? `<div><h4>${n}</h4><div class="h-g">${X.map((m) => `<button type="button" data-h="${m}" aria-pressed="${S.debut === m}">${heure(m)}</button>`).join('')}</div></div>` : '');
  Z.innerHTML = typo(`<p class="h-j">${maj(dateLongue(deIso(S.jour)))}</p>` + (L.length ? g('Matin', L.filter((m) => m < 780)) + g('Après-midi', L.filter((m) => m >= 780)) : '<p class="h-v">Ce jour est complet.</p>'));
}
function resume() {
  const Z = $('[data-resume]'); if (!Z) return; const m = motif(), mo = S.monture && C.montures.find((x) => x.id === S.monture);
  Z.innerHTML = typo(`<strong>${esc(m.nom)}</strong><span>${m.duree} min${m.prix ? ', ' + esc(m.prix) : ''}</span>${S.jour ? `<span>${maj(dateLongue(deIso(S.jour)))}${S.debut != null ? ', ' + heure(S.debut) : ''}</span>` : ''}${mo ? `<span>On vous prépare la ${esc(mo.nom)}</span>` : ''}`);
}
const tout = () => { jours(); heures(); resume(); };
const agenda = (r) => { const z = (m) => iso(deIso(r.jour)).replace(/-/g, '') + 'T' + hhmm(m).replace(':', '') + '00', x = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//rendez-vous//FR', 'BEGIN:VEVENT', 'UID:' + r.id, `DTSTART;TZID=Europe/Paris:${z(r.debut)}`, `DTEND;TZID=Europe/Paris:${z(r.debut + r.duree)}`, `SUMMARY:${motif().nom}, ${C.boutique.nom}`, `LOCATION:${C.boutique.adresse}\\, ${C.boutique.cp} ${C.boutique.ville}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); return URL.createObjectURL(new Blob([x], { type: 'text/calendar' })); };
async function envoie(e) {
  e.preventDefault(); const er = $('[data-er]'), v = (n) => (F.elements[n]?.value || '').trim(), dis = (x, c) => { er.textContent = x; const el = typeof c === 'string' ? $(c) : c; el?.focus?.({ preventScroll: true }); el?.scrollIntoView?.({ block: 'center' }); };
  er.textContent = ''; for (const n of ['nom', 'tel']) F.elements[n].removeAttribute('aria-invalid');
  if (!S.jour) return dis('Choisissez un jour.', '[data-jours] button:not(:disabled)'); if (S.debut == null) return dis('Choisissez une heure.', '[data-heures] button');
  if (!v('nom')) { F.elements.nom.setAttribute('aria-invalid', 'true'); return dis('Il nous manque votre nom.', F.elements.nom); }
  if (!/^(\+33|0)[1-9](\D?\d\d){4}$/.test(v('tel'))) { F.elements.tel.setAttribute('aria-invalid', 'true'); return dis('Ce numéro de téléphone semble incomplet.', F.elements.tel); }
  if (v('site')) return;
  const b = $('[type=submit]'); b.disabled = true;
  try {
    const m = motif(), r = await ajoute({ jour: S.jour, debut: S.debut, duree: m.duree, motif: m.id, nom: v('nom'), tel: v('tel'), mel: v('mel'), mot: v('mot'), monture: S.monture, source: 'site' }), Z = document.querySelector('[data-fait]');
    Z.querySelector('[data-quand]').innerHTML = typo(`${maj(dateLongue(deIso(r.jour)))}, ${heure(r.debut)}`); Z.querySelector('[data-quoi]').innerHTML = typo(`${esc(m.nom)}, ${m.duree} min, au nom de ${esc(r.nom)}.`);
    const a = Z.querySelector('[data-agenda]'); if (a) { a.href = agenda(r); a.download = 'rendez-vous.ics'; }
    const an = Z.querySelector('[data-annule]'); if (an) an.onclick = async () => { await change(r.id, { etat: 'annule', ...(r.cle ? { cle: r.cle } : {}) }); pris = await liste(C); Z.hidden = true; F.hidden = false; S.debut = null; tout(); F.scrollIntoView({ block: 'start' }); };
    F.hidden = true; Z.hidden = false; Z.tabIndex = -1; Z.focus({ preventScroll: true }); Z.scrollIntoView({ block: 'center' }); pris = await liste(C);
  } catch (x) { er.textContent = x.message; } finally { b.disabled = false; }
}
async function monte() {
  F = document.querySelector('[data-rdv]'); if (!F) return; C = JSON.parse(document.getElementById('cms').textContent); pris = await liste(C).catch(() => []);
  if (!S.motif) S.motif = C.motifs.some((m) => m.id === q.get('motif')) ? q.get('motif') : C.motifs[0].id; if (!S.monture && C.montures.some((m) => m.id === q.get('monture'))) S.monture = q.get('monture');
  if (!S.jour && /^\d{4}-\d\d-\d\d$/.test(q.get('jour') || '')) { const d = deIso(q.get('jour')); if (libres(d).length) { S.jour = iso(d); if (libres(d).includes(+q.get('heure'))) S.debut = +q.get('heure'); } }
  for (const r of F.querySelectorAll('[name=motif]')) r.checked = r.value === S.motif; const c = $('[data-monture]'); if (c) { const m = C.montures.find((x) => x.id === S.monture); c.hidden = !m; const n = c.querySelector('[data-nom]'); if (m && n) n.textContent = m.nom; }
  tout(); if (F._ok) return; F._ok = 1; if (F.elements.mot && !F.elements.mot.value && q.get('mot')) F.elements.mot.value = q.get('mot').slice(0, 280); F.addEventListener('submit', envoie);
  F.addEventListener('change', (e) => { if (e.target.name === 'motif') { S.motif = e.target.value; if (S.jour && !libres(deIso(S.jour)).length) S.jour = ''; tout(); } });
  F.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, foc = (s) => F.querySelector(s)?.focus({ preventScroll: true });
    if (d.j) { S.jour = d.j; tout(); foc(`[data-j="${d.j}"]`); } else if (d.h) { S.debut = +d.h; heures(); resume(); foc(`[data-h="${d.h}"]`); } else if (d.mois) { S.mois = new Date(S.mois.getFullYear(), S.mois.getMonth() + +d.mois, 1); jours(); foc(`[data-mois="${d.mois}"]:not(:disabled)`); } else if ('sansMonture' in d) { S.monture = ''; c.hidden = true; resume(); } });
}
if (document.documentElement.classList.contains('attend')) document.addEventListener('vues', monte); else { monte(); document.addEventListener('vues', monte); }
