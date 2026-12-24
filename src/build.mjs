#!/usr/bin/env node
// Génère le site Studio Namma Templates à la racine du dépôt.
// Usage : node src/build.mjs   (depuis la racine du dépôt)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CONTACT_EMAIL, FORM_ACTION, studio, templates, jobs, types, contents, steps, faq, familles } from './data.mjs';
// chaque métier appartient à une famille : sinon il disparaîtrait de l'accueil et du filtre
const sansFamille = jobs.filter((j) => !familles.some((f) => f.jobs.includes(j.slug)));
if (sansFamille.length) throw new Error('Métier sans famille : ' + sansFamille.map((j) => j.slug).join(', '));
const jobOf = Object.fromEntries(jobs.map((j) => [j.slug, j]));
const famOf = (slug) => familles.find((f) => f.jobs.includes(slug));
const nJob = (slug) => templates.filter((x) => x.jobSlug === slug).length;
const nFam = (f) => templates.filter((x) => f.jobs.includes(x.jobSlug)).length;
import { articles } from './blog.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEMOS = process.env.DEMOS || '/home/user/catalogue/t';
const THUMBS = process.env.THUMBS || '/home/user/catalogue/thumbs';
const YEAR = 2026;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// espaces insécables avant : ; ? ! » et après «
const nb = (s) => String(s).replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
const t = (s) => nb(esc(s));
const pad = (n) => String(n).padStart(2, '0');
// nom de la série telle qu'affichée
const serie = (x) => (x.series === 'mesure' ? 'Sur mesure' : x.series === 'complet' ? 'Site complet' : 'Design ' + x.design);
const typeName = (x) => types.find((y) => y.slug === x.type).name;
const frDate = (d) => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const jobName = (slug) => jobs.find((j) => j.slug === slug).name;

function write(rel, html) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}

// ---------- démos ----------
function copyDemo(tpl) {
  const src = path.join(DEMOS, tpl.src);
  const out = path.join(ROOT, 'catalogue', tpl.slug, 'demo');
  // Sans dossier source (autre machine), on garde la démo déjà présente dans le dépôt.
  if (fs.existsSync(src)) {
    fs.rmSync(out, { recursive: true, force: true });
    fs.cpSync(src, out, { recursive: true });
  }
  const pages = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.html')) {
        let h = fs.readFileSync(p, 'utf8').replaceAll('installationet', 'installation et');
        h = h.replace(/<link rel="canonical"[^>]*>\s*/g, '')
          .replace(/<meta name="claude:search"[^>]*>\s*/g, '')
          .replace(/<meta name="robots"[^>]*>\s*/g, '')
          .replace(/<head>/, '<head>\n<meta name="robots" content="noindex">');
        fs.writeFileSync(p, h);
        const rel = path.relative(out, p).split(path.sep).join('/');
        const title = (h.match(/<title>([^<]*)<\/title>/) || [, rel])[1].replace(/&amp;/g, '&').replace(/&#39;/g, "'");
        pages.push({ rel, title });
      }
    }
  };
  walk(out);
  for (const f of ['robots.txt']) fs.rmSync(path.join(out, f), { force: true });
  const list = pages;
  const communeRe = /(?:^|\/)(?:electricien|serrurier|paysagiste|macon)-a-[^/]+\/index\.html$|^zones\/[^/]+\.html$|^secteur\/[^/]+\/index\.html$/;
  const label = (p) => p.title.split(' | ')[0].split(' : ')[0].trim();
  const communes = list.filter((p) => communeRe.test(p.rel)).map((p) => ({ ...p, name: (p.title.match(/à ([^(:|]+)/) || [, label(p)])[1].trim() }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const order = (r) => (r === 'index.html' ? 0 : r.startsWith('404') ? 99 : 10);
  const main = list.filter((p) => !communeRe.test(p.rel)).map((p) => ({ ...p, name: p.rel.startsWith('404') ? 'Page introuvable (404)' : label(p) }))
    .sort((a, b) => order(a.rel) - order(b.rel) || a.rel.localeCompare(b.rel));
  // Démo d'une seule page : on liste ses sections (titre h2 et ancre) pour la fiche.
  const sections = [];
  if (list.length === 1) {
    const h = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
    const parts = h.split(/<section\b/).slice(1);
    for (const part of parts) {
      const id = (part.match(/^[^>]*\sid="([^"]+)"/) || [])[1];
      const body = part.split(/<\/section>/)[0];
      const h2 = (body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/) || [])[1];
      if (!h2) continue;
      const name = h2.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ').trim();
      if (name) sections.push({ id, name });
    }
  }
  return { main, communes, sections, total: list.length };
}

// ---------- gabarit ----------
const NAV = [
  ['catalogue/', 'Templates'],
  ['blog/', 'Blog'],
  ['faq/', 'FAQ'],
  ['contact/', 'Contact'],
];

function jsonld(obj) {
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': obj })}</script>`;
}
const org = { '@type': 'Organization', '@id': SITE + '/#studio', name: studio.name, url: SITE + '/', description: studio.about };
function crumbs(list) {
  return { '@type': 'BreadcrumbList', itemListElement: list.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + '/' + url })) };
}

function page({ rel, title, desc, body, section, ld = [], image = 'assets/img/og.jpg', type = 'website', noindex = false, base = false }) {
  const depth = rel === '' || base ? 0 : rel.replace(/\/$/, '').split('/').length;
  const root = '../'.repeat(depth);
  const url = SITE + '/' + rel;
  const nav = NAV.map(([href, name]) => `<a href="${root}${href}"${section === href ? ' aria-current="page"' : ''}>${name}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${base ? `<base href="${SITE}/">\n` : ''}<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${studio.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/${image}">
<meta property="og:locale" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#E5E4E1">
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${root}assets/fonts/inter-tight.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/site.css">
<script>document.documentElement.classList.add('js')</script>
${ld.length ? jsonld(ld) : ''}
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="band">
  <a class="logo" href="${root || './'}"><span class="mark">Namma</span><span class="sub">Templates</span></a>
  <nav class="nav" aria-label="Navigation principale">${nav}</nav>
  <a class="btn btn-s" href="${root}contact/">Nous écrire</a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
</header>
<div class="menu" id="menu" hidden>
  <nav aria-label="Menu mobile">${NAV.map(([href, name]) => `<a href="${root}${href}">${name}</a>`).join('')}<a href="${root || './'}">Accueil</a></nav>
</div>
<main id="contenu">
${body(root)}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <p class="foot-mark">Namma</p>
      <p>${t(studio.about)}</p>
    </div>
    <div>
      <p class="label on-dark">Templates par famille</p>
      <ul>${familles.map((f) => `<li><a href="${root}catalogue/#${f.slug}">${t(f.name)} <span class="n">${nFam(f)}</span></a></li>`).join('')}</ul>
    </div>
    <div>
      <p class="label on-dark">Le site</p>
      <ul>
        <li><a href="${root || './'}">Accueil</a></li>
        ${NAV.map(([href, name]) => `<li><a href="${root}${href}">${name}</a></li>`).join('')}
        <li><a href="${root}mentions-legales/">Mentions légales</a></li>
      </ul>
    </div>
  </div>
  <div class="wrap foot-bottom"><span>© ${YEAR} ${studio.name}</span><span>${studio.cities}</span></div>
</footer>
<script src="${root}assets/site.js" defer></script>
</body>
</html>
`;
  write(rel + (rel === '' || rel.endsWith('/') ? 'index.html' : ''), html);
}

// ---------- composants ----------
const label = (s, extra = '') => `<p class="label${extra}">${t(s)}</p>`;
const secHead = (n, lab, title, lead = '') => `<div class="sec-head rise">${label(`${pad(n)} · ${lab}`)}<h2 class="title">${t(title)}</h2>${lead ? `<p class="lead">${t(lead)}</p>` : ''}</div>`;
const tags = (x, info) => `<div class="tags"><span class="tag">${t(serie(x))}</span>${x.type !== 'classique' ? `<span class="tag tag-${x.type}">${t(typeName(x))}</span>` : ''}<span class="tag">${info[x.slug].total} page${info[x.slug].total > 1 ? 's' : ''}</span></div>`;

function card(x, root, info, h = 'h3') {
  return `<a class="tcard rise" href="${root}catalogue/${x.slug}/" data-job="${x.jobSlug}" data-fam="${famOf(x.jobSlug).slug}" data-type="${x.type}" data-city="${esc(x.city)}">
  <span class="shot"><img src="${root}assets/img/${x.slug}-s.webp" srcset="${root}assets/img/${x.slug}-s.webp 720w, ${root}assets/img/${x.slug}-d.webp 1200w" sizes="(max-width: 600px) 90vw, (max-width: 1100px) 45vw, 440px" alt="Page d'accueil du template ${esc(x.name)} sur ordinateur" width="1200" height="750" loading="lazy" decoding="async"><img class="phone" src="${root}assets/img/${x.slug}-ms.webp" alt="" width="195" height="422" loading="lazy" decoding="async"></span>
  <span class="label">${t(x.job)} · ${t(x.city)}</span>
  <${h} class="cname">${t(x.name)}</${h}>
  <span class="cdesc">${t(x.short)}</span>
  ${tags(x, info)}
</a>`;
}

const cta = (root, title = 'Un template vous plaît ?', text = "Dites-nous lequel, votre métier et votre ville. Nous vous répondons avec ce qu'il faut adapter et un devis détaillé.", href = 'contact/') => `
<section class="statement">
  <div class="wrap">
    <h2 class="display rise">${t(title)}</h2>
    <p class="lead rise">${t(text)}</p>
    <a class="btn btn-light rise" href="${root}${href}">Nous écrire</a>
  </div>
</section>`;

function faqList(items) {
  return `<div class="faq">${items.map(([q, a]) => `<details class="rise"><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('')}</div>`;
}

function articleRows(list, root) {
  return `<ol class="rows">${list.map((a, i) => `<li class="rise"><a class="row" href="${root}blog/${a.slug}/"><span class="n">${pad(i + 1)}</span><span class="k">${t(a.title)}</span><span class="d">${t(a.desc)}</span><span class="r">${frDate(a.date)}</span></a></li>`).join('')}</ol>`;
}

// ---------- pages ----------
function build() {
  // nettoyage des pages générées (pas des démos, recopiées plus bas)
  for (const d of ['blog', 'faq', 'contact', 'mentions-legales']) fs.rmSync(path.join(ROOT, d), { recursive: true, force: true });
  fs.mkdirSync(path.join(ROOT, 'assets/img'), { recursive: true });
  if (fs.existsSync(THUMBS)) for (const f of fs.readdirSync(THUMBS)) fs.copyFileSync(path.join(THUMBS, f), path.join(ROOT, 'assets/img', f));

  const info = {};
  for (const x of templates) info[x.slug] = copyDemo(x);
  const totalPages = Object.values(info).reduce((s, i) => s + i.total, 0);
  const totalCommunes = Object.values(info).reduce((s, i) => s + i.communes.length, 0);

  // Accueil
  page({
    rel: '', section: '',
    title: 'Templates de sites pour artisans, hôtels et restaurants | Studio Namma',
    desc: `${templates.length} sites complets pour artisans, hôtels et restaurants, avec devis ou réservation, tarifs et pages utiles. À parcourir en démo. Par Studio Namma.`,
    ld: [org, { '@type': 'WebSite', '@id': SITE + '/#site', name: 'Studio Namma Templates', url: SITE + '/', inLanguage: 'fr-FR', publisher: { '@id': SITE + '/#studio' } }],
    body: (root) => `
<section class="hero wrap">
  <div class="hero-top">
    <div class="rise">
      ${label('Studio Namma · Templates de sites')}
      <h1 class="display xl">Sites pour <span class="hl">artisans</span>, hôtels et restaurants</h1>
    </div>
    <div class="hero-side rise">
      <p class="lead">${t(`${templates.length} sites pour les artisans du bâtiment, les hôtels et les restaurants. Des accueils dessinés un par un, des outils interactifs, de la 3D, et derrière des sites complets : une page par commune pour l'artisan, une page par chambre pour l'hôtel, la carte et la réservation pour le restaurant.`)}</p>
      <div class="actions"><a class="btn" href="${root}catalogue/">Voir les ${templates.length} templates</a><a class="btn btn-o" href="${root}contact/">Nous écrire</a></div>
    </div>
  </div>
  <ul class="mosaic" aria-label="Les templates">
    ${templates.slice(0, 24).map((x) => `<li class="rise"><a href="${root}catalogue/${x.slug}/"><img src="${root}assets/img/${x.slug}-s.webp" alt="" width="720" height="450" decoding="async"><span>${t(x.name)}</span></a></li>`).join('')}
  </ul>
</section>

<section class="wrap block">
  <div class="facts rise">
    <div class="fact"><p class="fh">Templates</p><p class="big">${templates.length}</p><p>Trois séries : sites complets, sur mesure et générateur.</p></div>
    <div class="fact"><p class="fh">Métiers</p><p class="big">${jobs.length}</p><p>Du tableau électrique à la table du soir.</p></div>
    <div class="fact"><p class="fh">Pages en démo</p><p class="big">${totalPages}</p><p>Toutes consultables, page par page.</p></div>
    <div class="fact"><p class="fh">Pages de communes</p><p class="big">${totalCommunes}</p><p>Une par commune desservie.</p></div>
  </div>
</section>

<section class="wrap block">
  ${secHead(1, 'Les templates', 'Choisissez un point de départ', "Chaque template est un vrai site, que vous pouvez parcourir comme un client. Les entreprises, les adresses et les avis des démos sont inventés.")}
  <div class="cards">${templates.slice(0, 6).map((x) => card(x, root, info)).join('')}</div>
  <p class="more rise"><a class="btn btn-o" href="${root}catalogue/">Voir les ${templates.length} templates</a></p>
</section>

<section class="wrap block">
  ${secHead(2, 'Dans chaque site', 'Tout ce qu\'un client cherche', "Les pages répondent aux trois questions d'un client : est-ce que vous faites ce dont j'ai besoin, est-ce que vous venez chez moi, combien ça coûte.")}
  <ol class="rows">${contents.map(([k, d], i) => `<li class="rise"><div class="row"><span class="n">${pad(i + 1)}</span><span class="k">${t(k)}</span><span class="d">${t(d)}</span></div></li>`).join('')}</ol>
</section>

<section class="wrap block">
  ${secHead(3, 'Les métiers', `${jobs.length} métiers en ${['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'][familles.length]} familles`)}
  <ul class="fam">${familles.map((f) => `<li class="rise"><a class="fam-h" href="${root}catalogue/#${f.slug}"><span class="fam-n">${t(f.name)}</span><span class="fam-c">${nFam(f)} templates</span></a><ul class="fam-j">${f.jobs.map((j) => `<li><a href="${root}catalogue/#${j}">${t(jobOf[j].plural)}<span>${nJob(j)}</span></a></li>`).join('')}</ul></li>`).join('')}</ul>
  <p class="note rise">Votre métier n'y est pas ? Un template se transpose : un chauffagiste peut partir du plombier, un plâtrier du peintre.</p>
</section>

<section class="wrap block">
  ${secHead(4, 'Comment ça se passe', 'Du template à votre site')}
  <ol class="points">${steps.map(([k, d], i) => `<li class="rise"><span class="n">${pad(i + 1)}</span><div><h3>${t(k)}</h3><p>${t(d)}</p></div></li>`).join('')}</ol>
</section>

<section class="wrap block">
  ${secHead(5, 'Le blog', 'Conseils pour votre site')}
  ${articleRows(articles.slice(0, 3), root)}
  <p class="more rise"><a class="btn btn-o" href="${root}blog/">Tous les articles</a></p>
</section>

<section class="wrap block">
  ${secHead(6, 'Questions fréquentes', 'Ce qu\'on nous demande')}
  ${faqList(faq.flatMap((g) => g.items).filter((_, i) => [0, 1, 5, 11].includes(i)))}
  <p class="more rise"><a class="btn btn-o" href="${root}faq/">Toutes les questions</a></p>
</section>
${cta(root)}`,
  });

  // Catalogue
  page({
    rel: 'catalogue/', section: 'catalogue/',
    title: `Les ${templates.length} templates de sites pour artisans, hôtels et restaurants | Studio Namma`,
    desc: `Électricien, plombier, peintre, paysagiste, hôtel, restaurant : ${templates.length} templates de sites à parcourir en démo, avec leurs pages et leurs points forts.`,
    ld: [org, crumbs([['Accueil', ''], ['Templates', 'catalogue/']]), { '@type': 'CollectionPage', name: 'Templates de sites pour artisans, hôtels et restaurants', url: SITE + '/catalogue/', mainEntity: { '@type': 'ItemList', itemListElement: templates.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/catalogue/${x.slug}/`, name: x.name })) } }],
    body: (root) => `
<section class="wrap pagehead">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><span>Templates</span></nav>
  ${label(`${templates.length} templates · ${jobs.length} métiers`)}
  <h1 class="display l">Les templates</h1>
  <p class="lead">Cliquez sur un template pour voir ses pages, ses points forts et l'ouvrir en démo, sur ordinateur ou sur téléphone.</p>
  <div class="filtres" data-par="12">
    <div class="filters" role="group" aria-label="Filtrer par type" data-k="type">
      <button type="button" data-f="tous" aria-pressed="true">Tous <span>${templates.length}</span></button>
      ${types.map((y) => `<button type="button" data-f="${y.slug}" aria-pressed="false">${t(y.plural)} <span>${templates.filter((x) => x.type === y.slug).length}</span></button>`).join('')}
    </div>
    <p class="ftypes-leg">${types.filter((y) => y.desc).map((y) => `<b>${t(y.name)}</b> : ${t(y.desc)}`).join(' · ')}</p>
    <div class="filters-row">
      <label class="fsel"><span>Métier</span><select data-k="job"><option value="tous">Tous les métiers</option>${familles.map((f) => `<optgroup label="${esc(f.name)}"><option value="${f.slug}">${t(f.name)}, toute la famille (${nFam(f)})</option>${f.jobs.map((j) => `<option value="${j}">${t(jobOf[j].plural)} (${nJob(j)})</option>`).join('')}</optgroup>`).join('')}</select></label>
      <label class="fsel"><span>Ville</span><select data-k="city"><option value="tous">Toutes les villes</option>${[...new Set(templates.map((x) => x.city))].sort((a, b) => a.localeCompare(b, 'fr')).map((c) => `<option value="${esc(c)}">${t(c)} (${templates.filter((x) => x.city === c).length})</option>`).join('')}</select></label>
      <p class="fcount" aria-live="polite"><span data-n>${templates.length}</span> templates</p>
    </div>
  </div>
</section>
<section class="wrap block tight">
  <div class="cards" id="grille">${templates.map((x) => card(x, root, info, 'h2')).join('')}</div>
  <p class="vide" hidden>Aucun template ne correspond. <button type="button" class="lien-btn" data-reset>Tout afficher</button></p>
  <nav class="pager" aria-label="Pages du catalogue" hidden></nav>
</section>
<section class="wrap block">
  ${secHead(1, 'Trois séries', 'Site complet, sur mesure ou générateur')}
  <div class="plain-cards three">
    <div class="pcard rise"><p class="label">Site complet · ${templates.filter((x) => x.series === 'complet').length} templates</p><h3>Un accueil dessiné, toutes les pages</h3><p>Chaque accueil a son idée, tirée du métier et de la ville : un objet qu'on manipule, un outil interactif, une scène 3D. Derrière, environ 26 pages : prestations, communes, tarifs, réalisations, avis, questions, contact, carte des communes sur un vrai fond de carte.</p></div>
    <div class="pcard rise"><p class="label">Sur mesure · ${templates.filter((x) => x.series === 'mesure').length} templates</p><h3>Dessinés un par un</h3><p>Chacun a sa palette, ses polices et sa pièce maîtresse : une scène 3D, un plan qu'on annote, une fresque. Les uns tiennent sur une longue page, les autres vont jusqu'au site complet : une page par chambre pour les hôtels, la carte et la réservation pour les restaurants.</p></div>
    <div class="pcard rise"><p class="label">Générateur · ${templates.filter((x) => x.series === 'generateur').length} templates</p><h3>Deux fichiers, un site</h3><p>Un fichier métier (services, tarifs, FAQ, module interactif) et un fichier client (nom, ville, communes, avis) suffisent à produire un site d'environ 25 pages. Quatre designs au choix.</p></div>
  </div>
</section>
${cta(root)}`,
  });

  // Fiches
  for (const x of templates) {
    const i = info[x.slug];
    const same = templates.filter((y) => y.jobSlug === x.jobSlug && y.slug !== x.slug);
    const others = (same.length ? same : []).concat(templates.filter((y) => y.jobSlug !== x.jobSlug && y.series !== x.series)).slice(0, 3);
    const idx = templates.indexOf(x);
    const prev = templates[(idx - 1 + templates.length) % templates.length];
    const next = templates[(idx + 1) % templates.length];
    page({
      rel: `catalogue/${x.slug}/`, section: 'catalogue/', type: 'article', image: `assets/img/${x.slug}-d.webp`,
      title: `${x.name}, template de site ${x.job === 'Rénovation' ? 'de rénovation' : x.job.toLowerCase()} | Studio Namma`,
      desc: `${x.short} Template de site vitrine ${i.total > 1 ? `de ${i.total} pages` : "d'une seule page"} pour ${x.job === 'Rénovation' ? 'une entreprise de rénovation' : 'un ' + x.job.toLowerCase()}, à voir en démo.`,
      ld: [org, crumbs([['Accueil', ''], ['Templates', 'catalogue/'], [x.name, `catalogue/${x.slug}/`]]), { '@type': 'CreativeWork', name: `Template ${x.name}`, description: x.lead, url: `${SITE}/catalogue/${x.slug}/`, image: `${SITE}/assets/img/${x.slug}-d.webp`, inLanguage: 'fr-FR', creator: { '@id': SITE + '/#studio' }, genre: 'Template de site web' }],
      body: (root) => `
<section class="wrap pagehead">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><a href="${root}catalogue/">Templates</a><span>${t(x.name)}</span></nav>
  ${label(`${x.job} · ${x.city} · ${serie(x).toLowerCase()}${x.type === 'classique' ? '' : ' · ' + (x.type === '3d' ? '3D' : typeName(x).toLowerCase())}`)}
  <div class="fiche-top">
    <h1 class="display l">${t(x.name)}</h1>
    <div>
      <p class="lead">${t(x.lead)}</p>
      <div class="actions"><a class="btn" href="demo/index.html" target="_blank" rel="noopener">Ouvrir la démo</a><a class="btn btn-o" href="${root}contact/?template=${x.slug}">Choisir ce template</a></div>
    </div>
  </div>
</section>
<section class="wrap">
  <div class="hero-shot rise"><img src="${root}assets/img/${x.slug}-d.webp" alt="Page d'accueil de ${esc(x.name)} sur ordinateur" width="1200" height="750"><img class="phone" src="${root}assets/img/${x.slug}-m.webp" alt="Page d'accueil de ${esc(x.name)} sur téléphone" width="390" height="844"></div>
</section>
<section class="wrap block">
  <div class="facts rise">
    <div class="fact"><p class="fh">Métier</p><p class="big">${t(x.job)}</p><p>${['hotel', 'restaurant'].includes(x.jobSlug) ? 'Adaptable à votre établissement.' : 'Adaptable aux métiers proches.'}</p></div>
    <div class="fact"><p class="fh">Pages</p><p class="big">${i.total}</p><p>${i.total > 1 ? (i.communes.length ? `Dont ${i.communes.length} page${i.communes.length > 1 ? 's' : ''} de commune${i.communes.length > 1 ? 's' : ''}.` : x.jobSlug === 'hotel' ? 'Dont une page par chambre.' : x.jobSlug === 'restaurant' ? 'Carte et réservation comprises.' : 'Sans page de commune.') : `Une page longue, en ${i.sections.length} sections.`}</p></div>
    <div class="fact"><p class="fh">Style</p><p class="big">${t(x.series === 'generateur' ? x.design : x.type === 'classique' ? serie(x) : typeName(x))}</p><p>${t(x.look)}.</p></div>
    <div class="fact"><p class="fh">Ville de la démo</p><p class="big">${t(x.city)}</p><p>Entreprise fictive.</p></div>
  </div>
</section>
<section class="wrap block">
  ${secHead(1, 'Points forts', 'Ce qui le distingue')}
  <ol class="points">${x.strengths.map(([k, d], n) => `<li class="rise"><span class="n">${pad(n + 1)}</span><div><h3>${t(k)}</h3><p>${t(d)}</p></div></li>`).join('')}</ol>
</section>
<section class="wrap block">
  ${secHead(2, 'Aperçu', 'Essayez-le ici', "Le site complet tourne dans la fenêtre ci-dessous. Changez de taille d'écran pour voir la version téléphone.")}
  <div class="viewer rise">
    <div class="vbar" role="group" aria-label="Taille d'écran">
      <button type="button" data-s="ordinateur" aria-pressed="true">Ordinateur</button>
      <button type="button" data-s="tablette" aria-pressed="false">Tablette</button>
      <button type="button" data-s="telephone" aria-pressed="false">Téléphone</button>
      <a href="demo/index.html" target="_blank" rel="noopener">Plein écran</a>
    </div>
    <div class="vstage" data-size="ordinateur"><iframe data-src="demo/index.html" title="Démo du template ${esc(x.name)}" loading="lazy"></iframe></div>
  </div>
</section>
<section class="wrap block">
  ${i.total > 1 ? secHead(3, 'Les pages', `${i.total} pages dans la démo`) : secHead(3, 'La page', `Une page, ${i.sections.length} sections`, 'Tout tient sur une seule page qui se lit en défilant. Cliquez sur une section pour l\'ouvrir dans la démo.')}
  ${i.total === 1 ? `<ol class="rows compact">${i.sections.map((p, n) => `<li class="rise"><a class="row" href="demo/index.html${p.id ? '#' + p.id : ''}" target="_blank" rel="noopener"><span class="n">${pad(n + 1)}</span><span class="k">${t(p.name)}</span><span class="d mono">${p.id ? '#' + esc(p.id) : '/'}</span></a></li>`).join('')}</ol>` : ''}
${i.total > 1 ? `<ol class="rows compact">${i.main.map((p, n) => `<li class="rise"><a class="row" href="demo/${p.rel}" target="_blank" rel="noopener"><span class="n">${pad(n + 1)}</span><span class="k">${t(p.name)}</span><span class="d mono">${esc(p.rel.replace(/index\.html$/, '').replace(/\.html$/, '') || '/')}</span></a></li>`).join('')}</ol>` : ''}
  ${i.communes.length ? `<h3 class="sub rise">Pages de communes</h3><ul class="pills rise">${i.communes.map((c) => `<li><a class="tag" href="demo/${c.rel}" target="_blank" rel="noopener">${t(c.name)}</a></li>`).join('')}</ul>` : ''}
</section>
<section class="wrap block">
  ${secHead(4, 'À voir aussi', same.length >= others.length ? `D'autres templates pour ${x.job === 'Rénovation' ? 'la rénovation' : 'les ' + jobs.find((j) => j.slug === x.jobSlug).plural.toLowerCase()}` : 'D\'autres templates')}
  <div class="cards">${others.map((y) => card(y, root, info)).join('')}</div>
  <nav class="prevnext rise" aria-label="Template précédent et suivant"><a href="${root}catalogue/${prev.slug}/">Précédent : ${t(prev.name)}</a><a href="${root}catalogue/${next.slug}/">Suivant : ${t(next.name)}</a></nav>
</section>
${cta(root, 'Ce template vous plaît ?', `Dites-nous votre métier et votre ville. Nous vous répondons avec ce qu'il faut adapter sur ${x.name} et un devis détaillé.`, `contact/?template=${x.slug}`)}`,
    });
  }

  // Blog
  page({
    rel: 'blog/', section: 'blog/',
    title: 'Blog : conseils pour le site internet des artisans | Studio Namma',
    desc: "Pages à prévoir, référencement local, avis clients, formulaire de devis, photos de chantier : des conseils concrets pour le site d'un artisan.",
    ld: [org, crumbs([['Accueil', ''], ['Blog', 'blog/']]), { '@type': 'Blog', name: 'Blog Studio Namma Templates', url: SITE + '/blog/', blogPost: articles.map((a) => ({ '@type': 'BlogPosting', headline: a.title, url: `${SITE}/blog/${a.slug}/`, datePublished: a.date })) }],
    body: (root) => `
<section class="wrap pagehead">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><span>Blog</span></nav>
  ${label(`${articles.length} articles`)}
  <h1 class="display l">Le blog</h1>
  <p class="lead">Des conseils concrets pour le site d'un artisan : ce qu'il doit contenir, comment être trouvé sur Google, quoi faire des avis et des photos de chantier.</p>
</section>
<section class="wrap block tight">${articleRows(articles, root)}</section>
${cta(root)}`,
  });

  for (const a of articles) {
    const rel = articles.filter((b) => b !== a).slice(0, 3);
    page({
      rel: `blog/${a.slug}/`, section: 'blog/', type: 'article',
      title: `${a.title} | Studio Namma`,
      desc: a.desc,
      ld: [org, crumbs([['Accueil', ''], ['Blog', 'blog/'], [a.title, `blog/${a.slug}/`]]), { '@type': 'BlogPosting', headline: a.title, description: a.desc, datePublished: a.date, dateModified: a.date, inLanguage: 'fr-FR', mainEntityOfPage: `${SITE}/blog/${a.slug}/`, image: `${SITE}/assets/img/og.jpg`, author: { '@id': SITE + '/#studio' }, publisher: { '@id': SITE + '/#studio' } }],
      body: (root) => `
<article class="wrap post">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><a href="${root}blog/">Blog</a><span>${t(a.title)}</span></nav>
  ${label(`${frDate(a.date)} · ${a.minutes} min de lecture`)}
  <h1 class="display m">${t(a.title)}</h1>
  <p class="lead">${t(a.lead)}</p>
  <div class="prose">${nb(a.body.replaceAll('{root}', root))}</div>
</article>
<section class="wrap block">
  ${secHead(1, 'Templates liés', 'Pour voir ces conseils en place')}
  <div class="cards two">${a.related.map((s) => card(templates.find((x) => x.slug === s), root, info)).join('')}</div>
</section>
<section class="wrap block">
  ${secHead(2, 'À lire aussi', 'Autres articles')}
  ${articleRows(rel, root)}
</section>
${cta(root)}`,
    });
  }

  // FAQ
  page({
    rel: 'faq/', section: 'faq/',
    title: 'Questions fréquentes sur nos templates de sites | Studio Namma',
    desc: "Ce qu'est un template, les démos, Google et les pages de communes, les photos, les avis, les modifications, le prix et l'hébergement.",
    ld: [org, crumbs([['Accueil', ''], ['FAQ', 'faq/']]), { '@type': 'FAQPage', mainEntity: faq.flatMap((g) => g.items).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
    body: (root) => `
<section class="wrap pagehead">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><span>FAQ</span></nav>
  ${label(`${faq.flatMap((g) => g.items).length} questions`)}
  <h1 class="display l">Questions fréquentes</h1>
  <p class="lead">Votre question n'est pas dans la liste ? <a href="${root}contact/">Écrivez-nous</a>.</p>
</section>
${faq.map((g, n) => `<section class="wrap block tight">${secHead(n + 1, g.theme, g.theme)}${faqList(g.items)}</section>`).join('')}
${cta(root)}`,
  });

  // Contact
  page({
    rel: 'contact/', section: 'contact/',
    title: 'Nous écrire pour votre site | Studio Namma',
    desc: "Dites-nous votre métier, votre ville et le template qui vous plaît. Nous répondons avec ce qu'il faut adapter et un devis détaillé.",
    ld: [org, crumbs([['Accueil', ''], ['Contact', 'contact/']]), { '@type': 'ContactPage', name: 'Contact', url: SITE + '/contact/' }],
    body: (root) => `
<section class="wrap pagehead">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><span>Contact</span></nav>
  ${label('Contact')}
  <h1 class="display l">Nous écrire</h1>
</section>
<section class="wrap block tight contact">
  <form class="form rise" id="form" ${FORM_ACTION ? `action="${esc(FORM_ACTION)}" method="post"` : ''} data-email="${esc(CONTACT_EMAIL)}" novalidate>
    <div class="field"><label for="nom">Nom et prénom</label><input id="nom" name="nom" autocomplete="name" required></div>
    <div class="field"><label for="entreprise">Entreprise</label><input id="entreprise" name="entreprise" autocomplete="organization"></div>
    <div class="field half"><label for="metier">Métier</label><input id="metier" name="metier" required placeholder="Électricien, hôtel, restaurant..."></div>
    <div class="field half"><label for="ville">Ville</label><input id="ville" name="ville" autocomplete="address-level2" required></div>
    <div class="field half"><label for="email">E-mail</label><input id="email" name="email" type="email" autocomplete="email" required></div>
    <div class="field half"><label for="tel">Téléphone</label><input id="tel" name="telephone" type="tel" autocomplete="tel"></div>
    <div class="field"><label for="template">Template qui vous intéresse</label><select id="template" name="template"><option value="">Je ne sais pas encore</option>${templates.map((x) => `<option value="${x.slug}">${t(x.name)} (${t(x.job)})</option>`).join('')}</select></div>
    <div class="field"><label for="message">Votre projet</label><textarea id="message" name="message" rows="5" placeholder="Communes desservies, site actuel, délai..."></textarea></div>
    <p class="small">Vos réponses servent uniquement à vous répondre. Voir les <a href="${root}mentions-legales/#donnees">mentions légales</a>.</p>
    <button class="btn" type="submit">Envoyer</button>
    <p class="form-msg" id="form-msg" role="status" hidden></p>
  </form>
  <aside class="contact-side rise">
    <div class="pcard"><p class="label">Le studio</p><p class="ptitle">${studio.name}</p><p>${t(studio.cities)}.</p></div>
    <div class="pcard"><p class="label">La suite</p><ol class="mini"><li>Nous lisons votre demande et regardons votre site actuel s'il existe.</li><li>Nous vous répondons avec le template conseillé, ce qu'il faut adapter et un devis.</li><li>Si vous validez, nous vous demandons vos textes, photos et avis.</li></ol></div>
  </aside>
</section>`,
  });

  // Mentions légales
  page({
    rel: 'mentions-legales/', section: '',
    title: 'Mentions légales et données personnelles | Studio Namma',
    desc: 'Éditeur, hébergeur, démos fictives, crédits et traitement des données du formulaire de contact.',
    ld: [org, crumbs([['Accueil', ''], ['Mentions légales', 'mentions-legales/']])],
    body: (root) => `
<article class="wrap post">
  <nav class="crumbs" aria-label="Fil d'Ariane"><a href="${root || './'}">Accueil</a><span>Mentions légales</span></nav>
  ${label('Informations légales')}
  <h1 class="display m">Mentions légales</h1>
  <div class="prose">${nb(`
<h2>Éditeur</h2>
<p>Ce site est édité par Studio Namma, studio de design et de développement web installé à Paris et à Barcelone.</p>
<p>Raison sociale, adresse du siège, numéro d'immatriculation et directeur de la publication : à compléter.</p>
<h2>Hébergement</h2>
<p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</p>
<h2>Les démos</h2>
<p>Les entreprises présentées dans les démos (noms, adresses, numéros de téléphone, SIRET, avis clients, chantiers) sont fictives. Toute ressemblance avec une entreprise existante serait fortuite.</p>
<h2>Crédits</h2>
<p>Photos des démos : photographes de Pexels, sous licence Pexels. Polices : Anton, Inter Tight et JetBrains Mono, sous licence SIL Open Font License, hébergées sur ce site.</p>
<h2 id="donnees">Données personnelles</h2>
<p>Le formulaire de contact recueille votre nom, votre entreprise, votre métier, votre ville, votre e-mail, votre téléphone et votre message. Ces données servent uniquement à répondre à votre demande et ne sont ni vendues ni cédées. Elles sont conservées le temps de l'échange, puis trois ans au plus si aucun projet ne suit.</p>
<p>Vous pouvez demander à consulter, corriger ou supprimer vos données en nous écrivant depuis la page <a href="${root}contact/">contact</a>. Vous pouvez aussi saisir la CNIL.</p>
<h2>Cookies</h2>
<p>Ce site ne dépose pas de cookie de mesure d'audience ni de publicité.</p>`)}</div>
</article>`,
  });

  // 404 (servie à n'importe quelle profondeur : liens absolus via <base>)
  page({
    rel: '404.html', base: true, noindex: true, section: '',
    title: 'Page introuvable | Studio Namma',
    desc: "Cette page n'existe pas ou a changé d'adresse.",
    body: (root) => `
<section class="wrap pagehead">
  ${label('Erreur 404')}
  <h1 class="display l">Page introuvable</h1>
  <p class="lead">Cette page n'existe pas ou a changé d'adresse. Les templates sont tous dans le catalogue.</p>
  <div class="actions"><a class="btn" href="catalogue/">Voir les templates</a><a class="btn btn-o" href="./">Accueil</a></div>
</section>`,
  });

  // sitemap
  const urls = ['', 'catalogue/', ...templates.map((x) => `catalogue/${x.slug}/`), 'blog/', ...articles.map((a) => `blog/${a.slug}/`), 'faq/', 'contact/', 'mentions-legales/'];
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /apercu/\n\nSitemap: ${SITE}/sitemap.xml\n`);
  write('.nojekyll', '');
  console.log(`OK : ${urls.length + 1} pages du site, ${totalPages} pages de démo.`);
}

build();
