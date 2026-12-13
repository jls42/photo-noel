// « Surprise » : un autre lieu, d'autres tenues et une autre mascotte, à chaque photo. Ce qui a été choisi reste.

import { $ } from '../commun/dom.mjs';
import { nouvelleGraine } from '../commun/hasard.mjs';

import { AIDE_PERSONNE_VU, AIDE_SALLE } from './conseils.mjs';
import { inviterLaMascotte } from './decorations.mjs';
import { changer, etat } from './etat.mjs';
import { rhabiller } from './habillage.mjs';
import { changerTheme } from './themes.mjs';
import { piocherUnFond, piocherUnTheme } from './tirage.mjs';
import { changerDeFond } from './voyage.mjs';

/** Au moment d'ouvrir une photo, ou le direct. */
export async function surprendre() {
  const theme = etat.themeChoisi || etat.tenueCommune ? null : piocherUnTheme();
  if (theme) await changerTheme(theme);
  if (!etat.surprise) return;
  void changerDeFond(piocherUnFond()); // sans l'attendre : la photo s'affiche d'abord
}

/** Tout revient au hasard, y compris ce qui avait été choisi. */
export async function demanderSurprise() {
  for (const pose of etat.poses) pose.choisie = false;
  changer({ surprise: true, themeChoisi: false, tenueCommune: null, graine: nouvelleGraine() });
  await surprendre();
  rhabiller(); // un seul thème de prêt : les tenues changent quand même de tête
  inviterLaMascotte();
}

/**
 * Choisi du doigt, il reste pour les photos suivantes. Si celle-ci n'a pas pu y aller, le téléphone dit pourquoi.
 * @param {object | null} fond null : on garde la salle
 */
export async function choisirFond(fond) {
  etat.surprise = false;
  await changerDeFond(fond);
  const { source, gens, poses } = etat;
  const restee = fond && fond === etat.fond && source && !gens && $('attente').hidden; // la recherche est finie
  if (restee) $('aide-retouche').textContent = poses.length > 0 ? AIDE_SALLE : AIDE_PERSONNE_VU;
}

/** En direct, on choisit tout un thème. Le lieu de la photo s'y accorde. */
export async function choisirTheme(theme) {
  changer({ surprise: false, themeChoisi: true });
  await changerTheme(theme);
  return changerDeFond(piocherUnFond());
}
