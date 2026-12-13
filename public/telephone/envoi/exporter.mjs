// L'image à envoyer : la même que sur le téléphone, sans l'anneau qui entoure ce qu'on déplace.

import { creerToile } from '../../commun/dom.mjs';
import { composer } from '../../moteur/composer.mjs';

import { etat } from '../etat.mjs';

const QUALITE = 0.9;

export function exporter() {
  const { source, marge } = etat;
  const finale = creerToile(source.width, source.height + marge);
  composer(finale.getContext('2d', { alpha: false }), source, etat);
  return new Promise((ok, ko) => {
    const rendre = (image) => (image ? ok(image) : ko(new Error('image vide')));
    finale.toBlob(rendre, 'image/jpeg', QUALITE);
  });
}
