// Compose l'image finale : la photo, le décor de derrière, les tenues, le décor de devant.

import { dessinerDecor } from './decors/decor.mjs';
import { signer } from './decors/signature.mjs';
import { peutPartir, transporter } from './fond/transporter.mjs';
import { prolonger } from './marge.mjs';
import { dessinerObjets } from './objets.mjs';
import { dessinerTenues } from './tenues/habiller.mjs';

/**
 * @param {CanvasRenderingContext2D} ctx sa toile fait la taille de la photo, plus la marge du haut
 * @param {HTMLCanvasElement} source la photo
 * @param scene { theme, images, poses, objets, decor, graine, marge, marque } ; pour changer de lieu { fond, gens, lieu }
 */
export function composer(ctx, source, scene) {
  const { marge = 0, decor, objets = [] } = scene;
  const ailleurs = peutPartir(scene);
  // Sans les gens découpés, rien ne peut passer derrière eux : toutes les décorations sont devant.
  const derriereEux = ailleurs ? objets.filter(({ derriere }) => derriere) : [];
  if (ailleurs) transporter(ctx, { ...scene, marge }, () => dessinerObjets(ctx, derriereEux, marge));
  else {
    if (marge > 0) prolonger(ctx, source, marge);
    ctx.drawImage(source, 0, marge);
  }
  const poses = scene.poses.map((pose) => ({ ...pose, y: pose.y + marge }));
  const decalee = { ...scene, poses };
  if (decor) dessinerDecor(ctx, 'derriere', decalee);
  dessinerTenues(ctx, poses, scene);
  if (decor) dessinerDecor(ctx, 'devant', decalee);
  const devantEux = objets.filter((objet) => !derriereEux.includes(objet));
  dessinerObjets(ctx, devantEux, marge);
  signer(ctx, decalee);
}
