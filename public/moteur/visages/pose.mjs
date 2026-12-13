// Une « pose » est un repère attaché au visage :
//   x, y    le point entre les deux yeux, en pixels de l'image
//   taille  la largeur du visage en pixels : c'est l'unité de tout le reste
//   angle   l'inclinaison de la tête, en radians
//   points  yeux, nez, bouche et oreilles, exprimés dans ce repère
//   trouve  où était le visage quand on l'a trouvé ; absent d'un visage ajouté à la main
// Déplacer, tourner ou agrandir la pose emporte donc tous ses accessoires.

/** Un visage de face, pour les accessoires posés à la main sans détection. */
const VISAGE_TYPE = {
  oeilG: [-0.195, 0],
  oeilD: [0.195, 0],
  nez: [0, 0.2],
  bouche: [0, 0.41],
  oreilleG: [-0.425, 0.07],
  oreilleD: [0.425, 0.07],
};

export function poseManuelle({ width, height }) {
  return {
    x: width / 2,
    y: height * 0.38,
    taille: Math.min(width, height) * 0.3,
    angle: 0,
    points: VISAGE_TYPE,
    peau: null,
    manuelle: true,
  };
}

/**
 * Deux mesures de l'inclinaison : la ligne des yeux, fiable de face, et l'axe bouche-yeux, qui
 * prend le relais de profil quand les yeux se confondent.
 */
function inclinaison({ oeilG, oeilD, bouche }, [x, y], taille) {
  const yeux = [oeilD[0] - oeilG[0], oeilD[1] - oeilG[1]];
  const axe = [bouche[1] - y, x - bouche[0]];
  const ecart = Math.hypot(...yeux) || 1;
  const longueur = Math.hypot(...axe) || 1;
  const confiance = Math.min(1, ecart / (0.35 * taille)) ** 2;
  const somme = (i) => (confiance * yeux.at(i)) / ecart + (0.6 * axe.at(i)) / longueur;
  return Math.atan2(somme(1), somme(0));
}

/** Passe un point de l'image dans le repère du visage. */
function versVisage([px, py], { x, y, taille, angle }) {
  const dx = (px - x) / taille;
  const dy = (py - y) / taille;
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  return [dx * cos - dy * sin, dx * sin + dy * cos];
}

/** Passe un point du visage dans l'image. */
export function versImage([px, py], { x, y, taille, angle }) {
  const cos = Math.cos(angle) * taille;
  const sin = Math.sin(angle) * taille;
  return [x + px * cos - py * sin, y + px * sin + py * cos];
}

/** Des six points du modèle, en pixels, à une pose. */
export function poseDepuis({ points: [oeilG, oeilD, nez, bouche, oreilleG, oreilleD], taille }) {
  // Le modèle donne d'abord l'œil droit de la personne : il est à gauche sur l'image.
  const bruts = { oeilG, oeilD, nez, bouche, oreilleG, oreilleD };
  const centre = [(oeilG[0] + oeilD[0]) / 2, (oeilG[1] + oeilD[1]) / 2];
  const repere = { x: centre[0], y: centre[1], taille, angle: inclinaison(bruts, centre, taille) };
  const points = Object.fromEntries(
    Object.entries(bruts).map(([nom, point]) => [nom, versVisage(point, repere)]),
  );
  return { ...repere, points };
}
