// La signature de la soirée, en bas, à l'opposé du personnage : un petit mot, et un logo si on en a choisi un.

import { composerMot, ecrire, police } from './mot.mjs';
import { coteDuPersonnage } from './personnage.mjs';

// En fractions du petit côté de l'image, pour garder les mêmes proportions à toute taille.
const MARGE = 0.04;
const MOT = 0.066;
const LOGO = { hauteur: 0.11, largeur: 0.265 };

/** Nulle sans logo : le mot prend alors toute la place. */
function tailleDuLogo({ petit, marque }) {
  const image = marque?.logo;
  if (!image) return { l: 0, h: 0 };
  const echelle = Math.min((petit * LOGO.largeur) / image.width, (petit * LOGO.hauteur) / image.height);
  return { l: image.width * echelle, h: image.height * echelle };
}

/** Le logo, même sans décor. Il arrive du PC avec son cartouche, lisible sur du sombre comme sur du clair. */
export function signer(ctx, { poses, marque }) {
  if (!marque?.logo) return;
  const { width: largeur, height: hauteur } = ctx.canvas;
  const petit = Math.min(largeur, hauteur);
  const { l, h } = tailleDuLogo({ petit, marque });
  const marge = petit * MARGE * 0.6;
  const aDroite = coteDuPersonnage({ largeur, hauteur, petit, poses }) === 'gauche';
  ctx.drawImage(marque.logo, aDroite ? largeur - marge - l : marge, hauteur - marge - h, l, h);
}

/** Le mot choisi pour la soirée, sinon celui du thème. */
export function message(ctx, { texte, couleur = '#a3161f' }, scene) {
  const { largeur, hauteur, petit, cote, marque } = scene;
  const { l } = tailleDuLogo(scene);
  const debut = l > 0 ? l + petit * MARGE * 1.2 : petit * MARGE;
  const place = largeur - debut - (scene.placeDuPersonnage ?? 0);
  const { lignes, corps } = composerMot(ctx, marque?.message ?? texte, { place, taille: petit * MOT });
  Object.assign(ctx, { font: police(corps), textBaseline: 'alphabetic' });
  ctx.textAlign = cote === 'gauche' ? 'right' : 'left';
  const x = cote === 'gauche' ? largeur - debut : debut;
  for (const [rang, ligne] of lignes.toReversed().entries()) {
    ecrire(ctx, ligne, [x, hauteur - petit * 0.03 - rang * corps * 1.08], { couleur, corps });
  }
}
