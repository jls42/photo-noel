// Les tenues en direct. Chaque personne garde la sienne tant qu'elle reste à l'image.

import { hasard, melanger } from '../../commun/hasard.mjs';

import { etat } from '../etat.mjs';

export function vetir(poses) {
  const { theme, tenueCommune, graine } = etat;
  const tenues = melanger(Object.keys(theme.tenues), hasard(graine));
  for (const pose of poses) pose.tenue = tenueCommune ?? tenues[pose.cle % tenues.length];
}
