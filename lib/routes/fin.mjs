// La fin de soirée, depuis l'écran du PC : garder les photos, tout effacer, quitter.

import { repondreJSON } from '../http/reponses.mjs';
import { action } from './action.mjs';

async function toutEffacer({ res, album, reglages, liaison, reception, journal }) {
  // Les codes d'abord : plus aucun envoi ne peut arriver pendant ou après l'effacement.
  await reglages.changerCodes();
  liaison.oublier();
  reception.oublier();
  const restantes = await album.toutEffacer();
  journal(`fin de soirée : photos effacées, il reste ${restantes} élément(s) dans les dossiers`);
  repondreJSON(res, 200, { ok: restantes === 0, restantes });
}

async function effacerAttente({ res, album, journal }) {
  const restantes = await album.effacerAttente();
  journal(`photos d’invités non validées effacées, il en reste ${restantes}`);
  repondreJSON(res, 200, { ok: restantes === 0 });
}

function ouvrirDossier({ res, gardien }) {
  gardien?.demander({ service: 'ouvrir-dossier' });
  repondreJSON(res, 200, { ok: Boolean(gardien) });
}

/** Répond d'abord, s'arrête ensuite. */
function arreter({ res, journal, quitter }) {
  journal('programme arrêté depuis l’écran');
  res.on('close', quitter);
  repondreJSON(res, 200, { ok: true });
}

export const ROUTES_FIN = [
  ['POST', /^\/api\/ecran\/tout-effacer$/, action(toutEffacer)],
  ['POST', /^\/api\/ecran\/effacer-attente$/, action(effacerAttente)],
  ['POST', /^\/api\/ecran\/ouvrir-dossier$/, action(ouvrirDossier)],
  ['POST', /^\/api\/ecran\/quitter$/, action(arreter)],
];
