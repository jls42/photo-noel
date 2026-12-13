// La neige : au sol, et en flocons.

// Le relief de la congère : trois points de passage [x, y], en largeurs d'image et en petits côtés.
const RELIEF = [
  [0.2, -0.045, 0.32, 0.03, 0.5, 0.012],
  [0.7, -0.012, 0.82, -0.05, 1, -0.005],
];

/** Une congère en bas de l'image. Le message et le personnage s'y posent. */
export function neigeAuSol(ctx, { couleurs = ['#ffffff', '#cfe0ee'] }, { largeur, hauteur, petit }) {
  const sol = hauteur - petit * 0.1;
  const neige = ctx.createLinearGradient(0, sol - petit * 0.03, 0, hauteur);
  couleurs.forEach((couleur, i) => neige.addColorStop(i / (couleurs.length - 1), couleur));
  ctx.fillStyle = neige;
  ctx.beginPath();
  ctx.moveTo(0, hauteur);
  ctx.lineTo(0, sol);
  for (const vague of RELIEF) {
    ctx.bezierCurveTo(...vague.map((valeur, i) => (i % 2 ? sol + petit * valeur : largeur * valeur)));
  }
  ctx.lineTo(largeur, hauteur);
  ctx.closePath();
  ctx.fill();
}

function flocon(ctx, { x, y, rayon, couleur, opacite }) {
  const degrade = ctx.createRadialGradient(x, y, 0, x, y, rayon);
  degrade.addColorStop(0, `rgba(${couleur}, ${opacite})`);
  degrade.addColorStop(0.6, `rgba(${couleur}, ${opacite * 0.8})`);
  degrade.addColorStop(1, `rgba(${couleur}, 0)`);
  ctx.fillStyle = degrade;
  ctx.beginPath();
  ctx.arc(x, y, rayon, 0, Math.PI * 2);
  ctx.fill();
}

const surUnVisage = (poses, x, y) =>
  poses.some((pose) => Math.hypot(pose.x - x, pose.y - y) < pose.taille * 0.85);

/** Flocons, ou tout ce qui scintille : `couleur` et `nombre` changent l'ambiance. Jamais sur un visage. */
export function flocons(
  ctx,
  { nombre = 90, couleur = '255, 255, 255' },
  { largeur, hauteur, petit, poses, hasard },
) {
  for (let i = 0; i < nombre; i++) {
    const x = hasard() * largeur;
    const y = hasard() * hauteur * 0.92;
    const rayon = petit * (0.0016 + hasard() ** 3 * 0.0085);
    const opacite = 0.45 + hasard() * 0.45;
    if (!surUnVisage(poses, x, y)) flocon(ctx, { x, y, rayon, couleur, opacite });
  }
}
