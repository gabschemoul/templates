// Données du site Studio Namma Templates.
// SITE : adresse publique du site, sans slash final (sert aux balises canonical, Open Graph et au sitemap).
export const SITE = 'https://namma-templates.vercel.app';
// CONTACT_EMAIL : adresse qui reçoit les demandes du formulaire. Vide = le formulaire explique qu'il n'est pas relié.
export const CONTACT_EMAIL = '';
// FORM_ACTION : adresse d'un service de formulaire (Formspree, Web3Forms...). Prioritaire sur CONTACT_EMAIL.
export const FORM_ACTION = '';

export const studio = {
  name: 'Studio Namma',
  cities: 'Paris et Barcelone',
  about: "Studio Namma est un studio indépendant installé à Paris et à Barcelone. Nous faisons de l'identité visuelle, du design, du développement web, du contenu et du référencement.",
};

import { serie1 } from './serie1.mjs';
import { serie2 } from './serie2.mjs';
import { serie3 } from './serie3.mjs';
import { serie5 } from './serie5.mjs';
import { serie6 } from './serie6.mjs';

// series : 'mesure' (dessiné à la main), 'complet' (fabrique : accueil dessiné à la main et site complet) ou 'generateur' (produit par le générateur à deux fichiers)
// type : 'classique', 'interactif', '3d' ou 'immersif' (filtre du catalogue). Les séries écrivent encore 'mini-jeu' et 'surprise' : on les renomme à l'export.
const TYPES_ANCIENS = { 'mini-jeu': 'interactif', surprise: 'immersif' };
export const templates = [
  ...serie6,
  ...serie5,
  ...serie3,
  ...serie2,
  ...serie1,
  {
    slug: 'etxeberri-electricite', src: 'etxeberri-electricite', name: 'Etxeberri Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Bayonne', series: 'mesure', type: 'classique',
    look: "La maison basque, rouge saumon et vert",
    short: "Une ferme labourdine dont les fenêtres s'allument une à une, et le ciel qui passe au crépuscule quand on descend.",
    lead: "Un site pour un électricien de Bayonne qui rallume les vieilles maisons du Pays basque. En ouverture, une ferme labourdine dessinée, avec ses colombages, ses volets verts et ses hortensias : les fenêtres s'allument une à une, et le ciel passe du jour au crépuscule au fil du défilement. Les services sont gravés sur des linteaux, comme les noms au-dessus des portes, et la zone tient dans un fronton de pelote.",
    strengths: [
      ["Une identité tirée du lieu", "Colombages, linge basque, linteaux gravés, fronton : tout vient de la maison basque, rien d'un modèle générique."],
      ["Ce qui change ici", "Murs de 70 cm qu'on ne saigne pas, embruns qui rouillent le matériel extérieur, orages et parafoudre."],
      ["Un chantier raconté", "Une ferme de 1784 à Ustaritz, en douze jours, chaque étape avec une fenêtre qui s'allume."],
    ],
  },
  {
    slug: 'larrieu-electricite', src: 'larrieu-electricite', name: 'Larrieu Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Bordeaux', series: 'mesure', type: 'classique',
    look: "Le mur de chantier, plâtre et gaines orange",
    short: "Le cordeau bleu claque, les marques au feutre s'écrivent sur le mur, puis les gaines orange montent dans les saignées.",
    lead: "Un site pour un électricien de Bordeaux qui trace tout avec ses clients avant de percer. L'ouverture est un mur en plâtre brut : le cordeau bleu se tend et claque, les marques au feutre s'écrivent (VV, DCL, 2 PC à 30, la note pour la cliente), puis les saignées et les gaines orange apparaissent. Le même mur est montré en quatre étapes, et l'équipe signe derrière les murs, comme sur un vrai chantier.",
    strengths: [
      ["Le chantier comme décor", "Plâtre, cordeau bleu, feutre noir, gaine orange, mètre jaune : les couleurs viennent du métier."],
      ["Une méthode qui rassure", "Le tracé fait avec le client avant les travaux, expliqué en quatre étapes sur le même mur."],
      ["Les échoppes bordelaises", "Pierre blonde qu'on ne saigne pas, plafonds hauts, prix au m² et durée d'un chantier."],
    ],
  },
  {
    slug: 'maison-brossard', src: 'maison-brossard', name: 'Maison Brossard', job: 'Peintre', jobSlug: 'peintre', city: 'Lyon', series: 'mesure', type: 'classique',
    look: "Affiche des années 50 et fresque à l'huile",
    short: "Une affiche qui s'imprime couleur par couleur, des enseignes qui se peignent lettre par lettre, et les tarifs sur une fresque murale.",
    lead: "Un site pour un atelier de peintres en lettres de la Croix-Rousse, fondé en 1952. L'ouverture est une affiche lithographiée qui s'imprime encre par encre : un grand pinceau devant le soleil, des rayons qui tournent, et les enseignes des boutiques qui se peignent lettre par lettre. Les services sont un mur d'affichettes, le geste du poncif est expliqué, et les tarifs sont peints sur une fresque à l'huile, avec un peintre sur son tréteau.",
    strengths: [
      ["Un métier qui fabrique son propre style", "Les lettres d'enseigne, l'affiche et la fresque sont exactement ce que vend l'atelier."],
      ["Des animations qui racontent", "Impression en trois encres, enseignes peintes lettre par lettre, lignes de tarifs peintes une à une."],
      ["Trois générations", "Marcel, Jean-Louis et Claire : une histoire de famille qui donne confiance."],
    ],
  },
  {
    slug: 'vanhoutte-electricite', src: 'vanhoutte-electricite', name: 'Vanhoutte Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Lille', series: 'mesure', type: 'surprise',
    look: 'Surligneur jaune et stylo rouge',
    short: "Votre diagnostic électrique a relevé des anomalies : le site les reprend une par une, de B1 à B8, avec un prix pour chacune.",
    lead: "Un site pour un électricien lillois qui répond à un besoin précis : les anomalies relevées par le diagnostic avant une vente ou une location. La première page d'un rapport s'affiche, surlignée et annotée au stylo rouge. Chaque point du rapport est ensuite expliqué, avec la phrase qu'on y lit, ce qu'elle veut dire, ce qu'on fait et ce que ça coûte.",
    strengths: [
      ['Un besoin, une page', "Le site parle à quelqu'un qui a un rapport de douze pages entre les mains et une vente à signer."],
      ['Le rapport annoté', "Le surligneur passe sur les phrases importantes, le stylo rouge entoure le total et écrit les prix dans la marge."],
      ['Un exemple chiffré', "Une maison de 1931 à Fives, point par point : 2 380 € au lieu des 9 800 € d'un premier devis."],
    ],
  },
  {
    slug: 'delattre-plomberie', src: 'delattre-plomberie', name: 'Delattre Plomberie Chauffage', job: 'Plombier', jobSlug: 'plombier', city: 'Lille', series: 'mesure', type: 'mini-jeu',
    look: 'Blanc, bleu eau froide, rouge eau chaude',
    short: "L'eau monte dans la page : on tourne la vanne pour la couper, puis on règle six pannes sur un dessin.",
    lead: "Un site pour un plombier chauffagiste, organisé autour d'une question : que se passe-t-il chez vous ? En arrivant, un tuyau fendu remplit le bas de l'écran et un compteur affiche les litres perdus. Le visiteur coupe l'eau en tournant la poignée du robinet d'arrêt, le premier geste du métier.",
    strengths: [
      ['Six pannes à régler soi-même', "La petite roue du compteur qui trahit une fuite cachée, le manomètre de la chaudière à remplir, la purge d'un radiateur, le contacteur du chauffe-eau, la ventouse, et l'odeur de gaz où il n'y a rien à essayer."],
      ["Le bon d'intervention", "Les prix se lisent sur un bon rempli à l'encre bleue, selon la panne et l'heure, majoration du soir et du dimanche comprise."],
      ['La chaudière et la carte', "Un curseur donne le conseil honnête selon l'âge de la chaudière, et une carte à l'échelle de la métropole lilloise donne le délai pour chaque commune."],
    ],
  },
  {
    slug: 'jardins-de-la-maine', src: 'jardins-de-la-maine', name: 'Les Jardins de la Maine', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Angers', series: 'mesure', type: '3d',
    look: 'Jardin 3D, accent de saison',
    short: "Un jardin en 3D traverse sa première année au défilement, du terrain nu au givre de janvier.",
    lead: "Un site pour un paysagiste, construit sur une idée : un jardin se juge sur un an. On arrive sur un jardin d'Avrillé trois ans après sa création, puis le temps se rembobine jusqu'au terrain de chantier. Le défilement fait passer le plan, les travaux, la plantation et les quatre saisons.",
    strengths: [
      ['Chaque plante suit son calendrier', "L'amélanchier fleurit en avril et rougit en octobre, les graminées blondissent, la charmille garde ses feuilles sèches, le gazon jaunit en août. Les noms latins s'affichent à chaque arrêt."],
      ["L'accent change avec la saison", "La couleur d'accent de la page suit la saison affichée dans le jardin : pivoine, agapanthe, vigne vierge, cornouiller."],
      ['Un vrai outil après le récit', "Le calendrier du jardin mois par mois et une palette de plantes filtrable par exposition et par sol."],
    ],
  },
  {
    slug: 'bremond-electricite', src: 'bremond-electricite', name: 'Brémond Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Avignon', series: 'mesure', type: 'classique',
    look: 'Une journée de soleil en 3D',
    short: "Le défilement fait passer une journée de juin sur une maison solaire : l'énergie circule à l'écran.",
    lead: "Un site pour un électricien installateur solaire. Une maison provençale en 3D, et le défilement fait passer une journée de juin, de l'aube à la nuit. Le soleil suit sa vraie course, les câbles s'allument entre panneaux, maison, batterie, voiture et réseau, et un tableau de bord compte tout.",
    strengths: [
      ['On apprend en regardant', "Ce que veut dire kilowatt-crête, à quoi servent l'onduleur, le routeur et la borne pilotée, pourquoi on revend cinq fois moins cher qu'on achète."],
      ['Une journée calculée', "Production, consommation, batterie et réseau sont simulés toutes les cinq minutes. Le bilan de la journée s'affiche à 22 h 30."],
      ['Le simulateur sur un an', "Taille de l'installation, batterie, habitudes, juin ou décembre : production, économie, prix et temps de retour."],
    ],
  },
  {
    slug: 'bonnafous-serrurerie', src: 'bonnafous-serrurerie', name: 'Serrurerie Bonnafous', job: 'Serrurier', jobSlug: 'serrurier', city: 'Toulouse', series: 'mesure', type: 'mini-jeu',
    look: 'Acier et laiton, jour et nuit',
    short: "Une serrure en coupe : on glisse la clé, on voit les goupilles, on essaie de crocheter un A2P.",
    lead: "Un site pour un serrurier, qui répond à la méfiance envers le métier par des prix écrits. Les prix sont dans le premier écran et suivent l'heure qu'il est à Toulouse. La page passe en sombre le soir. Une grande serrure en coupe montre ce qui protège vraiment une porte.",
    strengths: [
      ['La clé et la ligne de coupe', "On enfonce la clé et chaque dent soulève une goupille, jusqu'à libérer la ligne de coupe. Une mauvaise clé la laisse bloquée."],
      ["Crocheter, puis comprendre l'A2P", "Sur un cylindre de base, on trouve vite l'ordre des goupilles. Sur un A2P 2 étoiles, les faux positionnements font tout retomber."],
      ["L'horloge des majorations", "Un cadran de 24 heures qu'on fait tourner pour voir le prix de jour, de soirée, de nuit et du dimanche, et le délai selon le code postal."],
    ],
  },
  {
    slug: 'atelier-outremer', src: 'atelier-outremer', name: 'Atelier Outremer', job: 'Peintre', jobSlug: 'peintre', city: 'Marseille', series: 'mesure', type: 'mini-jeu',
    look: 'Un nuancier qui repeint la page',
    short: "On rebouche, on prend le rouleau et on repeint une chambre marseillaise, en deux couches.",
    lead: "Un site pour un atelier de peintres décorateurs, où la page est un nuancier. Une chambre de trois-fenêtres marseillais est à repeindre : on rebouche les trous au couteau, on choisit une teinte et on passe le rouleau. Une couche laisse voir le fond, la deuxième donne la couleur.",
    strengths: [
      ['Les vrais gestes', "Peindre sans reboucher laisse les trous visibles, les rebouchages boivent la première couche, la finition satin montre les bosses, la lumière du soir change la teinte."],
      ['La page se repeint', "Dix teintes de l'atelier avec la raison de leur nom. En choisir une charge le rouleau et recolore les bandes de la page."],
      ['Le prix de votre pièce', "Dimensions, fenêtres, plafond, moulures, état des murs : surface, litres, jours et prix au m²."],
    ],
  },
  {
    slug: 'atelier-semnoz', src: 'atelier-semnoz', name: 'Atelier Semnoz', job: 'Menuisier', jobSlug: 'menuisier', city: 'Annecy', series: 'mesure', type: '3d',
    look: 'Planche de dessin, bois en 3D',
    short: "On dessine sa bibliothèque en 3D, cotée comme un plan d'atelier, et le prix se calcule.",
    lead: "Un site pour un atelier de menuiserie et d'ébénisterie, présenté comme une planche de dessin. Le visiteur règle les dimensions, les colonnes, les tablettes, les portes et l'essence : la bibliothèque se reconstruit en 3D, avec ses cotes au crayon, son poids et son prix.",
    strengths: [
      ['La vue éclatée', "Les pièces s'écartent et les assemblages se nomment : tourillons, fond en rainure, taquets en laiton, charnières invisibles."],
      ['Un prix tiré du métré', "Surface de bois massif au prix de l'essence, heures d'atelier, finition et pose : le prix, les heures et le délai suivent chaque réglage."],
      ['Cinq essences dessinées', "Chêne, noyer, frêne, arolle et mélèze, avec leur veinage, leur origine et leurs qualités. Le même dessin habille le meuble 3D."],
    ],
  },
  {
    slug: 'lemarchand-couverture', src: 'lemarchand-couverture', name: 'Lemarchand Couverture', job: 'Couvreur', jobSlug: 'couvreur', city: 'Rouen', series: 'mesure', type: '3d',
    look: 'Style suisse, toit en coupe 3D',
    short: "Un pan de toit en 3D avec ses dix couches, qu'on épluche, qu'on incline et qu'on met sous l'orage.",
    lead: "Un site pour un couvreur zingueur, en style suisse : grille visible, numéraux géants, diagonales à la pente du toit. Au centre, un pan de toit normand en coupe, couches en escalier, de l'ardoise aux pannes. On retire les couches une à une pour comprendre à quoi elles servent.",
    strengths: [
      ["L'orage et l'écran", "Une ardoise casse sous la pluie. Avec l'écran sous-toiture, l'eau rejoint la gouttière. Sans écran, la vue passe sous le toit et la tache s'étend au plafond."],
      ['La pente', "Le toit bascule de 15 à 60°, les diagonales de la page suivent, et un tableau dit quels matériaux sont possibles."],
      ['Le toit au m²', "Surface calculée depuis l'emprise et la pente, matériau, isolation, zinguerie : durée, durée de vie et prix."],
    ],
  },
  {
    slug: 'le-bihan-carrelage', src: 'le-bihan-carrelage', name: 'Le Bihan Carrelage', job: 'Carreleur', jobSlug: 'carreleur', city: 'Nantes', series: 'mesure', type: 'mini-jeu',
    look: 'Faïence et bleu, calepinage animé',
    short: "On choisit un carreau et un motif, et le sol d'une cuisine se pose sous nos yeux, coupes comprises.",
    lead: "Un site pour un carreleur mosaïste, construit autour du calepinage. Sur le plan d'une cuisine nantaise, le visiteur choisit un carreau, un motif et un joint, et le sol se pose carreau par carreau. Les coupes trop fines apparaissent en rouge, la commande et le prix se calculent.",
    strengths: [
      ['Le calepinage expliqué', "Un bouton centre la pose et fait disparaître les bandes fines le long des murs : la démonstration de ce qu'est un plan de pose."],
      ['Six carreaux dessinés', "Carreau ciment, petit format émaillé, terrazzo, grand format, lames effet bois, tomette, chacun avec ses motifs possibles et ses règles (un grand format ne se décale pas de moitié)."],
      ['Sous la douche', "Une coupe de douche à l'italienne, couche par couche, pour montrer que c'est l'étanchéité, pas le carrelage, qui protège le plafond du dessous."],
    ],
  },
  {
    slug: 'ferrand-renovation', src: 'ferrand-renovation', name: 'Ferrand Rénovation', job: 'Rénovation', jobSlug: 'renovation', city: 'Lyon', series: 'mesure', type: 'classique',
    look: 'Plâtre et chêne',
    short: "Couleurs plâtre et chêne, titres condensés en capitales, grandes photos de chantier.",
    lead: "Un site pour une entreprise de rénovation d'appartements anciens. Les photos de chantier occupent toute la largeur, les titres sont en capitales condensées et la palette reprend le plâtre et le chêne d'un intérieur lyonnais.",
    strengths: [
      ['Le suivi de chantier expliqué', "Une page montre comment se déroule un chantier semaine par semaine, avec le rôle de la conductrice de travaux et le compte rendu du vendredi."],
      ['Avant, après', "Les comparaisons se font au curseur, pièce par pièce. Les réalisations se filtrent par type de travaux."],
      ['Un devis en plusieurs étapes', "Quatre étapes : les travaux, le logement, le projet avec photos et plans, puis les coordonnées. Le client sait où il en est à chaque étape."],
    ],
  },
  {
    slug: 'le-goff-electricite', src: 'le-goff-electricite', name: 'Le Goff Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Rennes', series: 'mesure', type: 'classique',
    look: 'Anthracite et jaune',
    short: "Anthracite et jaune d'appel, rail de tableau électrique, gros numéro de téléphone.",
    lead: "Un site pour un électricien qui fait du dépannage et des travaux. Le numéro de téléphone est écrit en très grand dès l'arrivée, et une page urgence explique quoi faire en attendant l'intervention.",
    strengths: [
      ['Une page urgence', "Les horaires, le délai d'intervention et le forfait de dépannage sont sur une seule page, avec le bouton d'appel toujours visible."],
      ['Des pages de métier', "Bornes de recharge, certifications, professionnels, recrutement : chaque sujet qu'un client cherche sur Google a sa page."],
      ['Les prix affichés', "La page tarifs donne les prix de départ des interventions courantes et explique ce qui fait varier un devis."],
    ],
  },
  {
    slug: 'maisons-brevan', src: 'maisons-brevan', name: 'Maisons Brévan', job: 'Constructeur', jobSlug: 'constructeur', city: 'Dijon', series: 'mesure', type: '3d',
    look: 'Maquette 3D du chantier',
    short: "Une maison se construit en 3D, semaine par semaine. Tout le site se visite sur le chantier.",
    lead: "Un site pour un constructeur de maisons individuelles, entièrement en 3D. Le visiteur fait défiler 32 semaines de chantier : terrassement, murs posés bloc par bloc, charpente, tuiles, réseaux, enduit, jardin. Les prix sont sur la bâche de la grue, les avis sur la palissade, l'équipe au bureau de chantier.",
    strengths: [
      ['La frise du chantier', "Chaque bloc, chaque fermette et chaque tuile a sa semaine de pose. On avance, on recule, on lance la lecture, et la part du prix déjà réglée s'affiche à chaque étape."],
      ['La vue en coupe', "La façade disparaît et montre ce qu'on ne voit jamais : gaines électriques, tuyaux, plancher chauffant, isolation, cloisons, escalier."],
      ['Un site rangé dans des lieux', "Prix sur la grue, maisons livrées dans le lotissement, avis sur la palissade, garanties sur le panneau de permis, devis sur le terrain d'à côté. Tout le contenu reste lisible sans la 3D."],
    ],
  },
  {
    slug: 'marchetti-electricite', src: 'marchetti-electricite', name: 'Marchetti Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Nice', series: 'mesure', type: '3d',
    look: 'Visite 3D vue de l\'intérieur',
    short: "On traverse une maison en 3D en faisant défiler la page, et on suit le courant de la rue à la prise.",
    lead: "Un site pour un électricien, à visiter comme une maison. Le visiteur n'a rien à piloter : il fait défiler la page et il avance, à hauteur d'yeux, de la rue au jardin. À chaque arrêt, un cartel explique une notion d'électricité, puis la prestation et son prix.",
    strengths: [
      ['Le défilement fait avancer', "Coffret, compteur, tableau, séjour, cuisine, salle de bains, borne, jardin : treize arrêts reliés par un câble à trois fils qui se déroule devant le visiteur."],
      ['On apprend en regardant', "Le mur du séjour devient transparent et montre la phase, le neutre et la terre. Le bouton test fait tomber le différentiel. Les volumes de sécurité apparaissent autour de la douche."],
      ['La coupure en direct', "Le compteur suit la visite : plaques, four, puis la voiture qui se branche. À 16 kVA pour 9 autorisés, tout s'éteint, on finit à la lampe torche et le dépannage se présente tout seul."],
    ],
  },
  {
    slug: 'fabre-electricite', src: 'fabre-electricite', name: 'Fabre Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Montpellier', series: 'mesure', type: '3d',
    look: 'Villa en 3D, de nuit',
    short: "On allume les appareils d'une villa en 3D jusqu'à faire sauter les plombs.",
    lead: "Un site pour un électricien, entièrement en 3D. On voit l'intérieur d'une villa, toit enlevé. Le visiteur allume les plaques, le four, la climatisation, la borne de recharge, et le compteur monte. Au-delà de 9 kVA, tout disjoncte : il prend la lampe torche et va réarmer le tableau.",
    strengths: [
      ['Le compteur qui monte', "Chaque appareil a sa puissance réelle. Le compteur à sept segments s'affole à l'approche des 9 kVA, puis la maison plonge dans le noir."],
      ['La coupure, puis la solution', "On réarme le tableau à la lampe torche, le site explique les trois causes d'une coupure, et on peut poser un délesteur dans la maquette pour voir la borne ralentir toute seule."],
      ['Les prestations dans les pièces', "Tableau dans le cellier, borne dans le garage, piscine au jardin : chaque appareil mène à sa prestation et à son prix. On peut aussi voir les câbles, passer du jour à la nuit et lancer une visite guidée."],
    ],
  },
  {
    slug: 'chassaing-electricite', src: 'chassaing-electricite', name: 'Électricité Chassaing', job: 'Électricien', jobSlug: 'electricien', city: 'Clermont-Ferrand', series: 'mesure', type: 'classique',
    look: 'Maison en coupe, nuit et jour',
    short: "Une maison en coupe qui vit : le chat se réveille, la voiture se branche, la nuit tombe.",
    lead: "Un site pour un électricien de Clermont-Ferrand. La page d'accueil montre une maison en coupe devant le puy de Dôme : on allume les pièces, on branche la voiture sur la borne, on fait tomber la nuit. Chaque objet de la maison mène à un service.",
    strengths: [
      ['La maison vivante', "Lumières, VMC, détecteur de fumée, borne de recharge : chaque équipement réagit au clic et ouvre l'explication qui va avec."],
      ['Les chantiers avec leur prix', "Les derniers chantiers sont présentés avec leur durée et leur prix, et un avant/après se compare au curseur."],
      ['Les questions en SMS', "La FAQ prend la forme d'une conversation par SMS avec l'électricien, comme le ferait un client."],
    ],
  },
  {
    slug: 'herve-electricite', src: 'herve-electricite', name: 'Hervé Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Tours', series: 'mesure', type: 'mini-jeu',
    look: 'Plâtre et film de radio',
    short: "Une loupe à rayons X montre les circuits cachés derrière les murs de la cuisine.",
    lead: "Un site pour un électricien de Tours, construit sur une idée : voir ce qu'il y a derrière les murs. Le visiteur promène une loupe à rayons X sur une cuisine et découvre les circuits. Plus bas, les photos passent en radio pendant qu'on descend.",
    strengths: [
      ['La loupe à rayons X', "Cinq circuits sont cachés dans la cuisine. Un compteur indique combien le visiteur en a trouvé."],
      ['Le scanner du salon', "Un curseur fait passer la pièce de la surface à la radio, avec les prises, les boîtes et les câbles annotés."],
      ['Deux mondes de couleurs', "Le plâtre pour le devant du mur, le bleu nuit d'un film de radio pour le derrière, et l'ambre seulement pour ce qui est sous tension."],
    ],
  },
  {
    slug: 'kessler-electricite', src: 'kessler-electricite', name: 'Kessler Électricité', job: 'Électricien', jobSlug: 'electricien', city: 'Strasbourg', series: 'mesure', type: 'surprise',
    look: 'Plâtre, encre et jaune courant',
    short: "On branche la prise, et un câble allume la page section par section.",
    lead: "Un site pour un électricien de Strasbourg où la page est un circuit. Tout est éteint au départ. Le visiteur branche la prise, puis un câble descend la page avec une étincelle et allume chaque section à son passage, jusqu'à l'ampoule finale.",
    strengths: [
      ['Le câble qui allume tout', "Les textes passent du gris à l'encre et les photos reprennent leurs couleurs en clignotant quand le courant arrive. Un interrupteur bascule à côté de chaque titre."],
      ['Le compteur électrique', "Le délai moyen, la note et le nombre d'avis s'affichent sur un compteur à écran vert."],
      ['Une police de norme', "Barlow, dessinée d'après le DIN, la norme allemande qui étiquette le matériel électrique."],
    ],
  },
  {
    slug: 'volta-elec', src: 'volta-elec', name: 'Volta Élec', job: 'Électricien', jobSlug: 'electricien', city: 'Bordeaux', series: 'generateur', type: 'classique', design: 'Delta',
    look: 'Fond sombre et orange',
    short: "Un anneau chromé en 3D suit la souris, les communes sortent de terre sur la carte.",
    lead: "Le design Delta pour un électricien. En haut de page, un anneau chromé en 3D porte le symbole du métier et suit la souris. Le visiteur peut couper les circuits d'un tableau électrique pour comprendre une panne.",
    strengths: [
      ['Le tableau électrique interactif', "Le visiteur coupe des circuits ou provoque une panne, et le site explique ce qui se passe. Un bouton plonge la page dans le noir, avec une lampe torche qui suit la souris."],
      ['La carte en relief', "Les vraies limites des communes desservies sortent de terre. Un clic sélectionne la commune, un second ouvre sa page."],
      ['Une page par commune', "Douze communes autour de Bordeaux ont chacune leur page, pour être trouvé quand quelqu'un cherche un électricien dans sa ville."],
    ],
  },
  {
    slug: 'ohm-services', src: 'ohm-services', name: 'Ohm Services', job: 'Électricien', jobSlug: 'electricien', city: 'Lille', series: 'generateur', type: 'classique', design: 'Réseau',
    look: 'Blanc cassé, vert disponible et ambre',
    short: "Une console d'intervention avec temps d'arrivée en direct et oscilloscope.",
    lead: "Le design Réseau pour un électricien. L'accueil ressemble à une console d'intervention : on choisit sa commune et le temps d'arrivée s'affiche. Les zones sont dessinées comme un réseau électrique.",
    strengths: [
      ["La console d\'intervention", "Le visiteur choisit sa commune, la console calcule la distance et le temps d'arrivée estimé, puis propose d'appeler."],
      ['Le module compteur', "On ajoute ses appareils et on voit si l'abonnement suffit ou si le disjoncteur risque de sauter."],
      ['Le réseau des zones', "Les communes sont reliées comme sur un plan de réseau, avec un tableau des départs."],
    ],
  },
  {
    slug: 'cle-sure', src: 'cle-sure', name: 'Clé Sûre', job: 'Serrurier', jobSlug: 'serrurier', city: 'Lyon', series: 'generateur', type: 'mini-jeu', design: 'Delta',
    look: 'Fond sombre et bleu',
    short: "Objet 3D, carte en relief et test de résistance de la porte.",
    lead: "Le design Delta pour un serrurier. Une clé chromée en 3D ouvre la page, puis un module demande au visiteur de décrire sa porte et lui dit combien de temps elle résiste à une effraction.",
    strengths: [
      ['Le test de la porte', "Type de porte, serrure, cylindre : le module donne une estimation du temps de résistance, en s'appuyant sur les classes de la certification A2P."],
      ["Les prix de l\'ouverture", "La page tarifs affiche le prix d'une ouverture de porte claquée et ce qui le fait varier."],
      ['Douze communes', "Une page par commune de la métropole lyonnaise, avec la distance et le délai."],
    ],
  },
  {
    slug: 'maison-verrou', src: 'maison-verrou', name: 'Maison Verrou', job: 'Serrurier', jobSlug: 'serrurier', city: 'Marseille', series: 'generateur', type: 'classique', design: 'Nuit',
    look: 'Noir chaud et rouge gyrophare',
    short: "Un cylindre de serrure s'ouvre en tête de page, les communes sur un radar de ronde.",
    lead: "Le design Nuit pour un serrurier de garde. Un cylindre de serrure s'ouvre en haut de page, avec un compteur de temps. Les communes desservies apparaissent sur un radar de ronde de nuit.",
    strengths: [
      ['Le cylindre animé', "Les goupilles montent une à une pendant que le compteur tourne. Le message est simple : on ouvre sans casser."],
      ['Le radar de ronde', "Les communes apparaissent sur un radar centré sur Marseille, avec la distance de chacune."],
      ['Une typographie de presse', "Titres en serif, chiffres en italique, fond nuit : un serrurier qui ne ressemble pas aux autres."],
    ],
  },
  {
    slug: 'verde-jardins', src: 'verde-jardins', name: 'Verde Jardins', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Nantes', series: 'generateur', type: 'classique', design: 'Delta',
    look: 'Fond sombre et vert',
    short: "Objet 3D, carte en relief et calcul du crédit d'impôt sur l'entretien.",
    lead: "Le design Delta pour un paysagiste. Une feuille chromée en 3D ouvre la page. Le module principal calcule ce que coûte vraiment l'entretien du jardin après le crédit d'impôt de 50 %.",
    strengths: [
      ["Le calcul du crédit d\'impôt", "Le visiteur indique la surface et les travaux, le site affiche le prix avant et après le crédit d'impôt sur les services à la personne."],
      ['Les prestations séparées', "Création, entretien, taille de haies, élagage, gazon, terrasses : chaque prestation a sa page et sa FAQ."],
      ['Douze communes', "Une page par commune autour de Nantes, chacune avec sa distance et ses prestations."],
    ],
  },
  {
    slug: 'jardins-de-clara', src: 'jardins-de-clara', name: 'Les Jardins de Clara', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Angers', series: 'generateur', type: 'classique', design: 'Saisons',
    look: 'Crème, vert et brique',
    short: "Un paysage qui change de saison, la carte donne le jour de passage par commune.",
    lead: "Le design Saisons pour un paysagiste. En haut de page, un petit paysage passe du printemps à l'hiver, et la liste des travaux du moment change avec lui. La carte indique le jour de passage dans chaque commune.",
    strengths: [
      ['Le paysage des saisons', "Quatre boutons font changer le décor et la liste des travaux à prévoir : élagage en hiver, tonte au printemps."],
      ['La tournée de la semaine', "Chaque commune a son jour de passage, réparti automatiquement par secteur."],
      ['Un ton plus doux', "Titres en serif, fond crème : le design convient à une petite équipe."],
    ],
  },
  {
    slug: 'maconnerie-fourcade', src: 'maconnerie-fourcade', name: 'Maçonnerie Fourcade', job: 'Maçon', jobSlug: 'macon', city: 'Toulouse', series: 'generateur', type: 'classique', design: 'Delta',
    look: 'Fond sombre et jaune chantier',
    short: "Objet 3D, carte en relief et estimateur de budget de travaux.",
    lead: "Le design Delta pour une entreprise de maçonnerie. Un casque chromé en 3D ouvre la page, puis un estimateur donne un ordre de prix pour une extension, un mur porteur ou une dalle.",
    strengths: [
      ["L\'estimateur de budget", "On choisit les travaux et leurs dimensions, le module donne une fourchette de prix et invite à demander un devis précis."],
      ['La garantie décennale en avant', "Elle est rappelée dès le haut de la page d'accueil, à côté du délai de devis."],
      ['Douze communes', "Une page par commune autour de Toulouse, chacune avec sa distance et ses prestations."],
    ],
  },
  {
    slug: 'le-bras-maconnerie', src: 'le-bras-maconnerie', name: 'Le Bras Maçonnerie', job: 'Maçon', jobSlug: 'macon', city: 'Rennes', series: 'generateur', type: 'classique', design: 'Plan',
    look: 'Plan sur ardoise verte et orange brique',
    short: "Un plan d'architecte se dessine, la carte montre les chantiers par type.",
    lead: "Le design Plan pour une entreprise de maçonnerie. Un plan d'architecte se dessine en haut de page, cote par cote. La carte des chantiers se filtre par type de travaux.",
    strengths: [
      ['Le plan qui se construit', "Fondations, élévation, hors d'eau, finitions : chaque étape du chantier s'ajoute au dessin."],
      ['La carte des chantiers', "Les chantiers réalisés sont placés sur la carte, avec l'année et la durée, et se filtrent par type."],
      ['Une écriture de chantier', "Capitales condensées et étiquettes de plan : le design parle le langage du bâtiment."],
    ],
  },
].map((x) => ({ ...x, type: TYPES_ANCIENS[x.type] || x.type }));

export const jobs = [
  { slug: 'electricien', name: 'Électricien', plural: 'Électriciens' },
  { slug: 'serrurier', name: 'Serrurier', plural: 'Serruriers' },
  { slug: 'paysagiste', name: 'Paysagiste', plural: 'Paysagistes' },
  { slug: 'macon', name: 'Maçon', plural: 'Maçons' },
  { slug: 'renovation', name: 'Rénovation', plural: 'Rénovation' },
  { slug: 'constructeur', name: 'Constructeur', plural: 'Constructeurs' },
  { slug: 'plombier', name: 'Plombier', plural: 'Plombiers' },
  { slug: 'menuisier', name: 'Menuisier', plural: 'Menuisiers' },
  { slug: 'couvreur', name: 'Couvreur', plural: 'Couvreurs' },
  { slug: 'peintre', name: 'Peintre', plural: 'Peintres' },
  { slug: 'carreleur', name: 'Carreleur', plural: 'Carreleurs' },
  { slug: 'chauffagiste', name: 'Chauffagiste', plural: 'Chauffagistes' },
  { slug: 'charpentier', name: 'Charpentier', plural: 'Charpentiers' },
  { slug: 'vitrier', name: 'Vitrier', plural: 'Vitriers' },
  { slug: 'pisciniste', name: 'Pisciniste', plural: 'Piscinistes' },
  { slug: 'ramoneur', name: 'Ramoneur', plural: 'Ramoneurs' },
  { slug: 'plaquiste', name: 'Plaquiste', plural: 'Plaquistes' },
  { slug: 'facadier', name: 'Façadier', plural: 'Façadiers' },
  { slug: 'cuisiniste', name: 'Cuisiniste', plural: 'Cuisinistes' },
  { slug: 'climaticien', name: 'Climaticien', plural: 'Climaticiens' },
  { slug: 'poelier', name: 'Poêlier', plural: 'Poêliers' },
  { slug: 'ebeniste', name: 'Ébéniste', plural: 'Ébénistes' },
  { slug: 'tailleur-pierre', name: 'Tailleur de pierre', plural: 'Tailleurs de pierre' },
  { slug: 'parqueteur', name: 'Parqueteur', plural: 'Parqueteurs' },
  { slug: 'metallier', name: 'Métallier', plural: 'Métalliers' },
  { slug: 'etancheur', name: 'Étancheur', plural: 'Étancheurs' },
  { slug: 'solaire', name: 'Installateur solaire', plural: 'Installateurs solaires' },
  { slug: 'elagueur', name: 'Élagueur', plural: 'Élagueurs' },
  { slug: 'isolation', name: 'Isolation', plural: 'Isolation' },
  { slug: 'storiste', name: 'Storiste', plural: 'Storistes' },
  { slug: 'portes-garage', name: 'Portes de garage', plural: 'Portes de garage' },
  { slug: 'foreur', name: 'Foreur', plural: 'Foreurs' },
  { slug: 'hotel', name: 'Hôtel', plural: 'Hôtels' },
  { slug: 'restaurant', name: 'Restaurant', plural: 'Restaurants' },
];

// Les métiers rangés en familles : la page d'accueil, le pied de page et le filtre du catalogue les présentent ainsi.
export const familles = [
  { slug: 'eau-chauffage', name: 'Eau et chauffage', jobs: ['plombier', 'chauffagiste', 'climaticien', 'poelier', 'ramoneur'] },
  { slug: 'electricite-energie', name: 'Électricité et énergie', jobs: ['electricien', 'solaire', 'isolation'] },
  { slug: 'gros-oeuvre', name: 'Gros œuvre et toiture', jobs: ['macon', 'constructeur', 'charpentier', 'couvreur', 'etancheur', 'facadier', 'tailleur-pierre'] },
  { slug: 'interieur', name: 'Intérieur et finitions', jobs: ['renovation', 'plaquiste', 'peintre', 'carreleur', 'parqueteur', 'cuisiniste'] },
  { slug: 'menuiserie', name: 'Bois, métal et fermetures', jobs: ['menuisier', 'ebeniste', 'metallier', 'vitrier', 'serrurier', 'storiste', 'portes-garage'] },
  { slug: 'exterieur', name: 'Jardin et extérieur', jobs: ['paysagiste', 'elagueur', 'pisciniste', 'foreur'] },
  { slug: 'hotels-restaurants', name: 'Hôtels et restaurants', jobs: ['hotel', 'restaurant'] },
];

export const types = [
  { slug: 'classique', name: 'Classique', plural: 'Classiques' },
  { slug: 'interactif', name: 'Interactif', plural: 'Interactifs', desc: 'un outil ou un jeu sur l’accueil' },
  { slug: '3d', name: '3D', plural: '3D', desc: 'une scène en 3D qu’on manipule' },
  { slug: 'immersif', name: 'Immersif', plural: 'Immersifs', desc: 'toute la page suit une idée' },
];

// Ce que contient chaque site
export const contents = [
  ['Accueil', "Ce que fait l'entreprise, où, depuis quand, le numéro de téléphone et le bouton de devis dès le premier écran."],
  ['Services', "Une page par prestation, avec ses prix de départ et ses questions fréquentes."],
  ['Communes', "Pour les artisans, une page par commune desservie, trouvée quand on cherche quelqu'un dans sa ville."],
  ['Tarifs', "Les prix de départ et ce qui fait varier un devis, sans renvoyer à un appel."],
  ['Avis', "Les avis clients, à remplacer par les vrais avis Google de l'entreprise."],
  ['Devis, réservation, contact', "Un formulaire court ou un calendrier de réservation, le téléphone, WhatsApp, les horaires et l'adresse."],
  ['Pages légales', "Mentions légales, confidentialité et cookies, avec votre SIRET et votre assurance."],
  ['Données pour Google', "Titres, descriptions, données structurées LocalBusiness et FAQ, plan du site."],
];

export const steps = [
  ['Vous choisissez un template', "Parcourez les démos comme un client le ferait. Le métier n'est pas un frein : un design d'électricien peut servir à un plombier."],
  ['Vous nous envoyez vos informations', "Nom, téléphone, adresse, communes desservies, prestations, prix, photos de chantier et avis Google."],
  ['Nous adaptons le site', "Textes, couleurs, pages de communes, formulaire relié à votre adresse e-mail. Vous relisez et validez chaque page."],
  ['Le site est mis en ligne', "Sur votre nom de domaine, avec la fiche Google et les données structurées vérifiées."],
];

export const faq = [
  { theme: 'Les templates', items: [
    ["C'est quoi, un template ?", "Un site complet déjà construit pour un métier, avec ses pages, sa mise en page et ses textes de départ. On l'adapte à votre entreprise au lieu de partir d'une page blanche."],
    ["Les entreprises des démos existent ?", "Non. Les noms, adresses, numéros et avis des démos sont inventés pour montrer le rendu. Sur votre site, ils sont remplacés par les vôtres."],
    ["Mon métier n'est pas dans la liste. C'est possible quand même ?", "Oui. Les textes changent, la structure reste : un chauffagiste peut partir du template de plombier, un plâtrier de celui du peintre, un charpentier de celui du couvreur."],
    ["Combien de pages compte un site ?", "Ça dépend de la série. Les sites sur mesure tiennent sur une longue page ou vont jusqu'au site complet, avec dix à trente pages. Ceux du générateur comptent environ 25 pages, selon les communes desservies, puisque chacune a sa page."],
  ]},
  { theme: 'Google et visibilité', items: [
    ["Le site est fait pour être trouvé sur Google ?", "Chaque page a son titre, sa description et ses données structurées (LocalBusiness, FAQ, fil d'Ariane). Les pages de communes répondent aux recherches du type « électricien à Pessac ». Le reste dépend aussi de votre fiche Google et de vos avis."],
    ["Pourquoi une page par commune ?", "Quand quelqu'un cherche un artisan, il tape souvent le nom de sa commune. Une page qui parle de cette commune, avec la distance et le délai, a plus de chances de sortir qu'une simple liste de villes."],
    ["Et ma fiche Google ?", "Le nom, l'adresse et le téléphone du site doivent être écrits exactement comme sur votre fiche Google. Nous vérifions ce point en préparant votre site."],
  ]},
  { theme: 'Contenu et modifications', items: [
    ["Je dois fournir des photos ?", "Des photos de vos chantiers rendent le site crédible. Sans elles, les templates du générateur affichent un visuel aux couleurs du métier, et les autres peuvent utiliser des photos libres de droits en attendant."],
    ["Je pourrai modifier le site moi-même ?", "Les templates sur mesure sont construits pour être repris dans Webflow, où l'on modifie textes et photos sans toucher au code. Ceux du générateur se mettent à jour en changeant deux fichiers de données."],
    ["Les avis clients, je les mets comment ?", "Nous reprenons vos avis Google avec le nom affiché par le client et la date. Nous n'inventons jamais d'avis."],
  ]},
  { theme: 'Prix et mise en ligne', items: [
    ["Combien ça coûte ?", "Le prix dépend du template et des adaptations : nombre de communes, pages en plus, photos à traiter. Écrivez-nous avec votre métier et votre ville, nous répondons avec un devis détaillé."],
    ["Où est hébergé le site ?", "Les sites sont statiques : ils s'hébergent chez n'importe quel hébergeur, souvent gratuitement pour un site vitrine. Le nom de domaine reste à votre nom."],
    ["Le formulaire de devis m'envoie les demandes ?", "Oui, une fois relié à votre adresse e-mail. Les demandes arrivent avec les photos jointes quand le template le permet."],
  ]},
];
