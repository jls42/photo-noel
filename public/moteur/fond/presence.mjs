// Personne ne doit disparaître d'une photo, ni y devenir transparent.

import { parcourir } from './ellipse.mjs';

const VISAGE = { centre: 0.16, l: 0.41, h: 0.62 }; // en largeurs de visage, depuis le point entre les yeux
const TORSE = { centre: 1.7, l: 0.2, h: 0.2 };
const ASSEZ_VU = 0.3;

/** Ce que le modèle a vu dans cette ellipse, en moyenne. Hors de la photo, il n'y a rien à lui reprocher. */
function vu(masque, taille, visage, ellipse) {
  let [somme, compte] = [0, 0];
  parcourir(visage, ellipse, taille, (i) => {
    somme += masque[i];
    compte += 1;
  });
  return compte === 0 ? 1 : somme / compte;
}

/**
 * Il y a quelqu'un, et chaque visage trouvé est bien sur lui : le visage et le torse sont dans le masque. Sinon on renonce
 * à changer de lieu, plutôt que de laisser un bonnet flotter dans un décor vide.
 * @param {{x: number, y: number, taille: number, angle?: number}[]} visages en pixels du masque ; aucun si la personne
 *   les a tous placés à la main
 */
export const toutLeMonde = (masque, taille, visages) =>
  masque.some((confiance) => confiance > ASSEZ_VU) &&
  visages.every((visage) =>
    [VISAGE, TORSE].every((ellipse) => vu(masque, taille, visage, ellipse) > ASSEZ_VU),
  );

/** Surexposé par un flash, ou loin au fond de la salle, un visage hésitant deviendrait transparent : on le remplit. */
export function remplirLesVisages(masque, taille, visages) {
  for (const visage of visages) parcourir(visage, VISAGE, taille, (i) => (masque[i] = 1));
}

/** Les pixels au milieu de chaque visage : l'îlot qui en contient un est une personne, même toute petite. */
export function centresDesVisages(visages, { largeur, hauteur }) {
  const borner = (valeur, taille) => Math.min(taille - 1, Math.max(0, Math.round(valeur)));
  return new Set(visages.map(({ x, y }) => borner(y, hauteur) * largeur + borner(x, largeur)));
}
