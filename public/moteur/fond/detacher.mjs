// Détache les gens du mur : sur leur bord, sa couleur se mêle à la leur, et ferait un liseré clair devant un ciel de nuit.

import { creerToile } from '../../commun/dom.mjs';

const ETALEMENT = 10; // la couleur des gens déborde d'autant de pixels vers l'extérieur
const PASSES = 6; // assez pour que ce débord devienne opaque

function enToile(alpha, { largeur, hauteur }) {
  const pixels = new Uint8ClampedArray(alpha.length * 4);
  for (let i = 0; i < alpha.length; i++) pixels[i * 4 + 3] = 255 * alpha[i];
  const toile = creerToile(largeur, hauteur);
  toile.getContext('2d').putImageData(new ImageData(pixels, largeur, hauteur), 0, 0);
  return toile;
}

/** L'image, seulement là où le masque est opaque. */
function masquer(image, masque) {
  const toile = creerToile(image.width, image.height);
  const ctx = toile.getContext('2d');
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(masque, 0, 0, toile.width, toile.height);
  return toile;
}

/** Les couleurs des gens, étalées autour d'eux : réduites, agrandies, et superposées jusqu'à être pleines. */
function etaler(gens) {
  const petite = creerToile(gens.width / ETALEMENT, gens.height / ETALEMENT);
  petite.getContext('2d').drawImage(gens, 0, 0, petite.width, petite.height);
  const toile = creerToile(gens.width, gens.height);
  const ctx = toile.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  for (let i = 0; i < PASSES; i++) ctx.drawImage(petite, 0, 0, toile.width, toile.height);
  return toile;
}

/**
 * Le cœur garde ses vraies couleurs ; le bord prend celles d'à côté, venues de l'intérieur.
 * @param {{contour: Float32Array, coeur: Float32Array}} masques
 */
export function assembler(photo, { contour, coeur }, taille) {
  const surs = masquer(photo, enToile(coeur, taille));
  const gens = masquer(etaler(surs), enToile(contour, taille));
  gens.getContext('2d').globalCompositeOperation = 'source-atop';
  gens.getContext('2d').drawImage(surs, 0, 0);
  return gens;
}
