// La révélation : un halo d'étincelles part des gens et s'élargit. Derrière lui, la salle est devenue un autre lieu.

import { auHasard } from '../commun/hasard.mjs';

const DUREE = 1300; // ms
const ETINCELLES = 90;
const calme = matchMedia('(prefers-reduced-motion: reduce)');

const ralentir = (t) => 1 - (1 - t) ** 3;

const semer = () =>
  Array.from({ length: ETINCELLES }, () => ({
    angle: auHasard() * Math.PI * 2,
    ecart: auHasard() ** 2 * 0.16 - 0.03, // en avant ou en retard sur le halo
    taille: 0.002 + auHasard() ** 3 * 0.009,
  }));

/** Une étincelle à quatre branches, plus vive au milieu. */
function etinceler(ctx, x, y, rayon) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const portee = i % 2 ? rayon * 0.22 : rayon;
    ctx.lineTo(x + Math.cos((i * Math.PI) / 4) * portee, y + Math.sin((i * Math.PI) / 4) * portee);
  }
  ctx.fill();
}

function dessinerHalo(ctx, { x, y, rayon, reste, grand }, semis) {
  ctx.save();
  ctx.globalAlpha = reste;
  ctx.lineWidth = grand * 0.012;
  ctx.strokeStyle = 'rgb(255 236 190 / 0.55)';
  ctx.beginPath();
  ctx.arc(x, y, rayon, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  for (const { angle, ecart, taille } of semis) {
    const portee = rayon + ecart * grand;
    etinceler(ctx, x + Math.cos(angle) * portee, y + Math.sin(angle) * portee, taille * grand * 2);
  }
  ctx.restore();
}

/**
 * @param {HTMLCanvasElement} toile déjà à sa taille finale
 * @param {{avant: HTMLCanvasElement, apres: HTMLCanvasElement, centre: {x: number, y: number}}} images
 * @param {{coupee: boolean}} suivi `coupee` l'arrête aussitôt
 * @returns {Promise<void>} à la fin
 */
export function reveler(toile, { avant, apres, centre }, suivi) {
  const ctx = toile.getContext('2d');
  const { width, height } = toile;
  const grand = Math.hypot(width, height);
  const semis = semer();
  const debut = performance.now();
  return new Promise((fini) => {
    const image = (maintenant) => {
      const t = calme.matches ? 1 : Math.min(1, Math.max(0, maintenant - debut) / DUREE);
      const rayon = ralentir(t) * grand;
      ctx.drawImage(avant, 0, height - avant.height);
      ctx.save();
      ctx.beginPath();
      ctx.arc(centre.x, centre.y, rayon, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(apres, 0, 0);
      ctx.restore();
      dessinerHalo(ctx, { ...centre, rayon, reste: 1 - t ** 4, grand }, semis);
      if (t < 1 && !suivi.coupee) requestAnimationFrame(image);
      else fini();
    };
    requestAnimationFrame(image);
  });
}
