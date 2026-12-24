// Agenda : en démonstration, tout reste dans le navigateur. Avec data-api sur <body>, les rendez-vous passent par le serveur.
import { graines, iso, maintenant } from './outils.mjs';
const cle = () => document.body.dataset.cms + ':rdv', api = () => document.body.dataset.api;
const lis = () => { try { return JSON.parse(localStorage[cle()] || '') || {}; } catch { return {}; } };
const canal = () => { try { const c = new BroadcastChannel(document.body.dataset.cms); c.postMessage('agenda'); c.close(); } catch {} };
export async function liste(C, complet) {
  if (api()) { const r = await fetch(`${api()}?quoi=${complet ? 'agenda' : 'occupes'}`); if (!r.ok) throw new Error('Agenda injoignable'); return (await r.json()).rdv; }
  const L = lis(), E = L.etats || {}; return [...graines(C), ...(L.ajouts || [])].map((r) => ({ ...r, ...(E[r.id] || {}) })).sort((a, b) => (a.jour + String(a.debut).padStart(4, '0')).localeCompare(b.jour + String(b.debut).padStart(4, '0')));
}
export async function ajoute(r) {
  if (api()) { const x = await fetch(`${api()}?quoi=rdv`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r) }), d = await x.json().catch(() => ({})); if (!x.ok) throw new Error(d.erreur || 'Le rendez-vous n’a pas pu être enregistré.'); return d.rdv; }
  const L = lis(), n = { ...r, id: 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), etat: 'prevu', cree: iso(maintenant()) }; L.ajouts = [...(L.ajouts || []), n]; localStorage[cle()] = JSON.stringify(L); canal(); return n;
}
export async function change(id, m) {
  if (api()) { const x = await fetch(`${api()}?quoi=rdv&id=${encodeURIComponent(id)}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify(m) }); if (!x.ok) throw new Error('Le changement n’a pas été enregistré.'); return; }
  const L = lis(); L.etats = { ...(L.etats || {}), [id]: { ...(L.etats?.[id] || {}), ...m } }; localStorage[cle()] = JSON.stringify(L); canal();
}
export const efface = () => localStorage.removeItem(cle());
