// Où regarder pour trouver les gens. Le modèle voit tout en 256 pixels de côté : dans un grand groupe, une personne n'en
// fait plus que quelques-uns. On regarde alors de plus près, par carrés qui se chevauchent.

const PETIT = 0.045; // part du grand côté : des visages plus petits, c'est un grand groupe
const CARRES_MAX = 4; // chacun coûte une demi-seconde à un bon téléphone
const AVANCE = 0.6; // d'un carré au suivant : deux voisins ont en commun de quoi voir une personne entière

export const enEntier = ({ largeur, hauteur }) => [{ x: 0, y: 0, l: largeur, h: hauteur }];

export const deLoin = (visages, { largeur, hauteur }) =>
  visages.some(({ taille }) => taille < Math.max(largeur, hauteur) * PETIT);

/** Le rectangle où sont les gens, jusqu'en bas de la photo. */
function autourDesGens(visages, { largeur, hauteur }) {
  const bord = (choisir, valeurs) => choisir(...visages.map(valeurs));
  const gauche = Math.max(
    0,
    bord(Math.min, ({ x, taille }) => x - 2.5 * taille),
  );
  const droite = Math.min(
    largeur,
    bord(Math.max, ({ x, taille }) => x + 2.5 * taille),
  );
  const haut = Math.max(
    0,
    bord(Math.min, ({ y, taille }) => y - 2 * taille),
  );
  return { x: gauche, y: haut, l: droite - gauche, h: hauteur - haut };
}

/** @returns {{x: number, y: number, l: number, h: number}[]} des carrés, dans les unités des visages */
export function deplusPres(visages, taille) {
  const { x, y, l, h } = autourDesGens(visages, taille);
  const cote = Math.min(l, h);
  const reste = Math.max(l, h) - cote;
  const nombre = Math.min(CARRES_MAX, Math.ceil(reste / cote / AVANCE) + 1);
  return Array.from({ length: nombre }, (_, rang) => {
    const pas = nombre > 1 ? (reste * rang) / (nombre - 1) : 0;
    return { x: l > h ? x + pas : x, y: l > h ? y : y + pas, l: cote, h: cote };
  });
}
