// L'état partagé de la page, et qui prévenir quand il change.
//
// Événements : « scene » (tout redessiner, marge comprise), « dessin » (redessiner),
// « choix » (boutons), « depart » (les gens sont découpés : le lieu se révèle), « liaison » (réponse du PC),
// « pc-revenu », « arrivee » (une photo est au PC), « vue » (une autre vue est à l'écran), « lien-perime » (la soirée a été effacée),
// « acces-ferme » (les invités ne peuvent plus envoyer, mais toujours retirer).

const bus = new EventTarget();

/** En attendant les thèmes, ou si le Wi-Fi a coupé : la photo part telle quelle plutôt que pas du tout. */
const SANS_DECOR = { id: null, nom: 'Sans décor', images: {}, tenues: {}, decor: {} };

export const etat = {
  themes: [], // chacun apporte ses tenues et ses personnages
  theme: SANS_DECOR,
  fonds: [], // les lieux où l'on peut emmener les gens
  fond: null, // celui qui est choisi ; null : on garde le mur de la salle
  surprise: true, // un autre lieu à chaque photo ; faux dès que la personne en choisit un
  sansFond: false, // la personne ne veut aucun lieu : `fond` reste alors à null
  themeChoisi: false, // en direct, la personne a choisi son thème : il reste
  images: new Map(), // images du thème, avec leurs points d'accroche
  ailleurs: new Map(), // les tenues prises dans d'autres thèmes : « theme/tenue » -> { calques, images }
  tenueCommune: null, // la même pour tous ; null : chacun la sienne
  decor: true,
  lieu: null, // l'image du fond choisi, une fois chargée
  marque: { message: undefined, logo: null }, // le petit mot et le logo de la soirée
  graine: 1,

  source: null, // la photo d'origine, sur une toile à la taille finale
  marge: 0, // pixels ajoutés au-dessus de la photo pour les bonnets
  gens: null, // les personnes seules, découpées dans la photo
  poses: [],
  objets: [], // les décorations posées sur la photo, de l'arrière vers l'avant
  choisie: null, // la personne que le doigt a désignée
  objetChoisi: null, // ou la décoration : jamais les deux
  numero: 0, // change à chaque photo : une recherche de visages en retard est ignorée
  enRetouche: false, // une photo est ouverte, pas encore envoyée
  priseEnDirect: false, // « Refaire » rouvre alors le direct

  pc: { direct: null }, // ce que le PC permet
};

export const prevenir = (evenement, detail) => bus.dispatchEvent(new CustomEvent(evenement, { detail }));
export const ecouter = (evenement, action) => bus.addEventListener(evenement, (e) => action(e.detail));

export function changer(partie, ...evenements) {
  Object.assign(etat, partie);
  for (const evenement of evenements) prevenir(evenement);
}
