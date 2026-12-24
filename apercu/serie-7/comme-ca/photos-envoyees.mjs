// Photos envoyées depuis la gestion, gardées dans le navigateur (IndexedDB) jusqu'à la publication
const ouvre = (cle) => new Promise((ok, ko) => { const r = indexedDB.open(cle, 1); r.onupgradeneeded = () => r.result.createObjectStore('photos'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const fait = async (cle, mode, f) => { const b = await ouvre(cle); return new Promise((ok, ko) => { const t = b.transaction('photos', mode), r = f(t.objectStore('photos')); t.oncomplete = () => { b.close(); ok(r.result); }; t.onerror = () => { b.close(); ko(t.error); }; }); };
export const range = (cle, n, blob) => fait(cle, 'readwrite', (s) => s.put(blob, n));
export const prend = (cle, n) => fait(cle, 'readonly', (s) => s.get(n));
export const vide = (cle) => fait(cle, 'readwrite', (s) => s.clear());
const cherche = (o, S = new Set()) => { if (typeof o === 'string') { if (/^u-[\w-]+$/.test(o)) S.add(o); } else if (o && typeof o === 'object') Object.values(o).forEach((v) => cherche(v, S)); return S; };
export const envoyees = cherche;
const URLS = {};
export async function adresses(cle, C) { for (const n of cherche(C)) if (!URLS[n]) { const b = await prend(cle, n).catch(() => null); if (b) URLS[n] = URL.createObjectURL(b); } return URLS; }
