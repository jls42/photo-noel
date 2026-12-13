// Les éléments de décor du haut de la photo, derrière les personnes.

import { prendre } from '../../commun/prendre.mjs';

/** Part de la hauteur de la photo que prend chaque élément, quand il est en haut. */
const PARTS = { guirlande: 0.13, ampoules: 0.13, glacons: 0.12, aurore: 0.2, 'sucre-d-orge': 0.04 };

const hauteurGuirlande = (largeur, hauteur) => Math.min(hauteur * PARTS.guirlande, largeur * 0.3);

/** Une guirlande sur toute la largeur. Un morceau sur deux est retourné : les raccords tombent juste. */
export function guirlande(ctx, { image }, { largeur, hauteur, images }) {
  const source = images.get(image)?.image;
  if (!source) return;
  const h = hauteurGuirlande(largeur, hauteur);
  const l = (h * source.width) / source.height;
  for (let x = 0, rang = 0; x < largeur; x += l, rang++) {
    ctx.save();
    ctx.translate(rang % 2 ? x + l : x, 0);
    ctx.scale(rang % 2 ? -1 : 1, 1);
    ctx.drawImage(source, 0, 0, l, h);
    ctx.restore();
  }
}

/** @returns {number} part de la hauteur finale où les têtes, ou leurs bonnets, ne doivent pas monter */
export const partDuHaut = (decor, plan) =>
  Math.max(0, ...(prendre(decor, plan) ?? []).map(({ element }) => prendre(PARTS, element) ?? 0));
