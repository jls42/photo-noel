// Un message bref en haut de l'écran, qui s'efface tout seul.

import { $ } from '../commun/dom.mjs';

const DUREE = 3500;
let rappel;

export function annoncer(texte) {
  $('annonce').textContent = texte;
  $('annonce').hidden = false;
  clearTimeout(rappel);
  rappel = setTimeout(() => {
    $('annonce').hidden = true;
  }, DUREE);
}
