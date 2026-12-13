// Les personnages que les thèmes apportent : lutins, rennes, traîneaux. Un même dessin sert parfois à plusieurs thèmes.

import { prendre } from '../commun/prendre.mjs';

/** @returns {{cle: string, fichier: string, theme: object}[]} */
export function personnagesDe(theme) {
  const element = theme.decor.devant?.find((decor) => decor.element === 'personnage');
  return (element?.images ?? []).map((cle) => ({ cle, fichier: prendre(theme.images, cle).fichier, theme }));
}

/** Tous, une seule fois chacun : ceux du thème porté d'abord. */
export function tousLesPersonnages(themes, porte) {
  const ranges = [...themes].sort((a, b) => Number(b === porte) - Number(a === porte));
  const vus = new Map();
  for (const personnage of ranges.flatMap(personnagesDe)) {
    if (!vus.has(personnage.fichier)) vus.set(personnage.fichier, personnage);
  }
  return [...vus.values()];
}
