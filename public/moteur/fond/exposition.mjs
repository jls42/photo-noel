// Une salle mal éclairée donne une photo sombre. Posés tels quels dans un lieu lumineux, les gens y seraient des ombres.

import { creerToile } from '../../commun/dom.mjs';

const COTE = 64;
const ORDINAIRE = 0.5; // ce que dépasse, sur une photo bien éclairée, le dixième le plus clair des pixels
// Pas davantage : une photo sombre l'est parfois à raison, et une peau foncée doit rester foncée.
const GAIN_MAX = 2;

/** La clarté que neuf pixels sur dix n'atteignent pas, entre 0 et 1. */
function clarteHaute(photo) {
  const ctx = creerToile(COTE, COTE).getContext('2d', { willReadFrequently: true });
  ctx.drawImage(photo, 0, 0, COTE, COTE);
  const { data } = ctx.getImageData(0, 0, COTE, COTE);
  const clartes = Array.from({ length: COTE * COTE }, (_, i) => {
    const [rouge, vert, bleu] = data.subarray(i * 4, i * 4 + 3);
    return (0.3 * rouge + 0.59 * vert + 0.11 * bleu) / 255;
  });
  clartes.sort((a, b) => a - b);
  return clartes[Math.floor(clartes.length * 0.9)];
}

/** @returns {HTMLCanvasElement} la même photo si elle est assez claire, sinon une copie éclaircie */
export function eclaircir(photo) {
  const gain = Math.min(GAIN_MAX, ORDINAIRE / Math.max(0.01, clarteHaute(photo)));
  if (gain < 1.1) return photo;
  const toile = creerToile(photo.width, photo.height);
  const ctx = toile.getContext('2d');
  ctx.drawImage(photo, 0, 0);
  // « color-dodge » avec un gris divise chaque couleur par (1 - gris) : c'est une multiplication par le gain.
  const gris = Math.round(255 * (1 - 1 / gain));
  ctx.globalCompositeOperation = 'color-dodge';
  ctx.fillStyle = `rgb(${gris} ${gris} ${gris})`;
  ctx.fillRect(0, 0, toile.width, toile.height);
  return toile;
}
