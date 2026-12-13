// Dessine le décor décrit par le thème, élément par élément.

import { hasard } from '../../commun/hasard.mjs';
import { prendre } from '../../commun/prendre.mjs';

import { peutPartir } from '../fond/transporter.mjs';
import { placeAuSol } from '../objets.mjs';
import { dessinerSansGravite } from '../sans-gravite.mjs';
import { glacons, rideau, sucreDOrge } from './cadres.mjs';
import { aurore } from './ciel.mjs';
import { givre } from './givre.mjs';
import { guirlande } from './haut.mjs';
import { ampoules, etoiles } from './lumieres.mjs';
import { flocons, neigeAuSol } from './neige.mjs';
import { personnage } from './personnage.mjs';
import { coteDuPersonnage } from './place.mjs';
import { message } from './signature.mjs';

/** Les éléments, tels que `theme.json` les nomme. En ajouter un ici le rend disponible à tous les thèmes. */
export const ELEMENTS = {
  guirlande,
  aurore,
  ampoules,
  etoiles,
  givre,
  glacons,
  rideau,
  'sucre-d-orge': sucreDOrge,
  'neige-au-sol': neigeAuSol,
  flocons,
  personnage,
  message,
};

/** Chaque lieu a son décor, accordé à lui. Devant le mur de la salle, c'est celui du thème. */
export const decorDe = (scene) => (peutPartir(scene) && scene.fond.decor) || scene.theme.decor;

/** @param {'derriere' | 'devant'} plan derrière ou devant les personnes */
export function dessinerDecor(ctx, plan, origine) {
  const { images, poses, graine, marque, objets, marge = 0 } = origine;
  const { width: largeur, height: hauteur } = ctx.canvas;
  const scene = {
    largeur,
    hauteur,
    petit: Math.min(largeur, hauteur),
    poses,
    images,
    marque,
    objets,
    hasard: hasard(graine),
  };
  scene.cote = coteDuPersonnage(scene);
  if (objets) scene.placeDuPersonnage = placeAuSol(objets, { ...scene, marge });
  for (const element of prendre(decorDe(origine), plan) ?? []) {
    dessinerSansGravite(ctx, element.element, () => ELEMENTS[element.element](ctx, element, scene));
  }
}
