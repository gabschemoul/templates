// Disponibilités, prix, lune de chaque nuit et calendriers.
(function (g) {
  const A = g.Astro, J = 864e5, DATA = JSON.parse(document.getElementById('donnees').textContent), CH = DATA.chambres;
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], SEM = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const h = (a, b) => { let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 77, 0xc2b2ae35); x ^= x >>> 13; x = Math.imul(x, 0x27d4eb2f); x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  const num = (d) => Math.round(+d / J), jour = (n) => new Date(n * J), iso = (n) => jour(n).toISOString().slice(0, 10), lit = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || '') ? num(new Date(s + 'T00:00:00Z')) : null);
  const auj = (() => { const d = new Date(Date.now() + A.decal(new Date()) * 36e5); return num(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); })(), FIN = auj + 364;
  const euro = (n) => n.toLocaleString('fr-FR') + '\u00a0€';
  const dire = (n, o = {}) => { const d = jour(n); return `${o.sem ? SEM[d.getUTCDay()] + ' ' : ''}${d.getUTCDate()}${d.getUTCDate() === 1 ? 'er' : ''} ${MOIS[d.getUTCMonth()]}${o.an ? ' ' + d.getUTCFullYear() : ''}`; };
  const ferme = (n) => { const d = jour(n), k = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); return k >= 1115 && k <= 1214; };
  const we = (n) => { const d = jour(n).getUTCDay(); return d === 5 || d === 6; };
  const lunes = new Map(), lune = (n) => { if (!lunes.has(n)) { const L = A.lune(A.instant(jour(n), 24)); lunes.set(n, { part: L.part, age: L.age }); } return lunes.get(n); };
  const pleine = (n) => lune(n).part > .97;
  const libre = (i, n) => {
    if (n < auj || n > FIN || ferme(n)) return false; const m = jour(n).getUTCMonth(), p = [.3, .34, .28, .34, .46, .46, .6, .66, .5, .42, .3, .44][m], L = 2 + (i % 3);
    if (i === 1 && DATA.sejours.some((s) => s.a && n >= lit(s.a) && n < lit(s.b))) return true;
    return h(Math.floor((n + i * 5) / L), i + 3) > p && !(we(n) && h(n, i + 40) < .34);
  };
  const prix = (i, n, pers = 2) => { const m = jour(n).getUTCMonth(); let p = CH[i].prix + (we(n) ? 30 : 0) + (m === 6 || m === 7 ? 40 : 0); if (pleine(n)) p = Math.round(p * .8); return p - (pers === 1 ? 20 : 0); };
  const mini = (i, n) => (CH[i].slug === 'deneb' ? (jour(n).getUTCMonth() === 7 ? 3 : 2) : 1);
  const plage = (i, a, b) => { for (let n = a; n < b; n++) if (!libre(i, n)) return false; return b - a >= mini(i, a); };
  const total = (i, a, b, p) => { let s = 0; for (let n = a; n < b; n++) s += prix(i, n, p); return s; };
  const libres = (a, b, p = 1) => CH.map((c, i) => i).filter((i) => CH[i].max >= p && plage(i, a, b));
  const idx = (s) => CH.findIndex((c) => c.slug === s);
  const lire = () => { try { const s = JSON.parse(sessionStorage.getItem('sejour') || 'null'); return s && s.a >= auj ? s : {}; } catch { return {}; } };
  const ecrire = (s) => { try { sessionStorage.setItem('sejour', JSON.stringify(s)); } catch {} };
  const svgLune = (n) => { const { part, age } = lune(n), m = age < 180, r = (8 * Math.abs(1 - 2 * part)).toFixed(1); return `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" class="lf"/>${part > .02 ? `<path class="lc" d="M10 2A8 8 0 0 ${m ? 1 : 0} 10 18A${r} 8 0 0 ${(part > .5) === m ? 1 : 0} 10 2Z"/>` : ''}</svg>`; };

  class Cal {
    constructor(el, o = {}) { Object.assign(this, { el, a: null, b: null, ch: -1, sur() {} }, o); const d = jour(Math.max(auj, this.a || auj)); this.m = d.getUTCFullYear() * 12 + d.getUTCMonth(); el.classList.add('cal'); el.addEventListener('click', (e) => this.clic(e)); el.addEventListener('mouseover', (e) => { const c = e.target.closest('[data-n]'); this.vise(c ? +c.dataset.n : null); }); el.addEventListener('mouseleave', () => this.vise(null)); el.addEventListener('keydown', (e) => this.touche(e)); this.nb = 0; this.rendu(); addEventListener('resize', () => { if (this.combien() !== this.nb) this.rendu(); }); }
    combien() { return this.el.clientWidth > 640 ? 2 : 1; }
    nuitLibre(n) { return this.ch >= 0 ? libre(this.ch, n) : CH.some((c, i) => libre(i, n)); }
    ok(a, b) { return this.ch >= 0 ? plage(this.ch, a, b) : libres(a, b).length > 0; }
    prixDe(n) { if (this.ch >= 0) return libre(this.ch, n) ? prix(this.ch, n) : 0; let m = 0; CH.forEach((c, i) => { if (libre(i, n)) { const p = prix(i, n); if (!m || p < m) m = p; } }); return m; }
    rendu() {
      this.nb = this.combien(); const d0 = jour(auj), m0 = d0.getUTCFullYear() * 12 + d0.getUTCMonth(), m1 = m0 + 12 - this.nb; this.m = Math.max(m0, Math.min(this.m, m1 + 1)); let t = '';
      for (let k = 0; k < this.nb; k++) { const M = this.m + k, y = Math.floor(M / 12), mm = M % 12, n0 = num(Date.UTC(y, mm, 1)), nj = new Date(Date.UTC(y, mm + 1, 0)).getUTCDate(), dec = (jour(n0).getUTCDay() + 6) % 7;
        t += `<div class="cal-m"><p class="cal-t">${MOIS[mm]} ${y}</p><div class="cal-s" aria-hidden="true">${['lu', 'ma', 'me', 'je', 've', 'sa', 'di'].map((x) => `<span>${x}</span>`).join('')}</div><div class="cal-g">${'<i></i>'.repeat(dec)}`;
        for (let q = 0; q < nj; q++) { const n = n0 + q, hors = n < auj || n > FIN, f = ferme(n), p = hors || f ? 0 : this.prixDe(n), l = Math.round(lune(n).part * 100);
          t += `<button type="button" data-n="${n}" class="${hors || f ? 'non' : p ? '' : 'pris'}${!hors && pleine(n) ? ' pl' : ''}"${hors || f ? ' disabled' : ''} tabindex="-1" aria-label="${dire(n, { sem: 1 })}, ${f ? 'fermé' : p ? `dès ${p} euros` : 'nuit prise'}, lune éclairée à ${l} %">${svgLune(n)}<b>${q + 1}</b><small>${f ? '' : p ? p + '\u00a0€' : hors ? '' : 'pris'}</small></button>`; }
        t += '</div></div>'; }
      this.el.innerHTML = `<div class="cal-n"><button type="button" data-v="-1" aria-label="Mois précédent"${this.m <= m0 ? ' disabled' : ''}><svg viewBox="0 0 24 12"><path d="M23 6H1m5-5L1 6l5 5"/></svg></button><button type="button" data-v="1" aria-label="Mois suivant"${this.m >= m1 + 1 ? ' disabled' : ''}><svg viewBox="0 0 24 12"><path d="M1 6h22m-5-5 5 5-5 5"/></svg></button></div><div class="cal-l">${t}</div>`; this.peint();
    }
    peint(v = null) { const B = this.b || (this.a && v > this.a ? v : null); let f = null; this.el.querySelectorAll('[data-n]').forEach((c) => { const n = +c.dataset.n; c.classList.toggle('a', n === this.a); c.classList.toggle('b', !!this.a && n === B); c.classList.toggle('in', !!this.a && !!B && n > this.a && n < B); c.setAttribute('aria-pressed', n === this.a || n === this.b); if (!c.disabled && (!f || n === (this.foc || this.a))) f = c; }); if (f) f.tabIndex = 0; }
    vise(v) { if (this.a && !this.b) this.peint(v); }
    clic(e) {
      const v = e.target.closest('[data-v]'); if (v) { const s = +v.dataset.v; this.m += s; this.rendu(); const x = this.el.querySelector(`[data-v="${s}"]`); x && !x.disabled && x.focus(); return; } const c = e.target.closest('[data-n]'); if (!c || c.disabled) return; const n = +c.dataset.n; this.foc = n; let mot = '';
      if (!this.a || this.b || n <= this.a) { if (this.nuitLibre(n)) { this.a = n; this.b = null; } else mot = this.a && !this.b ? 'Cette nuit est prise. Choisissez un autre soir.' : 'Cette nuit est prise. Choisissez un autre soir d\'arrivée.'; }
      else if (this.ok(this.a, n)) this.b = n; else { const min = this.ch >= 0 ? mini(this.ch, this.a) : 1; if (n - this.a < min) mot = `${CH[this.ch].nom} se réserve pour ${min} nuits au minimum.`; else if (this.nuitLibre(n)) { this.a = n; this.b = null; mot = 'Une nuit est prise entre ces deux dates. On repart de ce soir-là.'; } else mot = 'Une nuit est prise entre ces deux dates.'; }
      this.peint(); this.sur(this, mot);
    }
    touche(e) { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], c = e.target.closest('[data-n]'); if (!k || !c) return; e.preventDefault(); let n = +c.dataset.n + k; while (ferme(n)) n += Math.sign(k); if (n < auj || n > FIN) return; const d = jour(n), M = d.getUTCFullYear() * 12 + d.getUTCMonth(); if (M < this.m || M >= this.m + this.nb) { this.m = M < this.m ? M : M - this.nb + 1; this.foc = n; this.rendu(); } const x = this.el.querySelector(`[data-n="${n}"]`); if (x) { x.tabIndex = 0; x.focus(); } }
    pose(a, b) { this.a = a; this.b = b; if (a) { const d = jour(a); this.m = d.getUTCFullYear() * 12 + d.getUTCMonth(); } this.rendu(); }
  }
  g.Dispo = { DATA, CH, MOIS, SEM, auj, FIN, num, jour, iso, lit, euro, dire, ferme, we, lune, pleine, libre, prix, mini, plage, total, libres, idx, lire, ecrire, Cal };
})(window);
