// Où accrocher les boules du sapin. Que des nombres : testable sans navigateur.

const HAUT = 0.2; // première boule, en part de la hauteur du sapin
const BAS = 0.87;
const DEMI_LARGEUR = 0.4; // du sapin tout en bas, en part de sa hauteur

/** Rangées de 1, 2, 3… boules, jusqu'à toutes les placer. */
function rangees(nombre) {
  const tailles = [];
  let reste = nombre;
  while (reste > 0) {
    const taille = Math.min(tailles.length + 1, reste);
    tailles.push(taille);
    reste -= taille;
  }
  return tailles;
}

/** @returns {{x: number, y: number, rayon: number}[]} en parts de la hauteur, x depuis l'axe du sapin */
export function placer(nombre) {
  const tailles = rangees(nombre);
  const pas = tailles.length > 1 ? (BAS - HAUT) / (tailles.length - 1) : 0;
  const rayon = Math.min(0.095, (BAS - HAUT) / (tailles.length + 0.4) / 1.72);
  return tailles.flatMap((taille, rang) => {
    const y = tailles.length > 1 ? HAUT + rang * pas : 0.5;
    const large = DEMI_LARGEUR * (y / BAS) - rayon;
    return Array.from({ length: taille }, (_, i) => {
      const ecart = Math.min((2 * large) / Math.max(1, taille - 1), rayon * 2.45);
      // Une boule sur deux un peu plus bas : moins militaire, plus sapin.
      return { x: (i - (taille - 1) / 2) * ecart, y: y + (i % 2) * rayon * 0.28, rayon };
    });
  });
}
