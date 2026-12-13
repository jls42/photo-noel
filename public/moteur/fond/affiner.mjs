// Recale un masque grossier sur les vrais contours de la photo : c'est le « filtre guidé » de He, Sun et Tang (2010).
// Là où la photo change de clarté, le masque change aussi ; là où elle est unie, il est lissé.

import { remplir } from './tableaux.mjs';

const RAYON = 6; // en pixels du masque
const TOLERANCE = 0.0006; // plus petite, elle suit des contours plus ténus

/** Moyenne glissante sur une ligne ou une colonne : `pas` sépare deux voisins, `nombre` les compte. */
function lisser(entree, sortie, { debut, pas, nombre }) {
  let somme = 0;
  let compte = 0;
  for (let i = -RAYON; i < nombre; i++) {
    const entrant = i + RAYON;
    if (entrant < nombre) {
      somme += entree[debut + entrant * pas];
      compte += 1;
    }
    const sortant = i - RAYON - 1;
    if (sortant >= 0) {
      somme -= entree[debut + sortant * pas];
      compte -= 1;
    }
    if (i >= 0) sortie[debut + i * pas] = somme / compte;
  }
}

/** La moyenne autour de chaque pixel, en un temps qui ne dépend pas du rayon. */
function moyenner(valeurs, largeur, hauteur) {
  const lignes = new Float32Array(valeurs.length);
  const resultat = new Float32Array(valeurs.length);
  for (let y = 0; y < hauteur; y++) lisser(valeurs, lignes, { debut: y * largeur, pas: 1, nombre: largeur });
  for (let x = 0; x < largeur; x++) lisser(lignes, resultat, { debut: x, pas: largeur, nombre: hauteur });
  return resultat;
}

/**
 * @param {Float32Array} masque de 0 à 1
 * @param {Float32Array} clarte celle de la photo, de 0 à 1, à la même taille
 * @returns {Float32Array} le masque, posé sur les contours
 */
export function affiner(masque, clarte, { largeur, hauteur }) {
  const taille = masque.length;
  const moyenne = (calcul) => moyenner(remplir(taille, calcul), largeur, hauteur);
  const deClarte = moyenner(clarte, largeur, hauteur);
  const deMasque = moyenner(masque, largeur, hauteur);
  const deCarre = moyenne((i) => clarte[i] * clarte[i]);
  const deProduit = moyenne((i) => masque[i] * clarte[i]);
  const pente = remplir(
    taille,
    (i) => (deProduit[i] - deClarte[i] * deMasque[i]) / (deCarre[i] - deClarte[i] * deClarte[i] + TOLERANCE),
  );
  const pentes = moyenner(pente, largeur, hauteur);
  const bases = moyenne((i) => deMasque[i] - pente[i] * deClarte[i]);
  return remplir(taille, (i) => Math.min(1, Math.max(0, pentes[i] * clarte[i] + bases[i])));
}
