// Un bout de ciel polaire en haut de la photo : la nuit, quelques étoiles et l'aurore boréale.
// Il s'arrête au-dessus des têtes, pour ne pas assombrir les visages.

const BANDES = 160;
const FIN = 0.24; // part de la hauteur où le ciel s'efface
const VERT_BLEU_VIOLET = ['120, 255, 200', '70, 200, 230', '150, 120, 255'];

/** Sans elle, l'aurore serait invisible devant un mur clair. */
function nuit(ctx, { largeur, hauteur, petit, hasard }) {
  const ciel = ctx.createLinearGradient(0, 0, 0, hauteur * FIN);
  ciel.addColorStop(0, 'rgba(7, 14, 38, 0.96)');
  ciel.addColorStop(0.55, 'rgba(10, 24, 52, 0.82)');
  ciel.addColorStop(1, 'rgba(12, 30, 60, 0)');
  ctx.fillStyle = ciel;
  ctx.fillRect(0, 0, largeur, hauteur * FIN);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    const rayon = petit * (0.0008 + hasard() * 0.0016);
    ctx.arc(hasard() * largeur, hasard() * hauteur * FIN * 0.6, rayon, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Intensité d'une bande : plusieurs ondes superposées donnent des plis irréguliers. */
const onde = (part, phases) =>
  0.5 +
  0.28 * Math.sin(part * 9 + phases[0]) +
  0.16 * Math.sin(part * 23 + phases[1]) +
  0.1 * Math.sin(part * 47 + phases[2]);

/** @param couleurs du bas vers le haut du voile, en « rouge, vert, bleu » */
export function aurore(ctx, { couleurs = VERT_BLEU_VIOLET }, scene) {
  const { largeur, hauteur, hasard } = scene;
  nuit(ctx, scene);
  const phases = [hasard() * 7, hasard() * 7, hasard() * 7];
  // Bords entiers : deux bandes qui se chevauchent laisseraient une rayure.
  const bord = (i) => Math.round((i * largeur) / BANDES);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < BANDES; i++) {
    const force = Math.max(0, onde(i / BANDES, phases));
    const pied = hauteur * FIN * (0.62 + 0.2 * Math.sin((i / BANDES) * 6 + phases[2]));
    const voile = ctx.createLinearGradient(0, 0, 0, pied);
    voile.addColorStop(0, `rgba(${couleurs[2]}, ${0.12 * force})`);
    voile.addColorStop(0.5, `rgba(${couleurs[1]}, ${0.5 * force})`);
    voile.addColorStop(0.88, `rgba(${couleurs[0]}, ${0.85 * force})`);
    voile.addColorStop(1, `rgba(${couleurs[0]}, 0)`);
    ctx.fillStyle = voile;
    ctx.fillRect(bord(i), 0, bord(i + 1) - bord(i), pied);
  }
  ctx.restore();
}
