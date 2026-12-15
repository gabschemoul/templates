// Une journée d'énergie, pas de 5 minutes : production, consommation, batterie, réseau.
// Tout est en kW (puissance moyenne sur le pas) et en kWh cumulés.
export const PAS = 1 / 12, N = 24 * 12;
export const PRIX_ACHAT = 0.2016, PRIX_VENTE = 0.04; // €/kWh, ordres de grandeur 2026

export function simuler({ kwc = 6.4, bat = 5, juin = true, midi = true, voiture = true, routeur = true } = {}) {
  const lever = juin ? 6.35 : 8.7, coucher = juin ? 20.95 : 16.35, pic = juin ? .79 : .52;
  const P = [], Cbase = [], C = [], borne = [], soc = [], bAct = [], reseau = [];
  let s = bat * (juin ? .3 : .12), ve = 0; const veBesoin = 9;
  for (let i = 0; i < N; i++) {
    const h = i * PAS + PAS / 2;
    const x = (h - lever) / (coucher - lever), p = x > 0 && x < 1 ? kwc * pic * Math.pow(Math.sin(Math.PI * x), 1.25) : 0;
    let c = .32;                                                     // frigo, box, veilles
    if (h >= 6.75 && h < 7.5) c += 1.25;                             // café, bouilloire, grille-pain
    if (h >= 7.5 && h < 8.1) c += .45;
    if (routeur && h >= 11 && h < 13) c += juin ? 1.6 : .9;          // ballon d'eau chaude piloté
    if (!routeur && (h < 3 || h >= 23)) c += 2;
    const ll = midi ? 12.25 : 20; if (h >= ll && h < ll + .35) c += 1.9; else if (h >= ll + .35 && h < ll + 1.5) c += .25;  // lave-linge
    if (juin && h >= 14 && h < 18.5) c += 1.05;                      // climatisation
    if (!juin && ((h >= 6.5 && h < 9) || (h >= 17 && h < 22.5))) c += 1.3; // chauffage
    if (h >= 19 && h < 20.4) c += 2.1;                               // cuisine
    if (h >= 20.4 && h < 23) c += .55;                               // télé, lumières
    if (h >= 21 && h < 23) c += .2;
    // la voiture : la borne suit le surplus entre 12 h 45 et 17 h, au moins 1,4 kW
    let b = 0; if (voiture && h >= 12.75 && h < 17 && ve < veBesoin) { b = Math.min(7.4, Math.max(1.4, p - c)); ve += b * PAS; }
    const tot = c + b; let surplus = p - tot, ba = 0;
    if (bat > 0) { if (surplus > 0) { ba = Math.min(surplus, 2.5, (bat - s) / PAS / .94); s += ba * PAS * .94; } else { ba = -Math.min(-surplus, 2.5, Math.max(0, s - bat * .05) / PAS); s += ba * PAS; } }
    P.push(p); Cbase.push(c); borne.push(b); C.push(tot); bAct.push(ba); soc.push(bat ? s / bat : 0); reseau.push(p - tot - ba); // > 0 : on vend, < 0 : on achète
  }
  // cumuls
  const cum = { prod: [], conso: [], auto: [], vente: [], achat: [] }; let a = { prod: 0, conso: 0, auto: 0, vente: 0, achat: 0 };
  for (let i = 0; i < N; i++) { a.prod += P[i] * PAS; a.conso += C[i] * PAS; a.vente += Math.max(0, reseau[i]) * PAS; a.achat += Math.max(0, -reseau[i]) * PAS; a.auto = a.prod - a.vente; for (const k in a) cum[k].push(a[k]); }
  return { P, C, Cbase, borne, bAct, soc, reseau, cum, lever, coucher, kwc, bat };
}
export function aHeure(sim, h) { const i = Math.max(0, Math.min(N - 1, Math.floor(h / PAS))); return { i, p: sim.P[i], c: sim.C[i], b: sim.borne[i], ba: sim.bAct[i], soc: sim.soc[i], r: sim.reseau[i], prod: sim.cum.prod[i], conso: sim.cum.conso[i], auto: sim.cum.auto[i], vente: sim.cum.vente[i], achat: sim.cum.achat[i] }; }
// une année : moyenne d'un jour de juin et d'un jour de décembre, recalée sur 1 450 kWh par kWc à Avignon
export function annee(o) {
  const j = simuler({ ...o, juin: true }), d = simuler({ ...o, juin: false }), last = N - 1;
  const prodJ = j.cum.prod[last], prodD = d.cum.prod[last], prodA = o.kwc * 1450, k = prodA / ((prodJ + prodD) / 2 * 365);
  const autoR = ((j.cum.auto[last] + d.cum.auto[last]) / (prodJ + prodD));
  const consoA = (j.cum.conso[last] + d.cum.conso[last]) / 2 * 365;
  const auto = prodA * autoR, vente = prodA - auto, eco = auto * PRIX_ACHAT + vente * PRIX_VENTE;
  return { prodA, autoR, couv: auto / consoA, consoA, auto, vente, eco, k };
}
