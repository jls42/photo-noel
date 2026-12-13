// Seconde lecture : chaque candidat est relu en gros plan. Mesuré sur 73 images, les faux
// visages (notés jusqu'à 0,53 à la première) y disparaissent tous, et les vrais remontent
// au-dessus de 0,6, même ceux notés 0,32 dans un grand groupe.

import { creerToile } from '../../commun/dom.mjs';

import { chercher, transposer } from './candidats.mjs';
import { couleurPeau } from './peau.mjs';
import { poseDepuis } from './pose.mjs';

const SEUIL = 0.6;
const ZOOM = 3.5; // largeur du gros plan, en largeurs de visage
const COTE = 320; // pixels
const ATTENDUE = COTE / ZOOM; // largeur du visage dans le gros plan

const grosPlan = creerToile(COTE, COTE);

/** Au milieu, à la bonne taille : sinon c'est quelqu'un d'autre, trouvé par hasard au même endroit. */
const estAttendu = ({ x, y, taille, score }) =>
  score >= SEUIL &&
  Math.hypot(x - COTE / 2, y - COTE / 2) < ATTENDUE / 2 &&
  taille > ATTENDUE / 2 &&
  taille < ATTENDUE * 2;

export function poseDe(candidat, toile) {
  const pose = poseDepuis(candidat);
  return { ...pose, peau: couleurPeau(toile, pose) };
}

/** Rend la pose du visage, plus précise qu'à la première lecture, ou null si ce n'en est pas un. */
export function confirmer(detecteur, toile, candidat) {
  const cote = candidat.taille * ZOOM;
  const gauche = candidat.x - cote / 2;
  const haut = candidat.y - cote / 2;
  const ctx = grosPlan.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#777'; // autour de la photo, si le visage touche le bord
  ctx.fillRect(0, 0, COTE, COTE);
  ctx.drawImage(toile, gauche, haut, cote, cote, 0, 0, COTE, COTE);
  const visage = chercher(detecteur, grosPlan).find(estAttendu);
  return visage ? poseDe(transposer(visage, cote / COTE, gauche, haut), toile) : null;
}
