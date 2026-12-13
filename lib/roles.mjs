// Ce qu'un code permet, et comment le refuser. Deux refus à ne pas confondre : le téléphone oublie ses photos
// en attente dans le premier cas, et les garde dans le second.

import { Refus } from './http/erreurs.mjs';

const PERIME = "Ce lien n'est plus bon. Scanne de nouveau le QR code affiché sur l'écran du PC (touche Q).";
const FERME = 'Les photos des invités sont fermées pour le moment.';

/**
 * @param {'principal' | 'invite' | 'exclu' | null} role voir Reglages.role
 * @returns {Refus | null} pourquoi ce téléphone ne peut ni lire ni envoyer, ou null s'il peut
 */
export function refusPour(role) {
  // « Tout effacer » a changé les codes : il ne reste rien de la soirée.
  if (role === null) return new Refus(403, PERIME, { perime: true });
  return role === 'exclu' ? new Refus(403, FERME) : null;
}
