// Retrouve une tenue par sa clé, et les parties qu'on peut en déplacer séparément.

import { prendre } from '../../commun/prendre.mjs';

const VIDE = [];

export const SANS_TENUE = 'aucune';

/** Au-dessus et au-dessous du visage : un bonnet ou une écharpe se remettent en place sans bouger le reste. */
export const PARTIES = { tete: 'haut', cou: 'bas' };
/** Autour de quoi elles tournent : en largeurs de visage, depuis les yeux. */
export const PIVOTS = new Map([
  ['haut', [0, -0.6]],
  ['bas', [0, 1]],
]);

/**
 * Une tenue du thème porté s'appelle par son nom. Prise ailleurs, elle s'appelle « autre-theme/nom », et vient avec ses
 * propres images.
 * @returns {{calques: object[], images: Map<string, object>}}
 */
export function trouverTenue(cle, { theme, images, ailleurs }) {
  if (cle?.includes('/')) return ailleurs?.get(cle) ?? { calques: VIDE, images };
  return { calques: prendre(theme.tenues, cle)?.calques ?? VIDE, images };
}

/** De quoi une partie a été déplacée, agrandie et tournée, par rapport à sa place d'origine. */
export const reglageDe = (pose, partie) => ({
  x: 0,
  y: 0,
  taille: 1,
  angle: 0,
  ...prendre(pose.parties, partie),
});
