// L'anneau qui montre, un instant, ce que le doigt a désigné. Absent de la photo envoyée.

import { largeurDe } from '../moteur/objets.mjs';
import { PIVOTS, reglageDe } from '../moteur/tenues/trouver.mjs';

export const DUREE = 1400; // ms

let jusqua = 0;
let partieMontree = null;

/** Le centre et les rayons de l'anneau, dans le repère de la personne : en largeurs de visage. */
function autourDe(pose, partie) {
  if (!partie) return { x: 0, y: -0.3, l: 0.85, h: 1.15 };
  const [px, py] = PIVOTS.get(partie);
  const { x, y, taille } = reglageDe(pose, partie);
  return {
    x: px + x,
    y: py + y - (partie === 'haut' ? 0.25 * taille : 0),
    l: 0.75 * taille,
    h: 0.6 * taille,
  };
}

function tracer(ctx, { x, y, l, h }, trait) {
  ctx.lineWidth = trait;
  ctx.setLineDash([trait * 4, trait * 3]);
  ctx.strokeStyle = '#fbf4e6';
  ctx.beginPath();
  ctx.ellipse(x, y, l, h, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** Le bonnet ou l'écharpe que le doigt a désignés en dernier ; null pour toute la personne. */
export const partieDesignee = () => partieMontree;

/** Pour un instant, en partant de maintenant. @param {'haut' | 'bas' | null} partie null pour toute la personne */
export function eclairer(partie) {
  partieMontree = partie;
  jusqua = performance.now() + DUREE;
}

export function entourer(ctx, { objetChoisi: objet, choisie: pose, marge }) {
  if ((!objet && !pose) || performance.now() > jusqua) return;
  const trait = Math.max(3, ctx.canvas.width / 320);
  const { x, y, angle, taille } = objet ?? pose;
  ctx.save();
  ctx.translate(x, y + marge);
  ctx.rotate(angle);
  if (objet) tracer(ctx, { x: 0, y: 0, l: largeurDe(objet) * 0.6, h: taille * 0.56 }, trait);
  else {
    const { x: dx, y: dy, l, h } = autourDe(pose, partieMontree);
    tracer(ctx, { x: dx * taille, y: dy * taille, l: l * taille, h: h * taille }, trait);
  }
  ctx.restore();
}
