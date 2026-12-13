// Juste avant l'appareil photo, la page rend la mémoire dont elle peut se passer.
//
// L'appareil photo est une autre appli. Quand la place manque, Android ferme ce qui est derrière lui, les plus gros
// d'abord : la page redémarre, et la photo que la personne vient de valider est perdue. Tout ce qui est rendu ici se
// refait en une seconde à la photo suivante.

import { pause } from '../commun/dom.mjs';
import { enSuite } from '../commun/suite.mjs';
import { fermerDecoupeur } from '../moteur/fond/decoupeur.mjs';
import { oublierLaScene } from '../moteur/fond/transporter.mjs';
import { fermerDetecteur } from '../moteur/visages/detecteur.mjs';

/** En octets. La première fait défaut à un Chrome de 32 bits, la seconde à un Chrome de 64 bits. */
const INTROUVABLES = [2 ** 31 - 1, 2 ** 34];
const PASSAGES = [0, 150, 300]; // ms : un modèle ne se libère pas en une seule fois

function demander(taille) {
  try {
    return new ArrayBuffer(taille).byteLength;
  } catch {
    return 0; // la réponse attendue
  }
}

/**
 * Chrome ne récupère la mémoire abandonnée que quand elle vient à manquer. On lui en demande donc plus qu'il n'en a : avant
 * de refuser, il fait le ménage.
 */
const faireLeMenage = () =>
  enSuite(PASSAGES, async (attente) => {
    await pause(attente);
    INTROUVABLES.forEach(demander);
  });

/** Derrière un certificat fait maison, celui du direct, Chrome ne met rien en cache : il faudrait tout retélécharger. */
const sansCache = location.protocol === 'https:' && location.port !== '';

export function alleger() {
  if (!sansCache) {
    fermerDetecteur();
    fermerDecoupeur();
  }
  oublierLaScene();
  return faireLeMenage();
}
