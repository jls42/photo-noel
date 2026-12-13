// La rangée des fonds : où emmène-t-on les gens ?

import { creer, creerToile } from '../../commun/dom.mjs';
import { vignetteDuFond } from '../../moteur/fond/lieux.mjs';

import { etat } from '../etat.mjs';
import { choisirFond, reglerLeFond } from '../fond.mjs';
import { demanderSurprise } from '../surprise.mjs';

const VIGNETTE = [232, 174];

const paysage = (fond) => creer('img', { src: vignetteDuFond(fond), alt: '', loading: 'lazy' });

/** « Sans fond » montre la photo elle-même, telle qu'elle a été prise. */
function photoPrise() {
  const toile = creerToile(...VIGNETTE);
  const { source } = etat;
  if (!source) return toile;
  const echelle = Math.max(toile.width / source.width, toile.height / source.height);
  const [l, h] = [source.width * echelle, source.height * echelle];
  toile.getContext('2d').drawImage(source, (toile.width - l) / 2, (toile.height - h) * 0.3, l, h);
  return toile;
}

const surprise = () => ({
  cle: 'surprise',
  nom: 'Surprise',
  hasard: true,
  genre: 'lieu',
  actif: etat.surprise && !etat.sansFond,
  icones: () => ['?'],
  action: () => demanderSurprise({ unFond: true }),
});

const sansFond = () => ({
  cle: etat.source ? `sans-${etat.numero}` : 'sans',
  nom: 'Sans fond',
  genre: 'lieu',
  actif: !etat.fond,
  icones: () => [photoPrise()],
  action: () => reglerLeFond(true),
});

export function choixDesFonds() {
  const lieux = etat.fonds.map((fond) => ({
    cle: fond.id,
    nom: fond.nom,
    genre: 'lieu',
    actif: fond === etat.fond,
    icones: () => [paysage(fond)],
    action: () => choisirFond(fond),
  }));
  return [surprise(), sansFond(), ...lieux];
}
