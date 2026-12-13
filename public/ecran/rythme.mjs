// Le rythme du diaporama : combien de temps un plan reste à l'écran.

import { etat } from './etat.mjs';

const DUREE_NOUVELLE = 12_000;
const DUREE_GRANDE_SCENE = 25_000;
const DUREE_GLOBE = 12_000; // le temps que la neige retombe
const MINIMUM = 2500; // une nouvelle photo n'en chasse pas une autre plus vite que ça

/** @returns {number} en millisecondes */
export function duree({ scene, id, nouvelle }) {
  if (!id) return DUREE_GRANDE_SCENE;
  const minimum = Math.max(nouvelle ? DUREE_NOUVELLE : 0, scene === 'globe' ? DUREE_GLOBE : 0);
  return Math.max(minimum, Number(etat.reglages.duree) * 1000);
}

/** Le temps du plan est passé, ou une nouvelle photo attend son tour. */
export function estTemps({ figeeJusqua, programme, depuis, echeance }, maintenant) {
  if (maintenant < figeeJusqua) return false;
  const presse = programme.nouvelles > 0 && maintenant > depuis + MINIMUM;
  return presse || maintenant > echeance;
}
