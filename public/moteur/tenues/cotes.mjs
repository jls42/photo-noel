// Ce qui va par paire, de chaque côté de la tête, et ce qui se porte au cou.

import { creerToile } from '../../commun/dom.mjs';

import { accrocherParDeuxPoints, accrocherParUnPoint } from './accroches.mjs';
import { borner, decalageTete, derriereLeVisage } from './geometrie.mjs';

const VISIBLE = 0.22; // de profil, l'oreille cachée se retrouve au milieu du visage
const teintees = new WeakMap(); // image -> teinte -> image à cette teinte

const cotesVisibles = ({ oreilleG, oreilleD }) =>
  [
    [oreilleG, -1],
    [oreilleD, 1],
  ].filter(([oreille, sens]) => oreille[0] * sens >= VISIBLE);

/** Ramène une image couleur peau à la teinte de la personne. `origine` : sa couleur moyenne. */
function teinter({ image, peau: origine }, peau) {
  if (!origine || !peau) return image;
  const teinte = peau.map((valeur, i) => Math.round(borner(valeur / origine.at(i), 0.2, 1) * 25) * 10);
  if (!teintees.has(image)) teintees.set(image, new Map());
  const connues = teintees.get(image);
  const cle = teinte.join();
  if (connues.has(cle)) return connues.get(cle);
  if (connues.size > 40) connues.clear();
  const toile = creerToile(image.width, image.height);
  const ctx = toile.getContext('2d');
  ctx.drawImage(image, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = `rgb(${cle})`;
  ctx.fillRect(0, 0, toile.width, toile.height);
  ctx.globalCompositeOperation = 'destination-in'; // rend la transparence d'origine
  ctx.drawImage(image, 0, 0);
  connues.set(cle, toile);
  return toile;
}

/** Une oreille de chaque côté, derrière le visage. L'image est celle du côté droit. */
export function oreilles(ctx, { image, hauteur }, { points, peau, images }) {
  const accessoire = images.get(image);
  if (!accessoire) return;
  const source = teinter(accessoire, peau);
  const echelle = hauteur / accessoire.image.height;
  derriereLeVisage(ctx, points, () => {
    for (const [[x, y], sens] of cotesVisibles(points)) {
      accrocherParUnPoint(ctx, source, accessoire.attache, {
        x: x - sens * 0.05,
        y: y + 0.06,
        echelle,
        sens,
      });
    }
  });
}

/** Boucles d'oreilles : accrochées sous chaque lobe visible. */
export function pendants(ctx, { image, hauteur, y: bas = 0.2 }, { points, images }) {
  const accessoire = images.get(image);
  if (!accessoire) return;
  const echelle = hauteur / accessoire.image.height;
  for (const [[x, y]] of cotesVisibles(points)) {
    accrocherParUnPoint(ctx, accessoire.image, accessoire.attache, { x, y: y + bas, echelle });
  }
}

/** Écharpe, nœud papillon : sous le menton, qui passe devant. */
export function cou(ctx, { image, largeur, y = 0.92 }, { points, images }) {
  const accessoire = images.get(image);
  if (!accessoire) return;
  const centre = decalageTete(points) * 0.5;
  derriereLeVisage(ctx, points, () =>
    accrocherParDeuxPoints(ctx, accessoire, [centre - largeur / 2, y], [centre + largeur / 2, y]),
  );
}
