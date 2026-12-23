// Séjours : disponibilités, prix, calendrier de dates, barre de recherche, page de réservation.
// Réglages dans <script id="donnees"> : sejour { chambres:[{slug,nom,prix,max,min}], ferme:[['01-05','01-20']], mois:[12 suppléments], we, seul, options:[{nom,titre,prix,par}] }
(function (g) {
  const DATA = JSON.parse(document.getElementById('donnees').textContent), D = DATA.sejour, CH = D.chambres, J = 864e5, rac = document.body.dataset.rac;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], SEM = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], nb = (t) => t.replace(/ ([:;!?»€])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  const jour = (n) => new Date(n * J), iso = (n) => jour(n).toISOString().slice(0, 10), lit = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || '') ? Math.round(+new Date(s + 'T00:00:00Z') / J) : null), pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
  const auj = (() => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date()).map((x) => [x.type, x.value])); return lit(`${p.year}-${p.month}-${p.day}`); })(), FIN = auj + 364;
  const h = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35); x ^= x >>> 13; x = Math.imul(x, 0x27d4eb2f); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  const euro = (n) => n.toLocaleString('fr-FR') + '\u00a0€', dire = (n, sem, an) => { const d = jour(n); return `${sem ? SEM[d.getUTCDay()] + ' ' : ''}${d.getUTCDate()}${d.getUTCDate() === 1 ? 'er' : ''} ${MOIS[d.getUTCMonth()]}${an ? ' ' + d.getUTCFullYear() : ''}`; };
  const ferme = (n) => { const c = iso(n).slice(5); return (D.ferme || []).some(([a, b]) => (a <= b ? c >= a && c <= b : c >= a || c <= b)); }, we = (n) => { const d = jour(n).getUTCDay(); return d === 5 || d === 6; };
  const libre = (i, n) => { if (n < auj || n > FIN || ferme(n)) return false; const m = jour(n).getUTCMonth(), p = (D.plein || [.28, .3, .34, .4, .46, .5, .58, .6, .52, .42, .34, .4])[m], L = 2 + (i % 3); return h(Math.floor((n + i * 5) / L), i + 3 + (D.graine || 0)) > p && !(we(n) && h(n, i + 40) < .3); };
  const prix = (i, n, p = 2) => CH[i].prix + (we(n) ? D.we || 0 : 0) + ((D.mois || [])[jour(n).getUTCMonth()] || 0) - (p === 1 ? D.seul || 0 : 0) + (p > 2 ? (p - 2) * (D.plus || 0) : 0);
  const mini = (i) => CH[i].min || 1, plage = (i, a, b) => { for (let n = a; n < b; n++) if (!libre(i, n)) return false; return b - a >= mini(i); }, total = (i, a, b, p) => { let s = 0; for (let n = a; n < b; n++) s += prix(i, n, p); return s; };
  const libres = (a, b, p = 1) => CH.map((c, i) => i).filter((i) => CH[i].max >= p && plage(i, a, b)), idx = (s) => CH.findIndex((c) => c.slug === s);
  const cle = 'sejour-' + (D.cle || 'x'), lire = () => { try { const s = JSON.parse(sessionStorage.getItem(cle) || 'null'); return s && (!s.a || s.a >= auj) ? s : {}; } catch { return {}; } }, ecrire = (o) => { try { sessionStorage.setItem(cle, JSON.stringify({ ...lire(), ...o })); } catch {} };
  const url = (o) => { const q = new URLSearchParams(); if (o.a) q.set('a', iso(o.a)); if (o.b) q.set('b', iso(o.b)); if (o.p) q.set('p', o.p); if (o.chambre) q.set('chambre', o.chambre); return `${rac}reserver/?${q}`; };
  const guide = (s) => (!s.a ? 'Choisissez votre soir d\'arrivée.' : !s.b ? `Arrivée le ${dire(s.a, 1)}. Et le départ\u00a0?` : `Du ${dire(s.a)} au ${dire(s.b)}, ${pl(s.b - s.a, 'nuit')}.`);
  const fl = '<svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h22m-5-5 5 5-5 5"/></svg>';

  class Cal {
    constructor(el, o = {}) { Object.assign(this, { el, a: null, b: null, ch: -1, sur() {} }, o); let d0 = this.a || auj; while (!this.a && ferme(d0) && d0 < FIN) d0++; const d = jour(d0); this.m = d.getUTCFullYear() * 12 + d.getUTCMonth(); el.classList.add('cal'); el.addEventListener('click', (e) => this.clic(e)); el.addEventListener('mouseover', (e) => { const c = e.target.closest('[data-n]'); if (this.a && !this.b) this.peint(c ? +c.dataset.n : null); }); el.addEventListener('mouseleave', () => { if (this.a && !this.b) this.peint(); }); el.addEventListener('keydown', (e) => this.touche(e)); this.rendu(); this.dit(); new ResizeObserver(() => { if (this.combien() !== this.nb) this.rendu(); }).observe(el); }
    combien() { return this.el.clientWidth > 600 ? 2 : 1; }
    nuit(n) { return this.ch >= 0 ? libre(this.ch, n) : CH.some((c, i) => libre(i, n)); }
    ok(a, b) { return this.ch >= 0 ? plage(this.ch, a, b) : libres(a, b).length > 0; }
    des(n) { if (this.ch >= 0) return libre(this.ch, n) ? prix(this.ch, n) : 0; let m = 0; CH.forEach((c, i) => { if (libre(i, n)) { const p = prix(i, n); if (!m || p < m) m = p; } }); return m; }
    rendu(sens = 0) {
      this.nb = this.combien(); const d0 = jour(auj), m0 = d0.getUTCFullYear() * 12 + d0.getUTCMonth(), m1 = m0 + 13 - this.nb; this.m = Math.max(m0, Math.min(this.m, m1)); let t = '';
      for (let k = 0; k < this.nb; k++) { const M = this.m + k, y = Math.floor(M / 12), mm = M % 12, n0 = Math.round(Date.UTC(y, mm, 1) / J), nj = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate(); t += `<div class="cal-m"><p class="cal-t">${MOIS[mm]} ${y}</p><div class="cal-s" aria-hidden="true">${['lu', 'ma', 'me', 'je', 've', 'sa', 'di'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">${'<i></i>'.repeat((jour(n0).getUTCDay() + 6) % 7)}`;
        for (let q = 0; q < nj; q++) { const n = n0 + q, hors = n < auj || n > FIN, f = !hors && ferme(n), p = hors || f ? 0 : this.des(n); t += `<button type="button" data-n="${n}" class="${hors ? 'hors' : f ? 'ferme' : p ? '' : 'pris'}"${hors || f ? ' disabled' : ''} tabindex="-1" aria-label="${dire(n, 1)}, ${f ? 'fermé' : hors ? 'passé' : p ? `dès ${p} euros` : 'complet'}"><b>${q + 1}</b><small>${p ? p + '\u00a0€' : ''}</small></button>`; }
        t += '</div></div>'; }
      this.el.innerHTML = `<div class="cal-l${sens ? ' glisse' : ''}" style="--sens:${sens}">${t}</div><div class="cal-n"><button type="button" data-v="-1" class="g" aria-label="Mois précédent"${this.m <= m0 ? ' disabled' : ''}>${fl}</button><button type="button" data-v="1" aria-label="Mois suivant"${this.m >= m1 ? ' disabled' : ''}>${fl}</button></div>`; this.peint();
    }
    peint(v = null) { const B = this.b || (this.a && v > this.a ? v : null); let f = null; this.el.querySelectorAll('[data-n]').forEach((c) => { const n = +c.dataset.n; c.classList.toggle('a', n === this.a); c.classList.toggle('b', !!this.a && n === B); c.classList.toggle('in', !!this.a && !!B && n > this.a && n < B); c.setAttribute('aria-pressed', n === this.a || n === this.b); if (!c.disabled && (!f || n === (this.foc || this.a))) f = c; }); if (f) f.tabIndex = 0; }
    clic(e) {
      const v = e.target.closest('[data-v]'); if (v) { const s = +v.dataset.v; this.m += s; this.rendu(s); const x = this.el.querySelector(`[data-v="${s}"]`); x && !x.disabled && x.focus(); return; } const c = e.target.closest('[data-n]'); if (!c || c.disabled) return; const n = +c.dataset.n; this.foc = n; let mot = '';
      if (!this.a || this.b || n <= this.a) { if (this.nuit(n)) { this.a = n; this.b = null; } else mot = 'Cette nuit est complète. Essayez un autre soir.'; }
      else if (this.ok(this.a, n)) this.b = n; else { const min = this.ch >= 0 ? mini(this.ch) : 1; if (n - this.a < min) mot = `${CH[this.ch].nom} se réserve pour ${min} nuits au minimum.`; else if (this.nuit(n)) { this.a = n; this.b = null; mot = `Une nuit est prise entre les deux. On repart du ${dire(n)}.`; } else mot = 'Une nuit est prise entre ces deux dates.'; }
      this.peint(); this.sur(this, nb(mot)); this.dit();
    }
    dit() { g.dispatchEvent(new CustomEvent('sejour', { detail: { a: this.a, b: this.b } })); }
    touche(e) { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], c = e.target.closest('[data-n]'); if (!k || !c) return; e.preventDefault(); let n = +c.dataset.n + k; while (ferme(n)) n += Math.sign(k); if (n < auj || n > FIN) return; const d = jour(n), M = d.getUTCFullYear() * 12 + d.getUTCMonth(); if (M < this.m || M >= this.m + this.nb) { this.m = M < this.m ? M : M - this.nb + 1; this.foc = n; this.rendu(); } const x = this.el.querySelector(`[data-n="${n}"]`); if (x) { x.tabIndex = 0; x.focus(); } }
    pose(a, b) { this.a = a; this.b = b; if (a) { const d = jour(a); this.m = d.getUTCFullYear() * 12 + d.getUTCMonth(); } this.rendu(); }
  }

  // barre de recherche : form[data-barre] avec [data-ouvre]×2 contenant [data-a] et [data-b], select p, [data-cal]
  function barre(f) {
    const q = (s) => f.querySelector(s), box = q('[data-cal]'), B = [...f.querySelectorAll('[data-ouvre]')], s0 = lire(), st = { a: s0.a || null, b: s0.b || null }; let cal = null; const mt = () => { q('[data-a]').textContent = st.a ? dire(st.a) : 'Choisir'; q('[data-b]').textContent = st.b ? dire(st.b) : 'Choisir'; }; mt(); if (s0.p) f.elements.p.value = s0.p;
    const ouvre = (on) => { box.hidden = !on; f.classList.toggle('ouverte', on); B.forEach((b) => b.setAttribute('aria-expanded', on)); if (!on) return; if (!cal) { box.innerHTML = '<div></div><div class="cal-p"><p aria-live="polite"></p><button type="button">Fermer</button></div>'; const m = box.querySelector('p'); cal = new Cal(box.firstChild, { ...st, sur: (c, t) => { st.a = c.a; st.b = c.b; mt(); m.textContent = t || guide(st); ecrire(st); if (st.b) setTimeout(() => { ouvre(false); q('[type=submit]').focus({ preventScroll: true }); }, 450); } }); m.textContent = guide(st); box.querySelector('.cal-p button').addEventListener('click', () => { ouvre(false); B[0].focus({ preventScroll: true }); }); } else cal.rendu(); };
    B.forEach((b) => b.addEventListener('click', () => ouvre(box.hidden))); document.addEventListener('pointerdown', (e) => { if (!box.hidden && !f.contains(e.target)) ouvre(false); }); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) { ouvre(false); B[0].focus({ preventScroll: true }); } });
    f.elements.p.addEventListener('change', () => ecrire({ p: +f.elements.p.value })); f.addEventListener('submit', (e) => { e.preventDefault(); if (!st.a || !st.b) return ouvre(true); location.href = url({ ...st, p: f.elements.p.value }); });
  }

  // calendrier d'une chambre : [data-cal-chambre="slug"], form[data-cal-form] à côté avec [data-cal-mot]
  function chambre(el) {
    const i = idx(el.dataset.calChambre), f = el.parentElement.querySelector('[data-cal-form]'), m = f.querySelector('[data-cal-mot]'), b = f.querySelector('[type=submit]'), s0 = lire(), st = s0.a && s0.b && plage(i, s0.a, s0.b) ? { a: s0.a, b: s0.b } : {};
    const maj = (t) => { b.disabled = !(st.a && st.b); m.textContent = t || (st.b ? `${guide(st)} ${euro(total(i, st.a, st.b, 2))} pour deux.` : guide(st)); }; new Cal(el, { ch: i, a: st.a || null, b: st.b || null, sur: (c, t) => { st.a = c.a; st.b = c.b; maj(t); if (st.b) ecrire(st); } }); maj(); f.addEventListener('submit', (e) => { e.preventDefault(); location.href = url({ ...st, p: lire().p, chambre: CH[i].slug }); });
  }
  const prochaine = (i) => { let n = auj; while (n < FIN && !plage(i, n, n + mini(i))) n++; return n; };

  // page de réservation : form[data-reserver]
  function page(f, fini) {
    const q = (s) => f.querySelector(s), qq = (s) => [...f.querySelectorAll(s)], u = new URLSearchParams(location.search), s0 = lire(), st = { a: null, b: null }, el = f.elements; const p0 = +(u.get('p') || s0.p || 2); if ([...el.p.options].some((o) => +o.value === p0)) el.p.value = p0;
    let a = lit(u.get('a')) || s0.a, b = lit(u.get('b')) || s0.b; if (!(a >= auj && b > a && b <= FIN + 1)) a = b = null; if (a && !libres(a, b).length) a = b = null; st.a = a; st.b = b; let ch = u.get('chambre') || s0.chambre || ''; const mot = q('[data-cal-mot]');
    const cal = new Cal(q('[data-cal]'), { a, b, sur: (c, t) => { st.a = c.a; st.b = c.b; maj(); mot.textContent = t || guide(st); if (st.b) ecrire(st); } }); mot.textContent = guide(st);
    function maj() {
      const p = +el.p.value, ok = st.a && st.b, n = ok ? st.b - st.a : 0; let sel = null, k = 0;
      qq('[data-rc]').forEach((l) => { const i = idx(l.dataset.rc), r = l.querySelector('input'), px = l.querySelector('[data-px]'), trop = CH[i].max < p, li = ok && plage(i, st.a, st.b) && !trop; r.disabled = !li; l.classList.toggle('non', !!(ok && !li) || trop); if (!li) r.checked = false; else { k++; if (ch === CH[i].slug) r.checked = true; } if (r.checked) sel = i; px.textContent = trop ? `${CH[i].max} pers. au plus` : !ok ? `dès ${euro(CH[i].prix)}` : li ? euro(total(i, st.a, st.b, p)) : n < mini(i) ? `${mini(i)} nuits au moins` : 'prise'; });
      if (ok && k === 1 && sel === null) { const l = qq('[data-rc]').find((x) => !x.classList.contains('non')); l.querySelector('input').checked = true; sel = idx(l.dataset.rc); }
      q('[data-nb]').textContent = nb(!ok ? 'Choisissez d\'abord vos dates, les chambres libres s\'affichent avec leur prix.' : k ? `${pl(k, 'chambre')} ${k > 1 ? 'libres' : 'libre'} pour ${pl(n, 'nuit')}.` : `Rien pour ${pl(p, 'personne')} à ces dates. Décalez d'un jour ou appelez-nous.`);
      const L = []; let som = 0; if (st.a) L.push(['Arrivée', dire(st.a, 1)]); if (st.b) L.push(['Départ', dire(st.b, 1)]); L.push(['Voyageurs', pl(p, 'personne')]); if (sel !== null) { const t = total(sel, st.a, st.b, p); som += t; L.push([`${CH[sel].nom}, ${pl(n, 'nuit')}`, euro(t)]); (D.options || []).forEach((o) => { if (!el[o.nom] || !el[o.nom].checked) return; const c = (o.compris || []).includes(CH[sel].slug), x = c ? 0 : o.prix * (/p/.test(o.par) ? p : 1) * (/n/.test(o.par) ? n : 1); som += x; L.push([o.titre, x ? euro(x) : c ? 'compris' : 'offert']); }); }
      q('[data-note]').innerHTML = L.map(([x, y]) => `<div><dt>${x}</dt><dd>${y}</dd></div>`).join(''); q('[data-total]').innerHTML = som ? `<span>Total</span> ${euro(som)}` : ''; st.i = sel; st.som = som;
    }
    f.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); if (!q('[aria-invalid]')) q('[data-retour]').textContent = ''; } });
    f.addEventListener('change', (e) => { if (e.target.name === 'chambre') ch = e.target.value; if (e.target.name === 'p') ecrire({ p: +el.p.value }); maj(); }); maj();
    f.addEventListener('submit', (e) => { e.preventDefault(); const r = q('[data-retour]'), dit = (t, c) => { r.textContent = t; if (c) { const x = c.matches('input,button') ? c : c.querySelector('button:not(:disabled),input:not(:disabled)'); (x || c).focus({ preventScroll: true }); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }; qq('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
      if (!st.a || !st.b) return dit('Il manque vos dates.', q('[data-cal]')); if (st.i === null) return dit('Choisissez une chambre parmi celles qui sont libres.', q('[data-chambres]'));
      const F = [[el.nom, 'votre nom', el.nom.value.trim().length > 1], [el.tel, 'un téléphone complet', el.tel.value.replace(/\D/g, '').length >= 10], [el.mel, 'une adresse e-mail valable', /^\S+@\S+\.\S{2,}$/.test(el.mel.value.trim())]].filter((x) => !x[2]); if (F.length) { F.forEach((x) => x[0].setAttribute('aria-invalid', 'true')); return dit('Il manque ' + F.map((x) => x[1]).join(F.length > 2 ? ', ' : ' et ').replace(/, ([^,]*)$/, ' et $1') + '.', F[0][0]); }
      r.textContent = ''; fini({ a: st.a, b: st.b, i: st.i, ch: CH[st.i], som: st.som, nom: el.nom.value.trim(), phrase: `${CH[st.i].nom}, du ${dire(st.a)} au ${dire(st.b)}, ${euro(st.som)}` }); });
  }
  g.Sejour = { D, CH, MOIS, SEM, auj, FIN, jour, iso, lit, euro, dire, ferme, we, libre, prix, mini, plage, total, libres, idx, lire, ecrire, url, guide, prochaine, Cal, barre, chambre, page, nb, pl };
})(window);
