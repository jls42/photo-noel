// Les décors de lumière : guirlande électrique et étoiles. Tout est dessiné, rien n'est chargé, et rien
// ne clignote.

const AMPOULES = ['255, 196, 84', '235, 70, 70', '90, 200, 120', '90, 150, 255'];

function halo(ctx, [x, y], rayon, couleur) {
  const lueur = ctx.createRadialGradient(x, y, 0, x, y, rayon);
  lueur.addColorStop(0, `rgba(${couleur}, 1)`);
  lueur.addColorStop(0.28, `rgba(${couleur}, 0.85)`);
  lueur.addColorStop(0.34, `rgba(${couleur}, 0.35)`);
  lueur.addColorStop(1, `rgba(${couleur}, 0)`);
  ctx.fillStyle = lueur;
  ctx.fillRect(x - rayon, y - rayon, rayon * 2, rayon * 2);
}

/** Une guirlande électrique qui pend en arceaux. */
export function ampoules(ctx, { couleurs = AMPOULES, arceaux = 4, y = 0.02 }, { largeur, petit }) {
  const large = largeur / arceaux;
  const creux = petit * 0.07;
  const hauteur = (part) => petit * y + creux * 4 * part * (1 - part);
  ctx.strokeStyle = '#1d3a2a';
  ctx.lineWidth = petit * 0.004;
  ctx.beginPath();
  for (let i = 0; i <= arceaux * 20; i++) ctx.lineTo((i / 20) * large, hauteur((i % 20) / 20));
  ctx.stroke();
  for (let i = 0; i < arceaux * 6; i++) {
    const part = ((i % 6) + 0.5) / 6;
    const x = (Math.floor(i / 6) + part) * large;
    halo(ctx, [x, hauteur(part) + petit * 0.012], petit * 0.034, couleurs[i % couleurs.length]);
  }
}

function etoile(ctx, { x, y, rayon, couleur, angle }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = couleur;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? rayon * 0.42 : rayon;
    ctx.lineTo(Math.cos((i * Math.PI) / 5) * r, Math.sin((i * Math.PI) / 5) * r);
  }
  ctx.fill();
  ctx.restore();
}

/** Une pluie d'étoiles dorées, plus serrée en haut de l'image. */
export function etoiles(
  ctx,
  { nombre = 36, couleur = '#f6cf6b' },
  { largeur, hauteur, petit, poses, hasard },
) {
  for (let i = 0; i < nombre; i++) {
    const x = hasard() * largeur;
    const y = hasard() ** 2 * hauteur * 0.7;
    const rayon = petit * (0.006 + hasard() ** 2 * 0.018);
    const angle = hasard() * Math.PI;
    const libre = poses.every((pose) => Math.hypot(pose.x - x, pose.y - y) > pose.taille);
    if (libre) etoile(ctx, { x, y, rayon, couleur, angle });
  }
}
