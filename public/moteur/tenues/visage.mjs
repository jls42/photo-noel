// Ce qui se pose au milieu du visage : joues, nez, barbe, moustache.

import { jouesVisibles } from '../visages/peau.mjs';
import { accrocherParUnPoint, echellePour } from './accroches.mjs';
import { decalageTete } from './geometrie.mjs';

function disque(ctx, [x, y], rayon, remplissage) {
  ctx.fillStyle = remplissage;
  ctx.beginPath();
  ctx.arc(x, y, rayon, 0, Math.PI * 2);
  ctx.fill();
}

/** Joues roses, ou une petite image sur chaque joue (flocon, étoile…). */
export function joues(ctx, { image, largeur = 0.26, couleur = '233, 84, 96' }, { points, images }) {
  const motif = images.get(image);
  for (const [x, y, sens] of jouesVisibles(points)) {
    if (motif) {
      const { width: l, height: h } = motif.image;
      accrocherParUnPoint(ctx, motif.image, [l / 2, h / 2], { x, y, echelle: largeur / l, sens });
      continue;
    }
    const rose = ctx.createRadialGradient(x, y, 0, x, y, largeur / 2);
    rose.addColorStop(0, `rgba(${couleur}, 0.42)`);
    rose.addColorStop(1, `rgba(${couleur}, 0)`);
    disque(ctx, [x, y], largeur / 2, rose);
  }
}

/** Le nez du renne : une boule brillante, dessinée. */
export function nezRouge(ctx, { rayon = 0.115 }, { points }) {
  const [x, y] = points.nez;
  const boule = ctx.createRadialGradient(x - rayon * 0.35, y - rayon * 0.4, rayon * 0.05, x, y, rayon);
  for (const [part, teinte] of [
    [0, '#ffd9d2'],
    [0.18, '#f5503f'],
    [0.75, '#cc1417'],
    [1, '#8d0a12'],
  ]) {
    boule.addColorStop(part, teinte);
  }
  disque(ctx, [x, y], rayon, boule);
}

/** Un nez rapporté, comme une carotte. Il se tourne du même côté que la tête. */
export function nez(ctx, { image, largeur }, { points, images }) {
  const accessoire = images.get(image);
  if (!accessoire) return;
  const sens = decalageTete(points) < 0 ? -1 : 1;
  const [x, y] = points.nez;
  const echelle = largeur / accessoire.image.width;
  accrocherParUnPoint(ctx, accessoire.image, accessoire.attache, { x, y, echelle, sens });
}

/** Barbe ou moustache, accrochée à la bouche. `largeur` : écart entre ses deux points du haut. */
export function bouche(ctx, { image, largeur, y = 0.01 }, { points, images }) {
  const accessoire = images.get(image);
  if (!accessoire) return;
  accrocherParUnPoint(ctx, accessoire.image, accessoire.bouche, {
    x: points.bouche[0] + decalageTete(points) * 0.25,
    y: points.bouche[1] + y,
    echelle: echellePour(accessoire, largeur),
  });
}
