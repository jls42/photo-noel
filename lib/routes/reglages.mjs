// Les réglages de la soirée, lus et modifiés depuis l'écran du PC.

import { lireDemande } from '../http/corps.mjs';
import { repondreJSON } from '../http/reponses.mjs';
import { SCHEMA } from '../reglages/schema.mjs';
import { vitrine } from '../themes/vitrine.mjs';
import { action } from './action.mjs';

async function modifier({ req, res, reglages, journal }) {
  const { cle, valeur } = await lireDemande(req);
  await reglages.modifier(cle, valeur);
  // Ni le mot de passe du Wi-Fi ni son nom ne vont dans le journal.
  journal(`réglage « ${cle} » modifié`);
  repondreJSON(res, 200, reglages.valeurs);
}

export const ROUTES_REGLAGES = [
  [
    'GET',
    /^\/api\/ecran\/reglages$/,
    ({ res, reglages }) => repondreJSON(res, 200, { schema: SCHEMA, valeurs: reglages.valeurs }),
  ],
  ['POST', /^\/api\/ecran\/reglages$/, action(modifier)],
  [
    'GET',
    /^\/api\/ecran\/vitrine$/,
    ({ res, catalogue, reglages }) => repondreJSON(res, 200, vitrine(catalogue, reglages.valeurs)),
  ],
];
