// Place à ajouter au-dessus de la photo : une tête près du bord aurait son bonnet coupé, ou les
// cheveux cachés par la guirlande.

import { creerToile } from '../commun/dom.mjs';

import { decorDe } from './decors/decor.mjs';
import { partDuHaut } from './decors/haut.mjs';
import { borner } from './tenues/geometrie.mjs';
import { hauteurAtteinte } from './tenues/tete.mjs';
import { calquesPortes } from './tenues/assortir.mjs';
import { reglageDe } from './tenues/trouver.mjs';

const CRANE = 0.75; // sommet de la tête au-dessus des yeux, en largeurs de visage
const MAXIMUM = 0.3; // part de la hauteur de la photo

/** En largeurs de visage au-dessus des yeux, bonnet déplacé au doigt compris. */
function hauteurDeTenue(pose, scene) {
  const calques = calquesPortes(pose.tenue, scene);
  const { y, taille } = reglageDe(pose, 'haut');
  return Math.max(
    CRANE,
    ...calques.map(({ calque, images }) => hauteurAtteinte(calque, images) * taille - y),
  );
}

/**
 * Pixels à ajouter pour qu'un point à la hauteur `y` passe sous un décor. La photo prolongée est plus haute,
 * et le décor grandit avec elle : d'où la division.
 */
const manque = (y, hauteur, part) => (part * hauteur - y) / (1 - part);

/** @returns {number} pixels à ajouter en haut */
export function margeUtile({ width, height }, scene) {
  const { poses, decor } = scene;
  const cadre = decorDe(scene);
  const derriere = decor ? partDuHaut(cadre, 'derriere') : 0;
  const devant = decor ? partDuHaut(cadre, 'devant') : 0;
  const manques = poses
    .filter(({ x, taille }) => x > -taille && x < width + taille)
    .map((pose) =>
      Math.max(
        manque(pose.y - pose.taille * CRANE, height, derriere), // une tête ne se cache pas dans le ciel d'aurore
        manque(pose.y - pose.taille * hauteurDeTenue(pose, scene), height, devant),
      ),
    );
  return Math.round(borner(Math.max(0, ...manques), 0, height * MAXIMUM));
}

/** Flou par réduction puis agrandissement : rapide, et pris en charge partout. */
function flouter(source, largeur, hauteur) {
  const petite = creerToile(Math.max(2, largeur / 48), Math.max(2, hauteur / 48));
  petite.getContext('2d').drawImage(source, 0, 0, largeur, hauteur, 0, 0, petite.width, petite.height);
  const floue = creerToile(largeur, hauteur);
  const ctx = floue.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(petite, 0, 0, largeur, hauteur);
  const fondu = ctx.createLinearGradient(0, 0, 0, hauteur);
  fondu.addColorStop(0.75, '#000');
  fondu.addColorStop(1, 'transparent');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fondu;
  ctx.fillRect(0, 0, largeur, hauteur);
  return floue;
}

/** Prolonge la photo vers le haut : son reflet, de plus en plus flou en s'éloignant du bord. */
export function prolonger(ctx, source, marge) {
  const { width } = source;
  ctx.save();
  ctx.translate(0, marge);
  ctx.scale(1, -1);
  ctx.drawImage(source, 0, 0, width, marge, 0, 0, width, marge);
  ctx.restore();
  ctx.drawImage(flouter(ctx.canvas, width, marge), 0, 0);
}
