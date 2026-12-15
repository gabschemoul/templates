// Articles du blog. body : HTML simple (h2, p, ul, ol, strong, a vers des pages du site avec {root}).
export const articles = [
  {
    slug: 'pages-site-artisan',
    title: "Les pages qu'un site d'artisan doit avoir",
    desc: "Accueil, services, communes, tarifs, avis, devis, mentions légales : ce que chaque page doit contenir pour qu'un client appelle.",
    date: '2026-12-10',
    minutes: 6,
    related: ['volta-elec', 'ferrand-renovation'],
    lead: "Un client qui arrive sur votre site se pose trois questions : est-ce que vous faites ce dont j'ai besoin, est-ce que vous venez chez moi, et combien ça va coûter. Chaque page sert à répondre à l'une d'elles.",
    body: `
<h2>L'accueil : répondre en dix secondes</h2>
<p>Le premier écran doit dire votre métier, votre ville et la façon de vous joindre. « Électricien à Bordeaux, dépannage 7 jours sur 7 » vaut mieux qu'un slogan. Le numéro de téléphone doit être visible sans faire défiler, et cliquable sur téléphone.</p>
<p>Plus bas, l'accueil résume le reste du site : vos prestations, les communes desservies, deux ou trois avis, une photo de vous ou de votre équipe. Chaque bloc renvoie vers la page qui en parle en détail.</p>

<h2>Une page par service</h2>
<p>Un client qui cherche « remplacement tableau électrique » ne veut pas lire une liste de douze prestations. Il veut une page qui parle de son problème : ce que vous faites, combien de temps ça prend, un prix de départ, les questions qu'on vous pose au téléphone.</p>
<p>Six à huit pages suffisent pour la plupart des métiers. Regroupez les petites interventions, séparez celles que les gens cherchent sous un nom précis.</p>

<h2>Une page par commune</h2>
<p>C'est la page la plus souvent oubliée, et celle qui rapporte le plus d'appels dans les métiers d'intervention. Quand quelqu'un tape « serrurier Villeurbanne », Google cherche une page qui parle de Villeurbanne. Une liste de villes en bas de l'accueil ne suffit pas.</p>
<p>Chaque page de commune doit avoir quelque chose de propre : la distance depuis votre atelier, le délai habituel, un chantier fait sur place. Dix pages identiques où seul le nom change n'aident personne.</p>

<h2>Les tarifs</h2>
<p>Beaucoup d'artisans hésitent à afficher des prix. Pourtant, un prix de départ rassure et trie les demandes : ceux qui appellent savent déjà dans quel ordre de prix ils se situent. Expliquez ce qui fait varier un devis (accès, matériaux, urgence) et vous passerez moins de temps au téléphone sur des demandes qui n'aboutiront pas.</p>

<h2>Les avis</h2>
<p>Reprenez vos avis Google, avec le prénom et la date. Une page dédiée permet d'en montrer davantage que sur l'accueil. Nous en parlons plus en détail dans <a href="{root}blog/avis-clients-artisan/">l'article sur les avis clients</a>.</p>

<h2>Le devis et le contact</h2>
<p>Un formulaire court, qui pose les questions dont vous avez besoin pour rappeler avec une réponse utile. Ajoutez le téléphone, les horaires et, si vous l'utilisez, WhatsApp. Les détails sont dans <a href="{root}blog/formulaire-de-devis/">l'article sur le formulaire de devis</a>.</p>

<h2>Les pages légales</h2>
<p>Les mentions légales sont obligatoires : nom de l'entreprise, adresse, numéro d'immatriculation, directeur de la publication et hébergeur du site. Si votre site a un formulaire, une page de confidentialité explique ce que vous faites des données. Pour les métiers du bâtiment, profitez-en pour indiquer votre assurance décennale, qui doit de toute façon figurer sur vos devis et factures.</p>

<h2>Ce qui peut attendre</h2>
<p>Un blog, une page recrutement ou une page pour les professionnels sont utiles, mais seulement quand le reste est en place. Un site de quinze pages bien remplies vaut mieux qu'un site de quarante pages vides.</p>
`,
  },
  {
    slug: 'trouve-sur-google-commune',
    title: 'Être trouvé sur Google dans sa commune',
    desc: "Fiche Google, pages de communes, coordonnées identiques partout : comment un artisan se fait trouver quand on cherche son métier dans sa ville.",
    date: '2026-12-03',
    minutes: 7,
    related: ['ohm-services', 'cle-sure'],
    lead: "Pour un artisan, la plupart des clients viennent de recherches locales : « plombier Roubaix », « paysagiste près de chez moi ». Deux endroits comptent : la carte Google, et les résultats classiques en dessous.",
    body: `
<h2>La carte : votre fiche d'établissement Google</h2>
<p>Les trois entreprises affichées sur la carte viennent des fiches d'établissement Google (Google Business Profile). Google explique les classer selon trois critères : la pertinence par rapport à la recherche, la distance, et la notoriété de l'entreprise.</p>
<ul>
<li><strong>La pertinence</strong> : choisissez la bonne catégorie principale (« Électricien », pas « Entrepreneur »), ajoutez des catégories secondaires et décrivez vos services dans la fiche.</li>
<li><strong>La distance</strong> : vous n'y pouvez pas grand-chose, sauf déclarer correctement votre zone d'intervention.</li>
<li><strong>La notoriété</strong> : le nombre et la note de vos avis, les liens vers votre site, les mentions de votre entreprise ailleurs sur Internet.</li>
</ul>
<p>Ajoutez des photos de chantiers régulièrement, répondez aux avis, gardez les horaires à jour. Une fiche entretenue se voit.</p>

<h2>Les résultats classiques : votre site</h2>
<p>Sous la carte, Google affiche des pages web. C'est là que les pages de communes travaillent pour vous. Une page « Électricien à Pessac » qui parle vraiment de Pessac (le délai pour y venir, les quartiers, un chantier réalisé sur place) a de bonnes chances d'apparaître pour cette recherche.</p>
<p>Le titre de la page, celui qui s'affiche en bleu dans Google, doit contenir le métier et la commune. La description en dessous doit donner envie de cliquer : un délai, un prix de départ, une garantie.</p>

<h2>Les mêmes coordonnées partout</h2>
<p>Votre nom, votre adresse et votre téléphone doivent être écrits exactement de la même façon sur votre site, sur votre fiche Google et sur les annuaires (Pages Jaunes, annuaires de votre fédération, réseaux sociaux). « 12 rue des Lilas » d'un côté et « 12, r. des Lilas » de l'autre, ce n'est pas grave en soi, mais un ancien numéro de téléphone qui traîne sur un annuaire peut vous coûter des appels.</p>

<h2>Les données structurées</h2>
<p>Ce sont des informations cachées dans le code de la page, que Google lit directement : type d'entreprise, adresse, horaires, zone desservie, questions fréquentes. Elles ne remplacent pas un bon contenu, mais elles aident Google à comprendre qui vous êtes. Tous nos templates les intègrent sur chaque page.</p>

<h2>Le téléphone d'abord</h2>
<p>La majorité des recherches d'artisans se font sur téléphone, souvent dans l'urgence. Un site lent ou difficile à lire sur un petit écran fait partir le visiteur. Vérifiez que votre numéro est cliquable, que le site s'affiche vite en 4G et qu'un bouton d'appel reste visible pendant qu'on fait défiler la page.</p>

<h2>Combien de temps avant de voir des résultats</h2>
<p>Pour un nouveau site, comptez plusieurs semaines avant que Google ne le classe correctement, parfois quelques mois selon la concurrence dans votre ville. La fiche Google donne souvent des résultats plus rapides. Les deux vont ensemble : la fiche renvoie vers le site, le site confirme ce que dit la fiche.</p>
`,
  },
  {
    slug: 'avis-clients-artisan',
    title: 'Avis clients : en obtenir plus et les montrer sur son site',
    desc: "Quand demander un avis, comment le demander, comment répondre aux avis négatifs et comment les afficher sur son site sans tricher.",
    date: '2026-11-26',
    minutes: 5,
    related: ['jardins-de-clara', 'le-goff-electricite'],
    lead: "Entre deux artisans qu'il ne connaît pas, un client choisit souvent celui qui a le plus d'avis récents. La bonne nouvelle : la plupart des clients satisfaits laissent un avis si on le leur demande au bon moment.",
    body: `
<h2>Demander au bon moment</h2>
<p>Le meilleur moment, c'est juste après le chantier, quand le client constate que tout fonctionne. Pas une semaine plus tard, quand il est passé à autre chose. Une phrase suffit : « Si vous êtes content du travail, un avis sur Google nous aiderait beaucoup. »</p>
<p>Pour lui simplifier la tâche, préparez le lien direct vers votre fiche. Google le fournit dans l'espace de gestion de la fiche, avec un bouton « Demander des avis ». Envoyez-le par SMS ou WhatsApp, ou imprimez-le en QR code sur vos factures.</p>

<h2>Ce qui est interdit</h2>
<ul>
<li>Offrir une remise ou un cadeau en échange d'un avis : Google l'interdit dans ses règles.</li>
<li>Demander des avis seulement aux clients contents, et pas aux autres : Google l'interdit aussi.</li>
<li>Écrire de faux avis, ou en faire écrire par des proches : c'est une pratique commerciale trompeuse, sanctionnée par la loi.</li>
</ul>

<h2>Répondre à tous les avis</h2>
<p>Répondez aux avis positifs en quelques mots, en citant le chantier. Pour un avis négatif, restez factuel : rappelez ce qui s'est passé, proposez d'en parler par téléphone, sans vous justifier pendant dix lignes. Les futurs clients lisent surtout la réponse. Un artisan calme face à une critique rassure plus qu'une note parfaite.</p>

<h2>Les montrer sur son site</h2>
<p>Reprenez vos avis Google tels quels : prénom ou nom affiché, date, texte complet. Ne les réécrivez pas et ne gardez pas seulement les cinq étoiles. Indiquez d'où ils viennent et depuis quand vous les affichez.</p>
<p>Sur l'accueil, deux ou trois avis bien choisis suffisent, de préférence ceux qui parlent d'un chantier précis. Une page dédiée peut en montrer davantage, avec la note moyenne et le lien vers votre fiche Google pour que chacun puisse vérifier.</p>

<h2>Dans nos templates</h2>
<p>Les avis affichés dans les démos sont inventés, pour montrer la mise en page. Sur votre site, ils sont remplacés par vos vrais avis Google, jamais par des avis rédigés pour l'occasion.</p>
`,
  },
  {
    slug: 'formulaire-de-devis',
    title: 'Le formulaire de devis : les bonnes questions à poser',
    desc: "Trop court, il vous oblige à rappeler pour tout demander. Trop long, personne ne l'envoie. Les questions qui comptent, métier par métier.",
    date: '2026-11-19',
    minutes: 5,
    related: ['ferrand-renovation', 'maconnerie-fourcade'],
    lead: "Un formulaire de devis a deux lecteurs : le client, qui veut l'envoyer vite, et vous, qui voulez rappeler avec une réponse utile. Le bon formulaire tient compte des deux.",
    body: `
<h2>Le minimum</h2>
<p>Nom, téléphone, commune, et une description du besoin. Avec ça, vous pouvez rappeler. Tout le reste doit avoir une raison d'être : si vous ne vous servez pas d'une réponse, supprimez la question.</p>

<h2>Les questions qui font gagner du temps</h2>
<ul>
<li><strong>Le type d'intervention</strong>, en liste déroulante : dépannage, installation, rénovation. Vous savez tout de suite si la demande est urgente.</li>
<li><strong>Le délai souhaité</strong> : « dans la semaine », « dans le mois », « je me renseigne ». Vous triez les demandes sans appeler.</li>
<li><strong>Le type de logement et l'accès</strong> pour les métiers du bâtiment : maison ou appartement, étage, ascenseur. Ça change le prix.</li>
<li><strong>Des photos</strong> : une photo du tableau électrique, de la porte ou du mur à ouvrir vaut dix lignes d'explication. Proposez-les sans les rendre obligatoires.</li>
</ul>

<h2>Découper en étapes</h2>
<p>Au-delà de six ou sept champs, un formulaire en plusieurs étapes passe mieux qu'une longue page. Le client répond d'abord sur ses travaux, puis sur son logement, et laisse ses coordonnées en dernier, quand il a déjà fait l'effort. Une barre d'avancement lui montre où il en est.</p>

<h2>Après l'envoi</h2>
<p>Affichez une page de confirmation qui dit ce qui va se passer : « Nous vous rappelons sous 24 heures ouvrées », avec votre numéro pour les urgences. Puis tenez ce délai. Un client qui attend trois jours a souvent déjà appelé quelqu'un d'autre.</p>

<h2>Les données personnelles</h2>
<p>Un formulaire collecte des données personnelles : expliquez en une phrase à quoi elles servent et renvoyez vers votre page de confidentialité. Pour répondre à une demande de devis, une case à cocher n'est en général pas nécessaire : c'est le client qui vous sollicite. Ne demandez pas ce dont vous n'avez pas besoin, comme une date de naissance.</p>
`,
  },
  {
    slug: 'photos-de-chantier',
    title: 'Photos de chantier : bien les prendre avec son téléphone',
    desc: "Lumière, cadrage, avant et après, ce qu'il faut éviter de montrer : des conseils simples pour des photos qui donnent envie d'appeler.",
    date: '2026-11-12',
    minutes: 4,
    related: ['le-bras-maconnerie', 'verde-jardins'],
    lead: "Les photos de vos chantiers sont la meilleure preuve de votre travail. Pas besoin d'un photographe : un téléphone récent et quelques habitudes suffisent.",
    body: `
<h2>Penser à prendre l'avant</h2>
<p>La photo qu'on oublie le plus, c'est celle d'avant les travaux. Prenez-la systématiquement en arrivant, même si le chantier vous paraît banal. Sans elle, pas de comparaison avant, après.</p>
<p>Pour la photo d'après, mettez-vous au même endroit, à la même hauteur, avec le même cadrage. C'est ce qui rend la comparaison parlante.</p>

<h2>La lumière</h2>
<ul>
<li>Allumez toutes les lumières d'une pièce, ouvrez les volets.</li>
<li>Dehors, évitez le plein soleil de midi, qui écrase tout. Le matin ou la fin d'après-midi donnent des couleurs plus douces.</li>
<li>Ne photographiez pas face à une fenêtre : le sujet devient une silhouette sombre.</li>
</ul>

<h2>Le cadrage</h2>
<p>Tenez le téléphone à l'horizontale pour les pièces et les façades, c'est le format qui s'affiche le mieux sur un site. Gardez les lignes droites : un mur penché donne une impression de travail mal fait, même quand il est parfait. La grille de l'appareil photo, à activer dans les réglages, aide beaucoup.</p>
<p>Prenez aussi des détails : une finition de joint, un tableau électrique bien peigné, une bordure nette. Ce sont souvent ces photos qui convainquent un client exigeant.</p>

<h2>Ranger avant de photographier</h2>
<p>Deux minutes pour retirer les seaux, les cartons et les outils du cadre. Le client regarde votre travail, pas votre matériel.</p>

<h2>Ce qu'il ne faut pas montrer</h2>
<ul>
<li>Le visage de vos clients ou de leurs enfants, sans leur accord écrit.</li>
<li>Le numéro de la maison, une plaque d'immatriculation, un nom sur une boîte aux lettres.</li>
<li>Des photos trouvées sur Internet présentées comme les vôtres.</li>
</ul>

<h2>Les envoyer pour votre site</h2>
<p>Envoyez les photos en taille d'origine, sans filtre. Nous nous chargeons de les recadrer, de les alléger pour que le site reste rapide et de leur donner une description pour Google.</p>
`,
  },
];
