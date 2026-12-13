// Une ellipse autour d'un visage ou d'un torse, penchée comme la personne.

const dansLaPhoto = (x, y, { largeur, hauteur }) => x >= 0 && x < largeur && y >= 0 && y < hauteur;

/** Appelle `faire(i)` pour chaque pixel de l'ellipse qui est dans la photo. */
export function parcourir({ x, y, taille, angle = 0 }, { centre, l, h }, photo, faire) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  const milieu = [x - sin * centre * taille, y + cos * centre * taille];
  const portee = Math.ceil(Math.max(l, h) * taille);
  for (let dy = -portee; dy <= portee; dy++) {
    for (let dx = -portee; dx <= portee; dx++) {
      const [u, v] = [(dx * cos + dy * sin) / (l * taille), (dy * cos - dx * sin) / (h * taille)];
      const [px, py] = [Math.round(milieu[0] + dx), Math.round(milieu[1] + dy)];
      if (u * u + v * v <= 1 && dansLaPhoto(px, py, photo)) faire(py * photo.largeur + px);
    }
  }
}
