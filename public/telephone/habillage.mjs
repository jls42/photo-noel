// Qui porte quoi sur la photo en cours : thème, tenue commune, tenue d'une seule personne.

import { hasard, melanger, nouvelleGraine } from '../commun/hasard.mjs';
import { prendre } from '../commun/prendre.mjs';
import { distribuer, habillerTous } from '../moteur/tenues/habiller.mjs';
import { imagesDuTheme, themePret } from '../moteur/themes.mjs';

import { changer, etat } from './etat.mjs';
import { signaler } from './pc.mjs';

/** Habille les personnes sans tenue choisie, selon le thème et la tenue commune. */
export function rhabiller() {
  const { poses, theme, tenueCommune, graine } = etat;
  if (tenueCommune) habillerTous(poses, tenueCommune);
  else distribuer(poses, theme, graine);
}

/** Une tenue d'un autre thème, « theme/tenue », vient avec ses images. */
async function allerChercher(cle) {
  if (!cle?.includes('/') || etat.ailleurs.has(cle)) return;
  const [id, nom] = cle.split('/');
  const theme = etat.themes.find((autre) => autre.id === id);
  const images = await imagesDuTheme(theme, signaler);
  etat.ailleurs.set(cle, { calques: prendre(theme.tenues, nom).calques, images });
}

/**
 * Une tenue pour la personne désignée, ou pour tout le monde si personne ne l'est.
 * @param {string | null} tenue « theme/tenue » ; null : chacun la sienne, au hasard dans le thème
 */
export async function porter(tenue) {
  await allerChercher(tenue);
  if (etat.choisie) Object.assign(etat.choisie, { tenue, choisie: true });
  else {
    etat.tenueCommune = tenue;
    rhabiller();
  }
  changer({}, 'scene', 'choix');
}

/** Toutes les tenues qui peuvent se porter tout de suite, d'où qu'elles viennent. */
const aPortee = () =>
  etat.themes
    .filter(themePret)
    .flatMap((theme) => Object.keys(theme.tenues).map((nom) => `${theme.id}/${nom}`));

/** Chacun reçoit une tenue au hasard dans toute la garde-robe, même ceux qui avaient choisi la leur. */
export async function remelanger() {
  changer({ tenueCommune: null, choisie: null, graine: nouvelleGraine() });
  const tenues = melanger(aPortee(), hasard(etat.graine)).slice(0, Math.max(1, etat.poses.length));
  await Promise.all(tenues.map(allerChercher));
  for (const [rang, pose] of etat.poses.entries()) {
    Object.assign(pose, { tenue: tenues[rang % tenues.length], choisie: true }); // une personne ajoutée n'y change rien
  }
  changer({}, 'scene', 'choix');
}
