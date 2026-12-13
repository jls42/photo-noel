// Ce que le modèle voit : pour chaque pixel, s'il appartient à une personne.

import { creerToile } from '../../commun/dom.mjs';

const COTE_MODELE = 512; // il travaille en 256, et rend une carte à la taille qu'on lui donne

/** Ce qui n'est pas le fond, dans une zone de la photo : cheveux, peau, vêtements et accessoires. */
function carteDe(decoupeur, photo, { x, y, l, h }) {
  const toile = creerToile(COTE_MODELE, COTE_MODELE);
  const ctx = toile.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, x, y, l, h, 0, 0, COTE_MODELE, COTE_MODELE);
  const resultat = decoupeur.segment(toile);
  const fond = resultat.confidenceMasks[0].getAsFloat32Array();
  const pixels = new Uint8ClampedArray(fond.length * 4);
  for (let i = 0; i < fond.length; i++) {
    pixels[i * 4] = 255 * (1 - fond[i]);
    pixels[i * 4 + 3] = 255;
  }
  resultat.close();
  ctx.putImageData(new ImageData(pixels, COTE_MODELE, COTE_MODELE), 0, 0);
  return toile;
}

/**
 * @param {{x: number, y: number, l: number, h: number}[]} zones en pixels de la carte rendue
 * @param {{largeur: number, hauteur: number, echelle: number}} taille celle de la carte, par rapport à la photo
 * @returns {CanvasRenderingContext2D} la confiance est dans le rouge ; là où deux zones se chevauchent, la plus sûre
 */
export function regarder(decoupeur, photo, zones, { largeur, hauteur, echelle }) {
  const ctx = creerToile(largeur, hauteur).getContext('2d', { willReadFrequently: true });
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.globalCompositeOperation = 'lighten';
  ctx.imageSmoothingQuality = 'high';
  for (const { x, y, l, h } of zones) {
    const dansLaPhoto = { x: x / echelle, y: y / echelle, l: l / echelle, h: h / echelle };
    ctx.drawImage(carteDe(decoupeur, photo, dansLaPhoto), x, y, l, h);
  }
  return ctx;
}
