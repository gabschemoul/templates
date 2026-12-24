// Série 5 : quatre artisans dessinés un par un, chacun autour d'une seule idée, avec un site complet derrière.
const S = (o) => ({ src: o.slug, series: 'mesure', type: 'immersif', ...o });

export const serie5 = [
  S({ slug: 'au-sec', name: 'Au sec', job: 'Couvreur', jobSlug: 'couvreur', city: 'Brest',
    look: 'Gris de pluie et ciré jaune',
    short: "Il pleut sur la vitre dès l'ouverture, puis la page monte sur le toit : la météo de la semaine, la tache au plafond, les coups de vent.",
    lead: "Un site pour cinq couvreurs de Brest, là où il pleut un jour sur deux. Des gouttes roulent sur la vitre du premier écran, et on peut écouter la pluie. La semaine de chantier suit la météo de la ville. Plus bas, le visiteur montre l'endroit où ça fuit et le site lui dit d'où vient l'eau. Chaque prestation a sa page, son prix de départ et ses questions.",
    strengths: [["La pluie en ouverture", "Le visiteur comprend le métier avant d'avoir lu une ligne."], ["Où est la tache ?", "On désigne la fuite sur une photo de toit, le site donne la cause et la réparation."], ["Des prix écrits", "L'ardoise, le mètre carré, la bâche du soir : tout a son tarif de départ."]] }),
  S({ slug: 'clac', name: 'Clac', job: 'Électricien', jobSlug: 'electricien', city: 'Blois',
    look: 'Noir chaud et lumière de lampe',
    short: "La page s'ouvre dans le noir. On appuie sur l'interrupteur, la lampe s'allume, et la maison se visite étage par étage.",
    lead: "Un site pour trois électriciens de Blois. Au départ tout est éteint : un interrupteur attend au mur, et la pièce apparaît quand on appuie. La maison défile ensuite pièce par pièce, avec les prix. Un tableau électrique aide à trouver le circuit en panne, en remontant les disjoncteurs un par un. Une phrase à compléter donne une première idée du budget.",
    strengths: [["Un geste simple pour commencer", "Un interrupteur, une lampe, et le site s'allume."], ["Un tableau qui dépanne", "Le visiteur remonte les disjoncteurs et trouve l'appareil fautif avant d'appeler."], ["Un budget en une phrase", "Trois lampes, deux prises, un variateur : le total se met à jour."]] }),
  S({ slug: 'dix-sur-dix', name: 'Dix sur dix', job: 'Carreleur', jobSlug: 'carreleur', city: 'Sète', type: 'interactif',
    look: 'Zellige vert, lagon et tomette',
    short: "Un mur de zellige qui tombe et se repose carreau par carreau, puis un mur à composer soi-même, avec le nombre de carreaux et le prix.",
    lead: "Un site pour quatre carreleurs de Sète. Le premier écran est un mur de carreaux de dix par dix, qui se casse et se repose au défilement. Le visiteur compose ensuite le sien : une pose, deux émaux, une surface, et le site compte les carreaux et donne un prix de départ. Le chantier d'une salle de bain est raconté jour par jour, avec la facture.",
    strengths: [["Un mur à composer", "Motif, couleurs, surface : le résultat part avec la demande de devis."], ["Huit jours de chantier", "Chaque étape a sa photo, son explication et son montant."], ["Le carreau comme grille", "Les photos, les titres et le numéro de téléphone sont posés en carreaux."]] }),
  S({ slug: 'douze-mois', name: 'Douze mois', job: 'Paysagiste', jobSlug: 'paysagiste', city: 'Angers',
    look: 'Vert de feuille et fuchsia',
    short: "L'année défile en grandes photos de fleurs, puis un calendrier montre ce qui fleurit chaque mois dans le jardin.",
    lead: "Un site pour des paysagistes d'Angers qui plantent des jardins en fleur toute l'année. Au défilement, les mois se suivent en plein écran, chacun avec sa plante. Un calendrier de floraison montre ce qui prend le relais, et une double page dit quoi faire ce mois-ci, chez eux et chez vous. Quatre jardins sont racontés avec leur durée et leur prix.",
    strengths: [["L'année en images", "Chaque mois a sa photo et sa plante, en plein écran."], ["Un calendrier de floraison", "On voit d'un coup d'œil ce qui fleurit et ce qui prend la suite."], ["Trois ans racontés", "Le jardin dort, il rampe, puis il déborde : le client sait à quoi s'attendre."]] }),
];
