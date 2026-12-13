// La lumière du lieu sur les gens, et leur ombre derrière eux.

import { creerToile } from '../../commun/dom.mjs';

const OMBRE = { force: 0.34, decalage: 0.012, flou: 40 };

/** La couleur moyenne d'une image, en quelques pixels. */
function ambiance(image) {
  const ctx = creerToile(4, 4).getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, 4, 4);
  const { data } = ctx.getImageData(0, 0, 4, 4);
  return [0, 1, 2].map((k) => data.filter((_, i) => i % 4 === k).reduce((a, b) => a + b, 0) / 16);
}

/** Une silhouette floue derrière les gens : sans elle, ils auraient l'air découpés aux ciseaux. */
export function ombrer(ctx, gens, marge) {
  const petite = creerToile(gens.width / OMBRE.flou, gens.height / OMBRE.flou);
  const pinceau = petite.getContext('2d');
  pinceau.drawImage(gens, 0, 0, petite.width, petite.height);
  pinceau.globalCompositeOperation = 'source-in';
  pinceau.fillStyle = `rgb(8 10 22 / ${OMBRE.force})`;
  pinceau.fillRect(0, 0, petite.width, petite.height);
  const pas = gens.width * OMBRE.decalage;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(petite, pas, marge + pas, gens.width, gens.height);
}

/** Un voile de la couleur du lieu, sur les gens seulement : l'éclairage de la salle s'accorde à celui de la scène. */
export function accorder(gens, lieu) {
  const toile = creerToile(gens.width, gens.height);
  const ctx = toile.getContext('2d');
  ctx.drawImage(gens, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = `rgb(${ambiance(lieu).map(Math.round).join(' ')} / 0.13)`;
  ctx.fillRect(0, 0, toile.width, toile.height);
  return toile;
}
