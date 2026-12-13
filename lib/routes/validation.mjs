// Les photos des invités attendent ici l'accord du téléphone principal.

import { Refus } from '../http/erreurs.mjs';
import { repondreJSON } from '../http/reponses.mjs';
import { envoyerPhoto } from '../photos/envoyer.mjs';

const UNE_PHOTO = /^\/attente\/([0-9a-f]{16})$/;

const reserve = (suite) => (demande) => {
  if (demande.role !== 'principal') throw new Refus(403, 'Réservé au téléphone principal.');
  return suite(demande);
};

async function lister({ res, attente }) {
  repondreJSON(
    res,
    200,
    (await attente.lister()).map(({ id, date }) => ({ id, date })),
  );
}

async function accepter({ res, album, journal, parametres: [id] }) {
  if (await album.accepter(id)) journal('photo d’un invité acceptée');
  repondreJSON(res, 200, { ok: true });
}

async function refuser({ res, album, journal, parametres: [id] }) {
  if (await album.retirer(id)) journal('photo d’un invité refusée');
  repondreJSON(res, 200, { ok: true });
}

export const ROUTES_VALIDATION = [
  ['GET', /^\/attente$/, reserve(lister)],
  ['GET', UNE_PHOTO, reserve(({ res, attente, parametres: [id] }) => envoyerPhoto(res, attente, id))],
  ['POST', UNE_PHOTO, reserve(accepter)],
  ['DELETE', UNE_PHOTO, reserve(refuser)],
];
