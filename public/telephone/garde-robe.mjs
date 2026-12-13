// Ce qui est porté, et les tenues prises dans d'autres thèmes que celui de la photo.

import { prendre } from '../commun/prendre.mjs';
import { morceaux } from '../moteur/tenues/assortir.mjs';
import { SANS_TENUE } from '../moteur/tenues/trouver.mjs';
import { imagesDuTheme } from '../moteur/themes.mjs';

import { etat } from './etat.mjs';
import { signaler } from './pc.mjs';

/** Ce que porte la personne désignée, ou seule sur la photo, ou tout le monde ; null si chacun a la sienne. */
export function portee() {
  const { choisie, poses, tenueCommune } = etat;
  const personne = choisie ?? (poses.length === 1 ? poses[0] : null);
  const cle = personne ? personne.tenue : tenueCommune;
  // Distribuée au hasard, une tenue du thème porté n'a que son nom.
  return !cle || cle === SANS_TENUE || cle.includes('/') ? (cle ?? null) : `${etat.theme.id}/${cle}`;
}

/** Une tenue d'un autre thème, « theme/tenue », vient avec ses images. */
async function chercherUne(cle) {
  if (!cle.includes('/') || etat.ailleurs.has(cle)) return;
  const [id, nom] = cle.split('/');
  const theme = etat.themes.find((autre) => autre.id === id);
  const images = await imagesDuTheme(theme, signaler);
  etat.ailleurs.set(cle, { calques: prendre(theme.tenues, nom).calques, images });
}

export const allerChercher = (cle) => Promise.all(morceaux(cle).map(chercherUne));
