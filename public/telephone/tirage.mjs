// Le chapeau de « Surprise » : d'où sortent le thème et le lieu de la photo suivante.

import { auHasard, hasard, melanger, nouvelleGraine } from '../commun/hasard.mjs';
import { themePret } from '../moteur/themes.mjs';

import { etat } from './etat.mjs';

let reste = []; // tous les thèmes passent avant qu'un seul ne revienne

/** Sans accessoire ou pas encore chargé, un thème ferait une photo vide, ou la ferait attendre. */
const aPorter = (theme) => Object.keys(theme.tenues).length > 0 && themePret(theme);

export function piocherUnTheme() {
  // La liste a pu changer : un thème écarté sur le PC ne doit plus sortir du chapeau.
  const possible = (theme) => theme !== etat.theme && etat.themes.includes(theme) && aPorter(theme);
  if (!reste.some(possible)) reste = melanger(etat.themes, hasard(nouvelleGraine()));
  const rang = reste.findIndex(possible);
  return rang >= 0 ? reste.splice(rang, 1)[0] : null;
}

/** Un lieu qui va avec le thème, et qui n'est pas celui d'avant. */
export function piocherUnFond() {
  const autres = etat.fonds.filter(({ id }) => id !== etat.fond?.id);
  const accordes = autres.filter(({ id }) => etat.theme.fonds?.includes(id));
  return melanger(accordes.length > 0 ? accordes : autres, auHasard)[0] ?? etat.fond;
}
