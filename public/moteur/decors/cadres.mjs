// Les décors de bordure : sucre d'orge, glaçons et rideaux de théâtre.

/** Un cadre rayé comme un sucre d'orge. */
export function sucreDOrge(ctx, { couleurs = ['#ffffff', '#d3212d'] }, { largeur, hauteur, petit }) {
  const bord = petit * 0.032;
  const pas = petit * 0.045;
  ctx.save();
  const cadre = new Path2D();
  cadre.rect(0, 0, largeur, hauteur);
  cadre.rect(bord, bord, largeur - 2 * bord, hauteur - 2 * bord);
  ctx.clip(cadre, 'evenodd');
  ctx.fillStyle = couleurs[0];
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.strokeStyle = couleurs[1];
  ctx.lineWidth = pas * 0.5;
  for (let x = -hauteur; x < largeur; x += pas) {
    ctx.beginPath();
    ctx.moveTo(x, hauteur);
    ctx.lineTo(x + hauteur, 0);
    ctx.stroke();
  }
  ctx.restore();
}

/** Des glaçons qui pendent du haut de l'image. */
export function glacons(ctx, { couleur = '214, 236, 255' }, { largeur, petit, hasard }) {
  let x = 0;
  while (x < largeur) {
    const large = petit * (0.018 + hasard() * 0.03);
    const long = petit * (0.04 + hasard() ** 2 * 0.15);
    const glace = ctx.createLinearGradient(0, 0, 0, long);
    glace.addColorStop(0, `rgba(${couleur}, 0.95)`);
    glace.addColorStop(1, `rgba(${couleur}, 0.35)`);
    ctx.fillStyle = glace;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + large * 0.35, long * 0.6, x + large / 2, long);
    ctx.quadraticCurveTo(x + large * 0.65, long * 0.6, x + large, 0);
    ctx.fill();
    x += large * 0.92;
  }
}

/** Un côté du rideau. Les plis sont des bandes plus ou moins éclairées. */
function pan(ctx, { large, hauteur, couleur }) {
  const PLIS = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(large * 1.5, 0);
  ctx.bezierCurveTo(large * 1.35, hauteur * 0.35, large * 0.6, hauteur * 0.5, large * 0.62, hauteur);
  ctx.lineTo(0, hauteur);
  ctx.closePath();
  const plis = ctx.createLinearGradient(0, 0, large * 1.2, 0);
  for (let i = 0; i <= PLIS * 2; i++) {
    plis.addColorStop(i / (PLIS * 2), `hsl(${couleur} ${i % 2 ? 24 : 38}%)`);
  }
  ctx.fillStyle = plis;
  ctx.fill();
}

/** Deux pans de rideau, ouverts sur les personnes. */
export function rideau(ctx, { couleur = '352 72%' }, { largeur, hauteur, petit }) {
  const large = petit * 0.13;
  pan(ctx, { large, hauteur, couleur });
  ctx.save();
  ctx.translate(largeur, 0);
  ctx.scale(-1, 1);
  pan(ctx, { large, hauteur, couleur });
  ctx.restore();
}
