// Affiche sur le site les changements faits dans la gestion : publiés dans ce navigateur, ou en brouillon avec ?brouillon
import { faitImg, typo, esc } from './outils.mjs'; import * as V from './vues.mjs'; import { adresses } from './photos-envoyees.mjs';
const H = document.documentElement, B = document.body, rac = B.dataset.rac, cle = B.dataset.cms, q = new URLSearchParams(location.search), brouillon = q.has('brouillon');
const [base, dims] = await Promise.all(['contenu.json', 'photos.json'].map((f) => fetch(rac + f).then((r) => r.json())));
const lit = () => { const s = (brouillon && localStorage[cle + ':brouillon']) || localStorage[cle + ':publie']; try { return s ? JSON.parse(s) : base; } catch { return base; } };
async function rend() {
  const C = lit(), img = faitImg(dims, rac, await adresses(cle, C)), pages = new Set(base.montures.map((m) => m.id));
  const h = { rac, esc, img, C, q, lien: (m) => (pages.has(m.id) ? `${rac}lunettes/${m.id}/` : `${rac}lunettes/monture/?m=${m.id}`) };
  for (const e of document.querySelectorAll('[data-vue]')) {
    const f = V[e.dataset.vue]; if (!f) continue; const x = f(h, C, e.dataset.arg);
    if (e.tagName === 'SCRIPT') e.textContent = x; else { const t = typo(x); if (e._x !== t) { e.innerHTML = t; e._x = t; } }
  }
  H.classList.remove('attend'); H.classList.add('vues-pretes'); document.dispatchEvent(new Event('vues'));
}
await rend();
if (brouillon) {
  new BroadcastChannel(cle).onmessage = (e) => { if (e.data === 'change') rend(); else if (e.data?.va && !location.pathname.endsWith(e.data.va)) location.href = rac + e.data.va + (e.data.va.includes('?') ? '&' : '?') + 'brouillon'; };
  addEventListener('click', (e) => { const a = e.target.closest('a[href]'); if (!a || a.target || a.origin !== location.origin || a.getAttribute('href').startsWith('#') || a.protocol.startsWith('tel')) return; const u = new URL(a.href); if (!u.searchParams.has('brouillon')) { u.searchParams.set('brouillon', ''); a.href = u.href; } }, true);
}
