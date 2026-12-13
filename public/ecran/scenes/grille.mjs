// Combien de photos sur le mur, et sur combien de colonnes. Que des nombres : testable sans navigateur.

const COLONNES_MAX = 5;
const RANGEES_MAX = 4;
const CASE_ETROITE = 1; // largeur / hauteur : plus étroite, une case couperait les groupes
const CASE_LARGE = 2.1;

/**
 * Une grille toujours pleine, avec le plus de photos possible.
 * @param {number} nombre de photos disponibles
 * @param {number} format largeur / hauteur de l'écran
 */
export function grille(nombre, format) {
  let meilleure = { colonnes: Math.min(nombre, 2), rangees: 1 };
  for (let colonnes = 1; colonnes <= COLONNES_MAX; colonnes++) {
    for (let rangees = 1; rangees <= RANGEES_MAX && rangees * colonnes <= nombre; rangees++) {
      const forme = (format * rangees) / colonnes;
      const lisible = forme >= CASE_ETROITE && forme <= CASE_LARGE;
      if (lisible && rangees * colonnes > meilleure.rangees * meilleure.colonnes) {
        meilleure = { colonnes, rangees };
      }
    }
  }
  return meilleure;
}
