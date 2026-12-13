// Qui porte quoi. Un thème habille tout le monde, chacun différemment ; une tenue choisie
// pour une personne ne bouge plus.

import { hasard, melanger } from '../../commun/hasard.mjs';

import { dessinerSansGravite } from '../sans-gravite.mjs';
import { bouche, joues, nez, nezRouge } from './visage.mjs';
import { cou, oreilles, pendants } from './cotes.mjs';
import { tete, yeux } from './tete.mjs';
import { PARTIES, PIVOTS, reglageDe, trouverTenue } from './trouver.mjs';

/** Les façons de porter un accessoire, telles que `theme.json` les nomme. */
export const POSES = { tete, yeux, joues, 'nez-rouge': nezRouge, nez, bouche, oreilles, pendants, cou };

export const SANS_TENUE = 'aucune';

/** Distribue les tenues au hasard, en les utilisant toutes avant d'en répéter une. */
export function distribuer(poses, theme, graine) {
  const tirage = hasard(graine);
  let reste = [];
  for (const pose of poses.filter(({ choisie }) => !choisie)) {
    if (reste.length === 0) reste = melanger(Object.keys(theme.tenues), tirage);
    pose.tenue = reste.pop();
  }
}

/** Une tenue pour tout le monde, choix personnels compris. */
export function habillerTous(poses, tenue) {
  for (const pose of poses) Object.assign(pose, { tenue, choisie: false });
}

/** Le bonnet et l'écharpe se règlent à part : on les dessine là où le doigt les a laissés. */
function deplacerPartie(ctx, pose, calque) {
  const partie = PARTIES[calque.pose];
  if (!partie) return;
  const { x, y, taille, angle } = reglageDe(pose, partie);
  const [px, py] = PIVOTS.get(partie);
  ctx.translate(px + x, py + y);
  ctx.rotate(angle);
  ctx.scale(taille, taille);
  ctx.translate(-px, -py);
}

/** Dessine la tenue de chaque personne. */
export function dessinerTenues(ctx, poses, scene) {
  for (const pose of poses) {
    const { x, y, angle, taille, points, peau, tenue } = pose;
    const { calques, images } = trouverTenue(tenue, scene);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(taille, taille);
    for (const calque of calques) {
      ctx.save();
      deplacerPartie(ctx, pose, calque);
      dessinerSansGravite(ctx, calque.pose, () => POSES[calque.pose](ctx, calque, { points, peau, images }));
      ctx.restore();
    }
    ctx.restore();
  }
}
