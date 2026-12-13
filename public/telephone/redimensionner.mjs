// Réduire ou agrandir ce qui est choisi, sans rien savoir de l'écran.

import { reglageDe } from '../moteur/tenues/trouver.mjs';

import { TAILLES } from './cible.mjs';

const borner = (valeur, [petite, grande]) => Math.min(grande, Math.max(petite, valeur));

/**
 * Sans la déplacer : une tenue reste sur son visage, une décoration garde les pieds où ils sont.
 * @param {{objet?: object, pose?: object, partie: 'haut' | 'bas' | null}} cible
 * @param {number} grandCote de la photo
 */
export function redimensionner({ objet, pose, partie }, facteur, grandCote) {
  if (partie) {
    const regle = reglageDe(pose, partie);
    const taille = borner(regle.taille * facteur, TAILLES.partie);
    pose.parties = { ...pose.parties, [partie]: { ...regle, taille } };
    return;
  }
  const choisi = objet ?? pose;
  const avant = choisi.taille;
  choisi.taille = borner(
    avant * facteur,
    TAILLES.photo.map((part) => part * grandCote),
  );
  if (objet) objet.y += (avant - objet.taille) / 2;
}
