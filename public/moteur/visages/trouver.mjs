// Tous les visages d'une photo : première lecture, gros plans, puis recherche par quarts si besoin.

import { chercher, chercherParQuarts, memeVisage } from './candidats.mjs';
import { confirmer } from './confirmer.mjs';
import { chargerDetecteur } from './detecteur.mjs';

const PETIT_VISAGE = 0.1; // part du grand côté : en dessous, photo de groupe ou prise de loin
const TEMPS_MAX = 5000; // ms ; sur un téléphone lent, mieux vaut quelques bonnets manquants qu'attendre

/** Relit les candidats un par un et ajoute à `poses` ceux qui sont vraiment des visages. */
function retenir(candidats, poses, { detecteur, toile, limite }) {
  const relus = [];
  for (const candidat of candidats) {
    if (performance.now() > limite) return;
    if ([...poses, ...relus].some((autre) => memeVisage(autre, candidat))) continue;
    relus.push(candidat);
    const pose = confirmer(detecteur, toile, candidat);
    if (pose && !poses.some((autre) => memeVisage(autre, pose))) poses.push(pose);
  }
}

/** Les visages de gauche à droite. Bloque la page le temps du calcul. */
export function detecter(detecteur, toile) {
  const contexte = { detecteur, toile, limite: performance.now() + TEMPS_MAX };
  const petit = Math.max(toile.width, toile.height) * PETIT_VISAGE;
  const poses = [];
  retenir(chercher(detecteur, toile), poses, contexte);
  if (poses.length === 0 || poses.some(({ taille }) => taille < petit)) {
    retenir(chercherParQuarts(detecteur, toile), poses, contexte);
  }
  // Le doigt déplacera peut-être la tenue : le détourage, lui, a besoin de savoir où est vraiment chaque visage.
  for (const pose of poses) {
    const { x, y, taille, angle } = pose;
    pose.trouve = { x, y, taille, angle };
  }
  return poses.sort((a, b) => a.x - b.x);
}

export const trouverVisages = async (toile) => detecter(await chargerDetecteur(), toile);
