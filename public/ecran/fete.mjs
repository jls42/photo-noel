// Les titres et les couleurs de l'écran suivent la fête choisie dans les réglages.

import { $ } from '../commun/dom.mjs';
import { habiller } from '../commun/fetes.mjs';

import { ecouter, etat } from './etat.mjs';

function actualiser() {
  const { plusieurs, souhait } = habiller(etat.reglages.fete);
  $('titre-relier').textContent = plusieurs;
  $('titre-attente').textContent = souhait;
}

export function brancherFete() {
  ecouter('reglages', actualiser);
  actualiser();
}
