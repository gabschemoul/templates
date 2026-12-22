// Clac : une seule pièce, un seul interrupteur. Noir, lumière, variateur, panne, bougie. Puis les globes qu'on allume en passant, et la maison qu'on éteint en partant.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement, doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), part = (p, a, b) => borne((p - a) / (b - a)), lisse = (x) => x * x * (3 - 2 * x);
  let lenis = null; if (window.Lenis && !doux) lenis = new Lenis({ lerp: .11, wheelMultiplier: .9 });
  let hy = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - hy) > 6) { H.classList.toggle('h-cache', y > hy && y > innerHeight * .8 && !document.body.classList.contains('menu-open')); hy = y; } }, { passive: true });
  const ch = $('[data-chambre]');
  if (!ch) { if (lenis) requestAnimationFrame(function f(t) { lenis.raf(t); requestAnimationFrame(f); }); return; }

  // le bruit : deux chocs secs et la boîte derrière la cloison qui résonne
  let ac = null;
  const clac = (fort = 1) => { try { ac = ac || new AudioContext(); ac.resume(); const t = ac.currentTime + .005; [[0, .9, 2600], [.014, .5, 1500]].forEach(([d, g, f]) => { const n = ac.createBuffer(1, 1400, ac.sampleRate), x = n.getChannelData(0); for (let i = 0; i < 1400; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / 150); const s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = n; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 1.1; a.gain.value = g * fort; s.connect(b).connect(a).connect(ac.destination); s.start(t + d); }); const o = ac.createOscillator(), a = ac.createGain(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(90, t + .05); a.gain.setValueAtTime(.35 * fort, t); a.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + .08); } catch {} };
  const image = (s) => { const i = new Image(); i.src = s; return i.decode().then(() => i); };
  // un filament a de l'inertie : il monte vite, il retombe doucement
  class Filament { constructor(v = 0) { this.v = this.t = v; } va(dt) { this.t += (this.v - this.t) * (1 - Math.exp(-dt / (this.v > this.t ? .075 : .13))); if (Math.abs(this.v - this.t) < .002) this.t = this.v; return this.t; } get calme() { return this.t === this.v; } }

  const inter = $('[data-inter]'), hep = $('[data-hep]'), murs = $$('[data-mur]'), tiroirs = $$('[data-tiroir]'), scene = $('.scene', ch);
  let L = null, G = null, M = null;
  const lampe = new Filament(0), bougie = new Filament(0), fen = new Filament(1); let allume = false, touche = false, panne = 0, courant = 1, phase = -1, ecrite = -1, voile = 0, p = 0;
  const txt = document.createElement('canvas');
  const ecrit = (i) => { const c = txt.getContext('2d'), d = L.d, o = scene.getBoundingClientRect(); txt.width = L.w * d; txt.height = L.h * d; c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = '#fff'; $$('span', murs[i]).forEach((el) => { const s = getComputedStyle(el), r = el.getBoundingClientRect(); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; const m = c.measureText(el.textContent); c.fillText(el.textContent, r.left - o.left, r.top - o.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent); }); L.image('uX', txt); ecrite = i; };
  const cadre = () => { if (L.w / L.h > 1.02) L.couvre(.5 - .03 * p, .5, 1 + .05 * p); else { const e = L.w / (L.s[0] * .5); L.c = [.705 - .255 * lisse(part(p, .5, .7)), 1 - L.h / e / L.s[1] / 2 + .02, e]; } const [x, y] = L.versEcran(.8885, .5842), k = L.c[2] * 108; inter.style.cssText = `left:${x}px;top:${y}px;width:${Math.max(56, k)}px;height:${Math.max(56, k)}px`; hep.style.cssText = `left:${x}px;top:${y + Math.max(56, k) * .5 + 14}px`; };
  const actionne = (v, son) => { allume = v; inter.setAttribute('aria-pressed', v); hep.classList.add('vu'); if (son) clac(); };
  inter.addEventListener('click', () => { touche = true; actionne(!allume, true); reveille(); });

  // où en est l'histoire selon le défilement
  const histoire = () => {
    const r = ch.getBoundingClientRect(); p = borne(-r.top / (r.height - innerHeight));
    if (p > .045 && !touche && !allume) actionne(true, false);
    if (p < .02 && !touche && allume) { allume = false; inter.setAttribute('aria-pressed', false); }
    if (p > .52 && !panne) { panne = performance.now(); } else if (p < .5 && panne) { panne = 0; }
    phase = p < .27 ? 0 : p < .52 ? 1 : p < .66 ? -1 : 2;
  };
  const SAUTE = [[0, .9], [70, .15], [130, .8], [210, .3], [260, .95], [430, 0], [520, .4], [560, 0]];
  const voltage = (t) => { courant = 1; let v = allume ? 1 : 0; if (panne) { const d = t - panne; if (d > 560) { courant = 0; return 0; } for (const [m, x] of SAUTE) if (d >= m) v = x * (allume ? 1 : 0) * .8; return v; } return v * (1 - .40 * lisse(part(p, .27, .42))); };

  // les globes : celui qu'on approche, ou celui où en est le défilement
  const gl = $('[data-globes]'), dits = $$('[data-dits] li'), fils = Array.from({ length: 5 }, () => new Filament(0)), POS = [[.142, .487, .275], [.421, .583, .225], [.603, .683, .182], [.737, .745, .155], [.846, .79, .12]]; let vise = -1, gp = 0, dit = -1;
  const cadreG = () => { if (G.w / G.h > 1.02) { G.couvre(.5, .5, 1); G.c[1] = .64; } else { const e = G.h * .62 / G.s[1]; const x = .2 + .56 * gp; G.c = [x, .5 + .5 * (G.h * .38) / e / G.s[1] * .72, e]; } };
  const globesVa = () => { const r = gl.getBoundingClientRect(); gp = borne(-r.top / (r.height - innerHeight)); const i = vise >= 0 ? vise : Math.min(4, Math.floor(gp * 5)); fils.forEach((f, k) => { f.v = r.top < innerHeight * .55 && (k === i) ? 1 : 0; }); if (i !== dit) { dit = i; dits.forEach((d, k) => d.classList.toggle('on', k === i)); } };
  gl.addEventListener('pointermove', (e) => { if (!G || e.pointerType !== 'mouse') return; const r = G.cv.getBoundingClientRect(); vise = -1; POS.some(([x, y, q], i) => { const [a, b] = G.versEcran(x, y); return Math.hypot(e.clientX - r.left - a, e.clientY - r.top - b) < q * G.s[1] * G.c[2] && ((vise = i), true); }); reveille(); });
  gl.addEventListener('pointerleave', () => { vise = -1; });
  gl.addEventListener('click', (e) => { if (!G) return; const r = G.cv.getBoundingClientRect(); const i = POS.findIndex(([x, y, q]) => { const [a, b] = G.versEcran(x, y); return Math.hypot(e.clientX - r.left - a, e.clientY - r.top - b) < q * G.s[1] * G.c[2]; }); if (i >= 0) { vise = i; clac(.5); reveille(); } });

  const pa = $('[data-partir]'), et = $('[data-eteindre]');
  et.addEventListener('click', () => { const on = et.getAttribute('aria-pressed') !== 'true'; et.setAttribute('aria-pressed', on); fen.v = on ? 1 : 0; pa.classList.toggle('nuit', !on); clac(); reveille(); });

  const vu = (e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  let der = 0, court = false; const reveille = () => { if (!court) { court = true; der = performance.now(); requestAnimationFrame(tour); } };
  const tour = (t) => {
    const dt = Math.min(.05, (t - der) / 1000); der = t; if (lenis) lenis.raf(t);
    if (vu(ch)) {
      histoire(); lampe.v = voltage(t); bougie.v = p > .64 ? 1 : 0; const l = lampe.va(dt), b = bougie.t += (bougie.v - bougie.t) * (1 - Math.exp(-dt / .45));
      H.style.setProperty('--jour', (.62 + .38 * Math.max(l, b)).toFixed(3));
      tiroirs.forEach((e, i) => e.classList.toggle('on', i === phase && (phase !== 0 || allume))); murs.forEach((e, i) => e.classList.toggle('on', i === phase));
      if (L) { if (phase >= 0 && ecrite !== phase) { voile = Math.max(0, voile - dt * 6); if (!voile) ecrit(phase); } else voile = borne(voile + dt * (phase < 0 ? -6 : 3)); cadre(); L.rend({ uL: l, uB: b, uV: voile, uK: courant, uEncre: [.98, .87, .68] }); }
    } else H.style.setProperty('--jour', 1);
    if (G && vu(gl)) { globesVa(); cadreG(); G.rend({ uI: fils.map((f) => f.va(dt)) }); }
    if (M && vu(pa)) { if (M.w / M.h > 1.02) { const e = M.h * 1.36 / M.s[1]; M.c = [1 - M.w / e / M.s[0] / 2, .47, e]; } else { const e = M.w * 1.05 / M.s[0]; M.c = [.52, .36, e]; } M.rend({ uL: fen.va(dt) }); }
    requestAnimationFrame(tour);
  };
  addEventListener('resize', () => { [L, G, M].forEach((x) => x && (x.cv.clientWidth !== x.w || Math.abs(x.cv.clientHeight - x.h) > 90) && x.taille()); ecrite = -1; });

  (async () => {
    if (doux) throw 0;
    await document.fonts.load('40px Caprasimo'); const [ph, re] = await Promise.all([image('med/chambre.webp'), image('med/relief.webp')]);
    const l = new Lumiere($('[data-cv=chambre]'), 'chambre', ['uP', 'uD', 'uX']); l.image('uP', ph); l.image('uD', re); l.s = [2200, 1457]; L = l; H.classList.add('gl');
    image('med/globes.webp').then((i) => { const g = new Lumiere($('[data-cv=globes]'), 'globes', ['uP']); g.image('uP', i); G = g; });
    image('med/maison.webp').then((i) => { const m = new Lumiere($('[data-cv=maison]'), 'maison', ['uP']); m.image('uP', i); M = m; });
  })().catch(() => { H.classList.add('sans-gl'); murs[0].classList.add('on'); tiroirs[0].classList.add('on'); dits.forEach((d) => d.classList.add('on')); });
  if (!doux) reveille();
})();
