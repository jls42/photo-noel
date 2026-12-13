// Ce qui se porte sur la tête ou sur les yeux : bonnets, serre-tête, couronnes, lunettes.

import { accrocherParDeuxPoints, echellePour } from './accroches.mjs';
import { decalageTete } from './geometrie.mjs';

/** Un crâne est plus long que large : de profil, ce qui l'entoure doit s'élargir un peu. */
const ELARGISSEMENT = 0.35;

function poserEnLargeur(ctx, calque, { points, images }, suivi) {
  const accessoire = images.get(calque.image);
  if (!accessoire) return;
  const centre = decalageTete(points) * suivi + (calque.x ?? 0);
  const demi = (calque.largeur / 2) * (1 + Math.abs(centre) * ELARGISSEMENT);
  accrocherParDeuxPoints(ctx, accessoire, [centre - demi, calque.y], [centre + demi, calque.y]);
}

/** `y` : hauteur du bord de l'accessoire par rapport aux yeux, négative vers le haut. */
export const tete = (ctx, calque, contexte) => poserEnLargeur(ctx, calque, contexte, 0.85);

/** Les lunettes suivent le regard plus que le crâne. */
export const yeux = (ctx, calque, contexte) => poserEnLargeur(ctx, { y: 0, ...calque }, contexte, 0.3);

/** Hauteur atteinte au-dessus des yeux, en largeurs de visage : sert à agrandir la photo si besoin. */
export function hauteurAtteinte({ pose, image, largeur, y = 0 }, images) {
  const accessoire = pose === 'tete' && images.get(image);
  if (!accessoire) return 0;
  return accessoire.gauche[1] * echellePour(accessoire, largeur) - y;
}
