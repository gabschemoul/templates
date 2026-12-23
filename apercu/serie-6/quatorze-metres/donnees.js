// Données partagées entre les pages et le script : les chaises, les services, les nappes
(function (g) {
  const CHAISES = [
    'En bout de table, côté cour. La porte s\'ouvre dans votre dos, c\'est vous qui dites bonsoir à tout le monde.',
    'Celle d\'où l\'on voit arriver les plats en premier. Vous préviendrez les autres.',
    'Un nœud du chêne sous le coude droit. Les habitués le cherchent sous la nappe.',
    'Au calme. Personne ne sait pourquoi, le son passe au-dessus.',
    'En face de la cheminée. Venez en chemise.',
    'Juste sous la poutre où le charpentier a gravé 1791.',
    'Au milieu, ou presque. On vous parlera des deux côtés.',
    'Le milieu exact de la table passe entre vous et la 7. Il y a un clou en laiton, tâtez.',
    'Sous la seule lampe qui grésille. On l\'aime bien, on ne la change pas.',
    'Bonne chaise pour un premier rendez-vous. La conversation du voisin aide toujours.',
    'La place du chat de la cour, qui entre l\'été par la fenêtre et repart avec un bout de volaille.',
    'Près du passe. Vous entendez Basile compter les assiettes à voix basse.',
    'Le pain arrive par là. Vous en aurez plus que les autres.',
    'Le dernier mètre, côté cour. Les fins de soirée se finissent ici, sans qu\'on sache comment.',
    'En bout de table, côté rue. Un courant d\'air en février, on vous prête un châle.',
    'Vue sur la porte et sur la cour. Bien pour attendre quelqu\'un.',
    'La rallonge électrique passe dessous. Attention au talon.',
    'La seule chaise à accoudoirs. Elle était là avant nous.',
    'Dos à la fenêtre, lumière dans l\'assiette jusqu\'à 21 h en juin.',
    'Ici la table fait un petit creux. Les olives roulent toutes vers vous.',
    'En face du miroir. Vous verrez la table deux fois, donc vingt-huit mètres.',
    'Le milieu, côté rue. La place des anniversaires, on y pose les bougies.',
    'Pour les gauchers. Le voisin de gauche est à cinquante-deux centimètres, on a mesuré.',
    'Celle que demande madame Rouget, 81 ans, le deuxième jeudi du mois. Les autres jours, elle est à vous.',
    'Rien à signaler. Une bonne chaise.',
    'Face au passe, premier rang. On voit la flamme quand le bœuf sort.',
    'Assez large pour deux enfants, ou pour un seul qui bouge.',
    'Le dernier mètre, côté rue. Votre café arrive avant celui de la chaise 1, onze secondes avant.',
  ];
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const cle = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const ferme = (d) => { const m = d.getMonth(), j = d.getDate(); return d.getDay() === 1 || d.getDay() === 2 || (m === 7 && j <= 20) || (m === 11 && (j === 24 || j === 25)) || (m === 0 && j <= 5); };
  const service = (d) => (d.getDay() === 0 ? '13 h' : '20 h');
  const services = (n, de = new Date()) => { const o = [], d = new Date(de.getFullYear(), de.getMonth(), de.getDate(), 12); if (de.getHours() >= (d.getDay() === 0 ? 11 : 17)) d.setDate(d.getDate() + 1); for (let i = 0; o.length < n && i < 200; i++) { if (!ferme(d)) o.push(new Date(d)); d.setDate(d.getDate() + 1); } return o; };
  // démonstration : les chaises déjà prises sont tirées de la date, toujours les mêmes pour un même soir
  const prises = (d) => { let s = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate(); const al = () => (s = (s * 48271 + 11) % 2147483647) / 2147483647; al(); al(); const n = Math.round(({ 0: .5, 3: .35, 4: .5, 5: .72, 6: .86 }[d.getDay()] || .4) * 28 * (.75 + al() * .35)); const P = new Set(); let t = 0; while (P.size < Math.min(24, n) && t++ < 400) { const k = Math.floor(al() * 28); P.add(k + 1); if (al() < .7) P.add(k % 14 === 13 ? k : k + 2); } return P; };
  const enLettres = (d) => JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()];
  g.QM = { CHAISES, JOURS, MOIS, cle, ferme, service, services, prises, enLettres };
})(typeof window === 'undefined' ? globalThis : window);
