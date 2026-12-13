// « Surprise » : un autre lieu, d'autres tenues et une autre mascotte, à chaque photo. Ce qui a été choisi reste.

import { nouvelleGraine } from '../commun/hasard.mjs';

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

/** @param {object | null} fond null : on garde la salle. Il reste pour les photos suivantes */
export function choisirFond(fond) {
  etat.surprise = false;
  return changerDeFond(fond);
}

/** En direct, on choisit tout un thème. Le lieu de la photo s'y accorde. */
export async function choisirTheme(theme) {
  changer({ surprise: false, themeChoisi: true });
  await changerTheme(theme);
  return changerDeFond(piocherUnFond());
}
