// De la carte de confiance du modèle à la transparence de chaque pixel.

import { remplir } from './tableaux.mjs';

const adoucir = (bas, haut, valeur) => {
  const t = Math.min(1, Math.max(0, (valeur - bas) / (haut - bas)));
  return t * t * (3 - 2 * t);
};

/** Un îlot loin de tout le monde, une guirlande au mur par exemple, n'est pas une personne. */
const PART_MINIMALE = 0.012; // de la photo

/** Ajoute à `pile` les voisins de `i` qui font partie du même îlot. */
function etendre(i, { plein, vus, pile, largeur }) {
  const x = i % largeur;
  const voisins = [x > 0 ? i - 1 : -1, x < largeur - 1 ? i + 1 : -1, i - largeur, i + largeur];
  for (const voisin of voisins) {
    if (voisin < 0 || voisin >= plein.length || vus[voisin] || !plein[voisin]) continue;
    vus[voisin] = 1;
    pile.push(voisin);
  }
}

/** Efface sur place les îlots trop petits, sauf ceux qui contiennent un visage. @param {Set<number>} visages */
export function garderLesPersonnes(masque, largeur, visages) {
  const plein = Uint8Array.from(masque, (valeur) => (valeur > 0.3 ? 1 : 0));
  const vus = new Uint8Array(masque.length);
  for (let depart = 0; depart < masque.length; depart++) {
    if (!plein[depart] || vus[depart]) continue;
    vus[depart] = 1;
    const pile = [depart];
    for (const place of pile) etendre(place, { plein, vus, pile, largeur }); // elle s'allonge en chemin
    const petit = pile.length < masque.length * PART_MINIMALE;
    if (petit && !pile.some((i) => visages.has(i))) for (const i of pile) masque[i] = 0;
  }
}

/**
 * En haut, un contour net. En bas, plus large : un fauteuil roulant ou une chaise ne sont pas des personnes pour le
 * modèle, qui hésite. On les garde.
 * @param {number} epaules hauteur, en part de l'image, sous laquelle on devient plus large
 * @returns {{contour: Float32Array, coeur: Float32Array}} jusqu'où vont les gens, et là où leurs couleurs sont sûres
 */
export function trancher(masque, { largeur, hauteur, epaules }) {
  // Une fois par ligne, et non par pixel.
  const bas = remplir(hauteur, (y) => adoucir(epaules, epaules + 0.25, y / hauteur));
  const decouper = ([min, max], [minEnBas, maxEnBas]) =>
    remplir(masque.length, (i) => {
      const part = bas[Math.trunc(i / largeur)];
      return adoucir(min + (minEnBas - min) * part, max + (maxEnBas - max) * part, masque[i]);
    });
  return { contour: decouper([0.45, 0.85], [0.12, 0.48]), coeur: decouper([0.8, 0.99], [0.12, 0.48]) };
}
