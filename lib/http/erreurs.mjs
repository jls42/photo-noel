// Les refus prévus, et le dernier filet pour tout le reste.

import { repondre, repondreJSON } from './reponses.mjs';

/**
 * Une demande refusée, avec un message que la personne peut comprendre. `details` s'ajoute à la réponse, pour
 * que la page sache quoi en faire.
 */
export class Refus extends Error {
  constructor(statut, message, details = {}) {
    super(message);
    Object.assign(this, { statut, details });
  }
}

export const introuvable = () => new Refus(404, 'Introuvable.');

/** Toute erreur devient une réponse ; seules les imprévues vont au journal. */
export function repondreErreur(req, res, erreur, journal) {
  const prevue = erreur instanceof Refus;
  if (!prevue) journal(`erreur ${req.method} : ${erreur.stack ?? erreur.message}`);
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const statut = prevue ? erreur.statut : 500;
  const message = prevue ? erreur.message : 'Erreur du programme sur le PC.';
  // Le corps d'un envoi refusé n'a pas été lu jusqu'au bout : on ferme la connexion.
  const fermer = { Connection: 'close' };
  if (req.url.startsWith('/api/')) repondreJSON(res, statut, { erreur: message, ...erreur.details }, fermer);
  else repondre(res, statut, message, fermer);
}
