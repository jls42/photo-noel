// Table de routes : [méthode, motif, action]. Les groupes du motif deviennent les paramètres de l'action.

import { Refus, introuvable } from './erreurs.mjs';

export function trouverRoute(routes, methode, chemin) {
  let cheminConnu = false;
  for (const [attendue, motif, action] of routes) {
    const trouve = motif.exec(chemin);
    if (!trouve) continue;
    if (attendue === methode) return { action, parametres: trouve.slice(1) };
    cheminConnu = true;
  }
  throw cheminConnu ? new Refus(405, 'Méthode refusée.') : introuvable();
}
