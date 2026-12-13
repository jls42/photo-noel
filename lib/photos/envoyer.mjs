// Envoie une photo au navigateur, jamais gardée en cache : retirée, elle doit disparaître.

import { Refus } from '../http/erreurs.mjs';
import { repondreFlux } from '../http/reponses.mjs';

export function envoyerPhoto(res, dossier, id) {
  const photo = dossier.lire(id);
  if (!photo) throw new Refus(404, 'Cette photo a été retirée.');
  repondreFlux(res, photo.flux, {
    'Content-Type': photo.type,
    'Content-Length': photo.taille,
    'Cache-Control': 'no-store',
  });
}
