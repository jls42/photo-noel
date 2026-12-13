// Tourne la roue des couleurs d'une image, comme « hue-rotate » en CSS. Le filtre équivalent des toiles
// n'existe pas dans Safari, donc sur iPhone : le calcul est fait ici.

import { creerToile } from '../commun/dom.mjs';

/** Les trois lignes de la matrice définie par la norme Filter Effects. La clarté ne change presque pas. */
function matrice(degres) {
  const angle = (degres * Math.PI) / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928],
    [0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283],
    [0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072],
  ];
}

/** Change les couleurs sur place. `pixels` : rouge, vert, bleu et transparence, l'un après l'autre. */
export function tournerCouleurs(pixels, degres) {
  const lignes = matrice(degres);
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, v, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
    for (let k = 0; k < 3; k++) pixels[i + k] = lignes[k][0] * r + lignes[k][1] * v + lignes[k][2] * b;
  }
}

/** @param {HTMLImageElement} image ; @param {number} degres sur la roue des couleurs */
export function recolorer(image, degres) {
  const toile = creerToile(image.naturalWidth, image.naturalHeight);
  const ctx = toile.getContext('2d');
  ctx.drawImage(image, 0, 0);
  const vue = ctx.getImageData(0, 0, toile.width, toile.height);
  tournerCouleurs(vue.data, degres);
  ctx.putImageData(vue, 0, 0);
  return toile;
}
