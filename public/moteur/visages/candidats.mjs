// Première lecture : elle ratisse large, et trouve aussi des mains ou des plis de vêtement.

import { creerToile } from '../../commun/dom.mjs';

/** Plus de la moitié : un visage à cheval sur deux quarts est entier dans l'un d'eux. */
const PART_DU_QUART = 0.58;

const parScore = (a, b) => b.score - a.score;

/** Visages possibles, les plus probables d'abord : { x, y, taille, points, score } en pixels. */
export function chercher(detecteur, toile) {
  return detecteur
    .detect(toile)
    .detections.map(({ boundingBox, keypoints, categories }) => ({
      x: boundingBox.originX + boundingBox.width / 2,
      y: boundingBox.originY + boundingBox.height / 2,
      taille: boundingBox.width,
      points: keypoints.map((p) => [p.x * toile.width, p.y * toile.height]),
      score: categories[0].score,
    }))
    .sort(parScore);
}

/** Change de repère : agrandit puis décale. */
export const transposer = (candidat, rapport, gauche = 0, haut = 0) => ({
  ...candidat,
  x: candidat.x * rapport + gauche,
  y: candidat.y * rapport + haut,
  taille: candidat.taille * rapport,
  points: candidat.points.map(([x, y]) => [x * rapport + gauche, y * rapport + haut]),
});

/** Cherche dans quatre quarts qui se chevauchent : les petits visages y paraissent plus grands. */
export function chercherParQuarts(detecteur, toile) {
  const quart = creerToile(toile.width * PART_DU_QUART, toile.height * PART_DU_QUART);
  const ctx = quart.getContext('2d', { willReadFrequently: true });
  const coins = [0, toile.width - quart.width].flatMap((gauche) =>
    [0, toile.height - quart.height].map((haut) => [gauche, haut]),
  );
  const trouves = coins.flatMap(([gauche, haut]) => {
    ctx.drawImage(toile, -gauche, -haut);
    return chercher(detecteur, quart).map((candidat) => transposer(candidat, 1, gauche, haut));
  });
  return trouves.sort(parScore);
}

export const memeVisage = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < Math.max(a.taille, b.taille) * 0.5;
