// Porter plusieurs accessoires à la fois : un bonnet et une écharpe s'ajoutent, deux bonnets se remplacent.
//
// Une tenue composée s'écrit « theme/bonnet+theme/echarpe ». Chaque morceau garde les images de son thème.

import { SANS_TENUE, trouverTenue } from './trouver.mjs';

const ET = '+';
/** Presque toutes les tenues rosissent les joues : cela n'empêche pas d'en porter deux. */
const PARTOUT = 'joues';

/** @returns {string[]} les tenues que cette clé réunit ; aucune pour « Rien » */
export const morceaux = (cle) => (cle && cle !== SANS_TENUE ? cle.split(ET) : []);

const endroits = (cle, scene) =>
  trouverTenue(cle, scene)
    .calques.map(({ pose }) => pose)
    .filter((pose) => pose !== PARTOUT);

/**
 * Ajoute une tenue à celle qu'on porte. Déjà portée, elle s'enlève ; celles qui vont au même endroit lui laissent la place.
 * @param {string | null} portee
 * @returns {string} la nouvelle clé
 */
export function assortir(portee, choisie, scene) {
  const avant = morceaux(portee);
  if (avant.includes(choisie)) return avant.filter((cle) => cle !== choisie).join(ET) || SANS_TENUE;
  const pris = new Set(endroits(choisie, scene));
  const gardees = avant.filter((cle) => !endroits(cle, scene).some((endroit) => pris.has(endroit)));
  return [...gardees, choisie].join(ET);
}

/** Tout ce qu'il y a à dessiner, chaque calque avec ses images. Les joues ne rosissent qu'une fois. */
export function calquesPortes(cle, scene) {
  const tous = morceaux(cle).flatMap((morceau) => {
    const { calques, images } = trouverTenue(morceau, scene);
    return calques.map((calque) => ({ calque, images }));
  });
  const premieres = tous.findIndex(({ calque }) => calque.pose === PARTOUT);
  return tous.filter(({ calque }, rang) => calque.pose !== PARTOUT || rang === premieres);
}
