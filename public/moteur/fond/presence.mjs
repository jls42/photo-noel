// Personne ne doit disparaître d'une photo, ni y devenir transparent.

const VISAGE = { centre: 0.16, l: 0.41, h: 0.62 }; // en largeurs de visage, depuis le point entre les yeux
const TORSE = { centre: 1.7, l: 0.2, h: 0.2 };
const ASSEZ_VU = 0.3;

/** Appelle `faire(i)` pour chaque pixel de l'ellipse qui est dans la photo. */
function parcourir({ x, y, taille, angle = 0 }, { centre, l, h }, { largeur, hauteur }, faire) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const milieu = [x - sin * centre * taille, y + cos * centre * taille];
  const portee = Math.ceil(Math.max(l, h) * taille);
  for (let dy = -portee; dy <= portee; dy++) {
    for (let dx = -portee; dx <= portee; dx++) {
      const [u, v] = [(dx * cos + dy * sin) / (l * taille), (dy * cos - dx * sin) / (h * taille)];
      const [px, py] = [Math.round(milieu[0] + dx), Math.round(milieu[1] + dy)];
      const dedans = u * u + v * v <= 1 && px >= 0 && px < largeur && py >= 0 && py < hauteur;
      if (dedans) faire(py * largeur + px);
    }
  }
}

/** Ce que le modèle a vu dans cette ellipse, en moyenne. Hors de la photo, il n'y a rien à lui reprocher. */
function vu(masque, taille, visage, ellipse) {
  let [somme, compte] = [0, 0];
  parcourir(visage, ellipse, taille, (i) => {
    somme += masque[i];
    compte += 1;
  });
  return compte === 0 ? 1 : somme / compte;
}

/**
 * Chaque visage trouvé est bien sur quelqu'un : lui et son torse sont dans le masque. Sinon on renonce à changer de lieu,
 * plutôt que de laisser un bonnet flotter tout seul.
 * @param {{x: number, y: number, taille: number, angle?: number}[]} visages en pixels du masque
 */
export const toutLeMonde = (masque, taille, visages) =>
  visages.every((visage) =>
    [VISAGE, TORSE].every((ellipse) => vu(masque, taille, visage, ellipse) > ASSEZ_VU),
  );

/** Surexposé par un flash, ou loin au fond de la salle, un visage hésitant deviendrait transparent : on le remplit. */
export function remplirLesVisages(masque, taille, visages) {
  for (const visage of visages) parcourir(visage, VISAGE, taille, (i) => (masque[i] = 1));
}

/** Les pixels au milieu de chaque visage : l'îlot qui en contient un est une personne, même toute petite. */
export function centresDesVisages(visages, { largeur, hauteur }) {
  const borner = (valeur, taille) => Math.min(taille - 1, Math.max(0, Math.round(valeur)));
  return new Set(visages.map(({ x, y }) => borner(y, hauteur) * largeur + borner(x, largeur)));
}
