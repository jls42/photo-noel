// La boule à neige : une photo sous verre. La neige tourbillonne, puis retombe.

import { $ } from '../../commun/dom.mjs';
import { plaque } from '../../commun/fetes.mjs';

import { etat } from '../etat.mjs';
import { medaillon } from '../medaillon.mjs';
import { Tourbillon } from './tourbillon.mjs';

const immobile = matchMedia('(prefers-reduced-motion: reduce)');

let tourbillon = null;

function neiger(toile, celui, avant) {
  requestAnimationFrame((maintenant) => {
    if (celui !== tourbillon) return; // une autre photo, ou une autre scène
    celui.avancer(Math.min(0.05, (maintenant - avant) / 1000));
    celui.dessiner(toile.getContext('2d'));
    neiger(toile, celui, maintenant);
  });
}

function secouer(cote) {
  const toile = $('globe-neige');
  Object.assign(toile, { width: cote, height: cote });
  tourbillon = new Tourbillon();
  tourbillon.dessiner(toile.getContext('2d'));
  if (!immobile.matches) neiger(toile, tourbillon, performance.now());
}

export async function montrer({ id }) {
  const cote = $('globe-photo').clientWidth;
  const photo = await medaillon(etat.photos.get(id), cote);
  photo.dataset.photo = id;
  $('globe-photo').replaceChildren(photo);
  $('globe-annee').textContent = plaque(etat.reglages.fete);
  secouer(cote);
}

export function vider() {
  tourbillon = null;
  $('globe-photo').replaceChildren();
}
