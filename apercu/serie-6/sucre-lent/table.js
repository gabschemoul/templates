// Réservation d'une table : jours ouverts, créneaux, calendrier, formulaire. Réglages dans <script id="donnees"> : resa {semaine, conges, max, nom, prix}
(function (g) {
  const el0 = document.getElementById('donnees'); if (!el0) return; const D = JSON.parse(el0.textContent).resa, J = 864e5;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], SEM = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const nb = (s) => s.replace(/ ([:;?!»€%])/g, '\u00a0$1').replace(/(\d) (h|€)/g, '$1\u00a0$2').replace(/h (\d\d)/g, 'h\u00a0$1');
  const alea = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35); x ^= x >>> 13; x = Math.imul(x, 0x27d4eb2f); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  const paris = () => { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach((x) => { p[x.type] = +x.value; }); return { n: Math.round(Date.UTC(p.year, p.month - 1, p.day) / J), m: p.hour * 60 + p.minute }; };
  const auj = paris().n, FIN = auj + (D.jours || 75), jour = (n) => new Date(n * J), iso = (n) => jour(n).toISOString().slice(0, 10), lit = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || '') ? Math.round(Date.parse(s + 'T00:00:00Z') / J) : null);
  const min = (h) => { const [a, b] = h.split(':'); return a * 60 + +b; }, heure = (h) => { const [a, b] = h.split(':'); return +a + '\u00a0h' + (b === '00' ? '' : '\u00a0' + b); };
  const dire = (n, sem) => { const d = jour(n); return `${sem ? SEM[d.getUTCDay()] + ' ' : ''}${d.getUTCDate()}${d.getUTCDate() === 1 ? 'er' : ''} ${MOIS[d.getUTCMonth()]}`; };
  const quand = (n) => (n === auj ? 'aujourd\'hui' : n === auj + 1 ? 'demain' : dire(n, 1));
  const conge = (n) => { const s = iso(n), c = s.slice(5); return (D.conges || []).find(([a, b]) => (a.length === 5 ? (a <= b ? c >= a && c <= b : c >= a || c <= b) : s >= a && s <= b)); };
  const services = (n) => (conge(n) ? [] : (D.semaine[jour(n).getUTCDay()] || []).map((k) => D.services[k] && { k, ...D.services[k] }).filter(Boolean));
  // créneaux : la salle se remplit davantage le week-end et pour les grandes tables
  const creneaux = (n, k, p) => { const s = D.services[k], we = [5, 6].includes(jour(n).getUTCDay()), t = paris(); return s.h.map((h, i) => { const passe = n < t.n || (n === t.n && min(h) < t.m + 30), x = alea(n * 31 + i, k.length * 7 + i), pt = Math.min(1, Math.max(0, (n - auj) / 25)); return { h, ok: !passe && n <= FIN && x > .16 + (we ? .26 : .04) + p * .05 - pt * .22 }; }); };
  const libre = (n, p) => n >= auj && n <= FIN && services(n).some((s) => creneaux(n, s.k, p).some((c) => c.ok));
  const prochain = (p = 2) => { for (let n = auj; n <= FIN; n++) for (const s of services(n)) { const L = creneaux(n, s.k, p).filter((c) => c.ok); if (L.length) return { n, k: s.k, L }; } return null; };
  const etat = () => { const t = paris(); for (const s of services(t.n)) { const a = min(s.h[0]), b = min(s.fin); if (t.m >= a && t.m < b) return { ouvert: true, mot: nb(`Ouvert, jusqu'à ${heure(s.fin)}`) }; if (t.m < a) return { ouvert: false, mot: nb(`Ouvre ${a - t.m < 90 ? 'bientôt, ' : 'aujourd\'hui '}à ${heure(s.h[0])}`) }; } for (let n = t.n + 1; n < t.n + 40; n++) { const S = services(n); if (S.length) return { ouvert: false, mot: nb(`Fermé, ouvre ${quand(n)} à ${heure(S[0].h[0])}`) }; } return { ouvert: false, mot: 'Fermé' }; };

  class Resa {
    constructor(el, o = {}) {
      this.el = el; this.o = o; this.p = Math.min(D.max, Math.max(1, o.p || 2)); this.n = o.n && services(o.n).length && o.n >= auj && o.n <= FIN ? o.n : null; this.h = o.h || null; this.k = null;
      const d = jour(this.n || auj); this.m = d.getUTCFullYear() * 12 + d.getUTCMonth(); if (!this.n && ![...Array(31)].some((_, i) => { const x = jour(auj + i); return x.getUTCMonth() === d.getUTCMonth() && libre(auj + i, this.p); })) this.m++;
      el.innerHTML = `<div class="rt-p" role="group" aria-label="Nombre de personnes"><p class="rt-t">Combien serez-vous&nbsp;?</p><div class="rt-n">${[...Array(D.max)].map((_, i) => `<button type="button" data-p="${i + 1}" aria-label="${i + 1} personne${i ? 's' : ''}">${i + 1}</button>`).join('')}</div>${D.plus ? `<p class="rt-x">${D.plus}</p>` : ''}</div><div class="rt-c"></div><div class="rt-h" aria-live="polite"></div>`;
      el.classList.add('rt'); this.cal = el.querySelector('.rt-c'); this.hs = el.querySelector('.rt-h');
      el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const q = b.dataset; if (q.p) { this.p = +q.p; this.tout(); } else if (q.v) { this.m += +q.v; this.mois(); const x = this.cal.querySelector(`[data-v="${q.v}"]`); x && !x.disabled && x.focus(); } else if (q.n) { this.n = +q.n; this.h = null; this.tout(); this.cal.querySelector(`[data-n="${q.n}"]`)?.focus({ preventScroll: true }); this.hs.classList.remove('neuf'); this.hs.offsetWidth; this.hs.classList.add('neuf'); } else if (q.h) { this.h = q.h; this.k = q.k; this.heures(); this.hs.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); this.dit(); } });
      el.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], c = e.target.closest('[data-n]'); if (!k || !c) return; e.preventDefault(); let n = +c.dataset.n + k; while (n >= auj && n <= FIN && !libre(n, this.p)) n += Math.sign(k); if (n < auj || n > FIN) return; const d = jour(n), M = d.getUTCFullYear() * 12 + d.getUTCMonth(); if (M !== this.m) { this.m = M; this.mois(); } const x = this.cal.querySelector(`[data-n="${n}"]`); if (x) { this.cal.querySelectorAll('[data-n]').forEach((y) => { y.tabIndex = -1; }); x.tabIndex = 0; x.focus(); } });
      this.tout();
    }
    tout() { this.el.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.p === this.p)); this.mois(); this.heures(); this.dit(); }
    dit() { this.o.sur && this.o.sur(this); }
    mois() {
      const d0 = jour(auj), dF = jour(FIN), m0 = d0.getUTCFullYear() * 12 + d0.getUTCMonth(), m1 = dF.getUTCFullYear() * 12 + dF.getUTCMonth(); this.m = Math.max(m0, Math.min(m1, this.m)); const y = Math.floor(this.m / 12), mm = this.m % 12, n0 = Math.round(Date.UTC(y, mm, 1) / J), nj = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate(), dec = (jour(n0).getUTCDay() + 6) % 7; let t = '', f = 0;
      for (let q = 0; q < nj; q++) { const n = n0 + q, hors = n < auj || n > FIN, S = hors ? [] : services(n), ok = !hors && libre(n, this.p), cl = hors ? 'passe' : !S.length ? 'ferme' : ok ? '' : 'plein', foc = ok && (this.n === n || (!f && !(this.n >= n0 && this.n < n0 + nj))); if (foc) f = 1; t += `<button type="button" data-n="${n}" class="${cl}${n === auj ? ' auj' : ''}"${ok ? '' : ' disabled'} tabindex="${foc ? 0 : -1}" aria-pressed="${n === this.n}" aria-label="${dire(n, 1)}${hors ? '' : !S.length ? ', fermé' : ok ? '' : ', complet'}">${q + 1}</button>`; }
      const fl = '<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h22m-5-5 5 5-5 5"/></svg>'; this.cal.innerHTML = `<div class="rt-m"><p class="rt-t">${MOIS[mm]} ${y}</p><button type="button" data-v="-1" class="g" aria-label="Mois précédent"${this.m <= m0 ? ' disabled' : ''}>${fl}</button><button type="button" data-v="1" aria-label="Mois suivant"${this.m >= m1 ? ' disabled' : ''}>${fl}</button></div><div class="rt-s" aria-hidden="true">${['lu', 'ma', 'me', 'je', 've', 'sa', 'di'].map((x) => `<span>${x}</span>`).join('')}</div><div class="rt-g">${'<i></i>'.repeat(dec)}${t}</div>`;
    }
    heures() {
      if (!this.n) { const x = prochain(this.p); this.hs.innerHTML = `<p class="rt-t">À quelle heure&nbsp;?</p><p class="rt-v">${nb(`Choisissez un jour. ${x ? `La prochaine table pour ${this.p} est ${quand(x.n)} à ${heure(x.L[0].h)}.` : ''}`)}</p>`; return; }
      let ok = false; const S = services(this.n), seul = this.o.seul && this.o.seul(); // seul : un lieu avec une seule heure de départ
      this.hs.innerHTML = `<p class="rt-t">${quand(this.n).replace(/^./, (c) => c.toUpperCase())}</p>` + S.map((s) => `<div class="rt-sv"><p>${s.nom}</p><div>${creneaux(this.n, s.k, this.p).map((c) => ({ ...c, ok: c.ok && (!seul || seul === c.h) })).map((c) => { const a = c.ok && this.h === c.h; if (a) { ok = true; this.k = s.k; } return `<button type="button" data-h="${c.h}" data-k="${s.k}"${c.ok ? '' : ' disabled'} aria-pressed="${a}">${heure(c.h)}</button>`; }).join('')}</div></div>`).join(''); if (!ok) this.h = null;
    }
    get prete() { return !!(this.n && this.h); }
    get url() { return `?d=${iso(this.n)}&h=${this.h}&p=${this.p}`; }
    get phrase() { return nb(`${dire(this.n, 1)} à ${heure(this.h)}, pour ${this.p} personne${this.p > 1 ? 's' : ''}`); }
  }
  // page de réservation : formulaire, récapitulatif, confirmation
  const page = (f, fini, o = {}) => {
    const q = new URLSearchParams(location.search), $ = (s) => f.querySelector(s), rec = $('[data-recap]'), ret = $('[data-retour]'), env = $('[type=submit]');
    const r = new Resa($('[data-resa]'), { p: +q.get('p') || 2, n: lit(q.get('d')), h: q.get('h'), ...o, sur: (x) => { rec.textContent = x.prete ? x.phrase.replace(/^./, (c) => c.toUpperCase()) + '.' : 'Choisissez un jour et une heure.'; env.classList.toggle('attend', !x.prete); if (ret.textContent) ret.textContent = ''; } });
    if (q.get('occ')) { const c = f.querySelector(`[name=occ][value="${CSS.escape(q.get('occ'))}"]`); if (c) c.checked = true; }
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = (n) => f.elements[n].value.trim(), er = []; f.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid')); const mal = (n, t) => { er.push(t); f.elements[n].setAttribute('aria-invalid', 'true'); };
      if (!r.prete) er.push(r.n ? 'une heure' : 'un jour et une heure'); if (v('nom').length < 2) mal('nom', 'votre nom'); if (v('tel').replace(/\D/g, '').length < 10) mal('tel', 'un numéro de téléphone complet'); if (!/^\S+@\S+\.\S{2,}$/.test(v('mel'))) mal('mel', 'une adresse e-mail valable');
      if (er.length) { ret.textContent = `Il manque ${er.length > 1 ? er.slice(0, -1).join(', ') + ' et ' + er.at(-1) : er[0]}.`; (f.querySelector('[aria-invalid]') || r.el.querySelector(r.n ? '[data-h]:not(:disabled)' : '.rt-g [tabindex="0"]'))?.focus(); return; }
      fini(r, { nom: v('nom'), tel: v('tel') }); }); return r;
  };
  g.Table = { D, auj, FIN, dire, quand, heure, iso, lit, services, creneaux, libre, prochain, etat, Resa, page, nb };
})(window);
