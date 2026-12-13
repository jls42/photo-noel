// Ce que le doigt attrape : une décoration, une personne avec sa tenue, ou seulement son bonnet ou son écharpe.

import { objetTouche } from '../moteur/objets.mjs';
import { calquesPortes } from '../moteur/tenues/assortir.mjs';
import { PARTIES, PIVOTS, reglageDe } from '../moteur/tenues/trouver.mjs';

import { plusProche, vuDe } from './reperes.mjs';
import { glisser, pincer } from './transformation.mjs';

const FRONT = -0.42; // en largeurs de visage, depuis les yeux : au-dessus, c'est le bonnet
const MENTON = 0.66; // au-dessous, l'écharpe
/** De la plus petite à la plus grande : en part de la photo, ou de la taille d'origine pour un bonnet seul. */
export const TAILLES = { photo: [0.03, 1], partie: [0.35, 3] };

/** Le bonnet ou l'écharpe, si la tenue en a un à cet endroit. */
function partieVisee(pose, point, etat) {
  const [, hauteur] = vuDe(pose, point);
  const partie = hauteur < FRONT ? 'haut' : 'bas';
  if (hauteur >= FRONT && hauteur <= MENTON) return null;
  const portes = calquesPortes(pose.tenue, etat);
  return portes.some(({ calque }) => PARTIES[calque.pose] === partie) ? partie : null;
}

/** @returns {{objet: object} | {pose: object, partie: 'haut' | 'bas' | null} | null} */
export function viser(etat, point) {
  const objet = objetTouche(etat.objets, point);
  if (objet) return { objet };
  const pose = plusProche(etat.poses, point);
  return pose && { pose, partie: partieVisee(pose, point, etat) };
}

/** Une partie bouge dans le repère de la personne : penchée ou loin, elle suit quand même le doigt. */
function reglerPartie({ pose, partie }, points, geste) {
  const [px, py] = PIVOTS.get(partie);
  const { x, y, taille, angle } = reglageDe(pose, partie);
  const centre = { x: px + x, y: py + y, taille, angle };
  geste(
    centre,
    points.map((point) => vuDe(pose, point)),
  );
  const regle = { x: centre.x - px, y: centre.y - py, taille: centre.taille, angle: centre.angle };
  pose.parties = { ...pose.parties, [partie]: regle };
}

export function deplacer(cible, avant, apres) {
  if (cible.partie) reglerPartie(cible, [avant, apres], (centre, [de, vers]) => glisser(centre, de, vers));
  else glisser(cible.objet ?? cible.pose, avant, apres);
}

/** @param {number} grandCote de la photo */
export function agrandir(cible, fixe, [avant, apres], grandCote) {
  if (cible.partie) {
    reglerPartie(cible, [fixe, avant, apres], (centre, [appui, ...geste]) =>
      pincer(centre, appui, geste, TAILLES.partie),
    );
    return;
  }
  const bornes = TAILLES.photo.map((part) => part * grandCote);
  pincer(cible.objet ?? cible.pose, fixe, [avant, apres], bornes);
}
