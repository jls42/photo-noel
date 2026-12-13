// La photo prise en direct : une image nette de la caméra, et les visages de cette image précise.

import { creerToile } from '../../commun/dom.mjs';
import { memeVisage } from '../../moteur/visages/candidats.mjs';
import { detecter } from '../../moteur/visages/trouver.mjs';

import { copierImage } from './camera.mjs';

const COTE_PHOTO = 1920;

/** Où étaient les visages à l'écran, rapportés à la photo. En selfie, l'écran est un miroir. */
function visagesSuivis({ poses, largeur }, photo, arriere) {
  const rapport = photo.width / largeur;
  return poses.map((pose) => ({
    ...pose,
    x: (arriere ? pose.x : largeur - pose.x) * rapport,
    y: pose.y * rapport,
    taille: pose.taille * rapport,
  }));
}

/**
 * Les visages suivis datent un peu, et personne n'est immobile : on les cherche de nouveau. Chacun garde
 * la tenue qu'il portait à l'écran.
 */
function visagesExacts(photo, suivis, detecteur) {
  if (!detecteur) return [];
  return detecter(detecteur, photo).map((pose) => {
    const suivi = suivis.find((autre) => memeVisage(autre, pose));
    return suivi ? { ...pose, tenue: suivi.tenue, choisie: true } : pose;
  });
}

/** La photo est toujours à l'endroit : un texte sur un vêtement doit se lire sur le grand écran. */
export function prendrePhoto({ camera, boucle, arriere }) {
  const { videoWidth: l, videoHeight: h } = camera.video;
  const echelle = Math.min(1, COTE_PHOTO / Math.max(l, h));
  const photo = creerToile(l * echelle, h * echelle);
  copierImage(camera.video, photo, { miroir: false });
  return { photo, poses: visagesExacts(photo, visagesSuivis(boucle, photo, arriere), boucle.detecteur) };
}
