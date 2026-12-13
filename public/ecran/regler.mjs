// Changer un réglage depuis l'écran du PC, d'où que ce soit : l'accueil, le panneau, la vitrine.

import { etat, prevenir } from './etat.mjs';
import { agir } from './pc.mjs';

export const MUET = 'Le programme ne répond pas. Réessaie dans un instant.';

/** Les réglages à jour, reçus du PC. @returns {string} ce qui a coincé, vide si tout va bien */
export function retenir(valeurs) {
  if (valeurs.erreur) return valeurs.erreur;
  etat.reglages = valeurs;
  prevenir('reglages');
  return '';
}

/** @returns {Promise<string>} ce qui a coincé, vide si tout va bien */
export const regler = async (cle, valeur) =>
  retenir(await agir('reglages', { corps: { cle, valeur } }).catch(() => ({ erreur: MUET })));
