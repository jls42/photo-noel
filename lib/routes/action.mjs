// Une action exige l'en-tête maison : un site web ouvert sur le PC ne peut pas la déclencher.

import { Refus } from '../http/erreurs.mjs';
import { actionVolontaire } from '../provenance.mjs';

export const action = (suite) => (demande) => {
  if (!actionVolontaire(demande.req)) throw new Refus(403, 'Action refusée.');
  return suite(demande);
};
