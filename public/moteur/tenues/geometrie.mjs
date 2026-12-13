// Repères communs aux accessoires. Tout est en largeurs de visage, dans le repère de la pose :
// x vers la droite, y vers le bas, zéro entre les deux yeux.

export const borner = (valeur, bas, haut) => Math.min(haut, Math.max(bas, valeur));

/** Décalage du crâne par rapport aux yeux : nul de face, marqué quand la tête est tournée. */
export const decalageTete = ({ oreilleG, oreilleD }) => borner((oreilleG[0] + oreilleD[0]) / 2, -0.45, 0.45);

/** Dessine derrière le visage : rien n'est tracé dans son ovale. */
export function derriereLeVisage(ctx, points, dessiner) {
  const ailleurs = new Path2D();
  ailleurs.rect(-3, -3, 6, 6);
  ailleurs.ellipse(decalageTete(points) * 0.35, 0.16, 0.41, 0.62, 0, 0, Math.PI * 2);
  ctx.save();
  ctx.clip(ailleurs, 'evenodd');
  dessiner();
  ctx.restore();
}
