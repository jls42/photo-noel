// Une photo dans un rond. Tout le groupe doit y tenir : s'il est plus large que haut, on voit plus grand
// que la photo, et le haut et le bas se prolongent en flou.

import { creerToile } from '../commun/dom.mjs';

import { ouvrirPhoto } from './photo.mjs';

const AISANCE = 2.35; // côté du carré montré, en rayons du groupe : les coins du carré sont hors du rond
const FONDU = 0.07; // part de la photo où ses bords s'effacent dans le flou

/**
 * Le carré à montrer, en pixels de la photo. Il peut en dépasser.
 * @param cadre { x, y, rayon } en parts de l'image
 */
export function carre({ largeur, hauteur }, { x, y, rayon }) {
  const petit = Math.min(largeur, hauteur);
  const cote = Math.min(Math.max(largeur, hauteur), Math.max(0.45, rayon * AISANCE) * petit);
  // Centré sur les visages, sans sortir de la photo tant qu'il y tient.
  const depart = (centre, taille) =>
    cote >= taille ? (taille - cote) / 2 : Math.min(taille - cote, Math.max(0, centre * taille - cote / 2));
  return { gauche: depart(x, largeur), haut: depart(y, hauteur), cote };
}

/** La photo seule, aux bords du haut et du bas fondus. */
function photoFondue(image, echelle) {
  const toile = creerToile(image.width * echelle, image.height * echelle);
  const ctx = toile.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, toile.width, toile.height);
  const fondu = ctx.createLinearGradient(0, 0, 0, toile.height);
  for (const [part, teinte] of [
    [0, 'transparent'],
    [FONDU, '#000'],
    [1 - FONDU, '#000'],
    [1, 'transparent'],
  ]) {
    fondu.addColorStop(part, teinte);
  }
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fondu;
  ctx.fillRect(0, 0, toile.width, toile.height);
  return toile;
}

/** Flou par réduction extrême, puis agrandissement. */
function dessinerFond(ctx, image, taille) {
  const petite = creerToile(12, 12);
  petite.getContext('2d').drawImage(image, 0, 0, 12, 12);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(petite, 0, 0, taille, taille);
}

/** @returns {Promise<HTMLCanvasElement>} un carré de `taille` pixels, à découper en rond */
export async function medaillon({ id, cadre }, taille) {
  const image = await ouvrirPhoto(id);
  const vue = carre({ largeur: image.width, hauteur: image.height }, cadre);
  const echelle = taille / vue.cote;
  const toile = creerToile(taille, taille);
  const ctx = toile.getContext('2d');
  const deborde = vue.haut < 0 || vue.gauche < 0;
  if (deborde) dessinerFond(ctx, image, taille);
  const photo = deborde ? photoFondue(image, echelle) : image;
  const [l, h] = [image.width * echelle, image.height * echelle];
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, -vue.gauche * echelle, -vue.haut * echelle, l, h);
  image.close();
  return toile;
}
