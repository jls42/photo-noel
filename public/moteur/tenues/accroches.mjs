// Accrocher une image au visage, par un point ou par deux.

const ecart = ([ax, ay], [bx, by]) => Math.hypot(bx - ax, by - ay);
const direction = ([ax, ay], [bx, by]) => Math.atan2(by - ay, bx - ax);

/** Échelle d'une image dont l'écart entre « gauche » et « droite » doit faire `largeur`. */
export const echellePour = ({ gauche, droite }, largeur) => largeur / ecart(gauche, droite);

/** Fait coïncider les deux points d'accroche de l'image avec deux points du visage. */
export function accrocherParDeuxPoints(ctx, accessoire, versGauche, versDroite) {
  const { image, gauche, droite } = accessoire;
  const echelle = echellePour(accessoire, ecart(versGauche, versDroite));
  ctx.save();
  ctx.translate(...versGauche);
  ctx.rotate(direction(versGauche, versDroite) - direction(gauche, droite));
  ctx.scale(echelle, echelle);
  ctx.drawImage(image, -gauche[0], -gauche[1]);
  ctx.restore();
}

/** Pose une image par un seul point. `echelle` : largeurs de visage par pixel ; `sens` -1 la retourne. */
export function accrocherParUnPoint(ctx, image, accroche, { x, y, echelle, sens = 1 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sens * echelle, echelle);
  ctx.drawImage(image, -accroche[0], -accroche[1]);
  ctx.restore();
}
