// De petites copies des photos, centrées sur les visages. Afficher vingt photos en pleine taille
// demanderait plusieurs centaines de mégaoctets de mémoire.

import { creerToile } from '../commun/dom.mjs';

import { ouvrirPhoto } from './photo.mjs';

const borner = (valeur, bas, haut) => Math.min(Math.max(bas, haut), Math.max(bas, valeur));

/**
 * La portion de photo à montrer : les visages au centre, au bon format, sans sortir de l'image.
 * @param cadre { x, y, rayon } en parts de l'image ; @param format largeur / hauteur
 */
export function portion({ largeur, hauteur }, cadre, format) {
  const petit = Math.min(largeur, hauteur);
  const voulue = borner(cadre.rayon * 2.3, 0.35, 1) * petit;
  const h = Math.min(hauteur, largeur / format, format >= 1 ? voulue : voulue / format);
  const l = h * format;
  return {
    gauche: borner(cadre.x * largeur - l / 2, 0, largeur - l),
    haut: borner(cadre.y * hauteur - h / 2, 0, hauteur - h),
    largeur: l,
    hauteur: h,
  };
}

/** @returns {Promise<HTMLCanvasElement>} la photo recadrée, à la taille demandée */
export async function vignette({ id, cadre }, largeur, hauteur) {
  const image = await ouvrirPhoto(id);
  const vue = portion({ largeur: image.width, hauteur: image.height }, cadre, largeur / hauteur);
  const toile = creerToile(largeur, hauteur);
  const ctx = toile.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, vue.gauche, vue.haut, vue.largeur, vue.hauteur, 0, 0, toile.width, toile.height);
  image.close();
  return toile;
}
