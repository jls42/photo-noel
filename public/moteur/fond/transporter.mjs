// Pose les personnes dans la scène du thème, avec sa lumière et leur ombre.

import { creerToile } from '../../commun/dom.mjs';

import { accorder, ombrer } from './eclairage.mjs';

const HORIZON = 0.46; // la partie du fond qui reste toujours visible, quel que soit le cadrage

/** Remplit toute la toile, sans déformer : ce qui dépasse est coupé, autour de l'horizon. */
function couvrir(ctx, image) {
  const { width, height } = ctx.canvas;
  const echelle = Math.max(width / image.width, height / image.height);
  const [l, h] = [image.width * echelle, image.height * echelle];
  ctx.drawImage(image, (width - l) / 2, (height - h) * HORIZON, l, h);
}

let derniere = {}; // la même scène sert à chaque dessin, tant qu'un doigt déplace un bonnet

/** Trois toiles de la taille d'une photo : inutile de les garder entre deux. */
export const oublierLaScene = () => {
  derniere = {};
};

/** Vrai si la photo a de quoi partir : un fond est choisi, les gens sont découpés, et son image est chargée. */
export const peutPartir = ({ fond, gens, lieu }) => Boolean(fond && gens && lieu);

function preparer({ lieu, gens, marge }, width, height) {
  const salle = creerToile(width, height);
  const ctx = salle.getContext('2d');
  couvrir(ctx, lieu);
  ombrer(ctx, gens, marge);
  return { lieu, gens, height, salle, eclaires: accorder(gens, lieu) };
}

/**
 * @param {{lieu: HTMLImageElement, gens: HTMLCanvasElement, marge: number}} scene
 * @param {() => void} derriereEux dessine ce qui se trouve entre le lieu et les gens
 */
export function transporter(ctx, scene, derriereEux) {
  const { width, height } = ctx.canvas;
  const memes = derniere.lieu === scene.lieu && derniere.gens === scene.gens && derniere.height === height;
  if (!memes) derniere = preparer(scene, width, height);
  ctx.drawImage(derniere.salle, 0, 0);
  derriereEux();
  ctx.drawImage(derniere.eclaires, 0, scene.marge);
}
