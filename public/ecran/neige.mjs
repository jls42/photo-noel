// La neige lente derrière les photos. Immobile si la personne a demandé moins d'animations.

import { $ } from '../commun/dom.mjs';
import { auHasard } from '../commun/hasard.mjs';

const NOMBRE = 60;
const MODELE = 48; // côté du flocon modèle, en pixels

const toile = $('neige');
const ctx = toile.getContext('2d');
const immobile = matchMedia('(prefers-reduced-motion: reduce)');
const flocons = Array.from({ length: NOMBRE }, () => ({
  x: auHasard(),
  y: auHasard(),
  taille: 5 + auHasard() ** 2 * 17,
  vitesse: 0.008 + auHasard() * 0.016, // hauteurs d'écran par seconde
  phase: auHasard() * 7,
}));
let instant = performance.now();

/** Un flocon aux bords doux, dessiné une fois et recopié : un simple rond passerait pour une poussière. */
const modele = (() => {
  const flocon = new OffscreenCanvas(MODELE, MODELE);
  const pinceau = flocon.getContext('2d');
  const milieu = MODELE / 2;
  const flou = pinceau.createRadialGradient(milieu, milieu, 0, milieu, milieu, milieu);
  flou.addColorStop(0, 'rgb(255 255 255 / 0.75)');
  flou.addColorStop(0.35, 'rgb(255 255 255 / 0.4)');
  flou.addColorStop(1, 'rgb(255 255 255 / 0)');
  pinceau.fillStyle = flou;
  pinceau.fillRect(0, 0, MODELE, MODELE);
  return flocon;
})();

const redimensionner = () => Object.assign(toile, { width: innerWidth, height: innerHeight });

function neiger(maintenant) {
  const secondes = Math.min(0.1, (maintenant - instant) / 1000);
  instant = maintenant;
  ctx.clearRect(0, 0, toile.width, toile.height);
  for (const flocon of flocons) {
    if (!immobile.matches) flocon.y = (flocon.y + flocon.vitesse * secondes) % 1.02;
    const x = flocon.x + Math.sin(maintenant / 5000 + flocon.phase) * 0.008;
    const { taille } = flocon;
    ctx.drawImage(modele, x * toile.width - taille / 2, flocon.y * toile.height - taille / 2, taille, taille);
  }
  requestAnimationFrame(neiger);
}

export function faireNeiger() {
  addEventListener('resize', redimensionner);
  redimensionner();
  requestAnimationFrame(neiger);
}
