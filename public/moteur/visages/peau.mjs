// La couleur des joues : un accessoire couleur peau prend ainsi la teinte de la personne.

import { versImage } from './pose.mjs';

const JOUE_CACHEE = 0.22; // oreille plus près que ça du milieu du visage : cette joue est de l'autre côté
const COTE = 0.1; // largeur de l'échantillon, en largeurs de visage

/** Les joues visibles, dans le repère du visage : [x, y, sens]. */
export function jouesVisibles({ oeilG, oeilD, bouche, oreilleG, oreilleD }) {
  return [
    [oeilG, oreilleG, -1],
    [oeilD, oreilleD, 1],
  ]
    .filter(([, oreille, sens]) => oreille[0] * sens >= JOUE_CACHEE)
    .map(([oeil, , sens]) => [oeil[0] + sens * 0.06, bouche[1] * 0.61, sens]);
}

function moyenne(ctx, gauche, haut, cote) {
  const { width, height } = ctx.canvas;
  if (gauche < 0 || haut < 0 || gauche + cote > width || haut + cote > height) return null;
  const { data } = ctx.getImageData(gauche, haut, cote, cote);
  const additionner = (total, valeur) => total + valeur;
  const canal = (rang) => data.filter((_, i) => i % 4 === rang).reduce(additionner, 0) / cote ** 2;
  return [canal(0), canal(1), canal(2)];
}

/** @returns {number[] | null} rouge, vert, bleu ; null si aucune joue n'est lisible */
export function couleurPeau(toile, pose) {
  const ctx = toile.getContext('2d');
  const cote = Math.max(2, Math.round(pose.taille * COTE));
  const mesures = jouesVisibles(pose.points)
    .map((joue) => versImage(joue, pose).map((valeur) => Math.round(valeur - cote / 2)))
    .map(([gauche, haut]) => moyenne(ctx, gauche, haut, cote))
    .filter(Boolean);
  if (mesures.length === 0) return null;
  return [0, 1, 2].map((i) => mesures.reduce((total, mesure) => total + mesure.at(i), 0) / mesures.length);
}
