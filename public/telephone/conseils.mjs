// Les phrases d'aide de la retouche.

const REGLER = 'Glisse-le au doigt, pince pour l’agrandir ou le tourner.';
const AJOUTER = '«\u00a0+\u00a0Visage\u00a0»'; // d'un seul tenant : un guillemet seul en début de ligne gêne la lecture

export function conseil(nombre, panne = false) {
  if (panne) return `Je n’ai pas pu chercher les visages. ${REGLER}`;
  if (nombre === 0) return `Pas de visage trouvé. Touche ${AJOUTER}, puis place-le au doigt.`;
  if (nombre === 1) return 'Un visage trouvé. Mal placé ? Glisse-le au doigt, pince pour l’agrandir.';
  return `${nombre} visages trouvés. Touche une personne pour ne changer qu’elle.`;
}

export const AIDE_AJOUT = REGLER;
export const AIDE_SALLE =
  'Je n’ai pas pu détacher tout le monde du mur : la photo garde sa salle. Reprends-la d’un peu plus près ?';
export const AIDE_SANS_FOND = 'Sans fond : la photo reste entière, et les suivantes aussi.';
export const AIDE_PERSONNE_VU = `Personne n’a été trouvé. Pour changer de lieu, touche ${AJOUTER}.`;
export const AIDE_PERSONNE = 'Choisis un accessoire pour cette personne seulement.';
export const AIDE_DECORATION = 'Glisse-la au doigt. Deux doigts pour l’agrandir ou la tourner.';
export const AIDE_TOUS = 'Pour tout le monde. Touche une personne pour ne changer qu’elle.';

const MAL_DECOUPE = 'Mal découpé\u00a0? Touche «\u00a0Fond\u00a0» pour l’enlever.';

export const AIDE_LIEU = `Choisis un lieu. ${MAL_DECOUPE}`;

/**
 * Une fois les gens découpés. Une couverture sur les genoux passe parfois pour un meuble : le remède se dit tout de suite.
 * @param {string} actuel la phrase affichée : si la personne a déjà fait autre chose, elle reste
 */
export function conseilDArrivee(actuel, { gens, poses }) {
  if (!gens) return AIDE_SALLE;
  const trouves = conseil(poses.length);
  return actuel === trouves ? `${trouves.split('.')[0]}. ${MAL_DECOUPE}` : actuel;
}
