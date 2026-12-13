// Les façons de répondre. Toutes passent par les en-têtes de sécurité communs.

import { pipeline } from 'node:stream';

import { ENTETES_COMMUNS, TYPES } from './entetes.mjs';

const TEXTE = 'text/plain; charset=utf-8';

export function repondre(res, statut, corps = '', entetes = {}) {
  res.writeHead(statut, {
    ...ENTETES_COMMUNS,
    'Content-Type': TEXTE,
    'Content-Length': Buffer.byteLength(corps),
    'Cache-Control': 'no-store',
    ...entetes,
  });
  res.end(corps);
}

export const repondreJSON = (res, statut, donnees, entetes = {}) =>
  repondre(res, statut, JSON.stringify(donnees), { 'Content-Type': TYPES['.json'], ...entetes });

export const rediriger = (res, adresse) => repondre(res, 302, '', { Location: adresse });

/** Envoie un fichier au fil de sa lecture. Si elle échoue, la réponse est coupée, jamais tronquée en silence. */
export function repondreFlux(res, flux, entetes) {
  res.writeHead(200, { ...ENTETES_COMMUNS, ...entetes });
  // `pipeline` ferme aussi le fichier si le navigateur s'en va avant la fin.
  pipeline(flux, res, () => {});
}
