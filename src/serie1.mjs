// Série 1 de la fabrique : 20 sites complets (accueil dessiné à la main, environ 26 pages, carte des communes sur fond réel).
// type : 'classique' | 'mini-jeu' | '3d' | 'surprise'
const S = (o) => ({ src: o.slug, series: 'complet', ...o });

export const serie1 = [
  S({
    slug: 'jacquot-chauffage', name: 'Jacquot Chauffage', job: 'Chauffagiste', jobSlug: 'chauffagiste', city: 'Besançon', type: 'classique',
    look: 'Horlogerie comtoise, vert sapin et rouge flamme',
    short: "Un programmateur de chaudière sur 24 heures, dont l'aiguille marque l'heure réelle, et une année d'entretien mois par mois.",
    lead: "Un site pour un chauffagiste de Besançon, la ville de l'horlogerie. L'accueil est un programmateur de chauffage en cadran : l'aiguille suit l'heure qu'il est, les plages de chauffe s'allument. Plus bas, une année de chaudière raconte ce qu'on fait en octobre, en janvier et en juin.",
    strengths: [
      ['Un objet du métier en ouverture', "Le cadran du programmateur sert de décor et d'horloge : il dit tout de suite de quoi parle le site."],
      ["L'année de la chaudière", "Entretien, mise en route, dépannage d'hiver : le calendrier montre quand appeler et pourquoi."],
      ['Un site complet', "Prestations avec leurs prix, pages de communes, tarifs, avis, questions et formulaire de devis."],
    ],
  }),
  S({
    slug: 'charpentes-didierjean', name: 'Charpentes Didierjean', job: 'Charpentier', jobSlug: 'charpentier', city: 'Épinal', type: 'classique',
    look: 'Épure au crayon rouge sur papier crème',
    short: "Une ferme de charpente tracée comme une épure d'atelier, dont chaque pièce s'explique au survol.",
    lead: "Un site pour un charpentier des Vosges. L'ouverture est une épure, le dessin grandeur nature que trace le charpentier avant de couper : arbalétrier, entrait, poinçon et jambes de force se nomment quand on passe dessus. Le reste du site reprend le trait rouge et le papier.",
    strengths: [
      ["L'épure comme pièce maîtresse", "Chaque pièce de la ferme est cliquable, avec son rôle expliqué en une phrase."],
      ['Une palette de chantier', "Sanguine, graphite et papier crème : les couleurs viennent du crayon de charpentier."],
      ['Les trajets depuis l\'atelier', "La carte trace un trait de l'atelier vers chaque commune desservie."],
    ],
  }),
  S({
    slug: 'miroiterie-caron', name: 'Miroiterie Caron', job: 'Vitrier', jobSlug: 'vitrier', city: 'Amiens', type: 'classique',
    look: 'Verre en coupe, vert de chant et corail',
    short: "Des vitrages vus en coupe, avec leurs couches de verre, de gaz et d'intercalaire, qui se composent au survol.",
    lead: "Un site pour un vitrier miroitier d'Amiens. On voit le verre comme le voit le métier : par la tranche, avec ce vert de chant reconnaissable. Simple, double ou triple vitrage, feuilleté ou trempé, chaque composition se détaille quand on passe dessus.",
    strengths: [
      ['Le verre par la tranche', "Le vert du chant donne une couleur qu'aucun autre métier ne peut prendre."],
      ['Comprendre ce qu\'on achète', "Les vitrages en coupe expliquent l'épaisseur, le gaz et la sécurité sans jargon."],
      ['Le dépannage en avant', "Bris de glace, délai d'intervention et prix de déplacement dès la page d'accueil."],
    ],
  }),
  S({
    slug: 'le-gall-toitures', name: 'Le Gall Toitures', job: 'Couvreur', jobSlug: 'couvreur', city: 'Brest', type: 'classique',
    look: 'Ardoise sous la pluie et jaune ciré',
    short: "Il pleut sur un toit d'ardoises en ouverture, et la pluie s'arrête quand on fait défiler la page.",
    lead: "Un site pour un couvreur de Brest, où il pleut plus de 160 jours par an. L'accueil est un pan d'ardoises sous l'averse ; en descendant, la pluie se calme et le toit sèche. Plus bas, les points de fuite les plus courants sont dessinés sur une maison.",
    strengths: [
      ['La météo locale comme décor', "La pluie, l'ardoise et le ciré jaune parlent tout de suite aux Brestois."],
      ['Les fuites expliquées', "Faîtage, noue, solin, cheminée : où l'eau entre, et ce que coûte la réparation."],
      ['Une carte de nuit', "La rade, l'Élorn et les communes desservies sur un fond sombre aux couleurs du site."],
    ],
  }),
  S({
    slug: 'restanques-giraud', name: 'Restanques Giraud', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Aix-en-Provence', type: 'classique',
    look: 'Pierre sèche, ocre et olivier',
    short: "Un mur de pierre sèche se monte pierre par pierre pendant qu'on lit, sur une restanque de Provence.",
    lead: "Un site pour un paysagiste d'Aix qui relève les restanques et plante des jardins qui tiennent sans arrosage. En ouverture, un mur en pierre sèche se construit pierre après pierre. Le site parle de sécheresse, de plantes de garrigue et de murs qui durent un siècle.",
    strengths: [
      ['Un geste du métier animé', "Le mur qui se monte montre le travail mieux qu'une photo de chantier."],
      ['Des jardins secs', "Le site répond à la vraie question des clients du Sud : un jardin qui vit sans arroser."],
      ['Une carte papier', "Fond couleur ocre, étang de Berre et routes de campagne autour d'Aix."],
    ],
  }),
  S({
    slug: 'menuiserie-dumas', name: 'Menuiserie Dumas', job: 'Menuisier', jobSlug: 'menuisier', city: 'Limoges', type: 'classique',
    look: 'Bleu de four de Limoges, porcelaine et bois',
    short: "Le profil d'une fenêtre en bois dessiné en coupe, et des essences à choisir pour voir le rendu.",
    lead: "Un site pour un menuisier de Limoges, ville de la porcelaine. Le bleu de four et le blanc de la porcelaine encadrent un profil de fenêtre en coupe, avec son jet d'eau, ses joints et son vitrage. On change d'essence de bois et la fenêtre change de teinte.",
    strengths: [
      ['Une couleur qui vient de la ville', "Le bleu de four de Limoges donne au site une identité locale, loin des palettes habituelles."],
      ['La fenêtre en coupe', "Le dessin technique rassure : on voit ce qui rend une fenêtre étanche."],
      ['Des essences à essayer', "Chêne, mélèze, pin : le client compare avant de demander un devis."],
    ],
  }),
  S({
    slug: 'plomberie-schmitt', name: 'Plomberie Schmitt', job: 'Plombier', jobSlug: 'plombier', city: 'Metz', type: 'classique',
    look: 'Pierre de Jaumont, eau froide et eau chaude',
    short: "Le réseau d'eau d'une maison en vue isométrique, avec chaque appareil cliquable et un calcul du calcaire.",
    lead: "Un site pour un plombier de Metz. L'ouverture montre la plomberie d'une maison en isométrie : arrivée d'eau, chauffe-eau, nourrice, salle de bain. Chaque élément ouvre sa prestation. Un petit calcul estime le calcaire déposé chaque année selon la dureté de l'eau messine.",
    strengths: [
      ['Toute la maison en un dessin', "Le client trouve son problème sur le schéma au lieu de chercher dans une liste."],
      ['Le calcaire chiffré', "Un calcul simple qui justifie un adoucisseur ou un détartrage."],
      ['Des trajets en tuyaux', "Sur la carte, chaque commune est reliée à l'atelier de la rue Mazelle."],
    ],
  }),
  S({
    slug: 'electricite-lebrun', name: 'Électricité Lebrun', job: 'Électricien', jobSlug: 'electricien', city: 'Caen', type: 'classique',
    look: 'Béton de la Reconstruction, charbon et orange',
    short: "Une façade d'immeuble de la Reconstruction dont les fenêtres s'allument une à une.",
    lead: "Un site pour un électricien de Caen, spécialiste des immeubles reconstruits après 1944. L'accueil dessine une façade en béton dont les fenêtres s'allument au fil de la page. Le site parle des installations d'origine, des colonnes montantes et des copropriétés.",
    strengths: [
      ["L'architecture de la ville", "La façade de la Reconstruction rend le site caennais au premier coup d'œil."],
      ['Une clientèle précise', "Copropriétés, syndics, appartements des années 50 : le site parle à ceux qui y vivent."],
      ['Une carte de nuit', "L'Orne et les communes de l'agglomération sur un fond sombre."],
    ],
  }),
  S({
    slug: 'piscines-ribeyre', name: 'Piscines Ribeyre', job: 'Pisciniste', jobSlug: 'pisciniste', city: 'Nîmes', type: 'classique',
    look: 'Fond de bassin, bleu piscine et corail',
    short: "Les lignes d'eau d'un fond de piscine en ouverture, et un calculateur qui donne volume, filtration et budget.",
    lead: "Un site pour un pisciniste de Nîmes. On regarde le site comme on regarde un bassin : carreaux, lignes d'eau, reflets. Un calculateur prend les dimensions et donne le volume, les heures de filtration en juillet et un budget de départ.",
    strengths: [
      ['Un calculateur utile', "Volume, filtration et budget : trois chiffres que tout client cherche avant d'appeler."],
      ['Une palette d\'été', "Bleu piscine, jaune et corail, avec des titres ronds et larges."],
      ['Construction et entretien', "Le site couvre le bassin neuf, la rénovation et l'hivernage."],
    ],
  }),
  S({
    slug: 'peinture-marchal', name: 'Peinture Marchal', job: 'Peintre', jobSlug: 'peintre', city: 'Nancy', type: 'classique',
    look: 'École de Nancy, aubergine et céladon',
    short: "Un nuancier qui repeint un salon Art nouveau, couleur par couleur, et des strates de peinture sondées.",
    lead: "Un site pour un peintre de Nancy qui travaille dans les maisons de l'École de Nancy. On choisit une teinte dans le nuancier et le salon se repeint. Une coupe montre les couches trouvées sous la peinture actuelle, comme lors d'un sondage avant restauration.",
    strengths: [
      ['Le nuancier qui repeint', "Le client voit l'effet d'une couleur sur une pièce entière, pas sur une pastille."],
      ['Le patrimoine local', "Vitraux, boiseries et décors Art nouveau : le site parle des maisons de la ville."],
      ['Une carte vitrail', "Les communes de la Métropole comme les verres d'un vitrail, sur fond papier."],
    ],
  }),
  S({
    slug: 'plomberie-rey', name: 'Plomberie Rey', job: 'Plombier', jobSlug: 'plombier', city: 'Grenoble', type: 'mini-jeu',
    look: 'Bleu glacier et rouge',
    short: "Un jeu d'écoute : on promène le micro sur le mur pour trouver la fuite au signal, comme le plombier.",
    lead: "Un site pour un plombier de Grenoble spécialisé dans la recherche de fuite. Le mini-jeu reprend son outil : on promène un micro sur le mur, le signal monte quand on s'approche du tuyau percé, et on choisit l'endroit où ouvrir.",
    strengths: [
      ['Un jeu tiré du métier', "Le visiteur comprend en dix secondes comment on trouve une fuite sans tout casser."],
      ['La recherche de fuite en avant', "Prix, durée, rapport pour l'assurance : la prestation la plus demandée est expliquée en détail."],
      ['La cuvette grenobloise', "La carte suit les communes du fond de vallée, de Saint-Égrève à Eybens."],
    ],
  }),
  S({
    slug: 'electricite-lallement', name: 'Électricité Lallement', job: 'Électricien', jobSlug: 'electricien', city: 'Reims', type: 'mini-jeu',
    look: 'Violet nuit et jaune',
    short: "Une maison la nuit pleine d'appareils en veille : on a vingt secondes pour tous les éteindre.",
    lead: "Un site pour un électricien rémois qui chasse la consommation inutile. Le mini-jeu montre une maison de nuit où des diodes de veille clignotent partout. On a vingt secondes pour les éteindre une à une, et le compteur affiche les euros économisés sur un an.",
    strengths: [
      ['Un jeu qui fait passer un message', "Les veilles coûtent de l'argent : le joueur le découvre en jouant."],
      ['Une ambiance de nuit', "Violet profond et jaune de lampe, avec des titres en serif fin."],
      ['Un site complet', "Prestations, tarifs, communes de Reims Métropole, avis et devis."],
    ],
  }),
  S({
    slug: 'serrurerie-gauthier', name: 'Serrurerie Gauthier', job: 'Serrurier', jobSlug: 'serrurier', city: 'Orléans', type: 'mini-jeu',
    look: 'Noir et cuivre',
    short: "Un jeu de taille de clé : cinq crans à régler, huit essais pour ouvrir la serrure.",
    lead: "Un site pour un serrurier d'Orléans. Le mini-jeu met le visiteur derrière la machine à reproduire : il règle la profondeur de cinq crans et essaie la clé. Le site indique à chaque essai combien de goupilles sont bien placées.",
    strengths: [
      ['Pas une serrure à crocheter', "Le jeu porte sur la taille de clé, un geste qu'on voit rarement."],
      ['Noir et cuivre', "Une palette d'atelier avec une police à chasse fixe pour les cotes."],
      ['L\'urgence claire', "Délai d'arrivée, prix d'ouverture et horaires visibles dès l'accueil."],
    ],
  }),
  S({
    slug: 'maconnerie-pons', name: 'Maçonnerie Pons', job: 'Maçon', jobSlug: 'macon', city: 'Perpignan', type: 'mini-jeu',
    look: 'Sang et or catalan',
    short: "Un jeu d'empilement : monter un mur bloc après bloc, et chaque bloc qui dépasse est coupé.",
    lead: "Un site pour un maçon de Perpignan aux couleurs catalanes. Le mini-jeu fait monter un mur : on pose chaque bloc au bon moment, la partie qui dépasse est coupée comme sur un vrai chantier, et le bloc suivant est plus court. Le score se compte en rangs posés.",
    strengths: [
      ['Un jeu simple et prenant', "On comprend en un clic et on rejoue pour monter plus haut."],
      ['Une identité catalane', "Jaune et rouge, titres hauts et serrés, rayures sur la carte."],
      ['Murs, dalles et extensions', "Chaque prestation a sa page avec prix de départ et durée."],
    ],
  }),
  S({
    slug: 'carrelage-hamon', name: 'Carrelage Hamon', job: 'Carreleur', jobSlug: 'carreleur', city: 'Saint-Malo', type: 'mini-jeu',
    look: 'Rose tomette et vert faïence',
    short: "Un jeu de calepinage : placer le premier carreau pour avoir le moins de coupes possible.",
    lead: "Un site pour un carreleur de Saint-Malo. Le mini-jeu reprend la première décision du chantier, le calepinage : on décale le départ de la pose et le site compte les carreaux coupés. Moins il y en a, plus la pose est belle.",
    strengths: [
      ['Le métier en un jeu', "Le visiteur découvre pourquoi un bon carreleur réfléchit avant de poser."],
      ['Une palette de faïence', "Rose tomette, vert faïence et quadrillage discret en fond."],
      ['La côte d\'Émeraude', "La carte suit les communes de Cancale à Dinard, mer comprise."],
    ],
  }),
  S({
    slug: 'jardins-lacaze', name: 'Jardins Lacaze', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Pau', type: 'mini-jeu',
    look: 'Vert prairie et rouge géranium',
    short: "Un jeu de goutte-à-goutte : tracer le tuyau qui arrose toutes les plantes avec le moins de mètres.",
    lead: "Un site pour un paysagiste de Pau qui installe des arrosages économes. Le mini-jeu propose un jardin vu de dessus : on trace le tuyau de goutte-à-goutte d'une plante à l'autre, et le site compte les mètres utilisés.",
    strengths: [
      ['Trois jardins à résoudre', "Chaque plan a une solution courte : le joueur cherche à la battre."],
      ["L'arrosage expliqué", "Goutte-à-goutte, programmateur, récupération d'eau de pluie : avec les prix."],
      ['Une identité de potager', "Vert prairie, terre et rouge géranium, titres en Alegreya."],
    ],
  }),
  S({
    slug: 'chauffage-weber', name: 'Chauffage Weber', job: 'Chauffagiste', jobSlug: 'chauffagiste', city: 'Mulhouse', type: 'mini-jeu',
    look: 'Indienne de Mulhouse, framboise et prune',
    short: "Un jeu de réglage : trouver la pente et le décalage de la courbe de chauffe pour garder 19 à 21 °C toute la semaine.",
    lead: "Un site pour un chauffagiste de Mulhouse, ville des toiles imprimées. Le mini-jeu fait régler une vraie courbe de chauffe : on ajuste la pente et le décalage pour tenir 19 à 21 °C dans la maison pendant une semaine de janvier, jour après jour.",
    strengths: [
      ['Un réglage réel', "La courbe de chauffe est le réglage que les clients ne comprennent jamais : le jeu l'explique."],
      ['Une palette qui vient de la ville', "Framboise, prune et jaune, comme les indiennes imprimées à Mulhouse."],
      ['Pompes à chaleur et chaudières', "Les prestations couvrent l'installation, l'entretien et le dépannage."],
    ],
  }),
  S({
    slug: 'bois-toit-perrier', name: 'Bois & Toit Perrier', job: 'Charpentier', jobSlug: 'charpentier', city: 'Chambéry', type: '3d',
    look: 'Bois clair et jaune-vert génépi',
    short: "Une maison en ossature bois se monte en 3D au défilement : dalle, murs, contreventement, charpente, bardage, toit.",
    lead: "Un site pour un charpentier constructeur de Chambéry. L'accueil est une scène 3D : à mesure qu'on descend, la maison sort de terre en six étapes, jusqu'au toit posé. Chaque étape a sa carte d'explication, avec les délais réels d'un montage en sept jours. Plus bas, un mur se monte en coupe, couche par couche.",
    strengths: [
      ['Toute la construction en 3D', "Le visiteur voit l'ordre du chantier au lieu de le lire."],
      ['Des chiffres de chantier', "Sept jours de montage, entraxe des montants, charge de neige de la commune."],
      ['Un mur en coupe', "Une seconde scène monte un mur couche par couche, de l'ossature au bardage, puis l'éclate."],
      ['Un site complet derrière', "Prestations, réalisations, communes du bassin chambérien, tarifs au m²."],
    ],
  }),
  S({
    slug: 'ramonage-schaller', name: 'Ramonage Schaller', job: 'Ramoneur', jobSlug: 'ramoneur', city: 'Colmar', type: 'surprise',
    look: 'Bleu pervenche, brique et suie',
    short: "On descend dans le conduit de cheminée avec le hérisson, qui nettoie la suie jusqu'au foyer.",
    lead: "Un site pour un ramoneur de Colmar. En faisant défiler, on descend du toit jusqu'au foyer à l'intérieur du conduit : le hérisson gratte la suie au passage, et le feu apparaît tout en bas. Le site explique l'obligation de ramonage et le certificat pour l'assurance.",
    strengths: [
      ['Une descente inattendue', "Le défilement devient une descente dans la cheminée, du toit au foyer."],
      ["L'obligation expliquée", "Combien de fois par an, quel certificat, ce que demande l'assureur."],
      ['Une carte en plan bleu', "Colmar et les villages du vignoble sur un fond bleu de plan."],
    ],
  }),
  S({
    slug: 'electricite-lemoine', name: 'Électricité Lemoine', job: 'Électricien', jobSlug: 'electricien', city: 'Le Havre', type: 'surprise',
    look: 'Poste de radio en bakélite',
    short: "Le site est un poste de radio : on tourne le cadran et chaque station est un métier de l'entreprise.",
    lead: "Un site pour un électricien du Havre. L'accueil est un poste TSF en bakélite avec son œil magique : en tournant le bouton, on passe d'une station à l'autre, et chaque station présente une prestation. Le reste du site garde le bordeaux et le vert de la lampe.",
    strengths: [
      ['Un objet qu\'on manipule', "Le cadran se tourne à la souris ou au clavier, et l'œil magique réagit."],
      ['Une identité rétro maîtrisée', "Bakélite bordeaux, vert lumineux, serif ancien, sans tomber dans le costume."],
      ['L\'estuaire sur la carte', "Le port, la Seine et les huit communes autour, sur fond papier."],
    ],
  }),
];
