// Les titres et les couleurs de l'écran suivent la fête choisie, à l'accueil ou dans les réglages. Ce qui ne concerne que
// l'une d'elles (« data-fete ») disparaît avec les autres : pas de père Noël à craindre au jour de l'an.

import { $ } from '../commun/dom.mjs';
import { habiller } from '../commun/fetes.mjs';

import { ecouter, etat } from './etat.mjs';

/** À rappeler quand une page en ajoute : le panneau des réglages se construit à chaque ouverture. */
export function accorderALaFete() {
  const { fete } = document.documentElement.dataset;
  for (const element of document.querySelectorAll('body [data-fete]'))
    element.hidden = element.dataset.fete !== fete;
}

let montree;

function actualiser() {
  if (etat.reglages.fete === montree) return;
  montree = etat.reglages.fete;
  const { plusieurs, souhait } = habiller(etat.reglages.fete);
  $('titre-relier').textContent = plusieurs;
  $('titre-attente').textContent = souhait;
  accorderALaFete();
}

export function brancherFete() {
  // La liste aussi : la page envoyée à une télé apprend par elle ce que l'on change sur le PC.
  for (const evenement of ['reglages', 'liste']) ecouter(evenement, actualiser);
  actualiser();
}
