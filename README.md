# Studio Namma Templates

Site vitrine des templates de sites pour artisans de Studio Namma : accueil, catalogue avec une fiche par template et sa démo complète, blog, FAQ, contact et mentions légales.

En ligne sur **https://namma-templates.vercel.app** (projet Vercel `namma-templates`, déployé à chaque envoi sur `main`).

Site statique (HTML, CSS, JavaScript sans dépendance). Tous les liens sont relatifs : le site fonctionne à la racine d'un domaine comme dans un sous-dossier, par exemple `gabschemoul.github.io/templates/`.

## Contenu

| Section | Adresse | Contenu |
|---|---|---|
| Accueil | `/` | Présentation, mosaïque des 10 templates, chiffres, contenu des sites, métiers, étapes, derniers articles, questions fréquentes |
| Catalogue | `/catalogue/` | Les 10 templates, filtrables par métier (`/catalogue/#serrurier` présélectionne un métier) |
| Fiches | `/catalogue/<template>/` | Captures, chiffres, points forts, aperçu en direct (ordinateur, tablette, téléphone), liste de toutes les pages, templates voisins |
| Démos | `/catalogue/<template>/demo/` | Le site complet du template, en `noindex` |
| Blog | `/blog/` | 5 articles pour les artisans |
| FAQ | `/faq/` | 14 questions en 4 thèmes, avec données structurées FAQPage |
| Contact | `/contact/` | Formulaire, template présélectionné avec `?template=<template>` |
| Mentions légales | `/mentions-legales/` | Éditeur, hébergeur, démos fictives, crédits, données personnelles |

## Les 10 templates

| Template | Métier | Ville de la démo | Série | Pages |
|---|---|---|---|---|
| Ferrand Rénovation | Rénovation | Lyon | Sur mesure | 25 |
| Le Goff Électricité | Électricien | Rennes | Sur mesure | 26 |
| Volta Élec | Électricien | Bordeaux | Générateur, design Delta | 25 |
| Ohm Services | Électricien | Lille | Générateur, design Réseau | 25 |
| Clé Sûre | Serrurier | Lyon | Générateur, design Delta | 25 |
| Maison Verrou | Serrurier | Marseille | Générateur, design Nuit | 25 |
| Verde Jardins | Paysagiste | Nantes | Générateur, design Delta | 25 |
| Les Jardins de Clara | Paysagiste | Angers | Générateur, design Saisons | 25 |
| Bâtisseurs Exemple | Maçon | Toulouse | Générateur, design Delta | 25 |
| Atelier Maçonnerie Exemple | Maçon | Rennes | Générateur, design Plan | 25 |

Les entreprises, coordonnées et avis des démos sont fictifs.

## Design

Design system Studio Namma : fond gris chaud `#E5E4E1`, surfaces `#EFEEEB`, encre `#121212`, un seul accent bleu `#2323FF`. Titres en Anton (capitales), texte en Inter Tight, étiquettes en JetBrains Mono. Tout est carré, sauf les étiquettes. Les polices sont hébergées sur le site (`assets/fonts`).

## Modifier le site

Les pages sont produites par un petit générateur Node (aucune dépendance) :

```bash
node src/build.mjs
```

- `src/data.mjs` : adresse du site (`SITE`), adresse de contact (`CONTACT_EMAIL` ou `FORM_ACTION`), textes des templates, étapes, FAQ.
- `src/blog.mjs` : articles du blog.
- `assets/site.css`, `assets/site.js` : style et comportements.
- `catalogue/<template>/demo/` : les démos. Pour en mettre une à jour, remplacer le dossier puis relancer le générateur.

## Avant de communiquer le site

1. **Formulaire de contact** : renseigner `CONTACT_EMAIL` (ouvre la messagerie du visiteur) ou `FORM_ACTION` (adresse d'un service comme Formspree ou Web3Forms) dans `src/data.mjs`. Sans l'un des deux, le formulaire prévient qu'il n'est pas relié.
2. **Mentions légales** : compléter raison sociale, adresse du siège, numéro d'immatriculation et directeur de la publication.
3. **Adresse du site** : si le site change d'adresse (nom de domaine à vous, GitHub Pages), changer `SITE` dans `src/data.mjs` (balises canonical, Open Graph, sitemap).

## Publication

Vercel : le projet `namma-templates` est relié au dépôt, chaque envoi sur `main` met le site à jour.

GitHub Pages (au choix, en plus) : dans le dépôt : Settings, Pages, « Deploy from a branch », branche `main`, dossier `/ (root)`. Le site est alors en ligne sur `https://gabschemoul.github.io/templates/`.

## Scores Lighthouse (mobile, avant publication)

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---|---|---|---|
| Accueil | 97 | 100 | 100 | 100 |
| Catalogue | 100 | 100 | 100 | 100 |
| Fiche Ferrand Rénovation | 100 | 100 | 100 | 100 |
| Fiche Maison Verrou | 100 | 100 | 100 | 100 |
| Blog | 100 | 100 | 100 | 100 |
| Article | 100 | 100 | 100 | 100 |
| FAQ | 100 | 100 | 100 | 100 |
| Contact | 100 | 100 | 100 | 100 |
| Mentions légales | 100 | 100 | 100 | 100 |

Données structurées : 0 erreur de vocabulaire schema.org. Liens internes : 0 lien cassé sur 273 pages.
