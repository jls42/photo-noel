// Les mathématiques du réglage au doigt, sans rien savoir de l'écran.

const ecart = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);
const direction = ([ax, ay], [bx, by]) => Math.atan2(by - ay, bx - ax);

export function glisser(pose, avant, apres) {
  pose.x += apres[0] - avant[0];
  pose.y += apres[1] - avant[1];
}

/**
 * L'accessoire tourne et grandit autour du doigt resté fixe, comme une photo que l'on pince.
 * @param {[number, number]} bornes la plus petite et la plus grande taille permises
 */
export function pincer(pose, fixe, [avant, apres], [petite, grande]) {
  const voulue = (pose.taille * ecart(fixe, apres)) / (ecart(fixe, avant) || 1);
  const facteur = Math.min(grande, Math.max(petite, voulue)) / pose.taille;
  const rotation = direction(fixe, apres) - direction(fixe, avant);
  const cos = Math.cos(rotation) * facteur;
  const sin = Math.sin(rotation) * facteur;
  const dx = pose.x - fixe[0];
  const dy = pose.y - fixe[1];
  Object.assign(pose, {
    x: fixe[0] + dx * cos - dy * sin,
    y: fixe[1] + dx * sin + dy * cos,
    taille: pose.taille * facteur,
    angle: pose.angle + rotation,
  });
}
